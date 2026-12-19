"use client";
import type { Challenge, Standing } from "@/lib/types";
import { EMIRATE_ARABIC } from "@/lib/types";
import { EMIRATE_CODE } from "@/lib/brand";
import { TeamMascot } from "@/components/EmirateIcon";
import { useT } from "@/components/LangProvider";
import { emirateName, teamName } from "@/lib/i18n";

type Props = {
  standings: Standing[];
  challenges: Challenge[];
  compact?: boolean;
  codes?: boolean;
};

// Only final results populate perChallenge. A recorded zero still counts.
export function hasFinalResults(standings: Standing[]) {
  return standings.some((team) => Object.keys(team.perChallenge).length > 0);
}

export default function Standings({ standings, challenges, compact = false, codes = false }: Props) {
  const ranked = hasFinalResults(standings);
  const t = useT();
  const ar = t.lang === "ar";
  return (
    <table className={compact ? "board compact" : "board"} aria-label={t("Season leaderboard")}>
      <thead>
        <tr>
          <th scope="col" className="pos">{t("Pos")}</th>
          <th scope="col">{t(compact ? "Emirate" : "Team")}</th>
          {!compact && challenges.map((c) => (
            <th scope="col" key={c.id} className="num" title={t(c.title)}>C{c.order}</th>
          ))}
          <th scope="col" className="pts num">{t("Pts")}</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((s) => (
          <tr key={s.teamId} className={ranked && s.position === 1 && s.points > 0 ? "first" : undefined}>
            <td className="pos">{ranked ? s.position : "–"}</td>
            <th scope="row">
              <span className="team-line">
                <TeamMascot emirate={s.emirate} size={30} />
                {codes && <span className="code">{EMIRATE_CODE[s.emirate]}</span>}
                <span>
                  {emirateName(s.emirate, t.lang)}
                  {!compact && (
                    <>
                      {!ar && <>{" "}<span lang="ar" dir="rtl">{EMIRATE_ARABIC[s.emirate]}</span></>}
                      <small>{teamName(s.teamName, t.lang)}</small>
                    </>
                  )}
                </span>
              </span>
            </th>
            {!compact && challenges.map((ch) => (
              <td key={ch.id} className="num">{s.perChallenge[ch.id] ?? "–"}</td>
            ))}
            <td className="pts num">{s.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
