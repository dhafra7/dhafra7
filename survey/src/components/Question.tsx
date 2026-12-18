import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { OTHER_ID, screenById, type IdeaIcon, type InfoScreen, type MultiQuestion, type PairScreen, type ScaleQuestion, type SingleQuestion } from '../survey/definition'
import { pathFor, problemWith, toggled } from '../survey/flow'
import { seededShuffle } from '../lib/shuffle'
import { scrollMotion, watchDock } from '../lib/viewport'
import { curly, toRemove, translator, type StringKey } from '../i18n'
import type { Survey } from '../useSurvey'
import { ANSWER_MESSAGE_ID, Choices, LimitNote, otherAtLimit, rowsFor, type Intent } from './Choices'
import { Arish, Arrow, ArrowForward, ChevronDown, Firepit, Spark, Well } from './Icons'
import { Reveal, REVEAL_MS } from './Reveal'

const ADVANCE_DELAY_MS = 280
/**
 * Send sits exactly where Continue was, so a double tap or a habit tap on the way into
 * the last question would otherwise send without it ever being seen.
 */
const SEND_SETTLE_MS = 900
const SLOW_SEND_MS = 8_000
/** Long enough for a screen reader to notice the status emptied, so the same words count as new. */
const REPEAT_GAP_MS = 100
/** Long enough that a second tap meant for the last question can't answer this one. */
const TAP_SETTLE_MS = 300
const NOTES_LIMIT = 2000

/** Lives outside the component so it can never miss the first key press on a new step. */
let lastIntent: Intent = 'commit'
window.addEventListener('pointerdown', () => (lastIntent = 'commit'), true)
window.addEventListener('keydown', () => (lastIntent = 'browse'), true)

const failureCopy: Record<string, StringKey> = {
  offline: 'errOffline',
  busy: 'errBusy',
  failed: 'errSendBody',
}

/** Sits just above the bar. Inside the dock on a list, and on a scale inside the bar, for when the dock has no box. */
const MoreBelow = () => (
  <span class="more-below" aria-hidden="true">
    <ChevronDown />
  </span>
)

