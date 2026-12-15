"use client";
import { useEffect, useRef, useState } from "react";
import EmirateIcon from "@/components/EmirateIcon";
import { postJson } from "@/components/live";
import { AVAILABILITY, DOC_MAX_BYTES, DOC_MAX_FILES, DOC_TYPES, EMIRATES, EMIRATE_ARABIC, FITNESS, GENDERS, JOIN_CHALLENGES, STRENGTHS, type Emirate } from "@/lib/types";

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
    lead: "Seven teams, one for each emirate, compete in challenges at Al Dhafra's festivals. Apply on your own: we shortlist applicants, invite them to a trial, and pick five people per emirate, including a captain.",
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
    strengthsHint: "Pick all that fit. A strong team mixes them.",
    strengthOther: "Your other strength",
    fitness: "How active are you?",
    availability: "Which rounds can you attend?",
    about: "Why should we pick you?",
    aboutHint: "Two or three sentences: experience, sport, heritage skills, anything that helps.",
    whatsapp: "WhatsApp number",
    whatsappHint: "A UAE mobile starting 05, or an international number with its country code.",
    email: "Email",
    docsTitle: "Supporting documents",
    docsHint: "Anything that backs up your application: a sports or club certificate, a race result, a heritage or first-aid course. PDF, JPG or PNG, up to 2 files, 1 MB each.",
    docsPick: "Attach files",
    docsRemove: "Remove",
    docLink: "Or a link",
    docLinkHint: "For example a Strava profile, a club page or a video of you in action. Must start with https://",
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
    aboutHint: "جملتان أو ثلاث: خبرتك، رياضتك، مهاراتك التراثية، أي شيء يساعد.",
    whatsapp: "رقم الواتساب",
    whatsappHint: "رقم متحرك إماراتي يبدأ بـ 05، أو رقم دولي مع رمز الدولة.",
    email: "البريد الإلكتروني",
    docsTitle: "مستندات داعمة",
    docsHint: "أي شيء يدعم طلبك: شهادة رياضية أو من نادٍ، نتيجة سباق، دورة تراثية أو دورة إسعافات أولية. ملفات PDF أو JPG أو PNG، ملفان كحد أقصى، 1 ميغابايت لكل ملف.",
    docsPick: "أرفق ملفات",
    docsRemove: "إزالة",
    docLink: "أو رابط",
    docLinkHint: "مثل حسابك في Strava أو صفحة نادٍ أو فيديو لك. يجب أن يبدأ بـ https://",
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
      whatsapp: "رقم الواتساب غير صحيح. الأرقام الإماراتية تبدأ بـ 05 ثم 8 أرقام، مثل 050 412 7389.",
      email: "البريد الإلكتروني غير صحيح.",
      gender: "اختر الجنس.",
      strengthOther: "اكتب نقطة قوتك الأخرى.",
      docs: "أرفق ملفات PDF أو JPG أو PNG فقط، ملفين كحد أقصى.",
      docSize: "يجب ألا يتجاوز حجم كل ملف 1 ميغابايت.",
      docLink: "يجب أن يبدأ الرابط بـ https://",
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
    if (!f.gender) return setError("gender");
    setBusy(true); setError(null);
    try {
      const { ok, data } = await postJson<Counts & { code?: string }>("/api/join", { ...f, strengths, adult, consent, from, docs: docs.map(({ name, type, data }) => ({ name, type, data })) });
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
              <label>{t.gender}
                <select value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })} required>
                  <option value="">{t.pickOne}</option>
                  {GENDERS.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
                </select>
              </label>
              <label className="wide">{t.town}
                <input autoComplete="address-level2" value={f.town} onChange={(e) => setF({ ...f, town: e.target.value })} required minLength={2} maxLength={80} />
              </label>
              <small className="wide">{t.townHint}</small>
              <label>{t.whatsapp}
                <input type="tel" dir="ltr" autoComplete="tel" placeholder="05x xxx xxxx" value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} />
              </label>
              <label>{t.email}
                <input type="email" dir="ltr" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={200} />
              </label>
              <small className="wide">{t.whatsappHint} {t.contactHint}</small>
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
            {strengths.includes("other") && (
              <div className="reg-fields">
                <label className="wide">{t.strengthOther}
                  <input value={f.strengthOther} onChange={(e) => setF({ ...f, strengthOther: e.target.value })} required maxLength={80} />
                </label>
              </div>
            )}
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
            <p className="field-label">{t.docsTitle} <span className="opt">({t.optional})</span></p>
            <p className="muted"><small>{t.docsHint}</small></p>
            <div className="doc-upload">
              {docs.length < DOC_MAX_FILES && (
                <label className="btn small secondary">
                  {t.docsPick}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                </label>
              )}
              {docs.length > 0 && (
                <ul className="doc-list">
                  {docs.map((d, i) => (
                    <li key={d.name + i}>
                      <span dir="ltr">{d.name}</span> <small className="muted">{Math.ceil(d.size / 1024)} KB</small>
                      <button type="button" className="link-btn" onClick={() => setDocs(docs.filter((_, j) => j !== i))}>{t.docsRemove}</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="reg-fields">
              <label className="wide">{t.docLink} <span className="opt">({t.optional})</span>
                <input type="url" dir="ltr" placeholder="https://" value={f.docLink} onChange={(e) => setF({ ...f, docLink: e.target.value })} maxLength={300} />
              </label>
              <small className="wide">{t.docLinkHint}</small>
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
