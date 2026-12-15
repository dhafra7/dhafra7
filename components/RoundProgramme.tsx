import Arrow from "@/components/Arrow";
import ChallengeCard from "@/components/ChallengeCard";
import type { Challenge, Round } from "@/lib/types";

// Photo credits, shown on each challenge card and its details (placeholder images, licence not yet cleared).
// Non-breaking spaces keep each credit to two lines on the small phone thumbnails.
const PHOTO_CREDIT: Record<string, string> = { c1: "Photo\u00a0© Ira\u00a0Block", c3: "Photo: MadGuru.dk" };

// The current round: date strip and its three challenges. Shown on the season page.
export default function RoundProgramme({ round, challenges }: { round: Round; challenges: Challenge[] }) {
  const start = new Date(round.startsOn);
  const end = new Date(round.endsOn);
  const month = end.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  const map = `https://www.google.com/maps?q=${round.lat},${round.lng}`;
  return (
    <>
      <section className="home-fixture" aria-label="Next round">
        <div className="wrap">
          <div className="date">
            <b>{start.getUTCDate()}–{end.getUTCDate()}</b>
            <span className="label">{month}</span>
          </div>
          <div className="event">
            <div className="row">
              <h2>{round.name.replace(": ", " · ")}</h2>
              {round.isSimulation && <span className="badge simulation">Test round</span>}
            </div>
            <p>{round.festival}</p>
          </div>
          <div className="venue">
            <b className="label">Place</b>
            <a href={map} target="_blank" rel="noreferrer">{round.venue} <Arrow diagonal /></a>
          </div>
        </div>
      </section>
      <div className="wrap">
        <section className="home-round home-round-solo section">
          <div className="section-head">
            <h2>The 3 challenges</h2>
          </div>
          <div className="posters">
            {challenges.map((c) => <ChallengeCard key={c.id} challenge={c} credit={PHOTO_CREDIT[c.id]} />)}
          </div>
        </section>
      </div>
    </>
  );
}
