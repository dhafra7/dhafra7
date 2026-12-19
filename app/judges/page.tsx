import type { Metadata } from "next";
import QRCode from "qrcode";
import Arrow from "@/components/Arrow";
import { getStore } from "@/lib/store";
import type { FanPass, Redemption } from "@/lib/fanpass";
import type { Application, CrewApplicant } from "@/lib/types";
import { DECK_URL, REPO_URL, VIDEO_URL } from "@/lib/links";
import { CAFE_LOGOS } from "@/lib/fanpass";
import LiveBoard from "./LiveBoard";
import "@/components/miniboard.css";
import "@/components/partners.css";
import type { T } from "@/lib/i18n";
import { rich } from "@/lib/i18n/rich";
import { getT } from "@/lib/i18n/server";
import "./judges.css";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("For the judges") };
}
export const dynamic = "force-dynamic";

// The judge link and its artwork are the same for every request.
const judgeQR = QRCode.toString("https://dhafra7.com/judge", {
  type: "svg", margin: 0, color: { dark: "#2a0f06", light: "#ffffff" },
});

type Role = { who: string; task: string; links: [string, string][]; keys?: [string, string][]; core?: boolean };

const ROLES: Role[] = [
  { who: "Local judge", task: "Score one challenge on a phone, then publish it to the leaderboard.", links: [["/judge", "Judge screen"]], keys: [["1111", "Well Run"], ["2222", "Raise the Arish"], ["3333", "Firepit Machboos"]], core: true },
  { who: "Spectator", task: "Watch the leaderboard and the festival big screen update.", links: [["/table", "Leaderboard"], ["/overlay", "Festival big screen"]] },
  { who: "Fan and partner cafe", task: "Get a free fan pass. Then check it on the cafe screen.", links: [["/fan", "Fan pass"], ["/cafe", "Cafe screen"]], keys: [["4401", "Cafe PIN"]], core: true },
  { who: "Fan, 3-minute demo", task: "Pick a team. Predict winners. Watch two simulated rounds.", links: [["/experience", "Experience"]] },
  { who: "Young person from Al Dhafra", task: "Apply to the crew. Pass the course. Book a shift. Check in.", links: [["/crew", "Youth crew"]], keys: [["GATE18", "Check-in code, gate shift"]], core: true },
  { who: "Resident who wants to compete", task: "Apply to your emirate's team. Check your status.", links: [["/join", "Apply"], ["/join/status", "Status"]] },
  { who: "Organiser", task: "See applications, squads, crew shifts and fan pass counts.", links: [["/organiser", "Event dashboard"]], keys: [["0000", "Look only, contacts hidden"]] },
  { who: "Visitor", task: "See the season's festivals. Plan the trip by train or car.", links: [["/season", "Season"], ["/visit", "Plan a visit"]] },
];

