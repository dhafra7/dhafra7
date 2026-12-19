"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { EmirateLandmark } from "@/components/EmirateIcon";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import { postJson } from "@/components/live";
import { useLang } from "@/components/LangProvider";
import LanguageSwitch from "@/components/LanguageSwitch";
import { AVAILABILITY, DOC_MAX_BYTES, DOC_MAX_FILES, DOC_TYPES, EMIRATES, EMIRATE_ARABIC, FITNESS, GENDERS, JOIN_CHALLENGES, STRENGTHS, type Emirate } from "@/lib/types";
import "./join.css";

type Doc = { name: string; type: string; data: string; size: number };

const readAsBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

type Lang = "en" | "ar";
type Counts = { counts: Record<Emirate, number>; total: number; id?: string };

const TEXT = {
  en: {
    switchTo: "العربية",
    eyebrow: "Team applications are open",
    title: "Compete for your emirate",
    lead: "Apply on your own. After a short trial, we pick up to 5 people per emirate.",
    emirateStep: "Your emirate",
    emirateHint: "The emirate you want to represent.",
    aboutStep: "About you",
    name: "Full name",
    age: "Age",
    gender: "Gender",
    town: "Where you live",
    townHint: "Town or area, for example Al Ain or Madinat Zayed.",
    bringStep: "What you bring",
    strengths: "Your strengths",
    strengthsHint: "Pick all that fit.",
    strengthOther: "Your other strength",
    fitness: "How active are you?",
    availability: "Which rounds can you attend?",
    about: "Why should we pick you?",
    aboutHint: "2 or 3 sentences about your sport, skills or experience (20 to 400 characters).",
    whatsapp: "WhatsApp number",
    whatsappHint: "A UAE mobile starting with 05.",
    email: "Email",
    docsTitle: "Supporting documents",
    docsHint: "For example a sports certificate or race result. PDF, JPG or PNG. Up to 2 files, 1 MB each.",
    docsPick: "Attach files",
    docsRemove: "Remove",
    docLink: "Or a link",
    docLinkHint: "For example a video of you or a sports profile.",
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
    steps: ["We read every application.", "We invite a shortlist to a short trial.", "We pick up to 5 people per emirate, one of them captain.", "We announce the team."],
    when: "When you hear back: first, a host festival must confirm Round 1. Then we set the reply date. Check your status page for it.",
    status: "Check your status",
    applyingFor: "Applying for",
    copy: "Copy",
    copied: "Copied",
    doneAgain: "If you apply again with the same number or email, we update this application.",
    home: "About Dhafra7",
    errors: {
      emirate: "Choose your emirate.",
      name: "Write your full name.",
      whatsapp: "That WhatsApp number does not look right. UAE numbers are 05 followed by 8 digits, for example 050 412 7389.",
      email: "That email does not look right.",
      gender: "Choose your gender.",
      strengthOther: "Tell us your other strength.",
      docs: "Attach PDF, JPG or PNG files only, at most 2.",
      docSize: "Each file must be 1 MB or smaller. Try a photo of the page instead of a scan.",
      docLink: "The link must start with https://",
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
      offline: "No connection, so your application was not sent. Check your signal and try again.",
    } as Record<string, string>,
  },
  ar: {
    switchTo: "English",
    eyebrow: "باب التقديم للفرق مفتوح",
    title: "نافِس باسم إمارتك",
    lead: "سبعة فرق، فريق لكل إمارة، تتنافس في تحديات ضمن مهرجانات الظفرة. قدّم طلبك بشكل فردي: نُعدّ قائمة أولية وندعو المرشّحين فيها إلى تجربة قصيرة، ثم نختار ما يصل إلى خمسة أشخاص لكل إمارة بينهم قائد الفريق.",
    emirateStep: "إمارتك",
    emirateHint: "الإمارة التي تريد أن تمثّلها.",
    aboutStep: "معلوماتك",
    name: "الاسم الكامل",
    age: "العمر",
    gender: "الجنس",
    town: "مكان السكن",
    townHint: "المدينة أو المنطقة، مثل العين أو مدينة زايد.",
    bringStep: "ما الذي تضيفه للفريق",
    strengths: "نقاط قوتك",
    strengthsHint: "اختر كل ما ينطبق عليك. الفريق القوي يجمع بينها.",
    strengthOther: "نقطة قوتك الأخرى",
    fitness: "ما مستوى نشاطك؟",
    availability: "أي الجولات تستطيع حضورها؟",
    about: "لماذا نختارك؟",
    aboutHint: "جملتان أو ثلاث: خبرتك، رياضتك، مهاراتك التراثية، أي شيء يساعد (من 20 إلى 400 حرف).",
    whatsapp: "رقم الواتساب",
    whatsappHint: "رقم متحرك إماراتي يبدأ بـ 05، أو رقم دولي مع رمز الدولة.",
    email: "البريد الإلكتروني",
    docsTitle: "مستندات داعمة",
    docsHint: "أي شيء يدعم طلبك: شهادة رياضية أو من نادٍ، نتيجة سباق، دورة تراثية أو دورة إسعافات أولية. ملفات PDF أو JPG أو PNG، ملفان كحد أقصى، 1 ميغابايت لكل ملف.",
    docsPick: "أرفق ملفات",
    docsRemove: "إزالة",
    docLink: "أو رابط",
    docLinkHint: "مثل حسابك في Strava أو صفحة نادٍ أو فيديو لك. يجب أن يبدأ بـ \u2066https://\u2069",
    contactHint: "اكتب واحداً منهما على الأقل لنتواصل معك.",
    challenge: "أي تحدٍّ تودّ أن تجرّبه أكثر؟",
    optional: "اختياري",
    pickOne: "اختر",
    chooseOne: "اختر تحدياً",
    confirmStep: "التأكيد",
    adult: "عمري 18 عاماً أو أكثر.",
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
    when: "موعد الرد: نحدّده بعد أن يؤكّد أحد المهرجانات استضافة الجولة الأولى. تابع صفحة حالة طلبك.",
    steps: ["نراجع كل الطلبات الخاصة بإمارتك.", "ندعو المرشّحين في القائمة الأولية إلى تجربة قصيرة.", "نختار ما يصل إلى خمسة أشخاص لكل إمارة، أحدهم قائد، مع احتياط.", "نعلن الفريق ويظهر في لوحة الصدارة."],
    status: "تابع حالة طلبك",
    applyingFor: "تقدّم لفريق",
    copy: "نسخ",
    copied: "تم النسخ",
    doneAgain: "إذا قدّمت مرة أخرى بنفس الرقم أو البريد، نحدّث هذا الطلب.",
    home: "عن Dhafra7",
    errors: {
      emirate: "اختر إمارتك.",
      name: "اكتب اسمك الكامل.",
      whatsapp: "رقم الواتساب غير صحيح. الأرقام الإماراتية تبدأ بـ 05 ثم 8 أرقام، مثل \u2066050 412 7389\u2069.",
      email: "البريد الإلكتروني غير صحيح.",
      gender: "اختر الجنس.",
      strengthOther: "اكتب نقطة قوتك الأخرى.",
      docs: "أرفق ملفات PDF أو JPG أو PNG فقط، ملفين كحد أقصى.",
      docSize: "يجب ألا يتجاوز حجم كل ملف 1 ميغابايت.",
      docLink: "يجب أن يبدأ الرابط بـ \u2066https://\u2069",
      contact: "اكتب رقم واتساب أو بريداً إلكترونياً.",
      age: "اكتب عمرك (18 عاماً أو أكثر).",
      town: "أخبرنا أين تسكن.",
      strengths: "اختر نقطة قوة واحدة على الأقل.",
      fitness: "أخبرنا عن مستوى نشاطك.",
      availability: "أخبرنا أي الجولات تستطيع حضورها.",
      about: "أخبرنا في جملتين أو ثلاث لماذا نختارك.",
      adult: "يجب أن يكون عمرك 18 عاماً أو أكثر لتقديم الطلب.",
      consent: "ضع علامة في المربع لتوافق على أن نتواصل معك.",
      other: "لم يُرسل طلبك. يُرجى المحاولة مرة أخرى.",
      offline: "لا يوجد اتصال، لذلك لم يُرسل طلبك. تحقّق من الشبكة وحاول مرة أخرى.",
    } as Record<string, string>,
  },
};

