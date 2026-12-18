import { expect, test, type Page, type Route } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { loadScript } from '../fake-apps-script'
import { OTHER_ID, OTHER_LABEL, UNDER_16, questionById, questions, screenById } from '../../src/survey/definition'
import { CREW_URL, JOIN_URL } from '../../src/config'

const EXEC_ORIGIN = `http://127.0.0.1:${Number(process.env.E2E_PORT_BASE ?? 4599) + 1}`
const ENDPOINT = `${EXEC_ORIGIN}/exec`

/** Puts the real Code.gs behind the endpoint. Only the redirect test talks to a real server. */
async function backend(page: Page, behaviour: (route: Route, body: string) => Promise<boolean> = async () => false) {
  const script = loadScript()
  script.call('setup')
  const bodies: string[] = []
  await page.route(ENDPOINT, async (route) => {
    const body = route.request().postData() ?? ''
    bodies.push(body)
    if (await behaviour(route, body)) return
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(script.post(body)),
    })
  })
  return { script, bodies }
}

/** A screen's answer: each pick on the first screen, option ids, a 1 to 5 score (also under the idea), or the closing note. */
type Reply = Record<string, string> | string[] | number | { notes: string }
type Walk = [id: string, reply: Reply, other?: string][]

const onScreen = (page: Page, id: string) => page.locator(`form.question:has([id="${id}-title"])`)
const row = (page: Page, id: string) => page.locator('.option__row', { has: page.locator(`input[value="${id}"]`) })
const chip = (page: Page, name: string, id: string) => page.locator('label', { has: page.locator(`input[name="${name}"][value="${id}"]`) })
const submit = (page: Page) => page.locator('button[type=submit]')
const doneHeading = (page: Page) => page.locator('.done__title')

async function start(page: Page, lang = 'en') {
  await page.goto(`/?lang=${lang}`)
  await page.locator('.cover .button--primary').click()
}

/** Taps are ignored for 300ms after a screen appears, and auto-advance takes 280ms before that. */
const settle = (page: Page) => page.waitForTimeout(650)

/**
 * Answers each screen in turn, checking it is the one expected. Once the role is known, the
 * progress line must show exactly as many steps as this walk has. Send waits 900ms after arriving.
 */
async function walk(page: Page, steps: Walk, total?: number) {
  for (const [index, [id, reply, other]] of steps.entries()) {
    const screen = screenById[id]
    await expect(onScreen(page, id)).toBeVisible()
    if (total && index >= 2) await expect(page.locator('.track li')).toHaveCount(total)
    await settle(page)
    if (screen.kind === 'final') {
      await page.locator('textarea').fill((reply as { notes: string }).notes)
      await page.waitForTimeout(300)
      await submit(page).click()
    } else if (screen.kind === 'pair') {
      for (const [name, value] of Object.entries(reply as Record<string, string>)) await chip(page, name, value).click()
    } else if (screen.kind === 'info' || screen.kind === 'scale') {
      await page.locator('.scale__point').nth((reply as number) - 1).click()
    } else {
      for (const choice of reply as string[]) await row(page, choice).click()
      if (other !== undefined) await page.locator('.field--other').fill(other)
      const movesOn = screen.kind === 'single' && !(reply as string[]).includes(OTHER_ID)
      if (!movesOn) await submit(page).click()
    }
  }
}

/** What the sheet should hold for each answer, read from the definition rather than restated. */
function expectedRow(steps: Walk) {
  const expected: Record<string, unknown> = {}
  const label = (id: string, choice: string) => {
    const q = questionById[id]
    if (q.kind !== 'single' && q.kind !== 'multi') throw new Error(id)
    return choice === OTHER_ID ? OTHER_LABEL.en : q.options.find((o) => o.id === choice)!.label.en
  }
  for (const [id, reply, other] of steps) {
    const screen = screenById[id]
    if (screen.kind === 'info') expected[screen.scale.column] = reply
    else if (screen.kind === 'pair') for (const [part, choice] of Object.entries(reply as Record<string, string>)) expected[questionById[part].column] = label(part, choice)
    else if (screen.kind === 'final') expected[screen.column] = (reply as { notes: string }).notes
    else if (screen.kind === 'scale') expected[screen.column] = reply
    else {
      expected[screen.column] = (reply as string[]).map((choice) => label(id, choice)).join('; ')
      if (screen.allowOther) expected[`${screen.column} (other)`] = other ?? ''
    }
  }
  return expected
}

