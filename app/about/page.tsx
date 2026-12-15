import type { Metadata } from "next";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import { BENEFITS, FAQ } from "@/lib/content";
import "./about.css";

export const metadata: Metadata = { title: "About and FAQ" };

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="page-header">
        <p className="eyebrow">About Dhafra7</p>
        <h1>Why Dhafra7 exists</h1>
        <p className="lead">
          Hundreds of thousands of people visit Al Dhafra for its festivals, then go home, and most of what they spend leaves with them.
          Dhafra7 gives them a reason to come back all year: a team from their own emirate to cheer for, in a season of rounds held
          inside Al Dhafra&apos;s own festivals, judged and run by the people of the region.
        </p>
      </header>

      <section className="section">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Who in Al Dhafra gains</p>
            <h2>Who benefits</h2>
          </div>
          <p>
            The championship is designed so that the money from each round stays with local people.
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
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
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
