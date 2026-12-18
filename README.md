# Dhafra7: Al Dhafra Championship

**A proposed yearly championship for the UAE.** Seven teams of residents, one per emirate, compete in challenges staged inside the festivals Al Dhafra already holds. Points carry across rounds on one leaderboard, so fans have a reason to come back.

**Live site:** [dhafra7.com](https://dhafra7.com). **Survey:** [dhafra7.com/survey](https://dhafra7.com/survey/). Tatweer Hackathon 2026, Track 2 (Community).

> **What is real.** The festivals, their dates and places, and the train times are real and public. The championship is a proposal: no festival has agreed yet. Round 1 on the site is a test round with placeholder teams and scores. Details in [docs/SIMULATION.md](docs/SIMULATION.md).

## Try it in two minutes

1. Open the [leaderboard](https://dhafra7.com/table) and the [broadcast view](https://dhafra7.com/overlay) side by side.
2. On a phone, open the [judge screen](https://dhafra7.com/judge) and sign in with PIN `1111` (The Well Run).
3. Enter a time for each team and publish. Both screens update within a few seconds, with ranks and points worked out on the server.

Other judge PINs: `2222` (Raise the Arish) and `3333` (Firepit Machboos).

Or follow a two-episode simulated season at [/experience](https://dhafra7.com/experience): pick a team, predict the winners, and watch Liwa and Dalma live. Points carry into one season table, and you get a fan pass. Then check the pass as a cafe at [/cafe](https://dhafra7.com/cafe) with PIN `4401`.

## What works today

| Who | What they do | Pages |
| --- | --- | --- |
| Any UAE resident, 18+ | Applies to their emirate's team in English or Arabic, then checks the status | [/join](https://dhafra7.com/join), [/join/status](https://dhafra7.com/join/status) |
| The organiser | Shortlists applicants, picks each emirate's team and a captain, and announces the team | [/organiser](https://dhafra7.com/organiser), [/register](https://dhafra7.com/register) |
| A local judge | Scores one challenge from a phone; saves provisional results or publishes | [/judge](https://dhafra7.com/judge) |
| Everyone | Follows the live leaderboard; a festival screen shows the broadcast view | [/table](https://dhafra7.com/table), [/overlay](https://dhafra7.com/overlay) |
| Young people from Al Dhafra, 16 to 30 | Sign up for the crew, take a short course, book a paid shift and check in on the day | [/crew](https://dhafra7.com/crew), [/crew/learn](https://dhafra7.com/crew/learn), [/crew/shifts](https://dhafra7.com/crew/shifts), [/crew/me](https://dhafra7.com/crew/me) |
| Visitors | See the season's festivals and plan the trip by train or car | [/season](https://dhafra7.com/season), [/visit](https://dhafra7.com/visit) |
| Fans | Pick an emirate, predict winners, watch a simulated season live, and get a free fan pass with a QR code | [/experience](https://dhafra7.com/experience), [/fan](https://dhafra7.com/fan) |
| Partner cafes | Check a fan pass, give their own offer, and record the visit (test or real, bill total, first visit yes / no / unknown) | [/cafe](https://dhafra7.com/cafe) |
| The organiser | Sees fan pass uses per cafe, real and test kept apart, and edits each cafe's approved offer | [/organiser](https://dhafra7.com/organiser) |

## Evidence

**Start here: [evidence/](evidence).** One folder for partnerships, testing, the simulated episode and sustainability.

- **Automated tests:** 9 scoring cases plus the fan pass and predictions, all passing: [evidence/testing/test-results/scoring-tests.md](evidence/testing/test-results/scoring-tests.md). The first run found two bugs, now fixed: [improvements made](evidence/testing/improvements-made/README.md).
- **Testers:** two external testers used the live site on their own phones: one applied to a team, one signed up for the youth crew. Results: [docs/TESTER_FEEDBACK.md](docs/TESTER_FEEDBACK.md), raw export in [docs/evidence](docs/evidence). Screen recordings of both runs: [docs/evidence/tester-videos.md](docs/evidence/tester-videos.md).
- **Outreach:** messages to a Liwa date business and the Al Dhafra Youth Council, in [docs/evidence/outreach-evidence](docs/evidence/outreach-evidence).
- **Survey:** a bilingual survey for residents, Al Dhafra youth and vendors, at [dhafra7.com/survey](https://dhafra7.com/survey/). Its code is in [survey/](survey).

## Run it locally

```bash
git clone https://github.com/dhafra7/dhafra7.git
cd dhafra7
npm install
npm run dev
```

Open http://localhost:3000. With no database configured, the app keeps everything in memory and resets when you stop the server.

To deploy: create a Supabase project, run `supabase/schema.sql` in its SQL editor, and deploy on Vercel with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` set. Set `ORGANISER_PIN`, `JUDGE_PIN_TIMING`, `JUDGE_PIN_NAVIGATOR` and `JUDGE_PIN_MAJLIS` to replace the demo PINs.

Smoke test, with the server running:

```bash
BASE_URL=http://localhost:3000 python3 scripts/smoke-test.py
```

It checks applications, judging, scoring and ties, the leaderboard, the crew flow, feedback and the organiser book, then resets the data.

## How scoring works

Each challenge ranks the seven teams: first earns 7 points, last earns 1. Ties share rank and points. The leaderboard sums all published challenges; the tie-break is first places, then second places. Judges correct a result by publishing again.

A challenge is scored by `time` (lower wins), `points` (higher wins) or `rank` (the judge enters places). Rounds and challenges are data in `lib/seed.ts`.

## Repository map

```
app/                 Pages and API routes (Next.js App Router)
  page.tsx           Homepage
  season/ visit/ about/ contact/
  join/ register/    Applications and team selection
  judge/             Judge phone screen
  table/ overlay/    Leaderboard and broadcast view
  crew/              Crew sign-up, course, shifts, check-in
  organiser/         Organiser season book
  experience/        Simulated two-episode season: predict, then watch Liwa and Dalma live; one season table
  fan/ cafe/         Fan pass and the partner cafe screen
  feedback/          Tester feedback form
  api/               JSON endpoints
components/          Shared UI
lib/                 Data model, scoring, seed data, crew course, store
supabase/schema.sql  The one table the app needs
scripts/             Smoke test and scoring tests (scripts/scoring-tests.py)
evidence/            Evidence for judges
survey/              The community survey (separate app)
docs/                Design, simulation statement, tester feedback, credits, AI disclosure
```

## Stack

Next.js 15, React 19 and TypeScript, one Postgres table on Supabase, hosted on Vercel.

## Team and AI use

Three team members made every commit. How AI tools were used: [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md).

## Licence

Code under the [MIT licence](LICENSE). The concept, name and content belong to the team.
