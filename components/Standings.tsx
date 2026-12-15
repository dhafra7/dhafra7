import type { Challenge, Standing } from "@/lib/types";
import { EMIRATE_ARABIC } from "@/lib/types";
import { EMIRATE_CODE } from "@/lib/brand";
import { TeamMascot } from "@/components/EmirateIcon";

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
  return (
    <table className={compact ? "board compact" : "board"} aria-label="Season leaderboard">
      <thead>
        <tr>
          <th scope="col" className="pos">Pos</th>
          <th scope="col">{compact ? "Emirate" : "Team"}</th>
          {!compact && challenges.map((c) => (
            <th scope="col" key={c.id} className="num" title={c.title}>C{c.order}</th>
          ))}
          <th scope="col" className="pts num">Pts</th>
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
                  {s.emirate}
                  {!compact && (
                    <>
                      {" "}<span lang="ar" dir="rtl">{EMIRATE_ARABIC[s.emirate]}</span>
                      <small>{s.teamName}</small>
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
