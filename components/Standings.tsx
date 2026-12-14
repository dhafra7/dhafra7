import type { Challenge, Standing } from "@/lib/types";
import { EMIRATE_ARABIC } from "@/lib/types";

export default function Standings({ standings, challenges, compact = false }: { standings: Standing[]; challenges: Challenge[]; compact?: boolean }) {
  const max = Math.max(1, ...standings.map((s) => s.points));
  return (
    <table>
      <thead>
        <tr>
          <th className="pos">#</th>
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
            <td>
              <span className="emirate">{s.emirate}</span>
              <span className="ar">{EMIRATE_ARABIC[s.emirate]}</span>
              <br />
              <small>{s.teamName}</small>
              {compact && <div className="bar" style={{ width: `${(s.points / max) * 100}%`, marginTop: 6 }} />}
            </td>
            {!compact && challenges.map((c) => (
              <td key={c.id} className="num">{s.perChallenge[c.id] ?? "–"}</td>
            ))}
            <td className="pts">{s.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
