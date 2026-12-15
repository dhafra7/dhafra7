"use client";
import { useState } from "react";
import { postJson } from "@/components/live";
import { CONTACT_TOPICS } from "@/lib/types";

export default function ContactPage() {
  const [f, setF] = useState({ name: "", contact: "", topic: "", topicOther: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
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
    <main>
      <p className="eyebrow">Get in touch</p>
      <h1>Contact us</h1>
      <p className="lead">Questions about competing, the youth crew, judging, selling at the souq or partnering with Dhafra7? Send us a message and the organising team will reply by email or WhatsApp, usually within two working days.</p>
      {done ? (
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Message sent</h2>
          <p className="success">Thank you, {f.name.split(" ")[0]}. We will reply to {f.contact}.</p>
          <p><a className="btn secondary" href="/">Back to Dhafra7</a></p>
        </div>
      ) : (
        <form className="card" onSubmit={submit} style={{ maxWidth: 680 }}>
          <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0 }}>
            <label>Your name</label>
            <input autoComplete="name" value={f.name} onChange={set("name")} required minLength={2} maxLength={100} />
            <label>Email or WhatsApp number</label>
            <input dir="ltr" autoComplete="email" value={f.contact} onChange={set("contact")} required maxLength={200} />
            <label>What is it about?</label>
            <select value={f.topic} onChange={set("topic")} required>
              <option value="">Choose…</option>
              {CONTACT_TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
            {f.topic === "Other" && <input aria-label="What is it about?" placeholder="Tell us the topic" value={f.topicOther} onChange={set("topicOther")} required maxLength={80} />}
            <label>Your message</label>
            <textarea rows={6} value={f.message} onChange={set("message")} required minLength={10} maxLength={2000} />
            <div className="join-trap" aria-hidden="true">
              <label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} /></label>
            </div>
            <p className="muted"><small>We use your details only to reply to this message.</small></p>
            {error && <p className="error" role="alert">{error}</p>}
            <p><button className="btn">{busy ? "Sending…" : "Send message"}</button></p>
          </fieldset>
        </form>
      )}
      <p className="muted">Looking for quick answers? See the <a href="/about">About and FAQ</a> page.</p>
    </main>
  );
}
