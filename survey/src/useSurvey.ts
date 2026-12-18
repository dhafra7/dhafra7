import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { OTHER_ID, screenById, screens, type Lang } from './survey/definition'
import { emptyResponses, firstIncomplete, fitsYouthCrew, mayBeUnder18, nextStep, pathFor, plannedLength, repairResponses, trackFor, type Answer, type Responses } from './survey/flow'
import { buildPayload, sameContent } from './survey/payload'
import * as storage from './lib/storage'
import { isPreview, send, type SendFailure, type SendResult } from './lib/submit'

const DRAFT_KEY = 'dhafra7-survey/draft/v1'
const SENT_KEY = 'dhafra7-survey/sent/v1'
const DRAFT_LIFETIME_MS = 14 * 24 * 60 * 60 * 1000
const RETRY_WHILE_FAILED_MS = 15_000

export type Step = 'cover' | 'done' | (string & {})

interface Draft {
  step: Step
  responses: Responses
  responseId: string
  seed: string
  startedAt: number
  savedAt: number
}

export type Direction = 'forward' | 'back'

const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`

const isAnswer = (value: unknown) => {
  const a = value as Answer | null
  return Boolean(a) && Array.isArray(a?.choices) && a!.choices.every((c) => typeof c === 'string') && typeof a?.other === 'string'
}

/** A draft from an older build, or a damaged one, must never take the survey down. */
function isUsableDraft(draft: Draft | undefined): draft is Draft {
  if (!draft || typeof draft !== 'object' || typeof draft.savedAt !== 'number') return false
  const known = draft.step === 'cover' || Object.prototype.hasOwnProperty.call(screenById, draft.step)
  if (!known) return false
  if (typeof draft.responseId !== 'string' || typeof draft.seed !== 'string' || typeof draft.startedAt !== 'number') return false
  const r = draft.responses
  if (!r || typeof r !== 'object' || typeof r.notes !== 'string') return false
  if (!r.answers || typeof r.answers !== 'object') return false
  return Object.values(r.answers).every(isAnswer)
}

function loadDraft(): Draft | undefined {
  const draft = storage.read<Draft>(DRAFT_KEY)
  if (!isUsableDraft(draft) || Date.now() - draft.savedAt >= DRAFT_LIFETIME_MS) return undefined
  const responses = repairResponses(draft.responses)
  const onPath = trailFor(responses).includes(draft.step)
  return { ...draft, responses, step: onPath ? draft.step : (firstIncomplete(responses) ?? 'cover') }
}

/** Every step this respondent can stand on, in order, from the cover to where their answers lead. */
const trailFor = (r: Responses): Step[] => ['cover', ...pathFor(r)]

/**
 * What the end screen offers: nothing for under-16s, only the share link for people abroad, and a
 * team application for the rest. Teams take 18 and over, so the 16 to 20 band is asked to check
 * its age first ('join-18'). Al Dhafra residents aged 16 to 30 also get the youth crew.
 */
export type Invite = 'none' | 'share' | 'join' | 'join-18'
const inviteFor = (r: Responses): Invite => {
  const track = trackFor(r)
  return track === 'under16' ? 'none' : track === 'abroad' ? 'share' : mayBeUnder18(r) ? 'join-18' : 'join'
}

const rank = (step: Step) =>
  step === 'cover' ? -1 : step === 'done' ? 99 : screens.findIndex((s) => s.id === step)

const preferredLang = (): Lang => (document.documentElement.lang === 'ar' ? 'ar' : 'en')

export function useSurvey() {
  const initial = useMemo(() => {
    const sent = storage.read<unknown>(SENT_KEY) !== undefined
    const draft = sent ? undefined : loadDraft()
    return { sent, draft }
  }, [])

  const [lang, setLangState] = useState<Lang>(preferredLang)
  const [step, setStep] = useState<Step>(initial.sent ? 'done' : (initial.draft?.step ?? 'cover'))
  const [responses, setResponses] = useState<Responses>(initial.draft?.responses ?? emptyResponses())
  const [direction, setDirection] = useState<Direction>('forward')
  const [alreadySent, setAlreadySent] = useState(initial.sent)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState<SendFailure>()
  /** Send found a question unfinished and came back to it, so that question has to say why. */
  const [sentBack, setSentBack] = useState(false)

  const identity = useRef({
    responseId: initial.draft?.responseId ?? newId(),
    seed: initial.draft?.seed ?? newId(),
    startedAt: initial.draft?.startedAt ?? Date.now(),
  })
  /** Set once a send starts. A ref, so a double tap can't slip in before the next render. */
  const inFlight = useRef(false)
  /** A resend nobody is waiting on, so nothing on screen changes for it and Back still works. */
  const quiet = useRef(false)
  /** Try again pressed during a quiet resend. It goes as soon as that attempt is over. */
  const tapped = useRef<{ current: Responses; honeypot: string }>(undefined)
  const honeypotRef = useRef('')
  const stepRef = useRef(step)
  stepRef.current = step
  const responsesRef = useRef(responses)
  responsesRef.current = responses
  /** What the respondent last chose to send. A resend repeats this, never the live boxes. */
  const chosen = useRef(responses)

  /** Any edit replaces the responses object, so even an edit undone by hand still waits for a tap. */
  const mayResend = useCallback(
    () => screenById[stepRef.current]?.kind === 'final' && responsesRef.current === chosen.current,
    [],
  )

  const moveTo = useCallback((target: Step, how: 'push' | 'replace' | 'none' = 'push') => {
    setDirection(rank(target) >= rank(stepRef.current) ? 'forward' : 'back')
    setStep(target)
    setSendError(undefined)
    setSentBack(false)
    window.scrollTo({ top: 0 })
    const url = location.pathname + location.search
    if (how === 'push') history.pushState({ step: target }, '', url)
    if (how === 'replace') history.replaceState({ step: target }, '', url)
  }, [])

  useEffect(() => {
    const url = location.pathname + location.search
    const trail = trailFor(responsesRef.current)
    const here = trail.indexOf(stepRef.current)
    if (history.state?.step === stepRef.current || here < 1) {
      history.replaceState({ step: stepRef.current }, '', url)
    } else {
      // A draft reopened in a new tab has no history, so Back would leave the survey. Rebuild it.
      history.replaceState({ step: 'cover' }, '', url)
      for (const step of trail.slice(1, here + 1)) history.pushState({ step }, '', url)
    }

    const onPop = (event: PopStateEvent) => {
      // A sent response stays sent, whatever the browser's Back does.
      if (stepRef.current === 'done') return
      // The browser has already moved and can't be stopped, so put the last question back on top.
      if (inFlight.current && !quiet.current) {
        history.pushState({ step: stepRef.current }, '', location.pathname + location.search)
        return
      }
      const target = (event.state?.step as Step | undefined) ?? 'cover'
      const onPath = trailFor(responsesRef.current).includes(target)
      // Forward can land on a branch the respondent has since changed away from.
      if (onPath) moveTo(target, 'none')
      else moveTo(firstIncomplete(responsesRef.current) ?? 'about', 'replace')
    }
    const onStorage = (event: StorageEvent) => {
      // Sent from another tab: stop this one from saving the draft again.
      if (event.key !== SENT_KEY || !event.newValue) return
      setAlreadySent(true)
      moveTo('done', 'replace')
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('storage', onStorage)
    }
  }, [moveTo])

  // Saved during commit, so reloading the instant a step appears can't lose the last answer.
  useLayoutEffect(() => {
    if (step === 'done') return
    const { responseId, seed, startedAt } = identity.current
    storage.write(DRAFT_KEY, { step, responses, responseId, seed, startedAt, savedAt: Date.now() } satisfies Draft)
  }, [step, responses])

  // Before paint, so a switch never shows one frame of Arabic laid out left to right.
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('dhafra7-survey/lang', lang)
    } catch {
      /* Falls back to detection on the next visit. */
    }
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    const url = new URL(location.href)
    url.searchParams.set('lang', next)
    history.replaceState(history.state, '', url)
  }, [])

  const setChoice = useCallback((id: string, choices: string[]) => {
    setResponses((r) => ({
      ...r,
      answers: { ...r.answers, [id]: { other: r.answers[id]?.other ?? '', choices } },
    }))
  }, [])

  const setOther = useCallback((id: string, other: string) => {
    setResponses((r) => ({
      ...r,
      answers: { ...r.answers, [id]: { choices: r.answers[id]?.choices ?? [OTHER_ID], other } },
    }))
  }, [])

  const setNotes = useCallback((notes: string) => {
    setResponses((r) => ({ ...r, notes }))
  }, [])

  const start = useCallback(() => {
    if (!Object.keys(responsesRef.current.answers).length) identity.current.startedAt = Date.now()
    moveTo('about')
  }, [moveTo])

  /** Takes the responses to read from, so auto-advance doesn't depend on a pending render. */
  const advance = useCallback(
    (from: string, current: Responses) => {
      const target = nextStep(current, from)
      if (target) moveTo(target)
    },
    [moveTo],
  )

  const goBack = useCallback(() => history.back(), [])

  const reset = useCallback(() => {
    storage.remove(DRAFT_KEY)
    storage.remove(SENT_KEY)
    identity.current = { responseId: newId(), seed: newId(), startedAt: Date.now() }
    setResponses(emptyResponses())
    setAlreadySent(false)
    setSendError(undefined)
    moveTo('cover', 'replace')
  }, [moveTo])

  const submit = useCallback(
    async (current: Responses, honeypot: string, resend = false): Promise<void> => {
      if (inFlight.current) {
        if (quiet.current && !resend) {
          quiet.current = false
          tapped.current = { current, honeypot }
          setSending(true)
          setSendError(undefined)
        }
        return
      }
      honeypotRef.current = honeypot
      const incomplete = firstIncomplete(current)
      if (incomplete) {
        moveTo(incomplete)
        setSentBack(true)
        return
      }
      inFlight.current = true
      quiet.current = resend
      if (!resend) {
        chosen.current = current
        setSending(true)
        setSendError(undefined)
      }
      const { responseId, startedAt } = identity.current
      let result: SendResult
      try {
        result = await send(
          buildPayload(current, {
            appVersion: __APP_VERSION__,
            responseId,
            language: lang,
            durationSeconds: Math.round((Date.now() - startedAt) / 1000),
            trap: honeypot,
          }),
          () => !tapped.current && mayResend(),
        )
      } catch {
        result = { ok: false, reason: 'failed' }
      }
      const unwatched = quiet.current
      const tap = tapped.current
      inFlight.current = false
      quiet.current = false
      tapped.current = undefined
      const differs = (shown: Responses) => !sameContent(shown, chosen.current)
      if (tap && (!result.ok || differs(tap.current))) return submit(tap.current, tap.honeypot)
      setSending(false)
      if (result.ok && differs(responsesRef.current)) {
        // Stored, but it isn't what's on screen. Stay, so Send can still carry the change.
        setSendError(undefined)
      } else if (result.ok) {
        storage.remove(DRAFT_KEY)
        // A preview saved nothing, so it must not mark this device as having answered.
        if (!isPreview) storage.write(SENT_KEY, { at: Date.now(), invite: inviteFor(current), crew: fitsYouthCrew(current) })
        moveTo('done', 'replace')
      } else if (!unwatched) {
        setSendError(result.reason)
      }
    },
    [lang, moveTo, mayResend],
  )

  // A failed send retries quietly when the connection or the respondent comes back, leaving the
  // failure on screen until it works. After an edit it waits for a tap instead.
  useEffect(() => {
    if (!sendError) return
    const retry = () => {
      if (mayResend() && document.visibilityState === 'visible' && navigator.onLine !== false) {
        void submit(chosen.current, honeypotRef.current, true)
      }
    }
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retry)
    // Connection events don't fire reliably everywhere, so also try again quietly now and then.
    const timer = window.setInterval(retry, RETRY_WHILE_FAILED_MS)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retry)
      clearInterval(timer)
    }
  }, [sendError, submit, mayResend])

  /** This screen's place on the respondent's path, and how long that path is. */
  const progress = useMemo(() => {
    const total = plannedLength(responses)
    return { n: pathFor(responses).indexOf(step) + 1, total }
  }, [step, responses])

  return {
    lang,
    setLang,
    step,
    direction,
    responses,
    alreadySent,
    // After a reload the answers are gone, so the choice saved with the sent marker stands in.
    invite: alreadySent ? (storage.read<{ invite?: Invite }>(SENT_KEY)?.invite ?? 'join') : inviteFor(responses),
    crew: alreadySent ? Boolean(storage.read<{ crew?: boolean }>(SENT_KEY)?.crew) : fitsYouthCrew(responses),
    sending,
    sendError,
    sentBack,
    progress,
    seed: identity.current.seed,
    setChoice,
    setOther,
    setNotes,
    start,
    advance,
    goBack,
    reset,
    submit,
  }
}

export type Survey = ReturnType<typeof useSurvey>
