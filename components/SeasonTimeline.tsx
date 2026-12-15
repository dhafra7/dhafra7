import { SEASON } from "@/lib/content";

const LABEL = { now: "Now", planned: "Planned", proposed: "Proposed", final: "Final" } as const;

// The season as a vertical timeline: each round's own dates first, then its host festival, place and the festival's dates.
export default function SeasonTimeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={`season${compact ? " compact" : ""}`}>
      {SEASON.map((s) => (
        <li key={s.round} className={s.status}>
          <span className="month">{s.month}</span>
          <div className="stop">
            <div className="stop-top">
              <b>{s.round} · {s.when}</b>
              <span className={`sel-status ${s.status === "now" ? "selected" : s.status === "proposed" ? "reserve" : "shortlisted"}`}>{LABEL[s.status]}</span>
            </div>
            <p className="where">{s.status === "proposed" ? `${s.festival} · ${s.place}` : `At the ${s.festival} · ${s.place}`}</p>
            <p className="window">{s.festivalWindow}{compact ? "" : "."}{!compact && s.source && <> <a href={s.source} target="_blank" rel="noreferrer">Source</a></>}</p>
            {!compact && <p>{s.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
