// Builds apps-script/Code.gs from the survey definition, so the sheet can't drift from the site.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { ALWAYS_ASKED, OTHER_ID, OTHER_LABEL, SCHEMA_VERSION, questions } from '../src/survey/definition'

const schema = questions.map((q) => {
  const shared = { id: q.id, kind: q.kind, column: q.column }
  switch (q.kind) {
    case 'scale':
      return { ...shared, min: q.min, max: q.max }
    case 'final':
      return shared
    default: {
      const options = Object.fromEntries(q.options.map((o) => [o.id, o.label.en]))
      if (q.allowOther) options[OTHER_ID] = OTHER_LABEL.en
      const max = q.kind === 'multi' ? q.max : 1
      return { ...shared, allowOther: Boolean(q.allowOther), max, options }
    }
  }
})

const template = readFileSync('apps-script/template.gs', 'utf8')
const questionsJson = JSON.stringify(schema, null, 2)

// Comes from the content, so any real change gets a new version on its own.
const facts = JSON.stringify({ SCHEMA_VERSION, ALWAYS_ASKED })
const version = createHash('sha256').update(template).update(questionsJson).update(facts).digest('hex').slice(0, 8)

// Function replacements, because a replacement string would treat "$" in a label as a pattern.
const output = template
  .replace('__SCRIPT_VERSION__', () => version)
  .replace('__SCHEMA_VERSION__', () => String(SCHEMA_VERSION))
  .replace('__ALWAYS_ASKED__', () => JSON.stringify(ALWAYS_ASKED))
  .replace('__QUESTIONS__', () => questionsJson)

writeFileSync('apps-script/Code.gs', output)
console.log(`apps-script/Code.gs written (version ${version})`)