export function QuestionStep({ survey, position }: { survey: Survey; position: string }) {
  const { step, lang, responses, seed, sending, sendError, sentBack } = survey
  const question = screenById[step]
  const t = translator(lang)
  const [pressed, setPressed] = useState(false)
  const [spoken, setSpoken] = useState('')
  /** On from the start when Send came back here, so the status fills after it appears and gets announced. */
  const [hushed, setHushed] = useState(sentBack)
  const [focusOther, setFocusOther] = useState(false)
  /** A first answer moves on by itself, so Continue keeps its look instead of flashing solid. */
  const [held, setHeld] = useState(false)
  const [scaleCalls, setScaleCalls] = useState(0)
  const [honeypot, setHoneypot] = useState('')
  const [slowSend, setSlowSend] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const advanceTimer = useRef<number | undefined>(undefined)
  const arrivedAt = useRef(performance.now())
  const latest = useRef(responses)
  latest.current = responses
  /** The key that last picked an answer, so holding it down can't type into the box it opened. */
  const usedKey = useRef('')

  useLayoutEffect(() => () => clearTimeout(advanceTimer.current), [])

  const rows = useMemo(() => {
    if (question.kind !== 'single' && question.kind !== 'multi') return []
    // "Nothing" and "not interested" stay at the end, with Other, so the shuffle never buries them.
    const free = question.options.filter((option) => !option.exclusive)
    const pinned = question.options.filter((option) => option.exclusive)
    const shuffled = question.kind === 'multi' && question.shuffle ? seededShuffle(free, seed + question.id) : free
    return rowsFor([...shuffled, ...pinned], question.allowOther)
  }, [question, seed])

  /** The rating on this screen: a scale question, or the one under the idea. */
  const scale = question.kind === 'scale' ? question : question.kind === 'info' ? question.scale : undefined

  const scheduleAdvance = useCallback((firstAnswer: boolean) => {
    clearTimeout(advanceTimer.current)
    setHeld((was) => was || firstAnswer)
    advanceTimer.current = window.setTimeout(() => {
      survey.advance(question.id, latest.current)
    }, ADVANCE_DELAY_MS)
  }, [question.id, survey.advance])

  const tooSoon = () => lastIntent === 'commit' && performance.now() - arrivedAt.current < TAP_SETTLE_MS

  // Explains what's missing, and doing it again says so again.
  const explain = useCallback(() => {
    setPressed(true)
    setHushed(true)
    if (scale) setScaleCalls((n) => n + 1)
  }, [scale])

  const continueOn = useCallback(() => {
    clearTimeout(advanceTimer.current)
    setHeld(false)
    if (tooSoon()) return
    if (question.kind === 'final' && lastIntent === 'commit' && performance.now() - arrivedAt.current < SEND_SETTLE_MS) return
    if (problemWith(question, latest.current)) {
      explain()
      return
    }
    if (question.kind === 'final') {
      // On a phone the keyboard would hide what the send says next, including that it failed.
      if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur()
      survey.submit(latest.current, honeypot)
    } else {
      survey.advance(question.id, latest.current)
    }
  }, [question, honeypot, explain, survey.submit, survey.advance])

  /** A number key can pick a row that is off-screen. A tap, by definition, can't. */
  const reveal = (id: string) => {
    if (lastIntent !== 'browse') return
    requestAnimationFrame(() =>
      document.querySelector(`input[value="${id}"]`)?.closest('.option')?.scrollIntoView({ block: 'nearest', behavior: scrollMotion() }),
    )
  }

  const pickSingle = useCallback(
    (id: string, intent: Intent) => {
      const firstAnswer = Boolean(problemWith(question, latest.current))
      survey.setChoice(question.id, [id])
      clearTimeout(advanceTimer.current)
      setFocusOther(id === OTHER_ID && intent === 'commit')
      if (id !== OTHER_ID && intent === 'commit') {
        scheduleAdvance(firstAnswer)
        return
      }
      setHeld(false)
      if (id !== OTHER_ID) reveal(id)
    },
    [question.id, survey.setChoice, scheduleAdvance],
  )

  const pickMulti = useCallback(
    (id: string, intent: Intent) => {
      if (question.kind !== 'multi') return
      const current = latest.current.answers[question.id]?.choices ?? []
      survey.setChoice(question.id, toggled(question, current, id))
      if (current.includes(id)) return
      if (id === OTHER_ID) setFocusOther(intent === 'commit')
      reveal(id)
    },
    [question, survey.setChoice],
  )

  const pickScale = useCallback(
    (value: number, intent: Intent) => {
      const firstAnswer = Boolean(problemWith(question, latest.current))
      if (!scale) return
      survey.setChoice(scale.id, [String(value)])
      if (intent === 'commit') scheduleAdvance(firstAnswer)
    },
    [question, scale, survey.setChoice, scheduleAdvance],
  )

  /** One pick of several on a screen. Moves on by itself once all have an answer, as a single question does. */
  const pickPart = useCallback(
    (partId: string, id: string, intent: Intent) => {
      if (question.kind !== 'pair') return
      const firstAnswer = Boolean(problemWith(question, latest.current))
      survey.setChoice(partId, [id])
      clearTimeout(advanceTimer.current)
      const complete = question.parts.every((part) => part.id === partId || latest.current.answers[part.id]?.choices.length)
      // Only the pick that completes the screen moves on. Changing an answer after Back stays put.
      if (complete && firstAnswer && intent === 'commit') scheduleAdvance(firstAnswer)
      else setHeld(false)
    },
    [question, survey.setChoice, scheduleAdvance],
  )

  useLayoutEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat) {
        if (usedKey.current && event.code === usedKey.current) event.preventDefault()
        return
      }
      usedKey.current = ''
      if (event.defaultPrevented || event.altKey) return
      const target = event.target as HTMLElement
      const typing = target.matches('textarea, input[type="text"]')

      if (event.key === 'Enter') {
        if (target.matches('textarea')) {
          if (event.metaKey || event.ctrlKey) {
            event.preventDefault()
            continueOn()
          }
          return
        }
        if (target.closest('button, a') || target.matches('input')) return
        event.preventDefault()
        // Sending is final, so a stray Enter on the page never does it.
        if (question.kind !== 'final' || event.metaKey || event.ctrlKey) continueOn()
        return
      }

      if (typing || event.metaKey || event.ctrlKey || event.shiftKey) return
      // Only while focus is in this form, so a dictated number can't answer from the rest of the page.
      if (!formRef.current?.contains(target)) return
      const digit = digitOf(event)
      if (digit === undefined || performance.now() - arrivedAt.current < TAP_SETTLE_MS) return
      const index = digit === 0 ? 9 : digit - 1
      // Picking Other can move focus to its box before the browser types this key, which would
      // put the shortcut in the box as an answer.
      const consume = () => {
        event.preventDefault()
        usedKey.current = event.code
      }
      if (scale) {
        if (digit >= scale.min && digit <= scale.max) {
          consume()
          pickScale(digit, 'commit')
        }
        return
      }
      const row = rows[index]
      if (!row) return
      consume()
      if (question.kind === 'single') pickSingle(row.id, 'commit')
      if (question.kind === 'multi') pickMulti(row.id, 'commit')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [question, scale, rows, continueOn, pickSingle, pickMulti, pickScale])

  // A click on empty page, a radio press in Safari or a Tab off the end drops focus to the page,
  // where number keys stop working, so focus goes back to the heading once the browser is done.
  useLayoutEffect(() => {
    let timer: number | undefined
    const toHeading = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        if (document.activeElement !== document.body) return
        formRef.current?.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
      })
    }
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') toHeading()
    }
    // Not document.hasFocus(): a Tab off the end of the page has already turned that false, in both
    // engines. Shift+Tab is left alone, because it's the way off the top of the page.
    const onTab = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey) toHeading()
    }
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('keydown', onTab)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('keydown', onTab)
    }
  }, [])

  useLayoutEffect(() => {
    setPressed(false)
    setSpoken('')
  }, [responses])

  useLayoutEffect(() => {
    if (!hushed) return
    const timer = setTimeout(() => setHushed(false), REPEAT_GAP_MS)
    return () => clearTimeout(timer)
  }, [hushed])

  useLayoutEffect(() => {
    setSlowSend(false)
    if (!sending) return
    const timer = window.setTimeout(() => setSlowSend(true), SLOW_SEND_MS)
    return () => clearTimeout(timer)
  }, [sending])

  // The message says to choose, so bring an undocked scale into view once the message has opened.
  useLayoutEffect(() => {
    if (!scaleCalls) return
    const timer = setTimeout(() => {
      const form = formRef.current
      const scale = form?.querySelector('.scale')
      if (!form || !scale || form.querySelector('.dock')?.getBoundingClientRect().height) return
      if (form.hasAttribute('data-more') || scale.getBoundingClientRect().bottom > window.innerHeight) {
        scale.scrollIntoView({ block: 'nearest', behavior: scrollMotion() })
      }
    }, REVEAL_MS)
    return () => clearTimeout(timer)
  }, [scaleCalls])

  // Send came back to this unfinished question, so it says why, as Continue would have. After App
  // has put focus on the heading, so an empty Other can still take it.
  useEffect(() => {
    const issue = problemWith(question, latest.current)
    if (sentBack && issue) explain()
  }, [])

  // The fade above the bottom bar means "there's more below", so it only shows when there is.
  useLayoutEffect(() => {
    const form = formRef.current
    const end = form?.querySelector('.scroll-end')
    const dock = form?.querySelector('.dock')
    const actions = form?.querySelector('.actions')
    const scale = form?.querySelector('.scale')
    if (!form || !end || !dock || !actions) return
    const update = () => {
      const bar = dock.getBoundingClientRect()
      // An undocked scale comes last and the dock has no box: there's more while the scale and its
      // margin reach under the bar, with 2px spare for rounding.
      const more =
        scale && !bar.height
          ? scale.getBoundingClientRect().bottom + parseFloat(getComputedStyle(scale).marginBottom) - actions.getBoundingClientRect().top > 2
          : end.getBoundingClientRect().top > bar.top
      form.toggleAttribute('data-more', more)
    }
    const resized = new ResizeObserver(update)
    resized.observe(form)
    resized.observe(dock)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      resized.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [question.id])

  useLayoutEffect(() => watchDock(formRef.current!), [])

  const issueNow = problemWith(question, responses)
  const count = responses.answers[question.id]?.choices.length ?? 0
  const requiredCopy: StringKey = question.kind === 'multi' ? 'errRequiredMulti' : question.kind === 'pair' ? 'errRequiredAll' : 'errRequired'
  const answerMessage =
    issueNow === 'too-many' && question.kind === 'multi'
      ? t('overLimit', { n: count, over: toRemove(lang, count - question.max) })
      : issueNow === 'required' && pressed
        ? t(requiredCopy)
        : undefined
  const atLimit = question.kind === 'final' ? responses.notes.length >= NOTES_LIMIT : otherAtLimit(responses.answers[question.id])
  const failure = sendError && t(failureCopy[sendError])
  // Stays in place while the box closes, so the text doesn't vanish before the box does.
  const keptFailure = useRef('')
  const keptAnswerMessage = useRef('')
  if (failure) keptFailure.current = failure
  if (answerMessage) keptAnswerMessage.current = answerMessage
  const status = failure
    ? `${t('errSendTitle')} ${failure}`
    : slowSend
      ? t('stillSending')
      : (answerMessage ?? (sending ? t('sending') : spoken || (atLimit ? t('errLimit') : '')))
  const answered = !issueNow
  const unavailable = Boolean(issueNow)
  const headingId = `${question.id}-title`
  const positionId = `${question.id}-position`
  const hintId = `${question.id}-hint`
  const tagId = `${question.id}-tag`
  const noteId = `${question.id}-note`
  const describedBy = pathFor(responses)[0] === question.id ? hintId : undefined
  const hint = question.kind !== 'pair' && question.kind !== 'info' ? question.hint : undefined

  const onSubmit = (event: SubmitEvent) => {
    event.preventDefault()
    // Safari leaves focus on the page after a click, which would turn the number keys off.
    if (document.activeElement === document.body) event.submitter?.focus({ preventScroll: true })
    if (!sending) continueOn()
  }

  return (
    <form ref={formRef} class="question" onSubmit={onSubmit} noValidate data-kind={question.kind}>
      {/* Hidden outright, so browsers and password managers won't autofill it. Simple bots still will. */}
      <div hidden>
        <label>
          Leave this empty
          <input
            type="text"
            name="contact_me_by_fax"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onInput={(e) => setHoneypot(e.currentTarget.value)}
          />
        </label>
      </div>
      <div class="question__scroll">
        {/* Focus lands here on each step, so one group reads position, scenario and question. */}
        <div
          class="question__head"
          role="group"
          tabIndex={-1}
          data-step-heading
          aria-labelledby={`${positionId} ${headingId}`}
          aria-describedby={[hint && noteId, describedBy].filter(Boolean).join(' ') || undefined}
        >
          <p class="position position--inline" id={positionId}>
            {position}
          </p>
          <h1 class="question__title" id={headingId}>
            {curly(question.title[lang])}
          </h1>
          {hint && (
            <p class="question__note" id={noteId}>
              {curly(hint[lang])}
            </p>
          )}
          {question.kind === 'final' && (
            <p class="question__tag" id={tagId}>
              {t('optional')}
            </p>
          )}
          {describedBy && (
            <p class="visually-hidden" id={describedBy}>
              {t('autoAdvance')}
            </p>
          )}
        </div>

        {question.kind === 'single' && (
          <SingleBody
            question={question}
            survey={survey}
            rows={rows}
            headingId={headingId}
            describedBy={describedBy}
            onPick={(id) => {
              if (tooSoon()) return false
              pickSingle(id, lastIntent)
              return lastIntent
            }}
            focusOther={focusOther}
          />
        )}
        {question.kind === 'multi' && (
          <MultiBody
            question={question}
            survey={survey}
            rows={rows}
            headingId={headingId}
            hintId={hintId}
            onPick={(id) => {
              if (tooSoon()) return false
              pickMulti(id, lastIntent)
              return lastIntent
            }}
            focusOther={focusOther}
          />
        )}
        {question.kind === 'pair' && (
          <PairBody
            screen={question}
            survey={survey}
            describedBy={describedBy}
            onPick={(partId, id) => {
              if (tooSoon()) return false
              pickPart(partId, id, lastIntent)
            }}
          />
        )}
        {question.kind === 'info' && (
          <>
            <InfoBody screen={question} survey={survey} />
            <div class="idea__rating">
              <h2 class="idea__question" id={`${question.scale.id}-title`}>
                {curly(question.scale.title[lang])}
              </h2>
              {question.scale.hint && <p class="idea__hint">{curly(question.scale.hint[lang])}</p>}
              <ScaleBody
                question={question.scale}
                survey={survey}
                headingId={`${question.scale.id}-title`}
                onPick={(value) => {
                  if (tooSoon()) return false
                  pickScale(value, lastIntent)
                }}
              />
            </div>
          </>
        )}
        {question.kind === 'final' && <FinalBody survey={survey} headingId={headingId} tagId={tagId} atLimit={atLimit} />}
        <span class="scroll-end" aria-hidden="true" />
      </div>

      <div class="dock">
        {/* Other is always last, age and gender sit under the places, and the rating under the idea, so each can hide below the bar. */}
        {(question.kind === 'single' || question.kind === 'multi' || question.kind === 'pair' || question.kind === 'info') && <MoreBelow />}
        {question.kind === 'scale' && (
          <ScaleBody
            question={question}
            survey={survey}
            headingId={headingId}
            onPick={(value) => {
              if (tooSoon()) return false
              pickScale(value, lastIntent)
            }}
          />
        )}
        <div class="actions">
        {question.kind === 'scale' && <MoreBelow />}
        <p class="visually-hidden" role="status">
          {hushed ? '' : status}
        </p>
        <div class="actions__messages">
          {/* One reveal per message: a box can't animate between two heights while it stays open. */}
          {question.kind === 'final' ? (
            <>
              <Reveal open={slowSend && !sendError}>
                <div class="actions__message" data-tone="neutral" aria-hidden="true">
                  {t('stillSending')}
                </div>
              </Reveal>
              <Reveal open={Boolean(sendError)}>
                <div class="actions__message" aria-hidden="true">
                  <strong class="actions__title">{t('errSendTitle')}</strong>
                  {keptFailure.current}
                </div>
              </Reveal>
            </>
          ) : (
            <Reveal open={Boolean(answerMessage)}>
              <div class="actions__message" id={ANSWER_MESSAGE_ID} aria-hidden="true">
                {keptAnswerMessage.current}
              </div>
            </Reveal>
          )}
        </div>
        <div class="actions__row">
          <button
            type="button"
            class="button button--ghost"
            aria-disabled={sending || undefined}
            onClick={() => {
              // On a phone Back sits under the end of Start, so a double tap there would land here.
              if (!sending && !tooSoon()) survey.goBack()
            }}
          >
            <Arrow />
            {t('back')}
          </button>
          <button
            type="submit"
            class={`button button--primary${answered && !held ? '' : ' button--waiting'}${unavailable || held ? ' button--dimmed' : ''}`}
            aria-busy={sending || undefined}
            aria-disabled={sending || undefined}
          >
            {sending ? (
              <>
                <span class="spinner" aria-hidden="true">
                  <Spark />
                </span>
                {t('sending')}
              </>
            ) : question.kind === 'final' ? (
              sendError ? t('retry') : t('send')
            ) : (
              <>
                {t('next')}
                <ArrowForward />
              </>
            )}
          </button>
        </div>
        </div>
      </div>
    </form>
  )
}

