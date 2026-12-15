import Image from "next/image";
import Arrow from "@/components/Arrow";
import ChallengeDetails from "@/components/ChallengeDetails";
import { STATUS_LABEL } from "@/components/status";
import { SRC } from "@/lib/content";
import type { Challenge, Round } from "@/lib/types";

// Photo credits shown on the challenge cards (placeholder images, licence not yet cleared).
const PHOTO_CREDIT: Record<string, string> = { c1: "Photo © Ira Block", c3: "Photo: MadGuru.dk" };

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
            {challenges.map((c) => (
              <article key={c.id}>
                <div className="still">
                  <Image src={`/photos/${c.id}.jpg`} alt="" fill unoptimized />
                  <span>C{c.order}</span>
                  {PHOTO_CREDIT[c.id] && <small className="credit">{PHOTO_CREDIT[c.id]}</small>}
                </div>
                <div className="story">
                  <span className="label">{c.type}</span>
                  <h3>{c.title}</h3>
                  <p className={`badge ${c.status}`}>{STATUS_LABEL[c.status]}</p>
                  <ChallengeDetails id={c.id} order={c.order} type={c.type} title={c.title} description={c.description} judgeRole={c.judgeRole} credit={PHOTO_CREDIT[c.id]} />
                </div>
              </article>
            ))}
          </div>
          {round.isSimulation && (
            <p className="notice">
              <strong>Round {round.number} is a test.</strong> The festival, dates and place are real.
              The teams, judges and scores are not.{" "}
              <a href={SRC.liwaFestival} target="_blank" rel="noreferrer">Festival dates <Arrow diagonal /></a>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
