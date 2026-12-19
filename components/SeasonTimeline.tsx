"use client";
import Arrow from "@/components/Arrow";
import { useT } from "@/components/LangProvider";
import { SEASON } from "@/lib/content";
import type { T } from "@/lib/i18n";

function parseWeekend(when: string, t: T) {
  const m = when.match(/(\w+)\s+(\d+)\s*–\s*(\w+)\s+(\d+)\s+(\w+)\s+(\d{4})/);
  if (!m) return { days: t(when), weekdays: "", monthYear: "" };
  return {
    days: `${m[2]}–${m[4]}`,
    weekdays: `${t(m[1])} – ${t(m[3])}`,
    monthYear: `${t(m[5])} ${m[6]}`,
  };
}

// Seven dated rounds with competition weekend separated from host festival window.
export default function SeasonTimeline({ compact = false }: { compact?: boolean }) {
  const t = useT();
  return (
    <ol className={`season-calendar${compact ? " is-compact" : ""}`}>
      {SEASON.map((s) => {
        const w = parseWeekend(s.when, t);
        const isNow = s.status === "now";
        const isProposed = s.status === "proposed";
        const isFinal = s.status === "final";

        return (
          <li key={s.round} className={`season-row is-${s.status}`}>
            <div className="season-date">
              <span className="season-days" dir="ltr">{w.days}</span>
              <span className="label">{w.monthYear || t(s.month)}</span>
              {w.weekdays && <span className="season-weekdays">{w.weekdays}</span>}
            </div>

            <div className="season-body">
              <div className="season-meta">
                <span className="season-round label">{t.ctx("round", s.round)}</span>
                <span className="season-place">{t(s.place)}</span>
                <div className="season-badges">
                  {isNow && <span className="badge simulation">{t("Simulation")}</span>}
                  {isNow && <span className="badge final">{t("Festival dates confirmed")}</span>}
                  {isProposed && <span className="badge reserve">{t("Proposed")}</span>}
                  {s.status === "planned" && <span className="badge scheduled">{t("Not confirmed yet")}</span>}
                  {isFinal && (
                    <>
                      <span className="badge season-final-badge">{t("Season final")}</span>
                      <span className="badge scheduled">{t("Not confirmed yet")}</span>
                    </>
                  )}
                </div>
              </div>

              <h2 className="season-title">
                {t(s.festival)}
              </h2>

              {!compact && <p className="season-note">{t(s.note)}</p>}

              <div className="season-window">
                <span className="season-window-label label">
                  {t(isProposed ? "Host status" : "Host festival")}
                </span>
                <span className="season-window-text">
                  {t(s.festivalWindow)}
                  {compact ? "" : "."}
                </span>
                {!compact && s.source && (
                  <a className="go season-source" href={s.source} target="_blank" rel="noreferrer">
                    {t("Source")} <Arrow diagonal />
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
