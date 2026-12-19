"use client";
import { TeamMascot } from "@/components/EmirateIcon";
import { CountUp } from "@/components/Motion";
import { TEAM_COLOR, EMIRATE_CODE } from "@/lib/brand";
import type { Standing } from "@/lib/types";

type Props = {
  standings: Standing[];
  ranked: boolean;
  codes?: boolean;
  countUp?: boolean;
  className?: string;
};

// A compact leaderboard whose rows keep a stable DOM order and glide into ranking order.
export default function MiniBoard({ standings, ranked, codes = false, countUp = false, className = "" }: Props) {
  const place = new Map(standings.map((s, i) => [s.teamId, i]));
  const tied = (s: Standing) => standings.some((o) => o !== s && o.position === s.position);
  const rows = [...standings].sort((a, b) => a.teamId.localeCompare(b.teamId, undefined, { numeric: true }));
  return (
    <div className={`mb-board ${className}`.trim()}>
      <div className="mb-anim" aria-hidden="true">
        {rows.map((s) => (
          <div
            key={s.teamId}
            className={`mb-row${ranked && s.position === 1 && s.points > 0 ? " mb-leader" : ""}`}
            style={{ "--mb-index": place.get(s.teamId) ?? 0, "--team": TEAM_COLOR[s.emirate] } as React.CSSProperties}
          >
            <span className="mb-pos">{ranked ? <>{tied(s) && <span className="mb-tie">=</span>}{s.position}</> : "–"}</span>
            <span className="mb-crest"><TeamMascot emirate={s.emirate} size={22} className="mb-crest-icon" /></span>
            <span className="mb-name">{codes && <span className="mb-code">{EMIRATE_CODE[s.emirate]}</span>}{s.emirate}</span>
            <span className="mb-points">{countUp ? <CountUp value={s.points} immediate /> : <span key={s.points} className="mb-points-value">{s.points}</span>}</span>
          </div>
        ))}
      </div>
      <ol className="sr-only">
        {standings.map((s) => (
          <li key={s.teamId}>{ranked ? `Position ${s.position}` : "Unranked"}, {s.emirate}, {s.points} points</li>
        ))}
      </ol>
    </div>
  );
}
