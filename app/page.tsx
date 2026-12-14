import Link from "next/link";
import SimBanner from "@/components/SimBanner";
import Standings from "@/components/Standings";
import { publicState } from "@/lib/api";
import { GUIDE } from "@/lib/guide";

export const dynamic = "force-dynamic";

export default async function Home() {
  const s = await publicState();
  const r = s.round;
  return (
    <main>
      <h1>The Seven: Al Dhafra Championship</h1>
      <p>
        Seven teams of ordinary residents, one per emirate, compete in challenges that can only happen in Al Dhafra.
        Each round is staged inside a festival the region already holds. Local masters judge, local vendors sell, local youth run the round.
        Points carry across the year on one season table.
      </p>
      <SimBanner note={r?.simulationNote} />

      <div className="grid">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Season table</h2>
          <Standings standings={s.standings} challenges={s.challenges} compact />
          <p><Link className="btn small" href="/table">Open live table</Link> <Link className="btn small secondary" href="/overlay">Big-screen overlay</Link></p>
        </div>
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Take part</h2>
          <ul className="steps">
            <li><Link href="/register">Register your emirate&apos;s team</Link>: a captain and up to four members.</li>
            <li><Link href="/judge">Judges score from a phone</Link> with a PIN; the table updates within seconds.</li>
            <li><Link href="/crew">Al Dhafra youth join the crew</Link>: apply, pass a five-minute module, pick a paid shift, check in on the day.</li>
            <li><Link href="/feedback">Testers tell us what happened</Link> in two minutes.</li>
          </ul>
        </div>
      </div>

      {r && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>{r.name} inside the {r.festival}</h2>
          <p>
            <strong>{r.venue}</strong>, {r.town}. {new Date(r.startsOn).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} to{" "}
            {new Date(r.endsOn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.{" "}
            <a href={`https://www.google.com/maps?q=${r.lat},${r.lng}`} target="_blank" rel="noreferrer">Map ({r.lat}, {r.lng})</a>.{" "}
            The festival runs 11 December 2026 to 2 January 2027 (<a href={GUIDE.festivalSource} target="_blank" rel="noreferrer">source</a>).
          </p>
          <h3>The three challenges</h3>
          <table>
            <thead><tr><th>#</th><th>Challenge</th><th>Judged by</th><th>Status</th></tr></thead>
            <tbody>
              {s.challenges.map((c) => (
                <tr key={c.id}>
                  <td>{c.order}</td>
                  <td><strong>{c.title}</strong><br /><small>{c.type}. {c.description}</small></td>
                  <td>{c.judgeRole}</td>
                  <td><span className={`pill ${c.status}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p><small>Scoring: each challenge ranks the seven teams. First earns 7 points, second 6, down to 1. A round is worth up to 21 points per team.</small></p>
        </section>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Round guide: getting there</h2>
        {GUIDE.gettingThere.map((g) => (
          <p key={g.mode}>
            <strong>{g.mode}.</strong> {g.detail}{" "}
            {g.source && <a href={g.source} target="_blank" rel="noreferrer">source</a>}
            {g.source2 && <> · <a href={g.source2} target="_blank" rel="noreferrer">festival schedule</a></>}
          </p>
        ))}
        <p><small>Checked against public news reports on 13 December 2026. Times and fares change; confirm on etihadrail.ae before travelling.</small></p>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Nearby that weekend</h2>
        <table>
          <thead><tr><th>Place</th><th>What</th><th>Where</th><th>Open</th></tr></thead>
          <tbody>
            {GUIDE.nearby.map((n) => (
              <tr key={n.name}><td><strong>{n.name}</strong></td><td>{n.what}</td><td>{n.where}</td><td>{n.open}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>The Seven Souq</h2>
        <p><small>{GUIDE.souqNote}</small></p>
        <table>
          <thead><tr><th>Stall</th><th>Who</th><th>Town</th><th>Type</th></tr></thead>
          <tbody>
            {GUIDE.souq.map((v) => (
              <tr key={v.stall}><td><strong>{v.stall}</strong></td><td>{v.from}</td><td>{v.town}</td><td>{v.type}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="muted"><small>Storage mode: {s.storage}{s.storage === "memory" ? " (demo storage, resets when the server restarts)" : ""}.</small></p>
    </main>
  );
}
