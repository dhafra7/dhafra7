import Link from "next/link";
import SimBanner from "@/components/SimBanner";
import { publicState } from "@/lib/api";
import { GUIDE } from "@/lib/guide";
import { EMIRATE_ARABIC, type Standing } from "@/lib/types";
import css from "./home.module.css";

export const dynamic = "force-dynamic";

const paths = {
  arrow: "M4 12h16m-6-6 6 6-6 6",
  trophy: "M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v6m-5 1h10",
  flag: "M5 22V3m0 1c6-4 8 5 16 0v10c-8 5-10-4-16 0",
  people: "M15 21v-2a6 6 0 0 0-12 0v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8m7 1a4 4 0 0 1 0 7m1 3q5 1 5 7",
  calendar: "M3 5h18v16H3ZM7 3v4m10-4v4M3 10h18M7 14h2m4 0h3m-9 3h2",
  palm: "M10 22q4-6 2-14M2 12q1-9 10-4 9-5 10 4-6-4-10-4Q6 9 2 12ZM6 3q4-2 6 5 2-7 6-5M5 16q1-5 7-8 6 3 7 8M4 22h16",
  judge: "M6 5H4v17h16V5h-2M8 3h8v4H8ZM8 14l3 3 5-6",
  chat: "M3 4h18v13H9l-6 4ZM7 9h10M7 13h6",
  train: "M6 3h12q2 0 2 3v10q0 2-2 2H6q-2 0-2-2V6q0-3 2-3ZM4 11h16M12 4v7M8 18l-3 4m11-4 3 4M8 15h.5m7 0h.5",
  car: "M3 11l3-7h12l3 7v7H3ZM3 11h18M6 14h2m8 0h2M5 18v3m14-3v3",
  pin: "M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  dune: "M2 18Q10 6 15 9l7 6M6 21l10-11M5 4a2 2 0 1 1 0 4 2 2 0 1 1 0-4",
  fort: "M2 21V5h3v3h2V5h3v16m4 0V5h3v3h2V5h3v16ZM10 13h4M6 13v2m12-2v2",
  hotel: "M3 5v16m0-4h18v4m0-4v-6h-9v6M7 10a2 2 0 1 1 0 4 2 2 0 1 1 0-4",
  shop: "M4 11v10h16V11M2 9l3-6h14l3 6q-2 5-7 1-3 4-6 0-4 4-7-1ZM9 21v-6h6v6",
  tent: "M2 20 12 6l10 14ZM8 20l4-7 4 7M10 3l4 6m0-6-4 6",
  coffee: "M3 9h14v5a7 7 0 0 1-14 0ZM17 10h2a3 3 0 0 1 0 6h-2M7 6Q5 5 7 2m6 4q-2-1 0-4",
  sadu: "M4 5h16v14H4ZM4 12l4-6 4 6-4 6ZM12 12l4-6 4 6-4 6ZM6 2v3m6-3v3m6-3v3M6 19v3m6-3v3m6-3v3",
  honey: "M8 3h8l4 6-4 6H8L4 9ZM8 15l-4 6m12-6 4 6M9 9l2-3",
  camera: "M3 7h5l2-3h4l2 3h5v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  screen: "M2 4h20v13H2ZM12 17v4m-4 0h8",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg className={css.icon} viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function Panorama() {
  return (
    <svg className={css.scene} viewBox="0 0 1080 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#ffe6bd"/><stop offset=".64" stopColor="#ffb361"/><stop offset="1" stopColor="#f48643"/>
        </linearGradient>
        <linearGradient id="ridge" x2=".15" y2="1">
          <stop stopColor="#ffce80"/><stop offset="1" stopColor="#da632f"/>
        </linearGradient>
        <linearGradient id="shadow" x2=".2" y2="1">
          <stop stopColor="#b74c23"/><stop offset="1" stopColor="#63251a"/>
        </linearGradient>
        <g id="dateTree" fill="#59291b">
          <path d="M-5 1Q8-38 0-94Q14-41 5 1Z"/>
          {[-1, 1].map(x => <path key={x} transform={`scale(${x} 1)`} d="M0-88Q20-121 52-100L39-103 41-99Q25-103 6-89Q45-103 57-66L43-79 44-73 33-83 34-78Q22-87 7-85Q44-73 29-42L27-57 23-51Q20-74 1-83Q-4-112 8-124L5-101 17-113Z"/>)}
        </g>
        <g id="camel" fill="#552418">
          <path d="M-5-45Q-6-65 8-57C20-56 19-80 35-75Q42-74 49-61C69-46 55-15 30-31Q19-37 6-32C-4-27-13-40-16-59L-20-76-30-77Q-37-81-27-85L-18-88-16-94-12-87Q-10-82-10-70Z"/>
          <path d="M3-38 9-33 4-17 6-2 1 0-1-18ZM13-38l6 1-5 21-9 16h-6l11-18ZM42-36l7-1 7 17-2 20h-6l3-19ZM46-38l6-1-5 20-12 19h-6l13-22Z"/>
          <path d="M52-55q10 7 11 27" fill="none" stroke="#552418" strokeWidth="2.5"/>
          <path d="M14-58q17 7 30-4l-2 14-24 3Z" fill="#bb5432"/>
          <path d="M18-53l5 4 5-5 5 4 6-6" fill="none" stroke="#ffd493" strokeWidth="2"/>
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h1080v500H0z"/>
      <circle cx="654" cy="192" r="135" fill="#fff6c9" opacity=".19"/>
      <circle cx="654" cy="192" r="105" fill="#fff4c7"/>
      <path stroke="#a5532a" strokeWidth="2.5" fill="none" d="M400 145q12-2 22 8 4-12 18-14m-2-27q18-3 27 10 7-17 23-19m9 39q10-3 18 5 4-9 15-11"/>
      <path fill="#ee9955" d="M0 300Q435 167 550 234T848 211T1080 193V500H0Z"/>
      <path fill="#de783a" d="M0 360Q337 273 479 284T801 221Q862 200 1080 285V500H0Z"/>
      <path fill="#fcb55d" d="M0 384Q537 289 707 244T845 215Q795 216 705 280T392 379Z"/>
      <g transform="translate(854 250)" fill="#ac532a">
        <path d="M0 0L4-74H0V-86h9v6h7v-6h9v6h7v-6h9v6h7v-6h9v12h-4L57 0H0"/>
        <path fill="#df8344" d="M0 0L4-74H0V-86h9v6h7v-6h6V0"/>
        <path stroke="#79341f" strokeWidth="4" d="M31-65v9m12-9v9M31-40v9m12-9v9"/>
        <use href="#dateTree" transform="translate(80) scale(.54)"/><use href="#dateTree" transform="translate(109) scale(.75)"/>
      </g>
      <path fill="url(#ridge)" d="M0 410Q357 333 589 309C803 284 867 182 1080 254V500H0Z"/>
      <path fill="#c5602e" d="M1080 254Q940 217 854 302T507 410L1080 450Z"/>
      <path fill="url(#shadow)" d="M0 454Q302 390 483 361T839 370L1080 424V500H0Z"/>
      <path fill="url(#ridge)" d="M0 450Q350 337 626 352Q436 357 376 441L0 500Z"/>
      <use href="#camel" transform="translate(516 358) rotate(-5) scale(.95)"/>
      <use href="#camel" transform="translate(646 353) rotate(3) scale(.88)"/>
      <use href="#camel" transform="translate(752 362) rotate(7) scale(.74)"/>
      <path d="M568 304Q608 332 630 278M693 311Q716 322 746 299" stroke="#552418" strokeWidth="1.6" fill="none"/>
      <path fill="url(#ridge)" d="M0 500Q611 417 763 400T1080 311V500Z"/>
      <path fill="url(#shadow)" d="M420 500Q814 447 941 364T1080 318V500Z"/>
      <use href="#dateTree" transform="translate(1020 437) rotate(-9) scale(1.55)"/>
      <use href="#dateTree" transform="translate(928 455) rotate(9) scale(.94)"/>
      <path fill="#59291b" d="M650 500Q916 416 1080 419V500Z"/>
    </svg>
  );
}

