"use client";
import { useT } from "./LangProvider";

export default function SimBanner({ note }: { note?: string }) {
  const t = useT();
  return (
    <div className="banner" role="note">
      <span className="tag">{t("Simulation")}</span>
      <span>
        {note ??
          t("Round 1 is a test. The festival, dates and place are real. The teams, judges, scores and shifts are not.")}
      </span>
    </div>
  );
}
