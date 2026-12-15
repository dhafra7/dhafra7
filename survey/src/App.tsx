import { useEffect, useLayoutEffect, useRef } from 'preact/hooks'
import { screenById } from './survey/definition'
import { translator } from './i18n'
import { useSurvey } from './useSurvey'
import { Cover } from './components/Cover'
import { QuestionStep } from './components/Question'
import { Done } from './components/Done'

export function App() {
  const survey = useSurvey()
  const { step, lang, direction, progress } = survey
  const t = translator(lang)
  const firstRender = useRef(true)
  const stage = step === 'cover' ? 'cover' : step === 'done' ? 'done' : 'question'
  const screen = screenById[step]

  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      // A resumed draft arrives on its question like any other step, so number keys work from there.
      if (stage !== 'question') return
    }
    // Moving focus to the new heading is what announces a new step to a screen reader.
    document.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
  }, [step])

  const position = !screen
    ? undefined
    : progress.n === progress.total
      ? t('lastStep')
      : t('progress', { n: progress.n, total: progress.total })

  // The soft edge behind the progress line only belongs there once something scrolls beneath it.
  useEffect(() => {
    const onScroll = () => document.documentElement.style.setProperty('--scrolled', String(Math.min(window.scrollY / 16, 1)))
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Tabs and screen readers show this, so it tracks the respondent's place too.
  useLayoutEffect(() => {
    document.title = position ? `${position}: ${t('htmlTitle')}` : t('htmlTitle')
  }, [position, lang])

  return (
    <div class="app" data-stage={stage}>
      {stage === 'question' && (
        <div class="progress" aria-hidden="true">
          <ol class="track">
            {Array.from({ length: progress.total }, (_, i) => (
              <li key={i} data-done={i < progress.n - 1 || undefined} data-current={progress.n === i + 1 || undefined} />
            ))}
          </ol>
        </div>
      )}

      <main class="stage">
        <div class="step" key={step} data-direction={direction}>
          {stage === 'cover' && (
            <Cover t={t} lang={lang} onLang={() => survey.setLang(lang === 'en' ? 'ar' : 'en')} onStart={survey.start} />
          )}
          {stage === 'question' && <QuestionStep survey={survey} position={position ?? ''} />}
          {stage === 'done' && <Done survey={survey} />}
        </div>
      </main>
    </div>
  )
}
