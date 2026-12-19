import type { Metadata } from "next";
import QRCode from "qrcode";
import { getStore } from "@/lib/store";
import type { FanPass, Redemption } from "@/lib/fanpass";
import type { Application, CrewApplicant } from "@/lib/types";
import { DECK_URL, REPO_URL, VIDEO_URL } from "@/lib/links";
import { CAFE_LOGOS } from "@/lib/fanpass";
import "./judges.css";

export const metadata: Metadata = { title: "For the judges" };
export const dynamic = "force-dynamic";

const SITE = "https://dhafra7.com";

type Role = { who: string; task: string; links: [string, string][]; key: string; core?: boolean };

const ROLES: Role[] = [
  { who: "Local judge", task: "Score one challenge on a phone, then publish it to the leaderboard.", links: [["/judge", "Judge screen"]], key: "1111 Well Run, 2222 Raise the Arish, 3333 Firepit Machboos", core: true },
  { who: "Spectator", task: "Watch the leaderboard and the festival screen update.", links: [["/table", "Leaderboard"], ["/overlay", "Broadcast view"]], key: "No PIN" },
  { who: "Fan and partner cafe", task: "Get a free fan pass. Then check it on the cafe screen.", links: [["/fan", "Fan pass"], ["/cafe", "Cafe screen"]], key: "Cafe PIN 4401", core: true },
  { who: "Fan, 3-minute demo", task: "Pick a team. Predict winners. Watch two simulated rounds.", links: [["/experience", "Experience"]], key: "No PIN" },
  { who: "Young person from Al Dhafra", task: "Apply to the crew. Pass the course. Book a shift. Check in.", links: [["/crew", "Youth crew"]], key: "Check-in code GATE18 (gate shift)", core: true },
  { who: "Resident who wants to compete", task: "Apply to your emirate's team. Check your status.", links: [["/join", "Apply"], ["/join/status", "Status"]], key: "No PIN" },
  { who: "Organiser", task: "See applications, squads, crew shifts and fan pass counts.", links: [["/organiser", "Season book"]], key: "0000 (look only, contacts hidden)" },
  { who: "Visitor", task: "See the season's festivals. Plan the trip by train or car.", links: [["/season", "Season"], ["/visit", "Plan a visit"]], key: "No PIN" },
];

const PARTNERS = [
  { id: "cafe1", name: "911 Cafe", said: "“We agree.” Joins the souq with its coffee cart.", via: "Instagram, 18 Dec 2026" },
  { id: "cafe2", name: "Trove Sweets", said: "Wants to take part at the Liwa Dates Festival and Madinat Zayed.", via: "WhatsApp, 18 Dec 2026" },
  { id: "cafe3", name: "Maison Aliza", said: "“Delighted to participate and collaborate with your team.”", via: "WhatsApp, 18 Dec 2026" },
];

const OUTREACH: [string, string][] = [
  ["Alladdin Event Rentals", "Written quote: tent, 50 chairs and 2 tables, delivered to Liwa, AED 23,100. Asked to be our tent partner."],
  ["Federal Youth Authority", "Emailed 14 Dec. Replied and referred us to the Al Dhafra Youth Council."],
  ["Abu Dhabi Heritage Authority", "Emailed 19 Dec. Awaiting reply."],
  ["Emirates Villages", "Emailed 19 Dec. Awaiting reply."],
  ["Abu Dhabi Sports Council", "Emailed 19 Dec. Awaiting reply."],
  ["Liwa Village", "Emailed 19 Dec. Automatic reply only so far."],
  ["Aldhafra Resort, Qasr Al Sarab", "Messaged 19 Dec. Awaiting reply."],
  ["Al Artaa Resort", "Messaged 19 Dec. Declined."],
  ["Liwa Dates", "Messaged 19 Dec. Declined."],
];

async function counts() {
  try {
    const s = getStore();
    const [passes, visits, apps, crew, preds] = await Promise.all([
      s.list<FanPass>("fanpass"),
      s.list<Redemption>("redemption"),
      s.list<Application>("application"),
      s.list<CrewApplicant>("applicant"),
      s.list<unknown>("prediction"),
    ]);
    const real = visits.filter((v) => !v.test).length;
    return [
      { n: apps.length, label: "team applications" },
      { n: crew.length, label: "youth crew sign-ups" },
      { n: passes.length, label: "fan passes made" },
      { n: preds.length, label: "fan predictions" },
      { n: real, label: "real cafe visits" },
      { n: visits.length - real, label: "test cafe visits" },
    ];
  } catch {
    return null;
  }
}

