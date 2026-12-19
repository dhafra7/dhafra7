import type { CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import EmirateShowcase from "@/components/EmirateShowcase";
import LiwaBackdrop from "@/components/LiwaBackdrop";
import { PROBLEM, SEASON, WHO_PAYS } from "@/lib/content";
import HomeBoard from "./HomeBoard";
import Reveal from "./Reveal";
import "@/components/miniboard.css";
import "./home.css";

export const revalidate = 60;

const weekendStatus = { now: "Test round", planned: "Planned", proposed: "Proposed", final: "Final" };

const STEPS = [
  { title: "Apply", text: "Anyone 18 or older can apply. It is free.", icon: "M9 4h6M8 3h8v3H8zM6 5H5v16h14V5h-1M9 11h6M9 15h4" },
  { title: "Get picked", text: "We choose up to 5 people for each emirate's team.", icon: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z" },
  { title: "Compete", text: "Each festival has 3 challenges. Points add up all year.", icon: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6v4" },
];

const GAINS = [
  { who: "Local people", text: "They get paid to teach and judge. They also sell food and crafts." },
  { who: "Young people", text: "They get paid festival jobs after taking a short course." },
  { who: "Visitors", text: "They get a reason to come back all year." },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Home() {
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
              Each emirate sends a team of residents. Fans travel to cheer. More visits mean more work for local businesses and young people.
            </p>
            <div className="actions hero-in" style={{ "--d": "340ms" } as CSSProperties}>
              <Link className="btn light" href="/join">Apply to compete <Arrow /></Link>
              <Link className="btn" href="/judges">Try the demo <Arrow /></Link>
              <Link className="go" href="/fan">Get a fan pass <Arrow /></Link>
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
          <h2 id="problem">The problem</h2>
          <p className="home-problem-lead">
            Huge crowds come to Al Dhafra&apos;s festivals. Then they go home.
            The region&apos;s hotels see only a small share of them.
          </p>
          <div className="home-problem-facts">
            {PROBLEM.map((f, i) => (
              <article key={f.n} data-reveal="" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <strong>{f.n}</strong>
                <p>{f.text}</p>
                <a className="go" href={f.href} target="_blank" rel="noreferrer">{f.src} <Arrow diagonal /></a>
              </article>
            ))}
          </div>
          <p className="home-problem-quote">
            The Tatweer brief says it plainly: &ldquo;Most of the value of those visits leaves when the visitors do.&rdquo;
            Visits and hotel stays are counted differently. No one has measured spending per visitor yet. Our pilot will.
          </p>
        </section>

        <section className="home-steps section" aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.title} data-reveal="" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <Icon d={s.icon} />
                <span className="step">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <EmirateShowcase eyebrow="Pick your side" text="One team for each emirate. Follow one with a free fan pass, or apply to compete for it." />

      <div className="wrap">
        <section className="home-gains section" aria-labelledby="gains">
          <h2 id="gains">Who gains</h2>
          <div>
            {GAINS.map((g, i) => (
              <article key={g.who} data-reveal="" style={{ "--d": `${i * 80}ms` } as CSSProperties}>
                <h3>{g.who}</h3>
                <p>{g.text}</p>
              </article>
            ))}
          </div>
          <div className="home-pays" data-reveal="">
            <h3>Who pays</h3>
            <ul>{WHO_PAYS.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <Link className="go" href="/about">More about Dhafra7 <Arrow /></Link>
        </section>

        <section className="home-calendar section" aria-labelledby="next">
          <div className="section-head">
            <h2 id="next">What&apos;s next</h2>
            <Link className="go" href="/season">Full season <Arrow /></Link>
          </div>
          <ol data-reveal="">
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
          <p>Each festival must agree to host its round. Round 1 on this site is a test.</p>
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
