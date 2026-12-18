import { OTHER_ID, UNDER_16, questions, questionsOf, screenById, type MultiQuestion, type Question, type Screen, type Track } from './definition'

export interface Answer {
  /** Selected option ids. A scale answer is stored as its number, as a string. */
  choices: string[]
  /** Text for the "Other" option. */
  other: string
}

export interface Responses {
  answers: Record<string, Answer>
  notes: string
}

export const emptyResponses = (): Responses => ({ answers: {}, notes: '' })

const first = (r: Responses, id: string) => r.answers[id]?.choices[0]

const isUnder16 = (r: Responses) => first(r, 'q2') === UNDER_16
const isFromAbroad = (r: Responses) => first(r, 'q1') === 'outside-uae'
const livesInAlDhafra = (r: Responses) => first(r, 'q1') === 'al-dhafra'
const isYouth = (r: Responses) => first(r, 'q2') === '16-20' || first(r, 'q2') === '21-30'

/** Al Dhafra residents aged 16 to 30, who can join the youth crew on the site. */
export const fitsYouthCrew = (r: Responses) => livesInAlDhafra(r) && isYouth(r)
/** The 16 to 20 band, which holds people on both sides of 18, the age to compete. */
export const mayBeUnder18 = (r: Responses) => first(r, 'q2') === '16-20'

/**
 * Who answers which set. Under-16s and people abroad are known from the first screen. Everyone
 * else in the UAE is asked whether they sell in Al Dhafra; then where they live and their age decide.
 */
export function trackFor(r: Responses): Track | undefined {
  if (!first(r, 'q1') || !first(r, 'q2')) return undefined
  if (isUnder16(r)) return 'under16'
  if (isFromAbroad(r)) return 'abroad'
  const sells = first(r, 'q3')
  if (!sells) return undefined
  if (sells !== 'no') return 'seller'
  if (!livesInAlDhafra(r)) return 'visitor'
  return isYouth(r) ? 'local-youth' : 'local-adult'
}

/** Barriers for someone who travels there: none if they already go often, and a first trip is its own question. */
function barriers(r: Responses): string[] {
  const trips = first(r, 'q4_trips')
  if (trips === 'four-plus') return []
  return [trips === 'none' ? 'q5_first' : 'q5_again']
}

/** Each set's screens after the first questions, in order. The idea, then the challenges question, always come after today's questions. */
function setFor(track: Track, r: Responses): string[] {
  switch (track) {
    case 'under16':
      return livesInAlDhafra(r) ? ['q4_local', 'idea', 'q6_challenges'] : ['q4_trips', 'idea', 'q6_challenges', 'q9_family']
    case 'abroad':
      return ['q4_trips', ...barriers(r), 'idea', 'q6_challenges', 'q9_trips']
    case 'visitor':
      return ['q4_trips', ...barriers(r), 'idea', 'q6_challenges', 'q8_team', 'q9_trips']
    case 'local-youth':
      return ['q4_local', 'q5_paid', 'idea', 'q6_challenges', 'q7_crew', 'q7_conditions', 'q8_team']
    case 'local-adult':
      return ['q4_local', 'idea', 'q6_challenges', 'q7_roles', 'q8_team']
    case 'seller': {
      const sold = first(r, 'q4_sold') !== 'never'
      return ['q4_sold', ...(sold ? ['q5_repeat', 'q5_find'] : []), 'idea', 'q6_challenges', 'q7_stall']
    }
  }
}

/**
 * The screens this respondent will see, given their answers so far. The list stops at the
 * first branch point that has not been answered: the first screen, then the selling question.
 */
export function pathFor(r: Responses): string[] {
  const path = ['about']
  if (problemWith(screenById.about, r)) return path
  const asksSelling = !isUnder16(r) && !isFromAbroad(r)
  if (asksSelling) path.push('q3')
  const track = trackFor(r)
  if (!track) return path
  const spend = track === 'under16' ? [] : ['q9_spend']
  return [...path, ...setFor(track, r), ...spend, 'q10']
}

/** The longest any path can still turn out, for a progress line that never runs past its end. */
export function plannedLength(r: Responses): number {
  if (trackFor(r)) return pathFor(r).length
  const answer = (id: string, choice: string) => (first(r, id) ? {} : { [id]: { choices: [choice], other: '' } })
  let longest = 0
  for (const where of ['al-dhafra', 'dubai'])
    for (const age of ['21-30', '46-plus'])
      for (const sells of ['decides', 'no']) {
        const guess = { ...r, answers: { ...r.answers, ...answer('q1', where), ...answer('q2', age), ...answer('q2_gender', 'male'), ...answer('q3', sells) } }
        longest = Math.max(longest, pathFor(guess).length)
      }
  return longest
}

/** Where a respondent goes from this step: the next screen on their path. */
export function nextStep(r: Responses, current: string): string | undefined {
  const path = pathFor(r)
  const index = path.indexOf(current)
  return index === -1 ? firstIncomplete(r) : path[index + 1]
}

/**
 * The ticks after tapping one option of a multi-choice question. An exclusive option ("nothing",
 * "not interested") stands alone: picking it clears the rest, and picking anything else clears it.
 */
export function toggled(q: MultiQuestion, current: string[], id: string): string[] {
  if (current.includes(id)) return current.filter((c) => c !== id)
  const exclusive = new Set(q.options.filter((o) => o.exclusive).map((o) => o.id))
  if (exclusive.has(id)) return [id]
  return [...current.filter((c) => !exclusive.has(c)), id]
}

export type Problem = 'required' | 'too-many'

/**
 * The first thing stopping this screen from being complete, if any. Text for "Other" is
 * welcome but never required, so nobody is held in a text box on a phone. The idea screen
 * and the closing note ask for nothing.
 */
export function problemWith(screen: Screen, r: Responses): Problem | undefined {
  for (const q of questionsOf(screen)) {
    if (q.kind === 'final') continue
    const a = r.answers[q.id]
    if (!a || a.choices.length === 0) return 'required'
    if (q.kind === 'multi' && a.choices.length > q.max) return 'too-many'
  }
}

/**
 * Everything on the respondent's current path is complete. Answers left over
 * from a branch they backed out of are not counted.
 */
export function firstIncomplete(r: Responses): string | undefined {
  return pathFor(r).find((id) => problemWith(screenById[id], r))
}

/** The questions on the respondent's path, in order, so only these are ever sent. */
export const questionsOnPath = (r: Responses): Question[] => pathFor(r).flatMap((id) => questionsOf(screenById[id]))

const validChoices = (q: Question, choices: string[]): string[] => {
  if (q.kind === 'final') return []
  if (q.kind === 'scale') {
    const score = Number(choices[0])
    return Number.isInteger(score) && score >= q.min && score <= q.max ? [String(score)] : []
  }
  const known = new Set(q.options.map((o) => o.id))
  if (q.allowOther) known.add(OTHER_ID)
  const valid = choices.filter((id) => known.has(id))
  return q.kind === 'multi' ? valid : valid.slice(0, 1)
}

/** Drops anything a saved draft holds that this version of the survey doesn't recognise. */
export function repairResponses(r: Responses): Responses {
  const answers: Record<string, Answer> = {}
  for (const q of questions) {
    const a = r.answers[q.id]
    if (!a) continue
    const choices = validChoices(q, a.choices)
    if (choices.length) answers[q.id] = { choices, other: a.other }
  }
  return { ...r, answers }
}
