import { SEASON } from "@/lib/content";

const LABEL = { now: "Now", planned: "Planned", proposed: "Proposed", final: "Final" } as const;

// The season as a vertical timeline: each round, its month, host festival, place and dates.
export default function SeasonTimeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={`season${compact ? " compact" : ""}`}>
      {SEASON.map((s) => (
        <li key={s.round} className={s.status}>
          <span className="month">{s.month}</span>
          <div className="stop">
            <div className="stop-top">
              <b>{s.round} · {s.festival}</b>
              <span className={`sel-status ${s.status === "now" ? "selected" : s.status === "proposed" ? "reserve" : "shortlisted"}`}>{LABEL[s.status]}</span>
            </div>
            <p className="where">{s.place} · {s.dates}</p>
            {!compact && <p>{s.note}{s.source && <> <a href={s.source} target="_blank" rel="noreferrer">Source</a></>}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
