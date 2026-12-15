import type { Lang } from '../survey/definition'

/** Both languages at once, since the cover and its language switch are gone. The page's own goes first. */
const NOTE: Record<Lang, { title: string; body: string }> = {
  en: { title: 'This survey has closed.', body: 'Thank you to everyone who answered!' },
  ar: { title: 'أُغلق هذا الاستبيان.', body: 'شكراً لكل من شارك فيه!' },
}

export function Closed() {
  const lang: Lang = document.documentElement.lang === 'ar' ? 'ar' : 'en'
  const other: Lang = lang === 'ar' ? 'en' : 'ar'
  return (
    <div class="app" data-stage="done">
      <main class="stage">
        <div class="step">
          <section class="done">
            <h1 class="done__title">{NOTE[lang].title}</h1>
            <p class="done__body">{NOTE[lang].body}</p>
            <p class="done__body closed__other" lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'}>
              {NOTE[other].title} {NOTE[other].body}
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