/** One walk per track. The visitor walk goes through a real redirect, as Apps Script answers. */
const BRANCHES: { name: string; lang: string; track: string; steps: Walk; viaRedirect?: boolean; invite: 'join' | 'share' | 'none'; crew?: boolean }[] = [
  {
    name: 'a visitor from Dubai, leaving Other empty',
    lang: 'en',
    track: 'Visitor',
    viaRedirect: true,
    invite: 'join',
    steps: [
      ['about', { q1: 'dubai', q2: '21-30', q2_gender: 'female' }],
      ['q3', ['no']],
      ['q4_trips', ['once-festival']],
      ['q5_again', ['distance', OTHER_ID]],
      ['idea', 4],
      ['q6_challenges', ['camel', 'stars']],
      ['q8_team', ['yes']],
      ['q9_trips', ['2']],
      ['q9_spend', ['51-100']],
      ['q10', { notes: '' }],
    ],
  },
  {
    name: 'a young person in Al Dhafra, in Arabic',
    lang: 'ar',
    track: 'Local youth',
    invite: 'join',
    crew: true,
    steps: [
      ['about', { q1: 'al-dhafra', q2: '16-20', q2_gender: 'male' }],
      ['q3', ['no']],
      ['q4_local', ['attended', 'worked']],
      ['q5_paid', ['yes']],
      ['idea', 3],
      ['q6_challenges', ['camel', 'stars']],
      ['q7_crew', ['maybe']],
      ['q7_conditions', ['clear-pay', OTHER_ID], 'نقل من البيت'],
      ['q8_team', ['maybe']],
      ['q9_spend', ['1-50']],
      ['q10', { notes: '' }],
    ],
  },
  {
    name: 'an adult in Al Dhafra',
    lang: 'en',
    track: 'Local adult',
    invite: 'join',
    steps: [
      ['about', { q1: 'al-dhafra', q2: '46-plus', q2_gender: 'female' }],
      ['q3', ['no']],
      ['q4_local', ['none']],
      ['idea', 2],
      ['q6_challenges', ['camel', 'stars']],
      ['q7_roles', ['judge-teach', 'host']],
      ['q8_team', ['watch']],
      ['q9_spend', ['over-200']],
      ['q10', { notes: '' }],
    ],
  },
  {
    name: 'a seller from Sharjah, in Arabic',
    lang: 'ar',
    track: 'Seller',
    invite: 'join',
    steps: [
      ['about', { q1: 'sharjah', q2: '31-45', q2_gender: 'male' }],
      ['q3', ['decides']],
      ['q4_sold', ['stall']],
      ['q5_repeat', ['few']],
      ['q5_find', ['whatsapp', OTHER_ID], 'إنستغرام'],
      ['idea', 5],
      ['q6_challenges', ['camel', 'stars']],
      ['q7_stall', 4],
      ['q9_spend', ['101-200']],
      ['q10', { notes: '' }],
    ],
  },
  {
    name: 'someone abroad',
    lang: 'en',
    track: 'From abroad',
    invite: 'share',
    steps: [
      ['about', { q1: 'outside-uae', q2: '31-45', q2_gender: 'female' }],
      ['q4_trips', ['none']],
      ['q5_first', ['weather']],
      ['idea', 3],
      ['q6_challenges', ['camel', 'stars']],
      ['q9_trips', ['0']],
      ['q9_spend', ['0']],
      ['q10', { notes: '' }],
    ],
  },
  {
    name: 'someone under 16',
    lang: 'en',
    track: 'Under 16',
    invite: 'none',
    steps: [
      ['about', { q1: 'dubai', q2: UNDER_16, q2_gender: 'male' }],
      ['q4_trips', ['two-three']],
      ['idea', 5],
      ['q6_challenges', ['camel', 'stars']],
      ['q9_family', ['1']],
      ['q10', { notes: '' }],
    ],
  },
]

