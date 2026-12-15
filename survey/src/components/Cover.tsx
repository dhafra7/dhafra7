import { useEffect, useRef } from 'preact/hooks'
import { BRAND, type Translate } from '../i18n'
import type { Lang } from '../survey/definition'
import { Rich } from './Rich'
import { Anonymous, ArrowForward, Clock } from './Icons'

const LANGUAGES: [Lang, string][] = [
  ['en', 'English'],
  ['ar', 'العربية'],
]

interface Props {
  t: Translate
  lang: Lang
  onLang: () => void
  onStart: () => void
}

export function Cover({ t, lang, onLang, onStart }: Props) {
  const flight = useRef<ViewTransition>(undefined)

  /** Ends a language flight outright, rather than leaving the browser to give up when the cover goes. */
  const begin = () => {
    flight.current?.skipTransition()
    onStart()
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return
      if ((event.target as HTMLElement).closest('button, a')) return
      begin()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onStart])

  return (
    <section class="cover">
      <div class="cover__intro">
        <h1 class="cover__title" aria-label={t('htmlTitle')} tabIndex={-1} data-step-heading>
          <bdi dir="ltr" class="wordmark">
            Dhafra<span class="wordmark__accent">7</span>
          </bdi>
        </h1>
      </div>
      <div class="cover__body">
        <p class="cover__lead">
          <Rich text={t('coverIntro', { brand: BRAND })} />
        </p>
        <p class="cover__lead">
          <Rich text={t('coverAsk')} />
        </p>
        <ul class="cover__facts">
          <li>
            <Clock />
            {t('coverTime')}
          </li>
          <li>
            <Anonymous />
            {t('coverAnon')}
          </li>
        </ul>
      </div>
      <div class="dock">
        <div class="actions">
          <div class="language" role="group" aria-label={t('language')}>
            {LANGUAGES.map(([code, name]) => (
              <button
                type="button"
                class="language__option"
                lang={code}
                aria-pressed={code === lang}
                key={code}
                onClick={() => {
                  if (code === lang) return
                  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
                  if (still || !document.startViewTransition) return onLang()
                  const transition = document.startViewTransition(async () => {
                    onLang()
                    await new Promise((resolve) => setTimeout(resolve))
                  })
                  flight.current = transition
                  const landed = () => {
                    if (flight.current === transition) flight.current = undefined
                  }
                  transition.finished.then(landed, landed)
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {/* In flight, Start is a picture of itself that can't be pressed, so the tap lands here. */}
          <div
            class="actions__row"
            onClick={(event) => {
              if (flight.current && event.target === event.currentTarget) begin()
            }}
          >
            <button type="button" class="button button--primary button--large" onClick={begin}>
              {t('start')}
              <ArrowForward />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
