import { useState } from 'preact/hooks'
import type { Survey, Invite } from '../useSurvey'
import { JOIN_URL, SURVEY_URL } from '../config'
import { translator, type Translate } from '../i18n'
import { ArrowForward, Tick } from './Icons'

/** Sign-up and a share-link button after the survey. Under-16s get neither, and people abroad are offered updates rather than a team. */
function NextSteps({ t, invite }: { t: Translate; invite: Invite }) {
  const [copied, setCopied] = useState(false)
  if (invite === 'none') return null
  return (
    <div class="done__cta">
      {JOIN_URL && (
        <>
          <p class="done__cta-lead">{t(invite === 'follow' ? 'doneFollowLead' : 'doneCtaLead')}</p>
          <a class="button button--primary button--large" href={JOIN_URL}>
            {t('doneCtaButton')}
            <ArrowForward />
          </a>
        </>
      )}
      {/* On phones, the system share sheet with just the link; elsewhere, copies the link and says so for a moment. */}
      <button
        type="button"
        class="link-button"
        aria-live="polite"
        onClick={() => {
          if (navigator.share && matchMedia('(pointer: coarse)').matches) {
            navigator.share({ url: SURVEY_URL }).catch(() => undefined)
            return
          }
          navigator.clipboard?.writeText(SURVEY_URL).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          }, () => undefined)
        }}
      >
        {t(copied ? 'linkCopied' : 'shareButton')}
      </button>
    </div>
  )
}

export function Done({ survey }: { survey: Survey }) {
  const t = translator(survey.lang)
  if (survey.alreadySent) {
    return (
      <section class="done">
        <h1 class="done__title" tabIndex={-1} data-step-heading>
          {t('doneAgainTitle')}
        </h1>
        <p class="done__body">{t('doneAgainBody')}</p>
        <NextSteps t={t} invite={survey.invite} />
        <button type="button" class="link-button" onClick={survey.reset}>
          {t('answerAgain')}
        </button>
      </section>
    )
  }
  return (
    <section class="done">
      <Tick />
      <h1 class="done__title" tabIndex={-1} data-step-heading>
        {t('doneTitle')}
      </h1>
      <p class="done__body">{t('doneBody')}</p>
      <NextSteps t={t} invite={survey.invite} />
    </section>
  )
}
