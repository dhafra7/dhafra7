import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import SmoothDetails from "@/components/SmoothDetails";
import { BENEFITS, FAQ, WHO_PAYS } from "@/lib/content";
import "./about.css";

export const metadata: Metadata = { title: "About and FAQ" };

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="page-header">
        <p className="eyebrow">About Dhafra7</p>
        <h1>Why Dhafra7 exists</h1>
        <p className="lead">
          Many people visit Al Dhafra for its festivals, then go home. Dhafra7 gives them a reason to come back.
          Their own emirate has a team to cheer for, all year. Local people judge and run every round. They get paid for it.
        </p>
      </header>

      <section className="section">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Who in Al Dhafra gains</p>
            <h2>Who benefits</h2>
          </div>
          <p>
            The money from each round stays with local people.
          </p>
        </div>
        <div className="about-benefits">
          {BENEFITS.map((b, i) => (
            <article className="about-benefit" key={b.who}>
              <h3>
                <span className="step">{String(i + 1).padStart(2, "0")}</span>
                {b.who}
              </h3>
              <p>{b.gain}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section about-status">
        <div className="about-two">
          <div>
            <h2>Who pays</h2>
            <ul>{WHO_PAYS.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <div>
            <h2>What works today</h2>
            <ul>
              <li>Apply to compete, and team selection.</li>
              <li>Judges score on a phone. The leaderboard updates live.</li>
              <li>Youth crew course, shifts and check-in.</li>
            </ul>
          </div>
          <div>
            <h2>What we still need</h2>
            <ul>
              <li>Each festival must agree to host a round.</li>
              <li>Sponsors for the teams.</li>
              <li>A first real round. Round 1 on this site is a test.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Questions</p>
            <h2>Frequently asked</h2>
          </div>
          <Link className="go" href="/contact">Ask a question <Arrow /></Link>
        </div>
        <div className="about-faq">
          {FAQ.map(([q, a]) => (
            <SmoothDetails
              key={q}
              summary={
                <>
                  <span>{q}</span>
                  <span className="faq-icon" aria-hidden="true" />
                </>
              }
            >
              <p>{a}</p>
            </SmoothDetails>
          ))}
        </div>
      </section>

      <div className="actions">
        <Link className="btn" href="/season">See the season <Arrow /></Link>
        <Link className="btn secondary" href="/visit">Plan your visit <Arrow /></Link>
      </div>
    </main>
  );
}
