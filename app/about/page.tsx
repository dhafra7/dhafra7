import type { Metadata } from "next";
import Link from "next/link";
import { BENEFITS, FAQ } from "@/lib/content";

export const metadata: Metadata = { title: "About and FAQ" };

export default function AboutPage() {
  return (
    <main>
      <p className="eyebrow">About Dhafra7</p>
      <h1>Why Dhafra7 exists</h1>
      <p className="lead">
        Hundreds of thousands of people visit Al Dhafra for its festivals, then go home, and most of what they spend leaves with them.
        Dhafra7 gives them a reason to come back all year: a team from their own emirate to cheer for, in a season of rounds held
        inside Al Dhafra&apos;s own festivals, judged and run by the people of the region.
      </p>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Who in Al Dhafra gains</p><h2>Who benefits</h2></div>
          <p>The championship is designed so that the money from each round stays with local people.</p>
        </div>
        <div className="sel-steps">
          {BENEFITS.map((b, i) => (
            <div key={b.who}><span className="role-num">{String(i + 1).padStart(2, "0")}</span><b>{b.who}</b><p>{b.gain}</p></div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div><p className="eyebrow">Questions</p><h2>Frequently asked</h2></div>
          <p />
        </div>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="row"><Link className="btn" href="/season">See the season</Link><Link className="btn secondary" href="/visit">Plan your visit</Link></p>
    </main>
  );
}
