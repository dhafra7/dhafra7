"use client";
import { TeamMascot } from "@/components/EmirateIcon";
import { CountUp } from "@/components/Motion";
import { useT } from "@/components/LangProvider";
import { emirateName } from "@/lib/i18n";
import { EMIRATE_CODE, TEAM_COLOR } from "@/lib/brand";
import type { Standing } from "@/lib/types";

// A compact leaderboard whose rows keep a stable DOM order and glide into ranking order.
// With codes, each name is split into a team code and the full name, so a narrow board can show the code alone.
export default function MiniBoard({ standings, ranked, codes = false }: { standings: Standing[]; ranked: boolean; codes?: boolean }) {
  const t = useT();
  const place = new Map(standings.map((s, i) => [s.teamId, i]));
  const tied = (s: Standing) => standings.some((o) => o !== s && o.position === s.position);
  const rows = [...standings].sort((a, b) => a.teamId.localeCompare(b.teamId, undefined, { numeric: true }));
  return (
    <div className="mb-board">
      <div className="mb-anim" aria-hidden="true">
        {rows.map((s) => (
          <div
            key={s.teamId}
            className={`mb-row${ranked && s.position === 1 && s.points > 0 ? " mb-leader" : ""}`}
            style={{ "--mb-index": place.get(s.teamId) ?? 0, "--team": TEAM_COLOR[s.emirate] } as React.CSSProperties}
          >
            <span className="mb-pos">{ranked ? <>{tied(s) && <span className="mb-tie">=</span>}{s.position}</> : "–"}</span>
            <span className="mb-crest"><TeamMascot emirate={s.emirate} size={22} className="mb-crest-icon" /></span>
            <span className="mb-name">{codes ? <><span className="mb-code">{EMIRATE_CODE[s.emirate]}</span><span className="mb-full">{emirateName(s.emirate, t.lang)}</span></> : emirateName(s.emirate, t.lang)}</span>
            <span className="mb-points"><CountUp value={s.points} /></span>
          </div>
        ))}
      </div>
      <ol className="sr-only">
        {standings.map((s) => (
          <li key={s.teamId}>
            {ranked ? t("Position {pos}", { pos: s.position }) : t("Unranked")}, {emirateName(s.emirate, t.lang)}, {t("{n} points", { n: s.points })}
          </li>
        ))}
      </ol>
    </div>
  );
}
