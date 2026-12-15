"use client";
import { useEffect, useRef, useState } from "react";
import EmirateIcon from "@/components/EmirateIcon";
import { postJson } from "@/components/live";
import { AVAILABILITY, EMIRATES, EMIRATE_ARABIC, FITNESS, JOIN_CHALLENGES, STRENGTHS, type Emirate } from "@/lib/types";

type Lang = "en" | "ar";
type Counts = { counts: Record<Emirate, number>; total: number; id?: string };

const TEXT = {
  en: {
    switchTo: "العربية",
    eyebrow: "Team applications are open",
    title: "Compete for your emirate",
    lead: "Seven teams, one for each emirate, compete in challenges at Al Dhafra's festivals. Apply on your own: we shortlist applicants, invite them to a trial, and pick five people per emirate, including a captain.",
    emirateStep: "Your emirate",
    emirateHint: "The emirate you want to represent.",
    aboutStep: "About you",
    name: "Full name",
    age: "Age",
    town: "Where you live",
    townHint: "Town or area, for example Al Ain or Madinat Zayed.",
    bringStep: "What you bring",
    strengths: "Your strengths",
    strengthsHint: "Pick all that fit. A strong team mixes them.",
    fitness: "How active are you?",
    availability: "Which rounds can you attend?",
    about: "Why should we pick you?",
    aboutHint: "Two or three sentences: experience, sport, heritage skills, anything that helps.",
    whatsapp: "WhatsApp number",
    email: "Email",
    contactHint: "Give at least one, so we can reach you.",
    challenge: "Which challenge would you most like to try?",
    optional: "Optional",
    pickOne: "Choose",
    chooseOne: "Choose one",
    confirmStep: "Confirm",
    adult: "I am 18 or older.",
    consent: "Dhafra7 may contact me about team selection. My details are used only for that.",
    send: "Send application",
    sending: "Sending…",
    countsTitle: "Applications so far",
    countsNote: "Numbers only. We never show names.",
    total: "Total",
    doneEyebrow: "Application received",
    doneTitle: "Thank you",
    doneBody: (e: string) => `Your application for ${e} is in. We will contact you about team selection.`,
    ref: "Your reference",
    next: "What happens next",
    steps: ["We review every application for your emirate.", "Shortlisted applicants are invited to a short trial.", "Five people per emirate are selected, one of them as captain, plus reserves.", "The squad is announced and appears in the standings."],
    status: "Check your status",
    doneAgain: "If you apply again with the same number or email, we update this application.",
    home: "About Dhafra7",
    errors: {
      emirate: "Choose your emirate.",
      name: "Write your full name.",
      whatsapp: "That WhatsApp number does not look right.",
      email: "That email does not look right.",
      contact: "Give a WhatsApp number or an email.",
      age: "Give your age (18 or older).",
      town: "Tell us where you live.",
      strengths: "Pick at least one strength.",
      fitness: "Tell us how active you are.",
      availability: "Tell us which rounds you can attend.",
      about: "Tell us in a sentence or two why you should be picked.",
      adult: "You need to be 18 or older to apply.",
      consent: "Tick the box to agree that we may contact you.",
      other: "Your application was not sent. Please try again.",
    } as Record<string, string>,
  },
  ar: {
    switchTo: "English",
    eyebrow: "باب التقديم للفرق مفتوح",
    title: "نافِس باسم إمارتك",
    lead: "سبعة فرق، فريق لكل إمارة، تتنافس في تحديات ضمن مهرجانات الظفرة. قدّم طلبك بشكل فردي: نختار قائمة أولية وندعوها إلى تجربة قصيرة، ثم نختار خمسة أشخاص لكل إمارة بينهم قائد الفريق.",
    emirateStep: "إمارتك",
    emirateHint: "الإمارة التي تريد أن تمثّلها.",
    aboutStep: "معلوماتك",
    name: "الاسم الكامل",
    age: "العمر",
    town: "مكان السكن",
    townHint: "المدينة أو المنطقة، مثل العين أو مدينة زايد.",
    bringStep: "ما الذي تضيفه للفريق",
    strengths: "نقاط قوتك",
    strengthsHint: "اختر كل ما ينطبق عليك. الفريق القوي يجمع بينها.",
    fitness: "ما مستوى نشاطك؟",
    availability: "أي الجولات تستطيع حضورها؟",
    about: "لماذا نختارك؟",
    aboutHint: "جملتان أو ثلاث: خبرتك، رياضتك، مهاراتك التراثية، أي شيء يساعد.",
    whatsapp: "رقم الواتساب",
    email: "البريد الإلكتروني",
    contactHint: "اكتب واحداً منهما على الأقل لنتواصل معك.",
    challenge: "أي تحدٍّ تودّ أن تجرّبه أكثر؟",
    optional: "اختياري",
    pickOne: "اختر",
    chooseOne: "اختر تحدياً",
    confirmStep: "التأكيد",
    adult: "عمري 18 سنة أو أكثر.",
    consent: "يمكن لـ Dhafra7 التواصل معي بخصوص اختيار الفرق. تُستخدم بياناتي لهذا الغرض فقط.",
    send: "أرسل الطلب",
    sending: "جارٍ الإرسال…",
    countsTitle: "الطلبات حتى الآن",
    countsNote: "نعرض الأعداد فقط، ولا نعرض أي أسماء.",
    total: "المجموع",
    doneEyebrow: "وصلنا طلبك",
    doneTitle: "شكراً لك",
    doneBody: (e: string) => `وصلنا طلبك للانضمام إلى فريق ${e}. سنتواصل معك بخصوص اختيار الفرق.`,
    ref: "رقم طلبك",
    next: "الخطوات التالية",
    steps: ["نراجع كل الطلبات الخاصة بإمارتك.", "ندعو أصحاب القائمة الأولية إلى تجربة قصيرة.", "نختار خمسة أشخاص لكل إمارة، أحدهم قائد، مع احتياط.", "نعلن الفريق ويظهر في جدول الترتيب."],
    status: "تحقّق من حالة طلبك",
    doneAgain: "إذا قدّمت مرة أخرى بنفس الرقم أو البريد، نحدّث هذا الطلب.",
    home: "عن Dhafra7",
    errors: {
      emirate: "اختر إمارتك.",
      name: "اكتب اسمك الكامل.",
      whatsapp: "رقم الواتساب غير صحيح.",
      email: "البريد الإلكتروني غير صحيح.",
      contact: "اكتب رقم واتساب أو بريداً إلكترونياً.",
      age: "اكتب عمرك (18 سنة أو أكثر).",
      town: "أخبرنا أين تسكن.",
      strengths: "اختر نقطة قوة واحدة على الأقل.",
      fitness: "أخبرنا عن مستوى نشاطك.",
      availability: "أخبرنا أي الجولات تستطيع حضورها.",
      about: "أخبرنا في جملة أو جملتين لماذا نختارك.",
      adult: "يجب أن يكون عمرك 18 سنة أو أكثر لتقديم الطلب.",
      consent: "ضع علامة في المربع لتوافق على أن نتواصل معك.",
      other: "لم يُرسل طلبك. يُرجى المحاولة مرة أخرى.",
    } as Record<string, string>,
  },
};

