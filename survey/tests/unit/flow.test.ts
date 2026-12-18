import { describe, expect, it } from 'vitest'
import { ALWAYS_ASKED, OTHER_ID, UNDER_16, questionById, questions, screenById } from '../../src/survey/definition'
import {
  emptyResponses,
  nextStep,
  pathFor,
  plannedLength,
  problemWith,
  questionsOnPath,
  toggled,
  type Responses,
} from '../../src/survey/flow'
import { buildPayload, sameContent } from '../../src/survey/payload'
import { seededShuffle } from '../../src/lib/shuffle'

const meta = { appVersion: '1', responseId: 'abcdefgh', language: 'ar', durationSeconds: 90, trap: '' } as const

/** Gender sits on the first screen with age, so whoever gives an age gives it too. */
const answered = (entries: Record<string, string[]>, extra: Partial<Responses> = {}): Responses => ({
  ...emptyResponses(),
  ...extra,
  answers: Object.fromEntries(
    Object.entries(entries.q2 ? { q2_gender: ['female'], ...entries } : entries).map(([id, choices]) => [id, { choices, other: '' }]),
  ),
})

describe('branching', () => {
  it.each([
    ['visitor', { q1: ['dubai'], q2: ['21-30'], q3: ['no'] }, ['q3', 'q4_trips', 'q5_again', 'idea', 'q6_challenges', 'q8_team', 'q9_trips', 'q9_spend']],
    ['local youth', { q1: ['al-dhafra'], q2: ['16-20'], q3: ['no'] }, ['q3', 'q4_local', 'q5_paid', 'idea', 'q6_challenges', 'q7_crew', 'q7_conditions', 'q8_team', 'q9_spend']],
    ['local adult', { q1: ['al-dhafra'], q2: ['46-plus'], q3: ['no'] }, ['q3', 'q4_local', 'idea', 'q6_challenges', 'q7_roles', 'q8_team', 'q9_spend']],
    ['seller outside Al Dhafra', { q1: ['sharjah'], q2: ['21-30'], q3: ['helps'] }, ['q3', 'q4_sold', 'q5_repeat', 'q5_find', 'idea', 'q6_challenges', 'q7_stall', 'q9_spend']],
    ['abroad', { q1: ['outside-uae'], q2: ['31-45'] }, ['q4_trips', 'q5_again', 'idea', 'q6_challenges', 'q9_trips', 'q9_spend']],
    ['under 16', { q1: ['dubai'], q2: [UNDER_16] }, ['q4_trips', 'idea', 'q6_challenges', 'q9_family']],
    ['under 16 in Al Dhafra', { q1: ['al-dhafra'], q2: [UNDER_16] }, ['q4_local', 'idea', 'q6_challenges']],
  ])('%s gets their own set, with the idea after today\'s questions, in 11 screens or fewer', (_name, picks, own) => {
    const r = answered(picks as Record<string, string[]>)
    expect(pathFor(r)).toEqual(['about', ...own, 'q10'])
    expect(pathFor(r).length).toBeLessThanOrEqual(11)
    expect(plannedLength(r)).toBe(pathFor(r).length)
    const asked = questionsOnPath(r).map((q) => q.id)
    for (const id of ALWAYS_ASKED) expect(asked).toContain(id)
  })

  it('asks a first-timer about a first trip, and a frequent visitor nothing about barriers', () => {
    const visitor = (trips: string) => answered({ q1: ['dubai'], q2: ['46-plus'], q3: ['no'], q4_trips: [trips], q5_again: ['distance'] })
    expect(pathFor(visitor('none'))).toContain('q5_first')
    expect(pathFor(visitor('four-plus'))).not.toContain('q5_again')
    expect(Object.keys(buildPayload(visitor('four-plus'), meta).answers)).not.toContain('q5_again')
  })

  it('skips customer questions for a seller who has never sold at a festival', () => {
    const r = answered({ q1: ['al-dhafra'], q2: ['31-45'], q3: ['decides'], q4_sold: ['never'] })
    expect(pathFor(r)).not.toContain('q5_repeat')
  })

  it('reaches every question on some path, and no path is longer than the progress line first shows', () => {
    const reached = new Set<string>()
    const start = plannedLength(emptyResponses())
    for (const q1 of ['al-dhafra', 'dubai', 'outside-uae'])
      for (const q2 of [UNDER_16, '16-20', '46-plus'])
        for (const q3 of ['decides', 'no'])
          for (const q4_trips of ['none', 'two-three']) {
            const r = answered({ q1: [q1], q2: [q2], q3: [q3], q4_trips: [q4_trips] })
            questionsOnPath(r).forEach((q) => reached.add(q.id))
            expect(pathFor(r).length).toBeLessThanOrEqual(start)
          }
    expect([...reached].sort()).toEqual(questions.map((q) => q.id).sort())
  })

  it('needs both picks on the first screen before going on', () => {
    expect(problemWith(screenById.about, answered({ q1: ['dubai'] }))).toBe('required')
    expect(pathFor(answered({ q1: ['dubai'] }))).toEqual(['about'])
    const noGender = answered({ q1: ['dubai'], q2: ['16-20'] })
    delete noGender.answers.q2_gender
    expect(problemWith(screenById.about, noGender)).toBe('required')
    expect(nextStep(answered({ q1: ['dubai'], q2: ['16-20'] }), 'about')).toBe('q3')
  })

  it('recovers when the current step has fallen off the path', () => {
    const r = answered({ q1: ['dubai'], q2: ['16-20'], q3: ['no'] })
    expect(nextStep(r, 'q7_stall')).toBe('q4_trips')
  })
})