const overview = [
  ["flag", "7 emirates", "Residents from across the UAE represent their home emirate."],
  ["people", "7 teams", "One team per emirate competes at festivals already held in Al Dhafra."],
  ["calendar", "Year-round", "Every round adds points to one season table."],
  ["palm", "Local roots", "Local masters judge, vendors sell and young people run each round."],
] as const;

const roles = [
  ["flag", "Register a team", "/register", "Represent your emirate with a captain and up to four members."],
  ["judge", "Judge a challenge", "/judge", "Use your PIN to score by phone. The live table updates within seconds."],
  ["people", "Join the youth crew", "/crew", "Al Dhafra youth can apply, pass a five-minute module, choose a paid shift and check in on the day."],
  ["chat", "Give tester feedback", "/feedback", "Take two minutes to tell us what happened when you tried The Seven."],
] as const;

function Leaderboard({ standings }: { standings: Standing[] }) {
  const max = Math.max(1, ...standings.map(team => team.points));
  return (
    <section className={css.board}>
      <h2>Season standings</h2>
      <table aria-label="Season standings">
        <thead><tr><th>Rank</th><th>Emirate &amp; team</th><th>Points</th></tr></thead>
        <tbody>
          {standings.map(team => (
            <tr key={team.teamId} className={team.position === 1 && team.points > 0 ? css.leader : undefined}>
              <td><span>{team.position}</span></td>
              <td>
                <div className={css.team}>
                  <span className={css.crest} data-emirate={team.emirate} aria-hidden="true">{team.emirate.split(" ").map(word => word[0]).join("")}</span>
                  <div>
                    <strong>{team.emirate}</strong> <span lang="ar" dir="rtl">{EMIRATE_ARABIC[team.emirate]}</span>
                    <small>{team.teamName}</small>
                  </div>
                </div>
              </td>
              <td><span className={css.meter}><i style={{ width: `${team.points / max * 100}%` }} /></span>{team.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={css.links}>
        <Link href="/table">Open live table <Icon name="arrow" /></Link>
        <Link href="/overlay"><Icon name="screen" /> Big-screen overlay</Link>
      </div>
    </section>
  );
}

function ChallengeArt({ id }: { id: string }) {
  const night = id === "c2";
  return (
    <svg className={css.art} viewBox="0 0 360 126" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path fill={night ? "#282438" : "#ffdb9e"} d="M0 0h360v126H0Z"/>
      <circle cx="105" cy="53" r={night ? 22 : 35} fill="#fff3c9"/>
      {night && <>
        <circle cx="114" cy="45" r="21" fill="#282438"/>
        <path stroke="#c29975" strokeWidth=".7" fill="none" d="M174 43l36-19 19 26 32-11 20 24"/>
        {[ [174,43], [210,24], [229,50], [261,39], [281,63], [54,28], [144,16], [311,28] ].map(([x,y]) =>
          <path key={x} transform={`translate(${x} ${y})`} fill="#fff3c9" d="M0-5 1-1 5 0 1 1 0 5-1 1-5 0-1-1Z"/>
        )}
      </>}
      <path fill={night ? "#6a4850" : "#ef9953"} d="M0 98Q86 44 169 79T360 55V126H0Z"/>
      <path fill={night ? "#453044" : "#ce612e"} d="M0 123Q92 102 170 67T360 99V126H0Z"/>
      <path fill={night ? "#9d5f4b" : "#ffbb66"} d="M0 123Q107 72 215 59Q182 61 125 126H0Z"/>
      <path fill={night ? "#211b2c" : "#8b3d23"} d="M0 126Q120 90 193 105T360 88V126Z"/>
      {id === "c1" && <>
        <path stroke="#672b18" strokeWidth="3" d="M210 61V15"/>
        <path fill="#a3381f" d="M211 16q12-5 23 0t23-1l-7 10 7 9q-9 6-23 0t-23 1Z"/>
        <path stroke="#9b461f" fill="none" strokeDasharray="4 5" strokeWidth="3" d="M62 112Q133 72 196 65"/>
      </>}
      {id === "c3" && <g stroke="#672d1c" strokeWidth="3" strokeLinejoin="round">
        <path fill="none" strokeWidth="6" d="M212 52q38-10 24 17l-19 18"/>
        <path fill="#e79a3c" d="M173 41q12 19 2 29-13 15-8 35h54q4-19-10-36-9-12 1-28Z"/>
        <path fill="#fac366" d="M180 65q-23-1-41-30l38 11ZM166 41q22-9 27-21 5 11 26 21Z"/>
        <circle cx="193" cy="18" r="4" fill="#fac366"/>
        <path d="M176 66h32m-34 6h38m-46 26h54"/>
        <path fill="#fff4d4" d="M124 83h30l-6 22h-18Z"/>
        <path fill="#74361d" d="M241 98q0-14 17-6 12-14 22 6Z"/>
        <path fill="#fff4d4" d="M232 98h57l-9 8h-39Z"/>
      </g>}
    </svg>
  );
}

const transport = ["train", "car", "pin"] as const;
const nearby = ["tent", "dune", "fort", "hotel", "shop", "flag"] as const;
const stalls = ["palm", "coffee", "sadu", "honey", "camera"] as const;

function VisitorGuide() {
  return (
    <>
      <section className={css.section}>
        <span className={css.label}>Round guide</span>
        <h2>Getting there</h2>
        <div className={css.travel}>
          {GUIDE.gettingThere.map((g, i) => (
            <article key={g.mode}>
              <h3><Icon name={transport[i]} />{g.mode}</h3>
              <ul>{g.detail.split(/(?<=\.) (?=[A-Z])/).map(sentence => <li key={sentence}>{sentence}</li>)}</ul>
              {g.source && <a href={g.source} target="_blank" rel="noreferrer">Travel source ↗</a>}
              {g.source2 && <> · <a href={g.source2} target="_blank" rel="noreferrer">Festival schedule ↗</a></>}
            </article>
          ))}
        </div>
        <p className={css.note}>Checked against public news reports on 13 December 2026. Times and fares change. Confirm on etihadrail.ae before travelling.</p>
      </section>
      <section className={css.section}>
        <h2>Nearby that weekend</h2>
        <div className={css.places}>
          {GUIDE.nearby.map((n, i) => (
            <article key={n.name}>
              <Icon name={nearby[i]} />
              <div>
                <h3>{n.name}</h3>
                <p>{n.what}</p>
                <small>{n.where} · {n.open}</small>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={css.section}>
        <span className={css.label}>Local makers · Simulation</span>
        <h2>The Seven Souq</h2>
        <p className={css.souqNote}>{GUIDE.souqNote}</p>
        <div className={css.market}>
          {GUIDE.souq.map((v, i) => (
            <article key={v.stall}>
              <Icon name={stalls[i]} />
              <h3>{v.stall}</h3>
              <p>{v.from}</p>
              <small>{v.town} · {v.type}</small>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default async function Home() {
  const s = await publicState();
  const r = s.round;
  return (
    <main className={css.home}>
      <header className={css.hero}>
        <Panorama />
        <div className={css.wrap}>
          <span className={css.label}>United Arab Emirates{r?.isSimulation && " · Simulation"}</span>
          <h1>The Seven<span>Al Dhafra Championship</span></h1>
          <p>Seven teams of residents take on challenges unique to Al Dhafra, from desert sports to Emirati heritage.</p>
          <div className={css.actions}>
            <Link href="/register">Register a team <Icon name="arrow" /></Link>
            <Link href="/table"><Icon name="trophy" /> Season standings</Link>
          </div>
        </div>
      </header>
      <div className={css.wrap}>
        <section className={css.overview} aria-label="Championship overview">
          {overview.map(([icon, title, text]) => (
            <div key={title}>
              <Icon name={icon} />
              <div><h2>{title}</h2><p>{text}</p></div>
            </div>
          ))}
        </section>
        <SimBanner note={r?.simulationNote} />
        <div className={css.split}>
          <Leaderboard standings={s.standings} />
          <section className={css.roles}>
            <h2>Take part</h2>
            {roles.map(([icon, title, href, text]) => (
              <Link key={href} href={href}>
                <Icon name={icon} />
                <div><h3>{title}</h3><p>{text}</p></div>
                <Icon name="arrow" />
              </Link>
            ))}
          </section>
        </div>

        {r && (
          <section className={css.section}>
            <span className={css.label}>{r.isSimulation ? "Simulated round" : "Championship round"}</span>
            <h2>{r.name} <em>inside the {r.festival}</em></h2>
            <div className={css.meta}>
              <p><Icon name="calendar" /><strong>{new Date(r.startsOn).toLocaleDateString("en-GB", { day: "numeric", month: "long" })} to{" "}
                {new Date(r.endsOn).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</strong></p>
              <p><Icon name="pin" /><span><strong>{r.venue}</strong>, {r.town} · <a href={`https://www.google.com/maps?q=${r.lat},${r.lng}`} target="_blank" rel="noreferrer">Map ({r.lat}, {r.lng}) ↗</a></span></p>
            </div>
            <p>The festival runs 11 December 2026 to 2 January 2027 (<a href={GUIDE.festivalSource} target="_blank" rel="noreferrer">source</a>).</p>
            <div className={css.challenges}>
              {s.challenges.map(c => (
                <article key={c.id}>
                  <ChallengeArt id={c.id} />
                  <div>
                    <div className={css.category}>
                      <strong>{c.order} · {c.type}</strong>
                      <span className={`pill ${c.status}`}>{c.status}</span>
                    </div>
                    <h3>{c.title}</h3>
                    <p>{c.description}</p>
                    <small><strong>Judged by</strong> {c.judgeRole}</small>
                  </div>
                </article>
              ))}
            </div>
            <p className={css.note}><strong>Scoring</strong> · Each challenge ranks the seven teams. First earns 7 points, second 6, down to 1. A round is worth up to 21 points per team.</p>
          </section>
        )}
        <VisitorGuide />
        <p className={css.storage}>Storage mode: {s.storage}{s.storage === "memory" ? " (demo storage, resets when the server restarts)" : ""}.</p>
      </div>
    </main>
  );
}
