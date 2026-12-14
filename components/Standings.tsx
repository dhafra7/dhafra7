import type { Challenge, Standing } from "@/lib/types";
import { EMIRATE_ARABIC } from "@/lib/types";
import { EMIRATE_CODE } from "@/lib/brand";
import EmirateIcon from "@/components/EmirateIcon";

// The season standings. `compact` hides the per-challenge columns;
// `codes` adds three-letter team codes (used on the broadcast screen).
export default function Standings({ standings, challenges, compact = false, codes = false }: { standings: Standing[]; challenges: Challenge[]; compact?: boolean; codes?: boolean }) {
  return (
    <table className="board">
      <thead>
        <tr>
          <th className="pos">Pos</th>
          <th className="icon-col"></th>
          {codes && <th className="code"></th>}
          <th>Team</th>
          {!compact && challenges.map((c) => (
            <th key={c.id} className="num" title={c.title}>C{c.order}</th>
          ))}
          <th className="pts">Pts</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((s) => (
          <tr key={s.teamId} className={s.position === 1 && s.points > 0 ? "first" : ""}>
            <td className="pos">{s.position}</td>
            <td className="icon-col"><EmirateIcon emirate={s.emirate} /></td>
            {codes && <td className="code">{EMIRATE_CODE[s.emirate]}</td>}
            <td>
              <div className="team-meta">
                <span className="emirate">{s.emirate}</span><span className="ar">{EMIRATE_ARABIC[s.emirate]}</span>
                <small>{s.teamName}</small>
              </div>
            </td>
            {!compact && challenges.map((ch) => (
              <td key={ch.id} className="num">{s.perChallenge[ch.id] ?? "–"}</td>
            ))}
            <td className="pts">{s.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
