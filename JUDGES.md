# Dhafra7: everything a judge needs, in one file

Dhafra7 is a championship of seven teams of UAE residents, one per emirate. Teams compete in challenges inside festivals that Al Dhafra already holds. One season table carries points from one festival town to the next. Local experts judge, and young people from Al Dhafra work as paid crew.

- **Live site:** https://dhafra7.com
- **Every screen with its PIN:** https://dhafra7.com/judges
- **Main README:** [README.md](README.md) | **Evidence folder:** [evidence/](evidence/README.md)

## Where to find the proof for each criterion

| Criterion | Where to look |
| --- | --- |
| Working MVP (30) | Every screen on [dhafra7.com/judges](https://dhafra7.com/judges), sections [1](#1-how-data-flows-and-how-it-is-stored) and [2](#2-how-the-code-works-and-how-to-run-it) below, and the [test results](evidence/testing/test-results/scoring-tests.md) |
| Problem and fit (20) | [The problem](README.md#the-problem) and [Who gains](README.md#who-in-al-dhafra-gains) in the README |
| Evidence from real users (20) | [Eight outside testers and what we changed](README.md#tested-by-real-people), [tester feedback](docs/TESTER_FEEDBACK.md), [screen recordings](evidence/testing/tester-videos.md), [community survey results](evidence/survey/README.md) |
| Novelty (15) | Section [3](#3-what-is-new-and-where-to-see-it) below, and [what already exists](README.md#what-already-exists-and-how-we-differ) |
| Feasibility and impact (15) | [Pilot cost, funding scenarios and who runs it](README.md#a-first-pilot-cost-and-who-pays), [supplier quotes](evidence/sustainability/supplier-quotations) |
| Partnership bonus (10) | Section [5](#5-partners-proven-and-outreach) below, and [the cafes' written messages](evidence/partnerships/redacted-cafe-confirmations) |

## Photos and videos of the system working

- [▶ Demo video](https://youtu.be/t1uvp-e_OYM) on YouTube.
- [Animation](docs/readme/judge-to-broadcast.gif): a judge publishes scores on a phone, and the leaderboard and festival big screen update.
- [Tester screen recordings](evidence/testing/tester-videos.md) from 15 and 19 Dec 2026.
- There is no hardware. Everything runs on the web, on any phone.

Contents: [1. How data flows](#1-how-data-flows-and-how-it-is-stored) | [2. How the code works and how to run it](#2-how-the-code-works-and-how-to-run-it) | [3. What is new](#3-what-is-new-and-where-to-see-it) | [4. What is real](#4-what-is-real-live-sample-or-simulated) | [5. Partners](#5-partners-proven-and-outreach) | [6. Commit history](#6-commit-history)

---

## 1. How data flows and how it is stored

```mermaid
flowchart LR
    judge["Judge phone<br/>/judge (PIN)"]
    people["Residents, crew, fans<br/>/join, /crew, /fan, /experience"]
    staff["Cafe and organiser<br/>/cafe, /organiser (PIN)"]
    screens["Leaderboard and broadcast<br/>/table, /overlay<br/>ask every 2–3 s"]
    api["Next.js API routes<br/>app/api/*<br/>check PIN, check input"]
    score["lib/scoring.ts<br/>ranks, 7→1 points,<br/>ties, season table"]
    store["lib/store.ts<br/>list / get / put / remove"]
    db[("Supabase Postgres<br/>table: records")]
    mem[("In memory<br/>if no database set")]

    judge -- "raw times or points" --> api
    people --> api
    staff --> api
    api --> score
    score --> store
    api --> store
    store --> db
    store -.-> mem
    screens -- "GET /api/state" --> api
```

**One flow, step by step (a judge publishes a result):**

1. The judge enters each team's raw time or points on `/judge` and presses **Publish**.
2. `POST /api/judge` checks the judge's PIN and that the judge owns that challenge. Bad input (typos, unknown teams) is rejected with a clear error.
3. `lib/scoring.ts` ranks the teams and gives 7 points to first, down to 1 for last. Ties share rank and points.
4. The result is saved as one `result` record.
5. `/table` and `/overlay` ask `GET /api/state` every 2–3 seconds. The server rebuilds the season table from all published results, so both screens update within seconds.

**How data is stored.** There is one table, `records` ([supabase/schema.sql](supabase/schema.sql)):

| Column | Meaning |
| --- | --- |
| `id` | `"<kind>:<id>"`, for example `team:t1` |
| `kind` | The type of record (list below) |
| `data` | The record itself, as JSON. Its shape is defined in [lib/types.ts](lib/types.ts). |
| `created_at` | When it was written |

| Kind | What one record is | Written by |
| --- | --- | --- |
| `round`, `challenge`, `team`, `judge`, `shift`, `cafe` | The season set-up | Seed data ([lib/seed.ts](lib/seed.ts)), organiser |
| `result` | One judge's published scores for one challenge | Judge screen |
| `application` | A resident applying to their emirate's team | /join |
| `applicant`, `roster` | A crew member, their course progress, and a booked shift | /crew |
| `fanpass`, `redemption` | A fan's pass, and a cafe visit checked against it | /fan, /cafe |
| `prediction` | A fan's picks in the simulated season | /experience |
| `feedback`, `message` | Tester feedback and contact messages | /feedback, /contact |

Only the server reads and writes the table, using the service key. Row level security is on with no policies, so browsers cannot reach the data directly.

## 2. How the code works and how to run it

**Stack:** Next.js 15 (App Router), React 19, TypeScript, Supabase Postgres, hosted on Vercel. The community survey is a separate Vite app in `survey/`.

| Folder | What it holds |
| --- | --- |
| `app/` | Every page, and the JSON API in `app/api/` (judge, scores, state, teams, join, crew, fan, cafe, experience, organiser, feedback, contact) |
| `lib/scoring.ts` | Ranking, points, ties and the season table. Pure functions, so they are easy to test. |
| `lib/store.ts` | Storage. It uses Supabase when keys are set, and memory when they are not, so the app runs with no setup. |
| `lib/seed.ts` | Round 1 in Liwa: challenges, teams, judges, shifts, cafes |
| `lib/content.ts` | The season calendar and sourced facts, with links |
| `lib/impact.ts` | Pilot pay figures used on the site (crew rate, local pay totals) |
| `scripts/` | Automated tests |

**Run it on your computer (about 2 minutes):**

```bash
git clone https://github.com/dhafra7/dhafra7.git && cd dhafra7
npm install
npm run dev          # open http://localhost:3000
```

No database is needed. Data lives in memory and resets when the server stops.

**Run the tests:**

```bash
npm run build && npm start -- -p 3007
# in a second terminal:
BASE_URL=http://localhost:3007 python3 scripts/smoke-test.py
BASE_URL=http://localhost:3007 python3 scripts/scoring-tests.py evidence/testing/test-results/scoring-tests.md
```

The tests reset the simulated round, so run them locally, not against the live site. Browser checks need `pip install playwright`. Last results: [scoring tests](evidence/testing/test-results/scoring-tests.md).

**Try it live in five minutes:**

1. Open [/table](https://dhafra7.com/table) and [/overlay](https://dhafra7.com/overlay) side by side.
2. On a phone, open [/judge](https://dhafra7.com/judge) and sign in with PIN `1111`.
3. Enter a time for each team and press **Publish to leaderboard**. Both screens update within seconds.

| Role | Page | PIN or code |
| --- | --- | --- |
| Judge | [/judge](https://dhafra7.com/judge) | `1111`, `2222`, `3333` |
| Fan | [/experience](https://dhafra7.com/experience), [/fan](https://dhafra7.com/fan) | none |
| Partner cafe | [/cafe](https://dhafra7.com/cafe) | `4401` |
| Young crew | [/crew](https://dhafra7.com/crew) | check-in code `GATE18` |
| Resident applying | [/join](https://dhafra7.com/join) | none |
| Organiser (look only, contacts hidden) | [/organiser](https://dhafra7.com/organiser) | `0000` |

## 3. What is new, and where to see it

**The new idea:** the same seven emirate teams compete across several existing Al Dhafra festivals, in one points season. Each stop has a different local skill, judged by people from the host town. Paid youth crew and a fan pass that counts returning fans are built into the rules.

We found no event that combines these. Each part has a precedent, and we credit them in the README: [What already exists](README.md#what-already-exists-and-how-we-differ). The closest are the Al Dhafra Grand Kingfish Championship (a points season across Al Dhafra towns, for one sport) and the Emirates Villages Games (heritage challenges as team sport, one event in Al Ain).

| What is new | Where to see it |
| --- | --- |
| One season table across festival towns | [/season](https://dhafra7.com/season), [/table](https://dhafra7.com/table) |
| A judge's phone publishes straight to the leaderboard and broadcast | [/judge](https://dhafra7.com/judge) → [/overlay](https://dhafra7.com/overlay) |
| Teams are selected, not claimed: residents apply, the organiser shortlists | [/join](https://dhafra7.com/join), [/join/status](https://dhafra7.com/join/status) |
| Young people take a short course, then book and check in to paid shifts | [/crew](https://dhafra7.com/crew) |
| A fan pass that follows a team and counts returning fans at local cafes | [/fan](https://dhafra7.com/fan), [/cafe](https://dhafra7.com/cafe) |
| Predict, then watch two simulated rounds, ending on who in Al Dhafra gains | [/experience](https://dhafra7.com/experience) |

## 4. What is real: live, sample or simulated

| Status | What |
| --- | --- |
| **Live and working** | Every screen above, on dhafra7.com, with a real database. Applications, crew sign-ups, fan passes, cafe checks, predictions and judge results are really saved. Live counts: [/judges](https://dhafra7.com/judges). |
| **Real people** | Eight outside testers used it on their own phones and one laptop, eleven runs in all ([tester feedback](docs/TESTER_FEEDBACK.md)). 29 people answered the [community survey](evidence/survey/README.md). Three local cafes confirmed in writing (section 5). |
| **Real prices** | A written tent quote for Liwa (AED 23,100) and a supermarket cart for one pot of machboos (AED 219.38) ([supplier quotations](evidence/sustainability/supplier-quotations)). |
| **Real public facts** | Festival dates, venues, train times and visitor numbers, each with a source link ([lib/content.ts](lib/content.ts)). |
| **Sample data** | The seven teams, judges, shifts and crew codes in Round 1 are sample data for testing. Round 1 is a shared test round. |
| **Simulated** | Every score in Round 1, and every result in /experience. Simulated results never touch the official leaderboard. Cafe visits count as tests unless the cafe marks them real. |
| **Not yet real** | No festival has agreed to host a round. No judge or crew member has been hired. No money has been paid or committed. |

Full list: [docs/SIMULATION.md](docs/SIMULATION.md).

## 5. Partners: proven, and outreach

Only messages where a partner confirms they will work with us are listed as partners. Emails we sent and replies that only pass us on are outreach, not partnership.

**Confirmed in writing** ([screenshots and exact words](evidence/partnerships/redacted-cafe-confirmations)):

| Partner | Where | What they confirmed | Date |
| --- | --- | --- | --- |
| 911 Cafe | Instagram @911.cafee | "We agree": to join the Dhafra7 souq with its coffee cart | 18 Dec 2026 |
| Trove Sweets | WhatsApp business account | Wants to take part in the Liwa Dates Festival and Madinat Zayed rounds | 18 Dec 2026 |
| Maison Aliza | WhatsApp | "Delighted to participate and collaborate with your team" | 18 Dec 2026 |

Each cafe confirmed in writing that it will take part. Each cafe will set its own fan pass offer.

**Also on record:** a written tent quote for Liwa from Alladdin Event Rentals, AED 23,100 ([quote](evidence/sustainability/supplier-quotations)). The full outreach log is in [evidence/partnerships/outreach](evidence/partnerships/outreach/README.md).

## 6. Commit history

Every commit was made by a team member: Aleksandr ([theParitet](https://github.com/theParitet)), Liyan ([Liyan-Z](https://github.com/Liyan-Z)) or Fatima. See the [full history](https://github.com/dhafra7/dhafra7/commits/main). What changed after tester feedback: [docs/TESTER_FEEDBACK.md](docs/TESTER_FEEDBACK.md). How we used AI tools: [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md).