/** Arabic keyboards can type ٣ on the 3 key, so the physical key counts too. */
function digitOf(event: KeyboardEvent) {
  // With NumLock off the numpad's keys are PageDown, End and so on, not numbers.
  if (event.key.length > 1) return undefined
  const physical = /^(?:Digit|Numpad)(\d)$/.exec(event.code)?.[1]
  if (physical) return Number(physical)
  if (/^[0-9]$/.test(event.key)) return Number(event.key)
  const arabic = '٠١٢٣٤٥٦٧٨٩'.indexOf(event.key)
  return arabic === -1 ? undefined : arabic
}

function SingleBody({
  question,
  survey,
  rows,
  headingId,
  describedBy,
  onPick,
  focusOther,
}: {
  question: SingleQuestion
  survey: Survey
  rows: ReturnType<typeof rowsFor>
  headingId: string
  describedBy: string | undefined
  onPick: (id: string) => Intent | false
  focusOther: boolean
}) {
  const t = translator(survey.lang)
  return (
    <div role="radiogroup" aria-labelledby={headingId} aria-describedby={describedBy} aria-required="true" class="question__body" onKeyDown={onRadioKey}>
      <Choices
        name={question.id}
        type="radio"
        rows={rows}
        answer={survey.responses.answers[question.id]}
        lang={survey.lang}
        t={t}
        onPick={onPick}
        onOther={(value) => survey.setOther(question.id, value)}
        focusOther={focusOther}
      />
    </div>
  )
}

