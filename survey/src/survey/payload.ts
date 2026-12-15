import { OTHER_ID, SCHEMA_VERSION, type Lang } from './definition'
import { questionsOnPath, type Answer, type Responses } from './flow'

export interface Payload {
  schemaVersion: number
  appVersion: string
  responseId: string
  language: Lang
  durationSeconds: number
  /** Honeypot. Hidden from people, so a value here means a bot. */
  trap: string
  answers: Record<string, Answer>
  notes: string
}

interface Meta {
  appVersion: string
  responseId: string
  language: Lang
  durationSeconds: number
  trap: string
}

/**
 * Only answers on the final path are sent, so abandoned branches stay out of the data.
 * "Other" text goes only if Other is still chosen: unticking it withdraws what was typed.
 */
function contentOf(r: Responses) {
  const answers: Record<string, Answer> = {}
  for (const { id } of questionsOnPath(r)) {
    const a = r.answers[id]
    if (a) answers[id] = { choices: a.choices, other: a.choices.includes(OTHER_ID) ? a.other.trim() : '' }
  }
  return { answers, notes: r.notes.trim() }
}

export function buildPayload(r: Responses, meta: Meta): Payload {
  return { schemaVersion: SCHEMA_VERSION, ...meta, ...contentOf(r) }
}

/**
 * Whether two states would store the same thing. An input event can fire with nothing new in the
 * box, which still makes a new responses object, so comparing objects would see an edit there.
 */
export const sameContent = (a: Responses, b: Responses) => JSON.stringify(contentOf(a)) === JSON.stringify(contentOf(b))
