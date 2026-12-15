"use client";
import Link from "next/link";
import { useEffect } from "react";
import { Wordmark } from "@/components/Logo";
import Standings, { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { STATUS_LABEL } from "@/components/status";
import "./overlay.css";

// Big-screen and broadcast overlay without site chrome. It fills any screen,
// from phones to 4K and ultrawide displays, and scales with the viewport.
export default function OverlayPage() {
  const { state } = useLiveState(2000);

  useEffect(() => {
    document.body.classList.add("overlay-body");
    return () => document.body.classList.remove("overlay-body");
  }, []);

  if (!state) {
    return (
      <main className="full-bleed overlay on-dark">
        <div className="ov-inner">
          <header className="ov-head">
            <div className="ov-id">
              <Link href="/" className="ov-home" aria-label="Dhafra7 home"><Wordmark className="ov-wordmark" size={36} /></Link>
              <h1 className="ov-title">Leaderboard</h1>
            </div>
          </header>
        </div>
      </main>
    );
  }

  const live = state.challenges.find((c) => c.status === "live");
  const ranked = hasFinalResults(state.standings);
  const time = new Date(state.generatedAt).toLocaleTimeString("en-GB", {
    timeZone: "Asia/Dubai",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <main className="full-bleed overlay on-dark">
      <div className="ov-inner">
        <header className="ov-head">
          <div className="ov-id">
            <Link href="/" className="ov-home" aria-label="Dhafra7 home"><Wordmark className="ov-wordmark" size={36} /></Link>
            <h1 className="ov-title">Leaderboard</h1>
            <span className="ov-round">
              <span className="ov-round-prefix">Al Dhafra Championship · </span>
              {state.round?.name ?? "Proposed season 2026–27"}
            </span>
            {state.round?.isSimulation && (
              <span className="badge simulation">Simulation</span>
            )}
          </div>

          <div className={`ov-now${live ? " is-live" : ""}`}>
            {live ? (
              <>
                <span className="label">Now scoring · C{live.order}</span>
                <b>{live.title}</b>
              </>
            ) : (
              <>
                <span className="label">Proposed season 2026–27</span>
                <b>Overall</b>
              </>
            )}
          </div>
        </header>

        <section className="ov-board" aria-label="Broadcast leaderboard">
          <Standings standings={state.standings} challenges={state.challenges} compact codes />
        </section>

        <footer className="ov-foot">
          <div className="ov-challenges">
            {state.challenges.map((c) => (
              <span className="ov-ch" key={c.id}>
                <strong>C{c.order}</strong>
                <span>{c.title}</span>
                <span className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</span>
              </span>
            ))}
          </div>
          <div className="ov-clock">
            <span>{ranked ? "Final results only" : "Awaiting first final result"}</span>
            <span>{time} GST</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