function MultiBody({
  question,
  survey,
  rows,
  headingId,
  hintId,
  onPick,
  focusOther,
}: {
  question: MultiQuestion
  survey: Survey
  rows: ReturnType<typeof rowsFor>
  headingId: string
  hintId: string
  onPick: (id: string) => Intent | false
  focusOther: boolean
}) {
  const t = translator(survey.lang)
  const answer = survey.responses.answers[question.id]
  const count = answer?.choices.length ?? 0
  // A limit only worth stating when there are more real options than it allows.
  const limited = question.max < question.options.filter((o) => !o.exclusive).length + (question.allowOther ? 1 : 0)
  return (
    <div role="group" aria-labelledby={headingId} class="question__body">
      {limited && (
        <div class="question__meter" data-over={count > question.max || undefined}>
          <p class="question__hint" id={hintId}>
            {t('chooseUpTo', { max: question.max })}
          </p>
          <span class="pips" aria-hidden="true">
            {Array.from({ length: question.max }, (_, i) => (
              <span class="pips__pip" data-on={i < count || undefined} key={i}>
                <Spark />
              </span>
            ))}
          </span>
          <span class="visually-hidden" role="status">
            {count > 0 && count <= question.max ? t('chosen', { n: count, max: question.max }) : ''}
          </span>
        </div>
      )}
      <Choices
        name={question.id}
        type="checkbox"
        rows={rows}
        answer={answer}
        lang={survey.lang}
        t={t}
        describedBy={limited ? hintId : undefined}
        onPick={onPick}
        onOther={(value) => survey.setOther(question.id, value)}
        focusOther={focusOther}
      />
    </div>
  )
}