const emirateName = (e: Emirate, lang: Lang) => (lang === "ar" ? EMIRATE_ARABIC[e] : e);

export default function JoinForm() {
  const lang = useLang();
  const [from, setFrom] = useState("");
  const [f, setF] = useState({ emirate: "" as Emirate | "", name: "", age: "", town: "", whatsapp: "", email: "", challenge: "", fitness: "", availability: "", about: "", gender: "", strengthOther: "", docLink: "", website: "" });
  const [docs, setDocs] = useState<Doc[]>([]);
  const [strengths, setStrengths] = useState<string[]>([]);
  const [ref, setRef] = useState("");
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Emirate | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [copied, setCopied] = useState(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const t = TEXT[lang];

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setFrom(q.get("from") ?? "");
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
    if (!f.gender) return setError("gender");
    setBusy(true); setError(null);
    const { ok, offline, data } = await postJson<Counts & { code?: string }>("/api/join", { ...f, strengths, adult, consent, from, docs: docs.map(({ name, type, data }) => ({ name, type, data })) });
    setBusy(false);
    if (!ok) return setError(offline ? "offline" : data.code ?? "other");
    setCounts(data);
    setRef(data.id ?? "");
    setDone(f.emirate as Emirate);
  }

  async function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...docs];
    for (const file of Array.from(list)) {
      if (next.length >= DOC_MAX_FILES || !DOC_TYPES.includes(file.type)) { setError("docs"); continue; }
      if (file.size > DOC_MAX_BYTES) { setError("docSize"); continue; }
      next.push({ name: file.name, type: file.type, size: file.size, data: await readAsBase64(file) });
    }
    setDocs(next);
  }

  async function copyRef() {
    try {
      await navigator.clipboard.writeText(ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  }

  const tally = (
    <section className="join-tally" aria-labelledby="tally-title" aria-live="polite">
      <h2 id="tally-title">{t.countsTitle}</h2>
      <table>
        <tbody>
          {EMIRATES.map((e) => (
            <tr key={e}>
              <th scope="row"><span className="team-line"><EmirateLandmark emirate={e} size={26} />{emirateName(e, lang)}</span></th>
              <td className="num">{counts ? counts.counts[e] : "–"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr><th scope="row">{t.total}</th><td className="num">{counts ? counts.total : "–"}</td></tr>
        </tfoot>
      </table>
      <p className="join-privacy">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="1" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
        {t.countsNote}
      </p>
    </section>
  );

  const masthead = (eyebrow: string, title: string, lead?: string) => (
    <section className="land on-dark intro join-intro">
      <LiwaBackdrop />
      <div className="wrap">
        <div className="intro-top">
          <p className="eyebrow">{eyebrow}</p>
          <LanguageSwitch className="on-photo" />
        </div>
        <h1 ref={done ? confirmation : undefined} tabIndex={done ? -1 : undefined}>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </section>
  );

  if (done) {
    return (
      <main className="full-bleed join" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        {masthead(t.doneEyebrow, t.doneTitle)}
        <div className="wrap join-layout">
          <div className="sheet join-done">
            <div className="join-done-head">
              <EmirateLandmark emirate={done} size={56} />
              <p className="success">{t.doneBody(emirateName(done, lang))}</p>
            </div>
            {ref && (
              <div className="join-ref">
                <span className="label">{t.ref}</span>
                <b dir="ltr">{ref}</b>
                <button
                  type="button"
                  className="btn small secondary join-copy-btn"
                  data-copied={copied ? "true" : undefined}
                  onClick={copyRef}
                  aria-live="polite"
                >
                  {copied && (
                    <svg className="copy-check" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 8.5 6.5 12 13 4.5" />
                    </svg>
                  )}
                  {copied ? t.copied : t.copy}
                </button>
              </div>
            )}
            <h2>{t.next}</h2>
            <ol className="join-steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="muted">{t.when}</p>
            <p className="muted">{t.doneAgain}</p>
            <div className="actions">
              <Link className="btn" href={`/join/status?id=${ref}&lang=${lang}`}>{t.status} <Arrow /></Link>
              <Link className="btn secondary" href="/about">{t.home}</Link>
            </div>
          </div>
          <aside className="join-side">{tally}</aside>
        </div>
      </main>
    );
  }

  return (
    <main className="full-bleed join" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      {masthead(t.eyebrow, t.title, t.lead)}
      <div className="wrap join-layout">
        <form className="sheet join-form" onSubmit={submit}>
          <fieldset disabled={busy}>
            <legend id="emirate-title"><span className="step">01</span>{t.emirateStep}</legend>
            <p className="hint">{t.emirateHint}</p>
            <div className="join-picker" role="radiogroup" aria-labelledby="emirate-title">
              {EMIRATES.map((e) => (
                <label key={e} className="join-em">
                  <input type="radio" name="emirate" value={e} required checked={f.emirate === e} onChange={() => setF({ ...f, emirate: e })} />
                  <EmirateLandmark emirate={e} size={40} />
                  <b>{emirateName(e, lang)}</b>
                  {lang === "en" && <span className="join-em-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[e]}</span>}
                  <span className="tick" aria-hidden="true" />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">02</span>{t.aboutStep}</legend>
            <div className="fields">
              <label className="field wide">{t.name}
                <input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required minLength={2} maxLength={100} />
              </label>
              <label className="field">{t.age}
                <input inputMode="numeric" maxLength={3} value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} required />
              </label>
              <label className="field">{t.gender}
                <select value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {GENDERS.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
                </select>
              </label>
              <label className="field wide">{t.town}
                <input autoComplete="address-level2" value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required minLength={2} maxLength={80} />
                <small>{t.townHint}</small>
              </label>
              <label className="field join-contact">{t.whatsapp}
                <input type="tel" dir="ltr" autoComplete="tel" placeholder="05x xxx xxxx" aria-describedby="contact-hint" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} />
              </label>
              <label className="field join-contact">{t.email}
                <input type="email" dir="ltr" autoComplete="email" aria-describedby="contact-hint" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={200} />
              </label>
              <small className="wide join-shared" id="contact-hint">{t.whatsappHint} <b>{t.contactHint}</b></small>
            </div>
            <div className="join-trap" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">03</span>{t.bringStep}</legend>
            <div className="fields">
              <div className="wide">
                <p className="prompt" id="strengths-title">{t.strengths}</p>
                <small>{t.strengthsHint}</small>
                <div className="chips" role="group" aria-labelledby="strengths-title">
                  {STRENGTHS.map((s) => (
                    <label key={s.id} className="chip">
                      <input type="checkbox" checked={strengths.includes(s.id)} onChange={(e) => setStrengths(e.target.checked ? [...strengths, s.id] : strengths.filter((x) => x !== s.id))} />
                      <span className="box" aria-hidden="true" />
                      {s[lang]}
                    </label>
                  ))}
                </div>
              </div>
              {strengths.includes("other") && (
                <label className="field wide">{t.strengthOther}
                  <input value={f.strengthOther} onChange={(e) => setF({ ...f, strengthOther: e.target.value })} required maxLength={80} />
                </label>
              )}
              <label className="field join-half">{t.fitness}
                <select value={f.fitness} onChange={(e) => setF({ ...f, fitness: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {FITNESS.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}
                </select>
              </label>
              <label className="field join-half">{t.availability}
                <select value={f.availability} onChange={(e) => setF({ ...f, availability: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {AVAILABILITY.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}
                </select>
              </label>
              <label className="field wide">{t.challenge} <span className="opt">({t.optional})</span>
                <select value={f.challenge} onChange={(e) => setF({ ...f, challenge: e.target.value })}>
                  <option value="">{t.chooseOne}</option>
                  {JOIN_CHALLENGES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
                </select>
              </label>
              <label className="field wide">{t.about}
                <textarea rows={4} value={f.about} onChange={(e) => setF({ ...f, about: e.target.value })} required minLength={20} maxLength={400} />
                <small>{t.aboutHint}</small>
              </label>
              <div className="wide">
                <p className="prompt">{t.docsTitle} <span className="opt">({t.optional})</span></p>
                <small id="docs-hint">{t.docsHint}</small>
                {docs.length < DOC_MAX_FILES && (
                  <label className="btn secondary join-attach">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" /></svg>
                    {t.docsPick}
                    <input type="file" aria-describedby="docs-hint" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                )}
                {docs.length > 0 && (
                  <ul className="join-docs">
                    {docs.map((d, i) => (
                      <li key={d.name + i}>
                        <bdi dir="ltr">{d.name}</bdi> <small>{Math.ceil(d.size / 1024)} KB</small>
                        <button type="button" className="link-btn" onClick={() => setDocs(docs.filter((_, j) => j !== i))}>{t.docsRemove}</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <label className="field wide">{t.docLink} <span className="opt">({t.optional})</span>
                <input type="url" dir="ltr" placeholder="https://" value={f.docLink} onChange={(e) => setF({ ...f, docLink: e.target.value })} maxLength={300} />
                <small>{t.docLinkHint}</small>
              </label>
            </div>
          </fieldset>

          <fieldset disabled={busy}>
            <legend><span className="step">04</span>{t.confirmStep}</legend>
            <label className="check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} required />{t.adult}</label>
            <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required />{t.consent}</label>
          </fieldset>

          {error && <p className="error" role="alert">{t.errors[error] ?? t.errors.other}</p>}
          <div className="send sticky join-send">
            {f.emirate ? (
              <p className="join-for">
                <EmirateLandmark emirate={f.emirate} size={32} />
                <span><small className="label">{t.applyingFor}</small><b>{emirateName(f.emirate, lang)}</b></span>
              </p>
            ) : <span />}
            <button className="btn" disabled={busy}>{busy ? t.sending : t.send} <Arrow /></button>
          </div>
        </form>
        <aside className="join-side">
          {tally}
          <section className="card join-next" aria-labelledby="next-title">
            <h2 id="next-title">{t.next}</h2>
            <ol className="join-steps">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            <p className="muted">{t.when}</p>
            <Link className="go" href={`/join/status?lang=${lang}`}>{t.status} <Arrow /></Link>
          </section>
        </aside>
      </div>
    </main>
  );
}