const PARTNERS = [
  { id: "cafe1", name: "911 Cafe", said: "“We agree.” Joins the souq with its coffee cart.", via: "Instagram, 18 Dec 2026" },
  { id: "cafe2", name: "Trove Sweets", said: "Wants to take part at the Liwa Dates Festival and Madinat Zayed.", via: "WhatsApp, 18 Dec 2026" },
  { id: "cafe3", name: "Maison Aliza", said: "“Delighted to participate and collaborate with your team.”", via: "WhatsApp, 18 Dec 2026" },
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
  const t = await getT();
  const [qr, live] = await Promise.all([judgeQR, counts()]);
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
        <p className="eyebrow">{t("For the judges")}</p>
        <h1>{t("Test Dhafra7 in five minutes")}</h1>
        <p className="lead">
          {t("Every link opens in a new tab. Teams, scores and shifts are test data. The festivals, dates and train times are real.")}
        </p>
        <p className="judges-extra">
          {VIDEO_URL ? null : <span className="btn small secondary judges-soon">{t("Demo video: link added soon")}</span>}
          {DECK_URL ? null : <span className="btn small secondary judges-soon">{t("Pitch deck: link added soon")}</span>}
        </p>
        {extra.length > 0 && (
          <p className="judges-extra">
            {extra.map(([href, label]) => (
              <a key={href} className="btn small secondary" href={href} target="_blank" rel="noopener">{t(label)}</a>
            ))}
          </p>
        )}
      </header>

      <section className="section judges-gain" aria-labelledby="gain">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t("Start here")}</p>
            <h2 id="gain">{t("How Al Dhafra gains, in 4 minutes")}</h2>
          </div>
        </div>
        <div className="judges-actions">
          <article className="judges-test">
            <p className="judges-time">{t("1 minute")}</p>
            <h3>{t("Get a fan pass. Then use it at a cafe.")}</h3>
            <ol className="judges-steps">
              <li>{t("Make a free pass on your phone.")}</li>
              <li>{rich(t("Open the cafe screen with PIN <0>4401</0> and record a visit."), [(x) => <code>{x}</code>])}</li>
              <li>{t("Pick Round 2 and check the same pass. It shows a returning fan.")}</li>
            </ol>
            <p className="judges-shows"><b>{t("Shows")}</b> {t("how local cafes gain visitors, and how returning fans are counted.")}</p>
            <p className="judges-test-go">
              <a className="btn" href="/fan" target="_blank" rel="noopener">{t("Fan pass")} <Arrow diagonal /></a>
              <a className="btn secondary" href="/cafe" target="_blank" rel="noopener">{t("Cafe screen")} <Arrow diagonal /></a>
            </p>
          </article>
          <article className="judges-test">
            <p className="judges-time">{t("3 minutes")}</p>
            <h3>{t("Follow a team through two sample rounds")}</h3>
            <ol className="judges-steps">
              <li>{t("Pick an emirate.")}</li>
              <li>{t("Predict the winners.")}</li>
              <li>{t("Watch Liwa and Dalma. See who in Al Dhafra gains.")}</li>
            </ol>
            <p className="judges-shows"><b>{t("Shows")}</b> {t("why a fan would come back to the next festival.")}</p>
            <p className="judges-test-go">
              <a className="btn" href="/experience" target="_blank" rel="noopener">{t("3-minute demo")} <Arrow diagonal /></a>
            </p>
          </article>
        </div>
        <p className="judges-rest">
          <span><b>{t("Then read")}</b> {t("Who gains, proof and costs")}</span>
          <a className="btn small secondary" href={REPO_URL} target="_blank" rel="noopener">{t("See the README")} <Arrow diagonal /></a>
        </p>
      </section>

      <section className="judges-main" aria-labelledby="main-test">
        <div className="judges-task">
          <p className="eyebrow">{t("The technology")}</p>
          <h2 id="main-test">{t("A judge's phone changes the big screen")}</h2>
          <ol className="judges-steps">
            <li>{rich(t("Open the <0>leaderboard</0> on this screen."), [(x) => <a href="/table" target="_blank" rel="noopener">{x}</a>])}</li>
            <li>{rich(t("Open the <0>festival big screen</0> beside it."), [(x) => <a href="/overlay" target="_blank" rel="noopener">{x}</a>])}</li>
            <li>{t("Scan the code with your phone. It opens the judge screen.")}</li>
            <li>{rich(t("Sign in with PIN <0>1111</0>. This is The Well Run."), [(x) => <code>{x}</code>])}</li>
            <li>{t("Type a time for each team. Press Publish to leaderboard.")}</li>
            <li>{t("Watch both screens. They update in a few seconds.")}</li>
          </ol>
          <figure className="judges-qr">
            <div dangerouslySetInnerHTML={{ __html: qr }} />
            <figcaption>
              <b dir="ltr">dhafra7.com/judge</b>
              <span>{t("PIN {pin}", { pin: "1111" })}</span>
              <a className="go" href="/judge" target="_blank" rel="noopener">{t("Judge screen")} <Arrow diagonal /></a>
            </figcaption>
          </figure>
          <p className="judges-note">
            {t("The server ranks the teams and gives 7 points to first, down to 1 for last. Ties share points. Save draft keeps a result off the board until it is ready. Publish changes corrects a final result.")}
          </p>
        </div>
        <LiveBoard />
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t("Every role")}</p>
            <h2>{t("Try each person in the system")}</h2>
          </div>
        </div>
        <h3 className="label judges-group">{t("Start with these 3")}</h3>
        <div className="judges-core">
          {ROLES.filter((r) => r.core).map((r, i) => <RoleCard key={r.who} role={r} n={i + 1} t={t} />)}
        </div>
        <h3 className="label judges-group">{t("More roles, if you have time")}</h3>
        <div className="judges-more">
          {ROLES.filter((r) => !r.core).map((r) => <RoleCard key={r.who} role={r} t={t} />)}
        </div>
      </section>

      {live && live.some((c) => c.n > 0) && (
        <section className="section">
          <div className="section-head split">
            <div>
              <p className="eyebrow">{t("Live numbers")}</p>
              <h2>{t("What the site has recorded")}</h2>
            </div>
            <p>{t("Counted now from the database. They include our own tests.")}</p>
          </div>
          <dl className="judges-counts">
            {live.filter((c) => c.n > 0).map((c) => (
              <div key={c.label}><dt>{t(c.label)}</dt><dd>{c.n}</dd></div>
            ))}
          </dl>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t("Honest status")}</p>
            <h2>{t("Where Dhafra7 stands today")}</h2>
          </div>
        </div>
        <div className="judges-status">
          <div className="card judges-status-done">
            <h3>{t("Done and working")}</h3>
            <ul>
              <li>{t("Every role on this site works, with a real database.")}</li>
              <li>{t("Eight outside testers used it on their own phones.")}</li>
              <li>{t("Three local cafes agreed in writing to join: 911 Cafe, Trove Sweets, Maison Aliza.")}</li>
              <li>{t("A written tent quote for Liwa: AED 23,100.")}</li>
              <li>{t("A costed budget for the first round.")}</li>
              <li>{t("Real festivals, dates and train times, with sources.")}</li>
            </ul>
          </div>
          <div className="card judges-status-demo">
            <h3>{t("Demo data (clearly marked)")}</h3>
            <ul>
              <li>{t("The seven teams and their scores.")}</li>
              <li>{t("The judges, shifts and pay.")}</li>
              <li>{t("The results in the 3-minute demo.")}</li>
            </ul>
          </div>
          <div className="card">
            <h3>{t("Next steps for the pilot")}</h3>
            <ul>
              <li>{t("A festival hosts the first round.")}</li>
              <li>{t("Cafe agreements become signed offers.")}</li>
              <li>{t("The first real round runs and is measured.")}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="partners">
        <div className="section-head">
          <div>
            <p className="eyebrow">{t("Partners")}</p>
            <h2>{t("Local cafes that said yes")}</h2>
          </div>
        </div>
        <ul className="partner-cards" role="list">
          {PARTNERS.map((p) => (
            <li key={p.id} className="partner-card">
              <div className="pc-head">
                <img className="pc-mark" src={CAFE_LOGOS[p.id]} width={64} height={64} alt="" decoding="async" />
                <div className="pc-title">
                  <strong className="pc-name"><bdi>{p.name}</bdi></strong>
                  <span className="pc-tags"><span className="pc-tag is-confirmed">{t("Confirmed partner")}</span></span>
                </div>
              </div>
              <p className="pc-offer">
                {t(p.said)}
                <small>{t(p.via)}</small>
              </p>
            </li>
          ))}
        </ul>
        <p className="judges-partners-note">
          {rich(t("Each cafe confirmed in writing that it will take part. <0>See the messages</0>"), [(x) => <a className="go" href={`${REPO_URL}/tree/main/evidence/partnerships/redacted-cafe-confirmations`} target="_blank" rel="noopener">{x}</a>])}
        </p>

        <ul className="judges-proof">
          <li>{rich(t("Written Liwa tent quote from Alladdin Event Rentals: AED 23,100 (cost proof). <0>Quote</0>"), [(x) => <a className="go" href={`${REPO_URL}/tree/main/evidence/sustainability/supplier-quotations`} target="_blank" rel="noopener">{x}</a>])}</li>
        </ul>
      </section>

    </main>
  );
}

function RoleCard({ role, n, t }: { role: Role; n?: number; t: T }) {
  return (
    <article>
      <h4>{n && <span className="step">{n}</span>}{t(role.who)}</h4>
      <p>{t(role.task)}</p>
      {role.keys ? (
        <ul className="judges-pins">
          {role.keys.map(([code, note]) => <li key={code}><code dir="ltr">{code}</code>{t(note)}</li>)}
        </ul>
      ) : (
        <p className="judges-nopin">{t("No PIN")}</p>
      )}
      <div className="judges-links">
        {role.links.map(([href, label]) => (
          <a key={href} className="go" href={href} target="_blank" rel="noopener">{t.ctx("page", label)} <Arrow diagonal /></a>
        ))}
      </div>
    </article>
  );
}
