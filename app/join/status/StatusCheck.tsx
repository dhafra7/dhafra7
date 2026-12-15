"use client";
import { useEffect, useState } from "react";
import EmirateIcon from "@/components/EmirateIcon";
import { EMIRATE_ARABIC, type Emirate, type SelectionStatus } from "@/lib/types";

type Lang = "en" | "ar";
type Result = { id: string; emirate: Emirate; status: SelectionStatus; captain: boolean; squadAnnounced: boolean; teamName: string | null };

const TEXT = {
  en: {
    eyebrow: "Team selection", title: "Check your application", ref: "Your reference", contact: "WhatsApp number or email you applied with",
    check: "Check", checking: "Checking…", notFound: "No application matches that reference and contact.", failed: "Could not check right now. Please try again.",
    label: { applied: "Received", shortlisted: "Shortlisted", selected: "Selected", reserve: "Reserve", "not-selected": "Not selected this season" } as Record<SelectionStatus, string>,
    say: {
      applied: "We have your application and will review it with the others for your emirate.",
      shortlisted: "You are on the shortlist. We will contact you on WhatsApp or email with your trial time.",
      selected: "You are in your emirate's squad. The organiser will contact you before the first round.",
      reserve: "You are a reserve. If a place opens in the squad, we will contact you first.",
      "not-selected": "Thank you for applying. You were not picked this season, and you are welcome to apply again next season.",
    } as Record<SelectionStatus, string>,
    captain: "You are the team captain.", announced: (n: string) => `Squad announced: ${n}.`, apply: "Apply to compete",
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
  },
};

export default function StatusCheck() {
  const [lang, setLang] = useState<Lang>("en");
  const [id, setId] = useState("");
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
    <main className="join" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="join-top">
        <p className="eyebrow">{t.eyebrow}</p>
        <button type="button" className="btn small secondary join-lang" lang={lang === "en" ? "ar" : "en"} onClick={() => setLang(lang === "en" ? "ar" : "en")}>
          {lang === "en" ? "العربية" : "English"}
        </button>
      </div>
      <h1>{t.title}</h1>
      <div className="reg-layout">
        <form className="card reg-form" onSubmit={check}>
          <div className="reg-fields">
            <label>{t.ref}<input dir="ltr" value={id} onChange={(e) => setId(e.target.value)} placeholder="JOIN-XXXX" required /></label>
            <label>{t.contact}<input dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} required /></label>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="reg-submit"><span /><button className="btn" disabled={busy}>{busy ? t.checking : t.check}</button></div>
        </form>
        {r && (
          <aside className="card reg-done" aria-live="polite">
            <EmirateIcon emirate={r.emirate} size={56} />
            <p><b>{lang === "ar" ? EMIRATE_ARABIC[r.emirate] : r.emirate}</b> · <span className={`sel-status ${r.status}`}>{t.label[r.status]}</span></p>
            <p>{t.say[r.status]}</p>
            {r.captain && r.status === "selected" && <p className="success">{t.captain}</p>}
            {r.squadAnnounced && r.teamName && <p className="muted">{t.announced(r.teamName)}</p>}
          </aside>
        )}
      </div>
      <p><a href="/join">{t.apply}</a></p>
    </main>
  );
}
