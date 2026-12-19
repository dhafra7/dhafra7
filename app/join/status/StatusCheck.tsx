"use client";
import { useEffect, useState } from "react";
import Arrow from "@/components/Arrow";
import { EmirateLandmark } from "@/components/EmirateIcon";
import LanguageButton from "../LanguageButton";
import "../join.css";
import { EMIRATE_ARABIC, type Emirate, type SelectionStatus } from "@/lib/types";

type Lang = "en" | "ar";
const STEP: Record<SelectionStatus, number> = { applied: 0, shortlisted: 1, selected: 3, reserve: 2, "not-selected": 2 };

type Result = { id: string; emirate: Emirate; status: SelectionStatus; captain: boolean; squadAnnounced: boolean; teamName: string | null };

const TEXT = {
  en: {
    eyebrow: "Team selection", title: "Check your application", ref: "Your reference", contact: "WhatsApp number or email you applied with",
    check: "Check", checking: "Checking…", notFound: "No application matches that reference and contact.", failed: "Could not check right now. Please try again.",
    label: { applied: "Received", shortlisted: "Shortlisted", selected: "Selected", reserve: "Reserve", "not-selected": "Not selected this season" } as Record<SelectionStatus, string>,
    say: {
      applied: "We have your application. We will read it soon.",
      shortlisted: "You are on the shortlist. We will contact you on WhatsApp or email with your trial time.",
      selected: "You are in your emirate's squad. The organiser will contact you before the first round.",
      reserve: "You are a reserve. If a place opens in the squad, we will contact you first.",
      "not-selected": "Thank you for applying. You were not picked this season. Please apply again next season.",
    } as Record<SelectionStatus, string>,
    captain: "You are the team captain.", announced: (n: string) => `Squad announced: ${n}.`, apply: "Apply to compete",
    stepsTitle: "How selection works",
    steps: ["We read every application.", "We invite a shortlist to a short trial.", "We pick up to 5 people per emirate, one of them captain.", "We announce the team."],
    you: "You are here",
    when: "When you hear back: first, a host festival must confirm Round 1. Then we set the reply date. We post it on this page. No date is set yet.",
  },
  ar: {
    eyebrow: "اختيار الفرق", title: "تحقّق من حالة طلبك", ref: "رقم طلبك", contact: "رقم الواتساب أو البريد الذي قدّمت به",
    check: "تحقّق", checking: "جارٍ التحقق…", notFound: "لا يوجد طلب يطابق هذا الرقم وبيانات التواصل.", failed: "تعذّر التحقق الآن. حاول مرة أخرى.",
    label: { applied: "تم الاستلام", shortlisted: "في القائمة الأولية", selected: "تم اختيارك", reserve: "احتياط", "not-selected": "لم يتم اختيارك هذا الموسم" } as Record<SelectionStatus, string>,
    say: {
      applied: "وصلنا طلبك، وسنراجعه مع باقي طلبات إمارتك.",
      shortlisted: "أنت في القائمة الأولية. سنتواصل معك عبر الواتساب أو البريد بموعد التجربة.",
      selected: "أنت في فريق إمارتك. سيتواصل معك المنظّم قبل الجولة الأولى.",
      reserve: "أنت في الاحتياط. إذا شغر مكان في الفريق نتواصل معك أولاً.",
      "not-selected": "شكراً لتقديمك. لم يتم اختيارك هذا الموسم، ويسعدنا أن تقدّم في الموسم القادم.",
    } as Record<SelectionStatus, string>,
    captain: "أنت قائد الفريق.", announced: (n: string) => `تم إعلان الفريق: ${n}.`, apply: "قدّم للمنافسة",
    stepsTitle: "كيف يتم الاختيار",
    steps: ["نراجع كل الطلبات الخاصة بإمارتك.", "ندعو أصحاب القائمة الأولية إلى تجربة قصيرة.", "نختار ما يصل إلى خمسة أشخاص لكل إمارة، أحدهم قائد، مع احتياط.", "نعلن الفريق."],
    you: "أنت هنا",
    when: "موعد الرد: نحدده عندما يؤكد مهرجان مستضيف الجولة الأولى، وننشره في هذه الصفحة. لم يُحدَّد موعد بعد.",
  },
};

export default function StatusCheck({ initialLang, initialId }: { initialLang: Lang; initialId: string }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [id, setId] = useState(initialId);
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const t = TEXT[lang];

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setId(q.get("id") ?? "");
    if (q.get("lang") === "ar") setLang("ar");
  }, []);

  async function check(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(""); setR(null);
    try {
      const res = await fetch(`/api/join/status?id=${encodeURIComponent(id)}&contact=${encodeURIComponent(contact)}`, { cache: "no-store" });
      if (res.status === 404) return setError(t.notFound);
      if (!res.ok) return setError(t.failed);
      setR(await res.json());
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="join join-status" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="page-header">
        <div className="join-status-top">
          <p className="eyebrow">{t.eyebrow}</p>
          <LanguageButton lang={lang} onChange={setLang} />
        </div>
        <h1>{t.title}</h1>
      </header>
      <div className={r ? "join-status-layout has-result" : "join-status-layout"}>
        <form className="sheet" onSubmit={check}>
          <div className="fields">
            <label className="field">{t.ref}<input dir="ltr" value={id} onChange={(e) => setId(e.target.value)} placeholder="JOIN-XXXX" required /></label>
            <label className="field">{t.contact}<input dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} required /></label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="send"><span /><button className="btn" disabled={busy}>{busy ? t.checking : t.check}</button></div>
        </form>
        {r && (
          <section className="card join-result" aria-live="polite">
            <div className="join-result-head">
              <EmirateLandmark emirate={r.emirate} size={48} />
              <div>
                <h2>{lang === "ar" ? EMIRATE_ARABIC[r.emirate] : r.emirate}</h2>
                <span className={`sel-status ${r.status}`}>{t.label[r.status]}</span>
              </div>
            </div>
            <p>{t.say[r.status]}</p>
            {r.captain && r.status === "selected" && <p className="success">{t.captain}</p>}
            {r.squadAnnounced && r.teamName && <p className="muted">{t.announced(r.teamName)}</p>}
          </section>
        )}
      </div>
      <section className="card join-selection">
        <h2>{t.stepsTitle}</h2>
        <ol className="join-steps">
          {t.steps.map((s, i) => (
            <li key={s} aria-current={r && STEP[r.status] === i ? "step" : undefined}>
              {s}
              {r && STEP[r.status] === i && <b className="join-here"> · {t.you}</b>}
            </li>
          ))}
        </ol>
        <p className="muted">{t.when}</p>
      </section>
      <p className="join-status-apply"><a className="go" href={`/join?lang=${lang}`}>{t.apply} <Arrow /></a></p>
    </main>
  );
}
