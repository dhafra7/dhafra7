import Arrow from "@/components/Arrow";
import { SEASON } from "@/lib/content";

function parseWeekend(when: string) {
  const m = when.match(/(\w+)\s+(\d+)\s*–\s*(\w+)\s+(\d+)\s+(\w+)\s+(\d{4})/);
  if (!m) return { days: when, weekdays: "", monthYear: "" };
  return {
    days: `${m[2]}–${m[4]}`,
    weekdays: `${m[1]} – ${m[3]}`,
    monthYear: `${m[5]} ${m[6]}`,
  };
}

// Seven dated rounds with competition weekend separated from host festival window.
export default function SeasonTimeline({ compact = false }: { compact?: boolean }) {
  return (
    <ol className={`season-calendar${compact ? " is-compact" : ""}`}>
      {SEASON.map((s) => {
        const w = parseWeekend(s.when);
        const isNow = s.status === "now";
        const isProposed = s.status === "proposed";
        const isFinal = s.status === "final";

        return (
          <li key={s.round} className={`season-row is-${s.status}`}>
            <div className="season-date">
              <span className="season-days">{w.days}</span>
              <span className="label">{w.monthYear || s.month}</span>
              {w.weekdays && <span className="season-weekdays">{w.weekdays}</span>}
            </div>

            <div className="season-body">
              <div className="season-meta">
                <span className="season-round label">{s.round}</span>
                <span className="season-place">{s.place}</span>
                <div className="season-badges">
                  {isNow && <span className="badge simulation">Simulation</span>}
                  {isNow && <span className="badge final">Festival dates confirmed</span>}
                  {isProposed && <span className="badge reserve">Proposed</span>}
                  {s.status === "planned" && <span className="badge scheduled">Not confirmed yet</span>}
                  {isFinal && (
                    <>
                      <span className="badge season-final-badge">Season final</span>
                      <span className="badge scheduled">Not confirmed yet</span>
                    </>
                  )}
                </div>
              </div>

              <h2 className="season-title">
                {isProposed ? s.festival : s.festival}
              </h2>

              {!compact && <p className="season-note">{s.note}</p>}

              <div className="season-window">
                <span className="season-window-label label">
                  {isProposed ? "Host status" : "Host festival"}
                </span>
                <span className="season-window-text">
                  {s.festivalWindow}
                  {compact ? "" : "."}
                </span>
                {!compact && s.source && (
                  <a className="go season-source" href={s.source} target="_blank" rel="noreferrer">
                    Source <Arrow diagonal />
                  </a>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