for (const branch of BRANCHES) {
  test(`${branch.name} reaches the sheet with only their own questions`, async ({ page, browserName }) => {
    // Unique per run, so the redirect server's shared sheet can be searched for this row.
    const notes = `${branch.track} from ${browserName}`
    const steps: Walk = [...branch.steps.slice(0, -1), ['q10', { notes }]]
    const local = branch.viaRedirect ? undefined : await backend(page)
    await start(page, branch.lang)
    await expect(page.locator('html')).toHaveAttribute('dir', branch.lang === 'ar' ? 'rtl' : 'ltr')
    await walk(page, steps, steps.length)
    await expect(doneHeading(page)).toBeVisible()
    // The application link says only where the visit came from. Under-16s get nothing, people abroad only the share link.
    // Al Dhafra residents aged 16 to 30 also get the youth crew.
    if (branch.invite === 'join' && JOIN_URL) {
      await expect(page.locator(`.done a[href="${JOIN_URL}"]`)).toHaveCount(1)
      await expect(page.locator('.done a')).toHaveCount(branch.crew && CREW_URL ? 2 : 1)
      if (branch.crew && CREW_URL) await expect(page.locator(`.done a[href="${CREW_URL}"]`)).toHaveCount(1)
    } else if (branch.invite === 'none') await expect(page.locator('.done a, .done .link-button')).toHaveCount(0)
    else await expect(page.locator('.done a')).toHaveCount(0)
    if (branch.invite !== 'none') await expect(page.locator('.done .link-button')).toHaveCount(1)

    const rows: Record<string, unknown>[] = local ? local.script.table('Responses') : await (await fetch(`${EXEC_ORIGIN}/rows`)).json()
    const mine = rows.filter((r) => r[questionById.q10.column] === notes)
    expect(mine).toHaveLength(1)
    const [stored] = mine
    expect(stored).toMatchObject({ Language: branch.lang, Track: branch.track, ...expectedRow(steps) })
    // A test answers faster than a person, which is the one thing worth flagging here.
    expect(String(stored.Flags).replace('very-fast', '').trim()).toBe('')
    const asked = new Set(Object.keys(expectedRow(steps)))
    for (const q of questions) if (!asked.has(q.column)) expect(stored[q.column]).toBe('')
  })
}

test('Back keeps answers, editing the first screen stays put, and a new branch drops the old answers', async ({ page }) => {
  const { script } = await backend(page)
  await start(page)
  await walk(page, BRANCHES[0].steps.slice(0, 3))
  await expect(onScreen(page, 'q5_again')).toBeVisible()
  for (const id of ['q4_trips', 'q3', 'about']) {
    await settle(page)
    await page.locator('.button--ghost').click()
    await expect(onScreen(page, id)).toBeVisible()
  }
  await expect(chip(page, 'q1', 'dubai')).toHaveAttribute('data-chosen', 'true')
  await settle(page)
  await chip(page, 'q1', 'al-dhafra').click()
  await page.waitForTimeout(600)
  await expect(onScreen(page, 'about')).toBeVisible()
  await submit(page).click()
  await walk(page, BRANCHES[1].steps.slice(1))
  await expect(doneHeading(page)).toBeVisible()
  const [stored] = script.table('Responses')
  expect(stored.Track).toBe('Local youth')
  expect(stored[questionById.q4_trips.column]).toBe('')
  expect(stored[questionById.q4_local.column]).not.toBe('')
})

