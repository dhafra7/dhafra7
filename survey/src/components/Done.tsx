import { useState } from 'preact/hooks'
import type { Survey, Invite } from '../useSurvey'
import { CREW_URL, JOIN_URL, SURVEY_URL } from '../config'
import { translator, type Translate } from '../i18n'
import { ArrowForward, Tick } from './Icons'

/**
 * A team application and a share-link button after the survey, and the youth crew for Al Dhafra
 * residents aged 16 to 30. Under-16s get none of them, and people abroad get only the share link.
 */
function NextSteps({ t, invite, crew }: { t: Translate; invite: Invite; crew: boolean }) {
  const [copied, setCopied] = useState(false)
  if (invite === 'none') return null
  return (
    <div class="done__cta">
      {CREW_URL && crew && (
        <>
          <p class="done__cta-lead">{t('doneCrewLead')}</p>
          <a class="button button--primary button--large" href={CREW_URL}>
            {t('doneCrewButton')}
            <ArrowForward />
          </a>
        </>
      )}
      {JOIN_URL && (invite === 'join' || invite === 'join-18') && (
        <>
          <p class="done__cta-lead">{t(invite === 'join-18' ? 'doneCtaLeadAdults' : 'doneCtaLead')}</p>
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
        <NextSteps t={t} invite={survey.invite} crew={survey.crew} />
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
      <NextSteps t={t} invite={survey.invite} crew={survey.crew} />
    </section>
  )
}
