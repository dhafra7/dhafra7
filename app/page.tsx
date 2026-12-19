import type { CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import ChallengeCard from "@/components/ChallengeCard";
import EmirateShowcase from "@/components/EmirateShowcase";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import PartnerCards from "@/components/PartnerCards";
import StatusCards from "@/components/StatusCards";
import { PHOTO_CREDIT } from "@/components/RoundProgramme";
import { PROBLEM, SEASON } from "@/lib/content";
import { seedChallenges } from "@/lib/seed";
import {
  BUDGET_URL,
  EVIDENCE_URL,
  IDEA,
  LOCAL_SHARE,
  LOCAL_TOTAL,
  OTHER_GAINS,
  PILOT_TOTAL,
  PARTNERS,
  PROOF,
  QUOTE,
  REST_OF_BUDGET,
} from "@/lib/story";
import HomeBoard from "./HomeBoard";
import HomeDemo from "./HomeDemo";
import Reveal from "./Reveal";
import "@/components/miniboard.css";
import "./home.css";

export const revalidate = 60;

const weekendStatus = { now: "Test round", planned: "Planned", proposed: "Proposed", final: "Final" };
const aed = new Intl.NumberFormat("en-GB");
const shareColors = ["var(--rust)", "var(--sun)", "var(--feature)"];

export default function Home() {
  const challenges = seedChallenges();
  const restTotal = PILOT_TOTAL - LOCAL_TOTAL;
  const shareParts = LOCAL_SHARE.map((x) => x.who + " AED " + aed.format(x.aed)).join(", ");
  const shareLabel = `${shareParts}, remainder AED ${aed.format(restTotal)}`;
  return (
    <main className="full-bleed home">
      <Reveal />
      <section className="land on-dark home-hero">
        <LiwaBackdrop />
        <div className="wrap home-cover">
          <div className="home-intro">
            <div className="eyebrow hero-in">Proposed season 2026–27 <span lang="ar" dir="rtl">بطولة الظفرة</span></div>
            <h1>
              <span className="hero-line"><span>Al Dhafra</span></span>
              <span className="hero-line"><span>Championship</span></span>
            </h1>
            <p className="hero-in" style={{ "--d": "260ms" } as CSSProperties}>
              Al Dhafra <strong>already holds big festivals</strong>. We add one championship inside them, all year.
              Each emirate sends a team of residents. Fans travel to cheer. Local people earn from every visit.
            </p>
            <div className="actions hero-in" style={{ "--d": "340ms" } as CSSProperties}>
              <Link className="btn light" href="/join">Apply to compete <Arrow /></Link>
              <Link className="btn" href="/judges">For judges: test it in 5 minutes <Arrow /></Link>
            </div>
          </div>
          <HomeBoard />
        </div>
        <ul className="wrap home-festivals" aria-label="Season festivals">
          {SEASON.map((stop, i) => (
            <li key={stop.round} className="hero-in" style={{ "--d": `${440 + i * 45}ms` } as CSSProperties}>
              <a href={stop.source} target="_blank" rel="noreferrer">
                <span aria-hidden="true">0{i + 1}</span>
                {stop.festival}
                <Arrow diagonal />
              </a>
            </li>
          ))}
          <li><a href="#how">How it works <Arrow /></a></li>
        </ul>
      </section>

      <div className="wrap">
        <section className="home-problem section" aria-labelledby="problem">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">The problem</p>
            <h2 id="problem">The crowds come. Then they go home.</h2>
            <p className="home-problem-lead">
              Al Dhafra&apos;s festivals draw huge crowds in short bursts. The region&apos;s hotels see only a small share of them.
            </p>
          </div>
          <div className="home-problem-facts" data-reveal style={{ transitionDelay: "80ms" }}>
            {PROBLEM.map((f) => (
              <article key={f.n}>
                <strong>{f.n}</strong>
                <p>{f.text}</p>
                <a className="go" href={f.href} target="_blank" rel="noreferrer">{f.src} <Arrow diagonal /></a>
              </article>
            ))}
          </div>
          <p className="home-note" data-reveal style={{ transitionDelay: "160ms" }}>
            Visits and hotel stays are counted differently. No one has measured spending per visitor yet. Our pilot will.
          </p>
        </section>

        <section className="home-idea section" id="how" aria-labelledby="idea">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">The idea</p>
            <h2 id="idea">One table that travels with the festivals</h2>
          </div>
          <ol className="home-chapters" data-reveal style={{ transitionDelay: "80ms" }}>
            {IDEA.map((item, i) => (
              <li key={item.title}>
                <a href={`#${item.id}`}>
                  <span className="step">{String(i + 1).padStart(2, "0")}</span>
                  <b>{item.title}</b>
                  <Arrow />
                </a>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <EmirateShowcase id={IDEA[0].id} eyebrow={`01 / ${IDEA[0].title}`} text={IDEA[0].text} />

      <div className="wrap">
        <section className="home-challenges section" id={IDEA[1].id} aria-labelledby="challenges-title">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">02 / {IDEA[1].title}</p>
            <h2 id="challenges-title">Round 1 in Liwa</h2>
            <p className="home-chapter-text">{IDEA[1].text} Round 1 is the test round.</p>
          </div>
          <div className="home-round home-round-solo" data-reveal style={{ transitionDelay: "80ms" }}>
            <div className="posters">
              {challenges.map((c) => <ChallengeCard key={c.id} challenge={c} credit={PHOTO_CREDIT[c.id]} />)}
            </div>
          </div>
        </section>
      </div>

      <section className="home-demo on-dark" id={IDEA[2].id} aria-labelledby="demo-title">
        <div className="wrap">
          <HomeDemo />
        </div>
      </section>

      <div className="wrap">
        <section className="home-gains section" aria-labelledby="gains">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">Who gains</p>
            <h2 id="gains">Nearly half the pilot budget stays in Al Dhafra</h2>
          </div>
          <div className="home-gains-figure" data-reveal style={{ transitionDelay: "80ms" }}>
            <strong>AED {aed.format(LOCAL_TOTAL)}</strong>
            <p>of the AED {aed.format(PILOT_TOTAL)} for one pilot round is paid to young people, judges and suppliers in Al Dhafra.</p>
          </div>
          <div data-reveal style={{ transitionDelay: "160ms" }}>
            <div className="home-share" role="img" aria-label={shareLabel}>
              {LOCAL_SHARE.map((share, i) => (
                <span key={share.who} className={share.aed / PILOT_TOTAL < 0.08 ? "is-narrow" : undefined} style={{ width: `${(share.aed / PILOT_TOTAL) * 100}%`, background: shareColors[i] }}>
                  <b>{aed.format(share.aed)}</b>
                </span>
              ))}
              <span className="home-share-rest" style={{ width: `${(restTotal / PILOT_TOTAL) * 100}%` }}>
                <b>{REST_OF_BUDGET}</b>
              </span>
            </div>
            <p className="home-share-caption">{REST_OF_BUDGET}</p>
          </div>
          <div className="home-share-legend" data-reveal style={{ transitionDelay: "240ms" }}>
            {LOCAL_SHARE.map((share, i) => (
              <article key={share.who}>
                <h3><i style={{ background: shareColors[i] }} />{share.who}</h3>
                <strong>AED {aed.format(share.aed)}</strong>
                <p>{share.text}</p>
              </article>
            ))}
          </div>
          <div className="home-other-gains" data-reveal style={{ transitionDelay: "320ms" }}>
            {OTHER_GAINS.map((gain) => (
              <article key={gain.who}>
                <h3>{gain.who}</h3>
                <p>{gain.text}</p>
              </article>
            ))}
          </div>
          <p className="home-budget-note" data-reveal style={{ transitionDelay: "400ms" }}>
            Estimates from the pilot budget. Nothing has been paid yet.
            <a className="go" href={BUDGET_URL} target="_blank" rel="noreferrer">Pilot budget, line by line <Arrow diagonal /></a>
            <Link className="go" href="/about">Who pays <Arrow /></Link>
          </p>
        </section>
      </div>

      <section className="home-proof" aria-labelledby="proof">
        <div className="wrap">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">Tried by real people</p>
            <h2 id="proof">Two testers, three cafes, every test passing</h2>
          </div>
          <div className="home-proof-grid">
            <figure data-reveal style={{ transitionDelay: "80ms" }}>
              <span className="label">{QUOTE.asked}</span>
              <blockquote>{QUOTE.text}</blockquote>
              <figcaption>{QUOTE.who}</figcaption>
            </figure>
            <div className="home-proof-items" data-reveal style={{ transitionDelay: "160ms" }}>
              {PROOF.map((item) => (
                <article key={item.label}>
                  <strong>{item.n}</strong>
                  <div>
                    <h3>{item.label}</h3>
                    <p>{item.text}</p>
                  </div>
                  <a className="go" href={item.href} target="_blank" rel="noreferrer">{item.link} <Arrow diagonal /></a>
                </article>
              ))}
            </div>
          </div>
          <div className="home-partners" data-reveal style={{ transitionDelay: "240ms" }}>
            <h3 className="label">Partner cafes, agreed in writing</h3>
            <PartnerCards partners={PARTNERS} />
          </div>
          <a className="go" href={EVIDENCE_URL} target="_blank" rel="noreferrer" data-reveal style={{ transitionDelay: "320ms" }}>All the evidence <Arrow diagonal /></a>
        </div>
      </section>

      <div className="wrap">
        <section className="home-calendar section" aria-labelledby="season">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">The season</p>
              <h2 id="season">Seven festivals, December to December</h2>
            </div>
            <Link className="go" href="/season">Full season <Arrow /></Link>
          </div>
          <ol data-reveal style={{ transitionDelay: "80ms" }}>
            {SEASON.map((stop) => {
              const weekend = stop.when.match(/Fri (\d+) – Sat (\d+ \w+)/);
              return (
                <li key={stop.round} className={stop.status}>
                  <span className="label">{stop.round} / {stop.month.slice(-4)}</span>
                  <b>{weekend ? `${weekend[1]}–${weekend[2]}` : stop.when}</b>
                  <div><strong>{stop.festival}</strong>{stop.place}</div>
                  <small>{weekendStatus[stop.status]}</small>
                </li>
              );
            })}
          </ol>
          <p className="home-calendar-note" data-reveal style={{ transitionDelay: "160ms" }}>
            <span>Each festival must agree to host its round. Round 1 on this site is a test. Abu Dhabi to Liwa takes about 1 hour 20 minutes by train.</span>
            <Link className="go" href="/visit">Plan a visit <Arrow /></Link>
          </p>
        </section>

        <section className="home-status section" aria-labelledby="status">
          <div className="home-section-head" data-reveal>
            <p className="eyebrow">Where it stands</p>
            <h2 id="status">A working product and a proposal</h2>
          </div>
          <div data-reveal style={{ transitionDelay: "80ms" }}>
            <StatusCards />
          </div>
          <p className="home-status-next" data-reveal style={{ transitionDelay: "160ms" }}>The next step is one pilot round inside a host festival.</p>
        </section>
      </div>

      <section className="home-invitations on-dark">
        <div className="wrap">
          <div>
            <h2>Compete for your emirate</h2>
            <p>Ages 18 and over.</p>
            <Link className="btn light" href="/join">Apply to compete <Arrow /></Link>
          </div>
          <div>
            <h2>Join the youth crew</h2>
            <p>Ages 16 to 30, from Al Dhafra.</p>
            <Link className="btn light" href="/crew">Join the youth crew <Arrow /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
