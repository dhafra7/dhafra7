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
  if (!state) return <main className="overlay"><h1>The Seven</h1></main>;
  const live = state.challenges.find((c) => c.status === "live");
  return (
    <main className="overlay">
      <h1>The Seven · {state.round?.name ?? "Season"} <small style={{ fontSize: "1rem", color: "#c9b891" }}>simulation</small></h1>
      {live && <p style={{ color: "#ff9d7a", fontSize: "1.3rem" }}>Now scoring: {live.title}</p>}
      <Standings standings={state.standings} challenges={state.challenges} compact />
    </main>
  );
}