/**
 * Arrow keys through radios, done here because WebKit drops the focus ring and doesn't mirror left
 * and right in right-to-left. The click counts as browsing, so it waits for Enter.
 */
function onRadioKey(event: KeyboardEvent) {
  const target = event.target as HTMLInputElement
  if (!target.matches('input[type="radio"]') || event.altKey || event.ctrlKey || event.metaKey) return
  const rtl = document.documentElement.dir === 'rtl'
  const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key]
  if (!step) return
  event.preventDefault()
  const inputs = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLInputElement>('input[type="radio"]')]
  const next = inputs[(inputs.indexOf(target) + step + inputs.length) % inputs.length]
  next.focus()
  next.click()
}

function ScaleBody({
  question,
  survey,
  headingId,
  onPick,
}: {
  question: ScaleQuestion
  survey: Survey
  headingId: string
  onPick: (value: number) => boolean | void
}) {
  const t = translator(survey.lang)
  const chosen = survey.responses.answers[question.id]?.choices[0]
  const values = Array.from({ length: question.max - question.min + 1 }, (_, i) => question.min + i)
  return (
    <div class="scale question__body" role="radiogroup" aria-labelledby={headingId} aria-required="true" onKeyDown={onRadioKey}>
      {/* Above the numbers, so the bottom bar can never hide which end is which. */}
      <div class="scale__labels" aria-hidden="true">
        <span>{question.minLabel[survey.lang]}</span>
        <span>{question.maxLabel[survey.lang]}</span>
      </div>
      <div class="scale__points">
        {values.map((value) => (
          <label class="scale__point" data-chosen={chosen === String(value) || undefined} key={value}>
            <input
              class="scale__input"
              type="radio"
              name={question.id}
              value={value}
              checked={chosen === String(value)}
              aria-label={
                value === question.min
                  ? `${value}: ${question.minLabel[survey.lang]}`
                  : value === question.max
                    ? `${value}: ${question.maxLabel[survey.lang]}`
                    : t('scaleChoice', { n: value, max: question.max })
              }
              onClick={(event) => {
                if (onPick(value) === false) event.preventDefault()
              }}
              onChange={() => undefined}
            />
            <span aria-hidden="true">{value}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

function FinalBody({ survey, headingId, tagId, atLimit }: { survey: Survey; headingId: string; tagId: string; atLimit: boolean }) {
  const t = translator(survey.lang)
  const { notes } = survey.responses
  return (
    <div class="final question__body">
      <div class="final__field">
        <textarea
          class="field field--area"
          rows={4}
          maxLength={NOTES_LIMIT}
          aria-labelledby={headingId}
          aria-describedby={tagId}
          value={notes}
          dir={notes ? 'auto' : undefined}
          onInput={(e) => survey.setNotes(e.currentTarget.value)}
        />
        <LimitNote full={atLimit} t={t} />
      </div>
    </div>
  )
}

/**
 * Two quick picks on one screen, each its own group of radios: places as a grid of tiles, and a
 * short ordered set such as age as one segmented row.
 */
function PairBody({
  screen,
  survey,
  describedBy,
  onPick,
}: {
  screen: PairScreen
  survey: Survey
  describedBy: string | undefined
  onPick: (partId: string, id: string) => boolean | void
}) {
  const { lang, responses } = survey
  return (
    <div class="pair question__body">
      {screen.parts.map((part) => {
        const titleId = `${part.id}-title`
        const chosen = responses.answers[part.id]?.choices[0]
        const byId = Object.fromEntries(part.options.map((option) => [option.id, option]))
        const choice = (id: string, className: string) => (
          <label class={className} data-chosen={chosen === id || undefined} data-featured={byId[id].detail ? true : undefined} data-quiet={byId[id].quiet || undefined} key={id}>
            <input
              class="choice__input"
              type="radio"
              name={part.id}
              value={id}
              checked={chosen === id}
              onClick={(event) => {
                if (onPick(part.id, id) === false) event.preventDefault()
              }}
              onChange={() => undefined}
            />
            <span class="tile__text">
              <span class="tile__name">{curly(byId[id].label[lang])}</span>
              {byId[id].detail && <span class="tile__detail">{curly(byId[id].detail![lang])}</span>}
            </span>
            {className === 'tile' && (
              <span class="tile__mark" aria-hidden="true">
                <Spark />
              </span>
            )}
          </label>
        )
        return (
          <div class="pair__part" key={part.id}>
            <h2 class="pair__title" id={titleId}>
              {curly(part.title[lang])}
            </h2>
            <div
              class={part.segmented ? 'segments' : 'pair__choices'}
              role="radiogroup"
              aria-labelledby={titleId}
              aria-describedby={describedBy}
              aria-required="true"
              onKeyDown={onRadioKey}
            >
              {part.segmented
                ? part.options.map((option) => choice(option.id, 'segment'))
                : <div class="tiles">{part.options.map((option) => choice(option.id, 'tile'))}</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const ideaIcons = { well: Well, arish: Arish, firepit: Firepit }
const IdeaIconFor = ({ icon }: { icon: IdeaIcon }) => {
  const Icon = ideaIcons[icon]
  return <Icon />
}

/** The idea: the teams, then one round, challenge by challenge. */
function InfoBody({ screen, survey }: { screen: InfoScreen; survey: Survey }) {
  const { lang } = survey
  return (
    <div class="idea question__body">
      <p class="idea__teams">
        <span class="idea__marks" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <i key={i} />
          ))}
        </span>
        {curly(screen.teams[lang])}
      </p>
      <p class="idea__round-lead">{curly(screen.roundLead[lang])}</p>
      <ol class="idea__timeline">
        <li data-step>
          <span class="idea__dot" aria-hidden="true" />
          <b>{curly(screen.roundLabel[lang])}</b>
        </li>
        {screen.round.map((challenge, i) => (
          <li key={i} data-sub>
            <IdeaIconFor icon={challenge.icon} />
            <span>
              <b>{curly(challenge.title[lang])}</b>
              <small>{curly(challenge.judge[lang])}</small>
            </span>
          </li>
        ))}
        {screen.season.map((step, i) => (
          <li key={`s${i}`} data-step data-final={i === screen.season.length - 1 || undefined}>
            <span class="idea__dot" aria-hidden="true" />
            <span>
              <b>{curly(step.title[lang])}</b>
              <small>{curly(step.detail[lang])}</small>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