export default async function JudgesPage() {
  const [qr, live] = await Promise.all([
    QRCode.toString(`${SITE}/judge`, { type: "svg", margin: 0, color: { dark: "#2a0f06", light: "#ffffff" } }),
    counts(),
  ]);
  const extra: [string, string][] = [
    ...(VIDEO_URL ? ([[VIDEO_URL, "Demo video"]] as [string, string][]) : []),
    ...(DECK_URL ? ([[DECK_URL, "Pitch deck"]] as [string, string][]) : []),
    [REPO_URL, "Code and README"],
    [`${REPO_URL}/tree/main/evidence`, "Evidence folder"],
    [`${REPO_URL}/blob/main/docs/TESTER_FEEDBACK.md`, "Tester feedback and fixes"],
    [`${REPO_URL}/blob/main/docs/SIMULATION.md`, "What is simulated"],
  ];

  return (
    <main className="judges-page">
      <header className="page-header">
        <p className="eyebrow">For the judges</p>
        <h1>Test Dhafra7 in five minutes</h1>
        <p className="lead">
          Every link opens in a new tab. Teams, scores and shifts are test data. The festivals, dates and train times are real.
        </p>
        {extra.length > 0 && (
          <p className="judges-extra">
            {extra.map(([href, label]) => (
              <a key={href} className="btn small secondary" href={href} target="_blank" rel="noopener">{label}</a>
            ))}
          </p>
        )}
      </header>

      <section className="section judges-main">
        <div className="section-head">
          <div>
            <p className="eyebrow">The main test</p>
            <h2>A judge&apos;s phone changes the big screen</h2>
          </div>
        </div>
        <div className="judges-main-grid">
          <ol className="judges-steps">
            <li>Open the <a href="/table" target="_blank" rel="noopener">leaderboard</a> on this screen.</li>
            <li>Open the <a href="/overlay" target="_blank" rel="noopener">broadcast view</a> beside it.</li>
            <li>Scan the code with your phone. It opens the judge screen.</li>
            <li>Sign in with PIN <code>1111</code>. This is The Well Run.</li>
            <li>Type a time for each team. Press Publish to leaderboard.</li>
            <li>Watch both screens. They update in a few seconds.</li>
          </ol>
          <figure className="judges-qr card">
            <div dangerouslySetInnerHTML={{ __html: qr }} />
            <figcaption>
              <b>dhafra7.com/judge</b>
              <span>PIN 1111</span>
            </figcaption>
          </figure>
        </div>
        <p className="muted judges-note">
          The server ranks the teams and gives 7 points to first, down to 1 for last. Ties share points.
          Save draft keeps a result off the board until it is ready. Publish changes corrects a final result.
        </p>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Every role</p>
            <h2>Try each person in the system</h2>
          </div>
        </div>
        <RoleTable title="Start with these 3" roles={ROLES.filter((r) => r.core)} />
        <RoleTable title="More roles, if you have time" roles={ROLES.filter((r) => !r.core)} />
      </section>

      {live && live.some((c) => c.n > 0) && (
        <section className="section">
          <div className="section-head split">
            <div>
              <p className="eyebrow">Live numbers</p>
              <h2>What the site has recorded</h2>
            </div>
            <p>Counted now from the database. They include our own tests.</p>
          </div>
          <div className="judges-counts">
            {live.filter((c) => c.n > 0).map((c) => (
              <div key={c.label} className="card"><b>{c.n}</b><span>{c.label}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Honest status</p>
            <h2>Where Dhafra7 stands today</h2>
          </div>
        </div>
        <div className="judges-status">
          <div className="card judges-status-done">
            <h3>Done and working</h3>
            <ul>
              <li>Every role on this site works, with a real database.</li>
              <li>Two outside testers used it on their own phones.</li>
              <li>Three local cafes agreed in writing to join: 911 Cafe, Trove Sweets, Maison Aliza.</li>
              <li>A written tent quote for Liwa: AED 23,100.</li>
              <li>A costed budget for the first round.</li>
              <li>Real festivals, dates and train times, with sources.</li>
            </ul>
          </div>
          <div className="card">
            <h3>Demo data (clearly marked)</h3>
            <ul>
              <li>The seven teams and their scores.</li>
              <li>The judges, shifts and pay.</li>
              <li>The results in the 3-minute demo.</li>
            </ul>
          </div>
          <div className="card">
            <h3>Next steps for the pilot</h3>
            <ul>
              <li>A festival hosts the first round.</li>
              <li>Cafe agreements become signed offers.</li>
              <li>The first real round runs and is measured.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Partners</p>
            <h2>Local cafes that said yes</h2>
          </div>
        </div>
        <div className="judges-partners">
          {PARTNERS.map((p) => (
            <div key={p.id} className="card judges-partner">
              <img src={CAFE_LOGOS[p.id]} alt={`${p.name} logo`} width={64} height={64} />
              <div>
                <h3>{p.name}</h3>
                <p>{p.said}</p>
                <small className="muted">{p.via}</small>
              </div>
            </div>
          ))}
        </div>
        <p className="muted">
          In writing, in principle. No contract yet. <a className="go" href={`${REPO_URL}/tree/main/evidence/partnerships/redacted-cafe-confirmations`} target="_blank" rel="noopener">See the messages</a>
        </p>

        <h3 className="judges-roles-title">Outreach and quotes (not counted as partners)</h3>
        <div className="table-wrap">
          <table className="judges-roles">
            <thead><tr><th>Who</th><th>Where it stands</th></tr></thead>
            <tbody>
              {OUTREACH.map(([who, status]) => (
                <tr key={who}><th scope="row">{who}</th><td>{status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          <a className="go" href={`${REPO_URL}/tree/main/evidence/partnerships/outreach`} target="_blank" rel="noopener">Outreach screenshots</a>{" "}
          <a className="go" href={`${REPO_URL}/tree/main/evidence/sustainability/supplier-quotations`} target="_blank" rel="noopener">Quotes</a>
        </p>
      </section>

    </main>
  );
}

function RoleTable({ title, roles }: { title: string; roles: Role[] }) {
  return (
    <>
      <h3 className="judges-roles-title">{title}</h3>
      <div className="table-wrap">
        <table className="judges-roles">
          <thead>
            <tr><th>Who</th><th>What to do</th><th>Open</th><th>PIN or code</th></tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.who}>
                <th scope="row">{r.who}</th>
                <td>{r.task}</td>
                <td>
                  {r.links.map(([href, label]) => (
                    <a key={href} className="go" href={href} target="_blank" rel="noopener">{label}</a>
                  ))}
                </td>
                <td><code>{r.key}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