test('a failed send keeps the answers, retries cleanly and stores once', async ({ page }) => {
  let failing = true
  const { script, bodies } = await backend(page, async (route) => {
    if (!failing) return false
    await route.abort()
    return true
  })
  await start(page)
  await walk(page, [...BRANCHES[0].steps.slice(0, -1), ['q10', { notes: 'Keep me' }]])
  await expect(page.locator('.actions__title')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('textarea')).toHaveValue('Keep me')
  failing = false
  await submit(page).click()
  await expect(doneHeading(page)).toBeVisible()
  expect(script.table('Responses')).toHaveLength(1)
  expect(bodies.length).toBeGreaterThan(1)
})

test('double tapping send stores one response', async ({ page }) => {
  const { script, bodies } = await backend(page)
  await start(page)
  await walk(page, BRANCHES[0].steps.slice(0, -1))
  await expect(page.locator('textarea')).toBeVisible()
  await page.waitForTimeout(950)
  await submit(page).dblclick()
  await expect(doneHeading(page)).toBeVisible()
  expect(bodies).toHaveLength(1)
  expect(script.table('Responses')).toHaveLength(1)
})

test.describe('chromium only', () => {
  test.skip(({ browserName }) => browserName !== 'chromium')

  test('the whole survey works without a mouse', async ({ page }) => {
    const { script } = await backend(page)
    await page.goto('/?lang=en')
    const key = async (name: string) => {
      await page.waitForTimeout(320)
      await page.keyboard.press(name)
    }
    await page.locator('.cover .button--primary').focus()
    await page.keyboard.press('Enter')
    await expect(onScreen(page, 'about')).toBeVisible()
    // Into the places, along past Abu Dhabi to Dubai, then into the ages and along to 46+.
    await key('Tab')
    for (const _ of [1, 2]) await key('ArrowRight')
    await key('Tab')
    for (const _ of [1, 2, 3, 4]) await key('ArrowRight')
    await key('Tab')
    await key('ArrowRight')
    await key('Enter')
    await expect(onScreen(page, 'q3')).toBeVisible()
    await key('3')
    await expect(onScreen(page, 'q4_trips')).toBeVisible()
    await key('1')
    await expect(onScreen(page, 'q5_first')).toBeVisible()
    await key('1')
    await key('Enter')
    await expect(onScreen(page, 'idea')).toBeVisible()
    await key('2')
    await expect(onScreen(page, 'q6_challenges')).toBeVisible()
    await key('1')
    await key('Enter')
    await expect(onScreen(page, 'q8_team')).toBeVisible()
    await key('2')
    await expect(onScreen(page, 'q9_trips')).toBeVisible()
    await key('1')
    await expect(onScreen(page, 'q9_spend')).toBeVisible()
    await key('2')
    await expect(page.locator('textarea')).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.type('From the keyboard')
    await page.waitForTimeout(950)
    await page.keyboard.press('Control+Enter')
    await expect(doneHeading(page)).toBeVisible()
    expect(script.table('Responses')[0]).toMatchObject({
      Track: 'Visitor',
      [questionById.q1.column]: 'Dubai',
      [questionById.q2.column]: '46+',
      [questionById.q2_gender.column]: 'Female',
      [questionById.q9_spend.column]: 'AED 1–50',
      [questionById.q10.column]: 'From the keyboard',
    })
  })

  // Once, in Arabic, where right to left adds its own risks.
  test('axe finds nothing on any kind of screen', async ({ page }) => {
    await backend(page)
    const scan = async () => {
      await page.waitForTimeout(450)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([])
    }
    const steps = BRANCHES[1].steps
    await page.goto('/?lang=ar')
    await page.locator('.cover').waitFor()
    await scan()
    await page.locator('.cover .button--primary').click()
    await scan()
    await walk(page, steps.slice(0, 4))
    await expect(onScreen(page, 'idea')).toBeVisible()
    await scan()
    await walk(page, steps.slice(4, 7))
    await settle(page)
    await row(page, 'clear-pay').click()
    await row(page, OTHER_ID).click()
    await scan()
    await submit(page).click()
    await walk(page, steps.slice(8, 10))
    await expect(page.locator('textarea')).toBeVisible()
    await scan()
    await walk(page, steps.slice(10))
    await expect(doneHeading(page)).toBeVisible()
    await scan()
  })
})
