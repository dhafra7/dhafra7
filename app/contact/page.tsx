"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { rich } from "@/lib/i18n/rich";
import { postJson } from "@/components/live";
import { CONTACT_TOPICS } from "@/lib/types";
import "./contact.css";

export default function ContactPage() {
  const [f, setF] = useState({ name: "", contact: "", topic: "", topicOther: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const t = useT();
  useEffect(() => { if (done) confirmation.current?.focus(); }, [done]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy(true); setError(null);
    try {
      const { ok, data } = await postJson<{ error?: string }>("/api/contact", f);
      if (!ok) return setError(data.error ?? "Your message was not sent. Please try again.");
      setDone(true);
    } catch {
      setError("Your message was not sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="contact">
      <header className="page-header">
        <p className="eyebrow">{t("Get in touch")}</p>
        <h1>{t("Contact us")}</h1>
        <p className="lead">{t("Send us a message. We reply by email or WhatsApp within 2 working days.")}</p>
      </header>
      {done ? (
        <section className="sheet contact-sheet contact-done">
          <h2 ref={confirmation} tabIndex={-1}>{t("Message sent")}</h2>
          <p className="success">{rich(t("Thank you, {name}. We will reply to <0>{contact}</0>.", { name: f.name.split(" ")[0], contact: f.contact }), [(s) => <bdi dir="ltr">{s}</bdi>])}</p>
          <p><a className="btn secondary" href="/">{t("Back to Dhafra7")}</a></p>
        </section>
      ) : (
        <form className="sheet contact-sheet" onSubmit={submit}>
          <fieldset disabled={busy}>
            <div className="fields">
              <label className="field">{t("Your name")}
                <input autoComplete="name" value={f.name} onChange={set("name")} required minLength={2} maxLength={100} />
              </label>
              <label className="field">{t("Email or WhatsApp number")}
                <input dir="ltr" autoComplete="email" value={f.contact} onChange={set("contact")} required maxLength={200} />
              </label>
              <label className="field wide">{t("What is it about?")}
                <select value={f.topic} onChange={set("topic")} required>
                  <option value="">{t("Choose…")}</option>
                  {CONTACT_TOPICS.map((x) => <option key={x} value={x}>{t(x)}</option>)}
                </select>
              </label>
              {f.topic === "Other" && (
                <label className="field wide">{t("Your topic")}
                  <input placeholder={t("Tell us the topic")} value={f.topicOther} onChange={set("topicOther")} required maxLength={80} />
                </label>
              )}
              <label className="field wide">{t("Your message")}
                <textarea rows={6} value={f.message} onChange={set("message")} required minLength={10} maxLength={2000} />
              </label>
            </div>
            <div className="join-trap" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label>
            </div>
          </fieldset>
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="send">
            <small>{t("We use your details only to reply to this message.")}</small>
            <button className="btn" disabled={busy}>{t(busy ? "Sending…" : "Send message")} <Arrow /></button>
          </div>
        </form>
      )}
      <p className="contact-faq">{t("Looking for quick answers?")} <Link className="go" href="/about">{t("About and FAQ")} <Arrow /></Link></p>
    </main>
  );
}
