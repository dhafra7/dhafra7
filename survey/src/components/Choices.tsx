import { useEffect, useRef } from 'preact/hooks'
import { OTHER_ID, OTHER_LABEL, type Lang, type Option, type Text } from '../survey/definition'
import type { Answer } from '../survey/flow'
import { curly, type Translate } from '../i18n'
import { scrollMotion } from '../lib/viewport'
import { Spark } from './Icons'
import { Reveal, REVEAL_MS } from './Reveal'

export interface Row {
  id: string
  label: Text
}

export const rowsFor = (options: Option[], allowOther: boolean | undefined): Row[] =>
  allowOther ? [...options, { id: OTHER_ID, label: OTHER_LABEL }] : options

/** Number keys 1 to 9, then 0 for a tenth option. */
const keyFor = (index: number) => String((index + 1) % 10)

/** A tap or a number key means "this one". Arrow keys are still browsing, so they wait for Enter. */
export type Intent = 'commit' | 'browse'

/** The message above Continue. */
export const ANSWER_MESSAGE_ID = 'answer-message'

const OTHER_LIMIT = 200

export const otherAtLimit = (answer: Answer | undefined) =>
  Boolean(answer?.choices.includes(OTHER_ID)) && (answer?.other.length ?? 0) >= OTHER_LIMIT

/** Says why a full box has stopped taking text. It only explains, so it never holds anything back. */
export function LimitNote({ full, t }: { full: boolean; t: Translate }) {
  const note = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    // Only for the box in use, so arriving on a full one doesn't scroll the page.
    if (!full || !document.activeElement?.matches('.field')) return
    // After it has finished opening, or it would scroll to where it's about to be.
    const timer = setTimeout(() => note.current?.scrollIntoView({ block: 'nearest', behavior: scrollMotion() }), REVEAL_MS)
    return () => clearTimeout(timer)
  }, [full])

  return (
    <Reveal open={full}>
      <p ref={note} class="field-error">
        {t('errLimit')}
      </p>
    </Reveal>
  )
}

interface Props {
  name: string
  type: 'radio' | 'checkbox'
  rows: Row[]
  answer: Answer | undefined
  lang: Lang
  t: Translate
  describedBy?: string
  /** Returns false to refuse the pick, which keeps the native checkbox honest too. */
  onPick: (id: string) => Intent | false
  onOther: (value: string) => void
  focusOther: boolean
}

export function Choices({ name, type, rows, answer, lang, t, describedBy, onPick, onOther, focusOther }: Props) {
  const otherInput = useRef<HTMLInputElement>(null)
  const otherChosen = answer?.choices.includes(OTHER_ID) ?? false

  useEffect(() => {
    if (focusOther && otherChosen) {
      otherInput.current?.focus({ preventScroll: true })
      // After the row has finished opening, or it would scroll to where the field is about to be.
      const timer = setTimeout(() => otherInput.current?.scrollIntoView({ block: 'nearest', behavior: scrollMotion() }), REVEAL_MS)
      return () => clearTimeout(timer)
    }
  }, [focusOther, otherChosen])

  /** iOS only opens its keyboard for focus moved during the tap itself, so this can't wait for a render. */
  const openOtherNow = () => {
    const input = otherInput.current!
    input.disabled = false
    input.closest('.reveal')!.setAttribute('data-open', 'true')
    input.focus({ preventScroll: true })
  }

  return (
    <div class="options" data-long={rows.length > 8 || undefined}>
      {rows.map((row, i) => {
        const chosen = answer?.choices.includes(row.id) ?? false
        const isOther = row.id === OTHER_ID
        return (
          <div class="option" data-chosen={chosen || undefined} key={row.id}>
            <label class="option__row">
              <input
                class="option__input"
                type={type}
                name={name}
                value={row.id}
                checked={chosen}
                aria-describedby={describedBy}
                onClick={(event) => {
                  const intent = onPick(row.id)
                  if (intent === false) event.preventDefault()
                  // Ticking Other opens it, while unticking it closes it. A radio can only ever choose.
                  else if (isOther && intent === 'commit' && (type === 'radio' || !chosen)) openOtherNow()
                }}
                onChange={() => undefined}
              />
              <span class={`option__mark option__mark--${type}`} aria-hidden="true">
                <Spark />
              </span>
              <span class="option__label">{curly(row.label[lang])}</span>
              <kbd class="option__key" aria-hidden="true">
                {keyFor(i)}
              </kbd>
            </label>
            {isOther && (
              <Reveal open={chosen}>
                <div class="option__other">
                  <input
                    ref={otherInput}
                    class="field field--other"
                    type="text"
                    maxLength={OTHER_LIMIT}
                    disabled={!chosen}
                    aria-label={t('otherLabel')}
                    placeholder={t('otherLabel')}
                    value={answer?.other ?? ''}
                    dir="auto"
                    onInput={(e) => onOther(e.currentTarget.value)}
                  />
                  <LimitNote full={otherAtLimit(answer)} t={t} />
                </div>
              </Reveal>
            )}
          </div>
        )
      })}
    </div>
  )
}
