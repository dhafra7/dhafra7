"use client";
import Arrow from "@/components/Arrow";
import ChallengeCard, { type PhotoCredit } from "@/components/ChallengeCard";
import { useT } from "@/components/LangProvider";
import { locale } from "@/lib/i18n";
import type { Challenge, Round } from "@/lib/types";

// Photo credits, shown in each challenge's details. Photos under the Pexels License need none.
const PHOTO_CREDIT: Record<string, PhotoCredit> = {
  c1: {
    author: "Jamalikhalique",
    source: "https://commons.wikimedia.org/wiki/File:Well_water_UAE.jpg",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  c2: {
    author: "Denise Chan",
    source: "https://commons.wikimedia.org/wiki/File:Wind_Tower_Dubai.jpg",
    licence: "CC BY-SA 2.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
  },
};

// The current round: date strip and its three challenges. Shown on the season page.
export default function RoundProgramme({ round, challenges }: { round: Round; challenges: Challenge[] }) {
  const t = useT();
  const start = new Date(round.startsOn);
  const end = new Date(round.endsOn);
  const month = end.toLocaleDateString(locale(t.lang), { month: t.lang === "ar" ? "long" : "short", year: "numeric", timeZone: "UTC" });
  const map = `https://www.google.com/maps?q=${round.lat},${round.lng}`;
  return (
    <>
      <section className="home-fixture" aria-label={t("Next round")}>
        <div className="wrap">
          <div className="date">
            <b dir="ltr">{start.getUTCDate()}–{end.getUTCDate()}</b>
            <span className="label">{month}</span>
          </div>
          <div className="event">
            <div className="row">
              <h2>{t(round.name)}</h2>
              {round.isSimulation && <span className="badge simulation">{t("Test round")}</span>}
            </div>
            <p>{t(round.festival)}</p>
          </div>
          <div className="venue">
            <b className="label">{t("Place")}</b>
            <a href={map} target="_blank" rel="noreferrer">{t(round.venue)} <Arrow diagonal /></a>
          </div>
        </div>
      </section>
      <div className="wrap">
        <section className="home-round home-round-solo section">
          <div className="section-head">
            <h2>{t("The 3 challenges")}</h2>
          </div>
          <div className="posters">
            {challenges.map((c) => <ChallengeCard key={c.id} challenge={c} credit={PHOTO_CREDIT[c.id]} />)}
          </div>
        </section>
      </div>
    </>
  );
}