const emirateName = (e: Emirate, lang: Lang) => (lang === "ar" ? EMIRATE_ARABIC[e] : e);

export default function JoinForm() {
  const [lang, setLang] = useState<Lang>("en");
  const [from, setFrom] = useState("");
  const [f, setF] = useState({ emirate: "" as Emirate | "", name: "", age: "", town: "", whatsapp: "", email: "", challenge: "", fitness: "", availability: "", about: "", website: "" });
  const [strengths, setStrengths] = useState<string[]>([]);
  const [ref, setRef] = useState("");
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Emirate | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const t = TEXT[lang];

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setFrom(q.get("from") ?? "");
    if (q.get("lang") === "ar" || (q.get("lang") !== "en" && navigator.language.startsWith("ar"))) setLang("ar");
  }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/join", { cache: "no-store" });
        if (r.ok && alive) setCounts(await r.json());
      } catch {}
    };
    load();
    const timer = setInterval(load, 10000);
    return () => { alive = false; clearInterval(timer); };
  }, []);

  useEffect(() => { if (done) confirmation.current?.focus(); }, [done]);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!f.whatsapp.trim() && !f.email.trim()) return setError("contact");
    if (strengths.length === 0) return setError("strengths");
    setBusy(true); setError(null);
    try {
      const { ok, data } = await postJson<Counts & { code?: string }>("/api/join", { ...f, strengths, adult, consent, from });
      if (!ok) return setError(data.code ?? "other");
      setCounts(data);
      setRef(data.id ?? "");
      setDone(f.emirate as Emirate);
    } catch {
      setError("other");
    } finally {
      setBusy(false);
    }
  }

  const switcher = (
    <button type="button" className="btn small secondary join-lang" lang={lang === "en" ? "ar" : "en"} onClick={() => setLang(lang === "en" ? "ar" : "en")}>
      {t.switchTo}
    </button>
  );

  const tally = (
    <aside className="card join-counts" aria-live="polite">
      <h2>{t.countsTitle}</h2>
      <table>
        <tbody>
          {EMIRATES.map((e) => (
            <tr key={e}>
              <td><span className="team-line"><EmirateIcon emirate={e} />{emirateName(e, lang)}</span></td>
              <td className="num">{counts ? counts.counts[e] : "–"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row">{t.total}</th><td className="num">{counts ? counts.total : "–"}</td></tr>
        </tfoot>
      </table>
      <p><small>{t.countsNote}</small></p>
    </aside>
  );

  if (done) {
    return (
      <main className="join" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className="join-top">
          <p className="eyebrow">{t.doneEyebrow}</p>
          {switcher}
        </div>
        <h1 ref={confirmation} tabIndex={-1}>{t.doneTitle}</h1>
        <div className="reg-layout">
          <div className="card reg-done">
            <EmirateIcon emirate={done} size={64} />
            <p className="success">{t.doneBody(emirateName(done, lang))}</p>
            {ref && <p>{t.ref}: <b className="ref-code" dir="ltr">{ref}</b></p>}
            <h2>{t.next}</h2>
            <ol className="steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="muted">{t.doneAgain}</p>
            <p><a className="btn" href={`/join/status?id=${ref}&lang=${lang}`}>{t.status}</a></p>
            <p><a className="btn secondary" href="/">{t.home}</a></p>
          </div>
          {tally}
        </div>
      </main>
    );
  }

  return (
    <main className="join" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="join-top">
        <p className="eyebrow">{t.eyebrow}</p>
        {switcher}
      </div>
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <div className="reg-layout">
        <form className="card reg-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <legend><span className="step">1</span>{t.emirateStep}</legend>
            <p className="muted">{t.emirateHint}</p>
            <div className="emirate-picker" role="radiogroup" aria-label={t.emirateStep}>
              {EMIRATES.map((e) => (
                <label key={e} className="em-card">
                  <input type="radio" name="emirate" value={e} required checked={f.emirate === e} onChange={() => setF({ ...f, emirate: e })} />
                  <EmirateIcon emirate={e} />
                  <b>{emirateName(e, lang)}</b>
                  {lang === "en" && <span className="ar" lang="ar">{EMIRATE_ARABIC[e]}</span>}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">2</span>{t.aboutStep}</legend>
            <div className="reg-fields">
              <label className="wide">{t.name}
                <input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required minLength={2} maxLength={100} />
              </label>
              <label>{t.age}
                <input type="number" inputMode="numeric" min={18} max={70} value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
              </label>
              <label>{t.town}
                <input autoComplete="address-level2" value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required minLength={2} maxLength={80} />
              </label>
              <small className="wide">{t.townHint}</small>
              <label>{t.whatsapp}
                <input type="tel" dir="ltr" autoComplete="tel" placeholder="05x xxx xxxx" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} />
              </label>
              <label>{t.email}
                <input type="email" dir="ltr" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={200} />
              </label>
              <small className="wide">{t.contactHint}</small>
            </div>
            <div className="join-trap" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">3</span>{t.bringStep}</legend>
            <p className="field-label">{t.strengths}</p>
            <p className="muted"><small>{t.strengthsHint}</small></p>
            <div className="strengths">
              {STRENGTHS.map((s) => (
                <label key={s.id} className="check">
                  <input type="checkbox" checked={strengths.includes(s.id)} onChange={(e) => setStrengths(e.target.checked ? [...strengths, s.id] : strengths.filter((x) => x !== s.id))} />
                  {s[lang]}
                </label>
              ))}
            </div>
            <div className="reg-fields">
              <label>{t.fitness}
                <select value={f.fitness} onChange={(e) => setF({ ...f, fitness: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {FITNESS.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}
                </select>
              </label>
              <label>{t.availability}
                <select value={f.availability} onChange={(e) => setF({ ...f, availability: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {AVAILABILITY.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}
                </select>
              </label>
              <label className="wide">{t.challenge} <span className="opt">({t.optional})</span>
                <select value={f.challenge} onChange={(e) => setF({ ...f, challenge: e.target.value })}>
                  <option value="">{t.chooseOne}</option>
                  {JOIN_CHALLENGES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
                </select>
              </label>
              <label className="wide">{t.about}
                <textarea rows={4} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} required minLength={20} maxLength={400} />
              </label>
              <small className="wide">{t.aboutHint}</small>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">4</span>{t.confirmStep}</legend>
            <label className="check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} required />{t.adult}</label>
            <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />{t.consent}</label>
          </fieldset>

          {error && <p className="error" role="alert">{t.errors[error] ?? t.errors.other}</p>}
          <div className="reg-submit">
            <span>{f.emirate ? <b>{emirateName(f.emirate, lang)}</b> : null}</span>
            <button className="btn" disabled={busy}>{busy ? t.sending : t.send}</button>
          </div>
        </form>
        {tally}
      </div>
    </main>
  );
}
