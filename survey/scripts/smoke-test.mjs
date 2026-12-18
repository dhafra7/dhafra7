// Checks a real Apps Script deployment: it's the version in this repo, it stores a response, and
// it recognises a repeat.
// Usage: npm run smoke -- https://script.google.com/macros/s/.../exec
import { readFileSync } from 'node:fs'

/** Longer than a cold start plus the script's 15 second lock wait. */
const WAIT_MS = 90_000
const SERVICE = 'dhafra7-survey'
const FIX_ACCESS =
  'In Apps Script, press Deploy > Manage deployments, then the pencil. Set Who has access to Anyone\n' +
  '(not "Anyone with Google account"), then press Deploy. If you can\'t change it there, repeat\n' +
  'step 5 of "First-time setup" in apps-script/README.md and use the new URL.'
const FIX_URL = 'Copy the Web app URL again from Deploy > Manage deployments in Apps Script. It ends in /exec.'

const fail = (...lines) => {
  console.error(`\nFailed. ${lines.join('\n')}`)
  process.exit(1)
}

const args = process.argv.slice(2)
const url = args.find((arg) => arg && !arg.startsWith('--'))

if (url?.endsWith('/dev')) fail('That is the test URL, which only works when signed in.', FIX_URL)
if (!url?.endsWith('/exec')) fail('Pass the web app URL that ends in /exec.', 'npm run smoke -- <your /exec URL>')

/** Why a reply wasn't the script's JSON, and what to do about it. */
function explain(reply, text) {
  const host = new URL(reply.url || url).hostname
  const title = /<title[^>]*>([^<]*)/i.exec(text)?.[1].trim()
  if (host === 'accounts.google.com' || /sign[- ]in/i.test(title)) {
    return ['Google asked for a sign-in, so "Who has access" isn\'t set to Anyone.', FIX_ACCESS]
  }
  if (reply.status === 404) return [`Nothing was found at that URL (HTTP 404 from ${host}).`, FIX_URL]
  const seen = `HTTP ${reply.status} from ${host}${title ? `, titled "${title}"` : ''}`
  return [
    `That URL replied with a page, not the script's data (${seen}).`,
    'Check the URL first.',
    FIX_URL,
    'If the URL is right, check the access setting.',
    FIX_ACCESS,
  ]
}

/** One request to the web app. Exits with what to fix unless the reply is a JSON object. */
async function ask(options) {
  let reply
  let text
  try {
    reply = await fetch(url, { ...options, redirect: 'follow', signal: AbortSignal.timeout(WAIT_MS) })
    text = await reply.text()
  } catch (error) {
    fail(`Could not reach ${url}: ${error.cause?.message ?? error.message}.`, 'Check your connection.', FIX_URL)
  }
  try {
    const data = JSON.parse(text)
    if (data && typeof data === 'object') return data
  } catch {
    // Not JSON, which is explained below.
  }
  fail(...explain(reply, text))
}

function versionInThisRepo() {
  try {
    const code = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8')
    return /const SCRIPT_VERSION = '([^']+)'/.exec(code)[1]
  } catch {
    fail('Could not read SCRIPT_VERSION from apps-script/Code.gs. Run npm run gen:script.')
  }
}

const SCRIPT_ERRORS = {
  busy: 'The script was busy. Wait a minute and run this again.',
  server:
    'The script hit an error. In Apps Script, open Executions and read the latest failure.\n' +
    'If it says "Run setup from the script editor first", run setup once.',
}

const stamp = Date.now()

const response = {
  schemaVersion: 1,
  appVersion: 'smoke-test',
  responseId: `smoke-test-${stamp}`,
  language: 'en',
  durationSeconds: 60,
  trap: '',
  answers: {
    q1: { choices: ['dubai'], other: '' },
    q2: { choices: ['46-plus'], other: '' },
    q2_gender: { choices: ['male'], other: '' },
    q3: { choices: ['no'], other: '' },
    q4_trips: { choices: ['once-festival'], other: '' },
    q5_again: { choices: ['distance'], other: '' },
    q6: { choices: ['3'], other: '' },
    q8_team: { choices: ['maybe'], other: '' },
    q9_trips: { choices: ['1'], other: '' },
    q9_spend: { choices: ['1-50'], other: '' },
  },
  notes: '3/5',
}

const send = async () => {
  const reply = await ask({
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(response),
  })
  if (!reply.ok) fail(SCRIPT_ERRORS[reply.error] ?? `The script refused the response: ${reply.error}.`)
  return reply
}

const health = await ask({})
if (health.service !== SERVICE) {
  fail("That URL answers, but it isn't this survey's script.", FIX_URL)
}

const expected = versionInThisRepo()
if (health.version !== expected) {
  fail(
    `The live script is version ${health.version}, but apps-script/Code.gs is version ${expected}.`,
    'Follow "Uploading a new version" in apps-script/README.md. Saving alone changes nothing.',
  )
}
console.log('Live version matches this repo:', health.version)

const first = await send()
const second = await send()
if (first.duplicate || !second.duplicate) {
  fail(
    'Expected the first send to store and the second to be recognised as a repeat.',
    "Open the Responses sheet. If there are two rows, don't share the link.",
  )
}

console.log('\nPassed. Now check the Responses sheet: one new row, with 3/5 in Q10 Notes, then delete it.')
