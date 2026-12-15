"use client";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import SimBanner from "@/components/SimBanner";
import { EmirateLandmark } from "@/components/EmirateIcon";
import { useLiveState } from "@/components/live";
import { EMIRATES, EMIRATE_ARABIC, SQUAD_MAX, type Emirate } from "@/lib/types";
import { useEffect, useState } from "react";
import "./register.css";

const STEPS: [string, string][] = [
  ["Apply", "Anyone 18 or older can apply for the emirate they live in."],
  ["Shortlist", "We read every application and choose a shortlist."],
  ["Trial", "The shortlist does a short trial: a run, a heritage skill and a quiz."],
  ["Squad announced", `We pick up to ${SQUAD_MAX} people per emirate, one of them captain. The team then appears on the Leaderboard.`],
];

// Teams are no longer claimed on a first-come basis. This page explains the selection
// and shows where each emirate stands; people apply one by one at /join.
export default function SelectionPage() {
  const { state } = useLiveState(10000);
  const [counts, setCounts] = useState<Record<Emirate, number> | null>(null);
  useEffect(() => {
    fetch("/api/join", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => d && setCounts(d.counts)).catch(() => {});
  }, []);
  const team = (e: Emirate) => state?.teams.find((t) => t.emirate === e);

  return (
    <main className="selection">
      <header className="page-header">
        <p className="eyebrow">Proposed season 2026–27 · Team selection</p>
        <h1>How teams are chosen</h1>
        <p className="lead">
          People apply one by one. Then we pick the best mix for each emirate.
        </p>
        <div className="actions">
          <Link className="btn" href="/join">Apply to compete <Arrow /></Link>
          <Link className="btn secondary" href="/join/status">Check your application</Link>
        </div>
      </header>

      <ol className="selection-stages">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="step">{String(i + 1).padStart(2, "0")}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </li>
        ))}
      </ol>

      <section className="section">
        <div className="section-head">
          <h2>Selection status</h2>
          <p className="muted">We show names only after a team is announced.</p>
        </div>
        <div className="table-wrap selection-table">
          <table>
            <thead><tr><th scope="col">Emirate</th><th scope="col" className="num">Applications</th><th scope="col">Status</th></tr></thead>
            <tbody>
              {EMIRATES.map((e) => {
                const t = team(e);
                const announced = t && !t.placeholder;
                return (
                  <tr key={e}>
                    <th scope="row">
                      <span className="team-line"><EmirateLandmark emirate={e} /><span>{e} <span className="selection-ar" lang="ar" dir="rtl">{EMIRATE_ARABIC[e]}</span></span></span>
                    </th>
                    <td className="num">{counts ? counts[e] : "–"}</td>
                    <td>
                      {announced
                        ? <><span className="sel-status selected">Squad announced</span> <small>{t!.name}: captain {t!.captainName}{t!.members.length ? `, ${t!.members.join(", ")}` : ""}</small></>
                        : <span className="sel-status">Selection open</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <SimBanner />
      </section>
    </main>
  );
}
