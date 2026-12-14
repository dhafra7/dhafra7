"use client";
import { useEffect } from "react";
import Standings from "@/components/Standings";
import { useLiveState } from "@/components/live";

// Big-screen and broadcast overlay. Open full screen on a laptop plugged into
// the screen, or add it as a browser source in OBS.
export default function OverlayPage() {
  const { state } = useLiveState(2000);
  useEffect(() => {
    document.body.classList.add("overlay-body");
    return () => document.body.classList.remove("overlay-body");
  }, []);
  if (!state) return <main className="overlay on-dark"><h1>The Seven</h1></main>;
  const live = state.challenges.find((c) => c.status === "live");
  return (
    <main className="overlay on-dark">
      <div className="ov-head">
        <div>
          <h1>Standings</h1>
          <p className="ov-sub">The Seven · Al Dhafra Championship · {state.round?.name ?? "Season"} · Simulation</p>
        </div>
        <div className="now">{live ? <>Now scoring<b>{live.title}</b></> : <>Season 2026–27<b>Overall</b></>}</div>
      </div>
      <Standings standings={state.standings} challenges={state.challenges} compact codes />
    </main>
  );
}
