# Dhafra7: Al Dhafra Championship

**Tatweer Hackathon 2026, Track 2 (Community).**

Seven teams of ordinary UAE residents, one per emirate, compete through the year in challenges that can only happen in Al Dhafra: hauling well water up a dune, raising a palm-frond arish, presenting a camel to real mazayna judges, rowing at Mirfa, grading dates in Liwa. Each round is staged inside a festival the region already holds, so the championship tours the whole region. Al Dhafra's people are the judges, the vendors, the trained crew and the makers of the merchandise. Points carry across rounds on one season table, like a Formula 1 season.

The championship is the product. This repository is the backbone that lets an organiser run it. Nothing to download: every screen is a web page that works on a phone.

> **Disclosed simulation.** Round 1 in this repository is a simulation. The Liwa International Festival (11 Dec 2026 to 2 Jan 2027), Tal Moreeb and its coordinates, the Etihad Rail times and fares are real and public. The seven teams, the judges, every score, the crew shifts and the souq stalls are placeholders. No real event has been staged. See [docs/SIMULATION.md](docs/SIMULATION.md).

## What works today

| Piece | Who uses it | What it does | Page |
| --- | --- | --- | --- |
| Team application | Any UAE resident aged 18 or older | Applies to be on their emirate's team, in English or Arabic. One record per phone or email; shows applications per emirate as counts only. | `/join` |
| Apply to compete | Any resident, 18+ | Applies individually for their emirate (strengths, fitness, availability, why them), gets a reference and checks their status. | `/join`, `/join/status` |
| Team selection | The organiser | Shortlists applicants for a trial, selects 3 to 5 per emirate, picks a captain and announces the squad, which then appears on the leaderboard. | `/organiser`, `/register` |
| Judge scoring | A local master or marshal | Signs in with a PIN, sees only their challenge, types one number per team (time, score or place), saves provisional or publishes. Ranks and points are computed server-side. | `/judge` |
| Live season table | Everyone | Updates every 3 seconds. Per-challenge points, total, tie-breaks on first places. Provisional results show but do not count. | `/table` |
| Big-screen overlay | Festival screen or stream | Dark, large-type table for a laptop on a big screen or an OBS browser source. | `/overlay` |
| Youth crew sign-up | Al Dhafra youth, 16 to 30 | Applies with town, roles wanted and languages. Gets a crew code that works on any phone. | `/crew` |
| Crew course | The same young person | Four core mini lessons with mini tests issue a certificate; a role lesson unlocks shifts in that role. | `/crew/learn` |
| Shift rostering | The same young person | Books a paid shift at Round 1 (capacity enforced, core course and role lesson required). | `/crew/shifts` |
| Check-in and pay record | The same young person | Enters the shift lead's code on the day; hours and pay are logged for their CV. | `/crew/me` |
| Round guide | A first-time visitor | Round 1 page: the three challenges, how to get there by the new train and by car, what is nearby, the Dhafra7 Souq. | `/` |
| Organiser season book | The organiser | Team applications with counts per emirate, teams, judges and PINs, crew applicants, roster with check-in codes, tester feedback, JSON export, reset. | `/organiser` |
| Tester feedback | External testers | Two-minute form; answers land in the season book. | `/feedback` |

Demo PINs: judges `1111` (head marshal, C1 The Well Run), `2222` (palm-frond master, C2 Raise the Arish), `3333` (head cook, C3 Firepit Machboos); organiser `7777`. Shift check-in codes are in the organiser view. Change them with environment variables before sharing a public link if you wish.

## Run it in two minutes

```bash
git clone <your repo url>
cd dhafra7
npm install
npm run dev
```

Open http://localhost:3000. With no database configured the app runs on **in-memory demo storage**: everything works, and it resets when you stop the server. That is enough to develop and to rehearse the tester scripts.

For a shared, live deployment: create a Supabase project and run `supabase/schema.sql` in its SQL editor, then deploy the repository on Vercel with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set. The service role key is secret and goes only into Vercel's environment variables. Set `ORGANISER_PIN`, `JUDGE_PIN_TIMING`, `JUDGE_PIN_NAVIGATOR` and `JUDGE_PIN_MAJLIS` to replace the demo PINs; the simulated round is seeded on first load.

## Smoke test

With the server running:

```bash
BASE_URL=http://localhost:3000 python3 scripts/smoke-test.py
```

82 checks, including registration and duplicate rejection, judge permissions, provisional versus published scoring, tie handling (two firsts share 7 points, the next team is third with 5), the season table, the full crew flow, feedback, the organiser book and reset. The script ends by resetting the simulation.

## How scoring works

Each challenge ranks the seven teams. First earns 7 points, second 6, down to 1. A round of three challenges is worth up to 21 points per team. Ties share rank and points (standard competition ranking). The season table sums points over all published challenges; tie-break is first places, then second places. Judges can correct a published result by publishing again; the organiser can reopen a challenge.

Challenges have a scoring mode: `time` (lower wins, e.g. the Well Run), `points` (higher wins, e.g. the machboos tasting score) or `rank` (the judge enters places directly). Adding a challenge or a round is a data change in `lib/seed.ts`, not a code change.

## Repository map

```
app/                 Next.js pages (App Router) and API routes
  page.tsx           Championship page and Round 1 guide
  table/ overlay/    Live season table, big-screen overlay
  join/              Team application (English and Arabic)
  join/ register/ judge/   Apply to compete, how selection works, judge phone screen
  crew/              Apply, learn, shifts, my crew page
  organiser/         Season book
  feedback/          Tester feedback form
  api/               JSON endpoints (state, join, teams, judge, scores, crew/*, feedback, organiser)
components/          Leaderboard table, simulation banner, polling hook
lib/
  types.ts           Data model
  scoring.ts         Ranking and points rules
  seed.ts            The simulated Round 1: challenges, placeholder teams, judges, shifts
  module.ts          The crew course: lessons and mini tests
  guide.ts           Round 1 guide content with sources
  store.ts           Record store: in-memory, or Supabase when configured
supabase/schema.sql  The one table the app needs
scripts/smoke-test.py
docs/                Design reference, simulation statement, tester scripts, credits, AI disclosure
```

## Stack

Next.js 15 (React 19, TypeScript), one Postgres table on Supabase, deployed on Vercel. Chosen because it deploys free, needs no app store, and the only state is a handful of small JSON records. Live updates use polling every few seconds rather than websockets: simpler, and good enough for a table that changes a few times an hour.

## Team

Three team members. Every commit in this repository is made by a team member. See [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md) for how AI tools were used.

## Licence

MIT for the code. The concept, name and content are the team's.
