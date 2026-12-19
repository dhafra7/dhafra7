"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { useFlipList } from "@/components/Motion";
import { Wordmark, duneSeven } from "@/components/Logo";
import { hasFinalResults } from "@/components/Standings";
import { useLiveState } from "@/components/live";
import { STATUS_LABEL } from "@/components/status";
import { EMIRATE_CODE, TEAM_COLOR, TEAM_GLOW } from "@/lib/brand";
import { emirateName, locale } from "@/lib/i18n";
import type { Emirate } from "@/lib/types";
import "./overlay.css";

const teamVars = (e: Emirate, share: number) => ({
  "--team": TEAM_COLOR[e],
  "--team-glow": TEAM_GLOW[e],
  "--share": `${share}%`,
}) as CSSProperties;

// Big-screen and broadcast overlay without site chrome. It fills any screen,
// from phones to 4K and ultrawide displays, and scales with the viewport.
export default function OverlayPage() {
  const { state } = useLiveState(2000);
  const t = useT();
  const standings = state?.standings;
  const { register, deltas } = useFlipList((standings ?? []).map((s) => s.teamId));

  // Detect score updates during live polling: flash rows and the header pill.
  const prevPoints = useRef<Map<string, number> | null>(null);
  const [swept, setSwept] = useState<Record<string, boolean>>({});
  const [updated, setUpdated] = useState(false);
  useEffect(() => {
    if (!standings) return;
    if (prevPoints.current === null) {
      prevPoints.current = new Map(standings.map((s) => [s.teamId, s.points]));
      return;
    }
    const rows: Record<string, boolean> = {};
    let any = false;
    for (const s of standings) {
      const before = prevPoints.current.get(s.teamId);
      if (before !== undefined && before !== s.points) {
        rows[s.teamId] = true;
        any = true;
      }
    }
    prevPoints.current = new Map(standings.map((s) => [s.teamId, s.points]));
    if (any) {
      setSwept(rows);
      setUpdated(true);
      const t = setTimeout(() => setSwept({}), 1600);
      const t2 = setTimeout(() => setUpdated(false), 4000);
      return () => { clearTimeout(t); clearTimeout(t2); };
    }
  }, [standings]);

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
              <Link href="/" className="ov-home" aria-label={t("Dhafra7 home")}><Wordmark className="ov-wordmark" size={36} /></Link>
              <h1 className="ov-title">{t("Leaderboard")}</h1>
            </div>
          </header>
        </div>
      </main>
    );
  }

  const live = state.challenges.find((c) => c.status === "live");
  const ranked = hasFinalResults(state.standings);
  const leaderPoints = Math.max(0, ...state.standings.map((s) => s.points));
  const time = new Date(state.generatedAt).toLocaleTimeString(locale(t.lang), {
    timeZone: "Asia/Dubai",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <main className="full-bleed overlay on-dark">
      <svg className="ov-dunes" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
        {[1.3, 1.62, 2, 2.46, 3.02, 3.7, 4.54].map((scale) => (
          <path key={scale} d={duneSeven} transform={`scale(${scale}) translate(-50 -50)`} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="ov-inner">
        <header className="ov-head">
          <div className="ov-id">
            <Link href="/" className="ov-home" aria-label={t("Dhafra7 home")}><Wordmark className="ov-wordmark" size={36} /></Link>
            <h1 className="ov-title">{t("Leaderboard")}</h1>
            <span className="ov-round">
              <span className="ov-round-prefix">{t("Al Dhafra Championship, ")}</span>
              {t(state.round?.name ?? "Proposed season 2026–27")}
            </span>
            {state.round?.isSimulation && (
              <span className="badge simulation">{t("Simulation")}</span>
            )}
            {updated && <span className="ov-updated" role="status">{t("Scores updated")}</span>}
          </div>

          <div className={`ov-now${live ? " is-live" : ""}`}>
            {live ? (
              <>
                <span className="label"><span className="ov-beacon" aria-hidden="true" />{t("Now scoring C{n}", { n: live.order })}</span>
                <b>{t(live.title)}</b>
              </>
            ) : (
              <>
                <span className="label">{t("Proposed season 2026–27")}</span>
                <b>{t("Overall")}</b>
              </>
            )}
          </div>
        </header>

        <section className="ov-board" aria-label={t("Broadcast leaderboard")}>
          <table className="board compact ov-live-board" aria-label={t("Season leaderboard")}>
            <thead>
              <tr>
                <th scope="col" className="pos">{t("Pos")}</th>
                <th scope="col">{t("Emirate")}</th>
                <th scope="col" className="pts num">{t("Pts")}</th>
              </tr>
            </thead>
            <tbody>
              {state.standings.map((s) => {
                const d = deltas[s.teamId] ?? 0;
                const first = ranked && s.position === 1 && s.points > 0;
                return (
                  <tr
                    key={s.teamId}
                    ref={register(s.teamId)}
                    className={`${first ? "first" : ""}${swept[s.teamId] ? " is-swept" : ""}${d > 0 ? " is-up" : d < 0 ? " is-down" : ""}`}
                    style={teamVars(s.emirate, leaderPoints ? (s.points / leaderPoints) * 100 : 0)}
                  >
                    <td className="pos">{ranked ? s.position : "–"}</td>
                    <th scope="row">
                      <span className="team-line">
                        <span className="ov-crest" aria-hidden="true"><TeamMascot emirate={s.emirate} size={30} /></span>
                        <span className="code">{EMIRATE_CODE[s.emirate]}</span>
                        <span className="ov-name">{emirateName(s.emirate, t.lang)}</span>
                        {d > 0 && <span className="ov-delta is-up" aria-label={t(d === 1 ? "Climbed {n} place" : "Climbed {n} places", { n: d })}>▲{d}</span>}
                        {d < 0 && <span className="ov-delta is-down" aria-label={t(d === -1 ? "Dropped {n} place" : "Dropped {n} places", { n: -d })}>▼{-d}</span>}
                        <span className="ov-track" aria-hidden="true"><span className="ov-fill" /></span>
                      </span>
                    </th>
                    <td className="pts num">{s.points}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <footer className="ov-foot">
          <div className="ov-challenges">
            {state.challenges.map((c) => (
              <span className="ov-ch" key={c.id}>
                <strong>C{c.order}</strong>
                <span>{t(c.title)}</span>
                <span className={`badge ${c.status}`}>
                  {c.status === "live" && <span className="ov-ch-dot is-live" aria-hidden="true" />}
                  {c.status === "final" && <span className="ov-ch-dot is-final" aria-hidden="true" />}
                  {t(STATUS_LABEL[c.status])}
                </span>
              </span>
            ))}
          </div>
          <div className="ov-clock">
            <span>{t(ranked ? "Final results only" : "Awaiting first final result")}</span>
            <span><bdi dir="ltr">{time}</bdi> {t("GST")}</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