describe('validation', () => {
  it('lets "nothing" stand alone: it clears the other ticks, and another tick clears it', () => {
    const q = questionById.q7_conditions
    if (q.kind !== 'multi') throw new Error('q7_conditions')
    expect(toggled(q, ['clear-pay', OTHER_ID], 'as-described')).toEqual(['as-described'])
    expect(toggled(q, ['as-described'], 'clear-pay')).toEqual(['clear-pay'])
    expect(toggled(q, ['clear-pay'], 'clear-pay')).toEqual([])
  })

  it('needs a choice within the limit, and takes Other with or without text', () => {
    const q = questionById.q7_conditions
    expect(problemWith(q, emptyResponses())).toBe('required')
    expect(problemWith(q, answered({ q7_conditions: ['clear-pay', OTHER_ID] }))).toBeUndefined()
    expect(problemWith(q, answered({ q7_conditions: ['clear-pay', 'off-camera', 'safe-transport', OTHER_ID] }))).toBe('too-many')
  })
})

describe('payload', () => {
  it('sends only the questions on the final path, and no contact details', () => {
    const r = answered({
      q1: ['dubai'],
      q2: ['21-30'],
      q3: ['decides'],
      q4_local: ['sold'],
      q4_trips: ['none'],
      q4_sold: ['stall'],
      q5_repeat: ['few'],
      q5_find: ['whatsapp'],
      q6: ['4'],
      q7_stall: ['3'],
      q8_team: ['yes'],
    })
    const payload = buildPayload(r, meta)
    expect(Object.keys(payload.answers)).toEqual(['q1', 'q2', 'q2_gender', 'q3', 'q4_sold', 'q5_repeat', 'q5_find', 'q6', 'q7_stall'])
    expect(Object.keys(payload)).not.toContain('email')
  })

  it('withdraws Other text once Other is no longer chosen', () => {
    const r = answered({ q1: ['dubai'], q2: ['31-45'], q3: ['decides'], q4_sold: ['stall'], q5_find: ['whatsapp'] })
    r.answers.q5_find.other = 'changed my mind'
    expect(buildPayload(r, meta).answers.q5_find.other).toBe('')
  })
})

describe('what counts as a change once a send is running', () => {
  const sent = answered(
    { q1: ['dubai'], q2: ['46-plus'], q3: ['no'], q4_trips: ['none'], q5_first: ['distance'], q6: ['1'], q8_team: ['no'], q9_trips: ['0'] },
    { notes: 'Keep me' },
  )

  it('sees only edits that would change what is stored', () => {
    expect(sameContent(sent, { ...structuredClone(sent), notes: ' Keep me ' })).toBe(true)
    expect(sameContent(sent, { ...sent, answers: { ...sent.answers, q7_stall: { choices: ['5'], other: '' } } })).toBe(true)
    expect(sameContent(sent, { ...sent, notes: 'Keep me too' })).toBe(false)
    expect(sameContent(sent, { ...sent, answers: { ...sent.answers, q1: { choices: ['al-dhafra'], other: '' } } })).toBe(false)
  })
})

describe('survey definition', () => {
  it('gives every answer its own column and every option its own id, each one on screen', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    expect(new Set(questions.map((q) => q.column)).size).toBe(questions.length)
    for (const q of questions) {
      if (q.kind !== 'single' && q.kind !== 'multi') continue
      const ids = q.options.map((o) => o.id)
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids).not.toContain(OTHER_ID)
    }
  })

})

describe('shuffle', () => {
  it('keeps every option, stays put for one respondent, and varies across respondents', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f']
    expect(seededShuffle(items, 'seed')).toEqual(seededShuffle(items, 'seed'))
    expect([...seededShuffle(items, 'seed')].sort()).toEqual(items)
    const orders = new Set(Array.from({ length: 40 }, (_, i) => seededShuffle(items, `s${i}`).join('')))
    expect(orders.size).toBeGreaterThan(15)
  })
})
