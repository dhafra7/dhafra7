import type { Metadata } from "next";
import QRCode from "qrcode";
import Arrow from "@/components/Arrow";
import { DECK_URL, REPO_URL, VIDEO_URL } from "@/lib/links";
import { CAFE_LOGOS } from "@/lib/fanpass";
import "@/components/partners.css";
import "./judges.css";

export const metadata: Metadata = { title: "Try the demo" };
export const dynamic = "force-dynamic";

const SITE = "https://dhafra7.com";



const PARTNERS = [
  { id: "cafe1", name: "911 Cafe", said: "“We agree.” Joins the souq with its coffee cart.", via: "Instagram, 18 Dec 2026" },
  { id: "cafe2", name: "Trove Sweets", said: "Wants to take part at the Liwa Dates Festival and Madinat Zayed.", via: "WhatsApp, 18 Dec 2026" },
  { id: "cafe3", name: "Maison Aliza", said: "“Delighted to participate and collaborate with your team.”", via: "WhatsApp, 18 Dec 2026" },
];



export default async function JudgesPage() {
  const qr = await QRCode.toString(`${SITE}/judge`, { type: "svg", margin: 0, color: { dark: "#2a0f06", light: "#ffffff" } });
  const links: [string, string][] = [
    ...(VIDEO_URL ? ([[VIDEO_URL, "Demo video"]] as [string, string][]) : []),
    ...(DECK_URL ? ([[DECK_URL, "Pitch deck"]] as [string, string][]) : []),
    [REPO_URL, "Code and README"],
  ];

  return (
    <main className="judges-page">
      <header className="page-header">
        <p className="eyebrow">Demo</p>
        <h1>Try the demo</h1>
        <p className="lead">Three short tests. Each link opens in a new tab. Teams and scores are test data.</p>
        <p className="judges-extra">
          {VIDEO_URL ? null : <span className="btn small secondary judges-soon">Demo video: link added soon</span>}
          {DECK_URL ? null : <span className="btn small secondary judges-soon">Pitch deck: link added soon</span>}
          {links.map(([href, label]) => (
            <a key={href} className="btn small secondary" href={href} target="_blank" rel="noopener">{label}</a>
          ))}
        </p>
      </header>

      <section className="section" aria-label="Three tests">
        <div className="judges-actions">
          <div className="card">
            <p className="judges-time">1 · Fan pass and cafe</p>
            <h3>A fan visits a local cafe, then comes back</h3>
            <p>Make a pass. Check it on the cafe screen. Pick Round 2 and check it again: a returning fan.</p>
            <p className="judges-pin">Cafe PIN <code>4401</code></p>
            <p><a className="go" href="/fan" target="_blank" rel="noopener">Fan pass <Arrow diagonal /></a> <a className="go" href="/cafe" target="_blank" rel="noopener">Cafe screen <Arrow diagonal /></a></p>
          </div>
          <div className="card">
            <p className="judges-time">2 · Judge and leaderboard</p>
            <h3>A judge&apos;s phone updates the big screen</h3>
            <p>Open the leaderboard. Score a challenge on your phone. Press Publish. Watch it update.</p>
            <p className="judges-pin">Judge PINs <code>1111</code> <code>2222</code> <code>3333</code></p>
            <div className="judges-qr-small" dangerouslySetInnerHTML={{ __html: qr }} />
            <p><a className="go" href="/judge" target="_blank" rel="noopener">Judge screen <Arrow diagonal /></a> <a className="go" href="/table" target="_blank" rel="noopener">Leaderboard <Arrow diagonal /></a></p>
          </div>
          <div className="card">
            <p className="judges-time">3 · Two sample rounds</p>
            <h3>Follow a team from Liwa to Dalma</h3>
            <p>Pick an emirate, predict the winners, and watch. About 3 minutes.</p>
            <p className="judges-pin">No PIN</p>
            <p><a className="go" href="/experience" target="_blank" rel="noopener">Start the demo <Arrow diagonal /></a></p>
          </div>
        </div>
        <p className="judges-readme-line">
          Who gains, proof and costs: <a className="go" href={REPO_URL} target="_blank" rel="noopener">see the README <Arrow diagonal /></a>
        </p>
      </section>

      <section className="section" id="partners">
        <div className="section-head">
          <div>
            <p className="eyebrow">Partners</p>
            <h2>Local cafes that said yes</h2>
          </div>
        </div>
        <ul className="partner-cards" role="list">
          {PARTNERS.map((p) => (
            <li key={p.id} className="partner-card">
              <div className="pc-head">
                <img className="pc-mark" src={CAFE_LOGOS[p.id]} width={64} height={64} alt="" decoding="async" />
                <div className="pc-title">
                  <strong className="pc-name">{p.name}</strong>
                  <span className="pc-tags"><span className="pc-tag is-confirmed">Confirmed partner</span></span>
                </div>
              </div>
              <p className="pc-offer">
                {p.said}
                <small>{p.via}</small>
              </p>
            </li>
          ))}
        </ul>
        <p className="judges-partners-note">
          Each cafe confirmed in writing that it will take part. <a className="go" href={`${REPO_URL}/tree/main/evidence/partnerships/redacted-cafe-confirmations`} target="_blank" rel="noopener">See the messages</a>
        </p>

        <ul className="judges-proof">
          <li>Written Liwa tent quote from Alladdin Event Rentals: AED 23,100 (cost proof). <a className="go" href={`${REPO_URL}/tree/main/evidence/sustainability/supplier-quotations`} target="_blank" rel="noopener">Quote</a></li>
        </ul>
      </section>

    </main>
  );
}

