# Dhafra7: Al Dhafra Championship

**Seven teams of residents, one per emirate, compete inside the festivals Al Dhafra already holds.** Points carry across the year on one leaderboard. Fans follow their emirate from stop to stop. Local people judge, work and sell at every round, and get paid.

**The problem.** Liwa International Festival drew over 700,000 visits in 23 days ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/)). In the whole of 2025, Al Dhafra's hotels had 147,900 guests ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/tourism/abu-dhabis-culture-and-tourism-sectors-delivered-strong-growth-in-2025-with-26m-visitors/)). The crowds come, then go home.

**[Live site](https://dhafra7.com)** · **[For the judges: every screen and PIN](https://dhafra7.com/judges)** · **[Evidence](evidence)** · **[What is simulated](docs/SIMULATION.md)** · Tatweer Hackathon 2026, Track 2: Community
<!-- Demo video: add a badge here when the link exists, e.g. **[Demo video (2 min)](https://...)** · and set VIDEO_URL in lib/links.ts -->
<!-- Pitch deck: add a link here when it exists, and set DECK_URL in lib/links.ts -->

> **What is real.** The festivals, dates, places and train times are real and public. All the software works on the live site. The championship is a proposal. No festival has agreed to host a round yet. Teams, scores, judges and shifts on the site are test data.

## For the judges: each criterion and its proof

The Track 2 brief scores **Proof 30, Novelty 25, Impact on Al Dhafra 25, Sustainability 20**, plus a **partnership bonus of 10**. Some teams quote another sheet: Working MVP 30, Problem and fit 20, Evidence from real users 20, Novelty 15, Feasibility and impact 15, partnership 10. We show where each one is answered. We do not score ourselves.

✅ shown · ⚠️ partly shown · ❌ not yet

| Criterion | Brief / other sheet | What we show | Proof | Status |
| --- | --- | --- | --- | --- |
| A working product | Proof 30 / MVP 30 | A judge publishes on a phone. The leaderboard and festival screen update in seconds. Eight roles work end to end. | [/judges](https://dhafra7.com/judges), [94 smoke checks](scripts/smoke-test.py), [70 scoring checks](evidence/testing/test-results/scoring-tests.md) | ✅ |
| Real people used it | Proof 30 / Evidence 20 | Two outside testers finished alone in 10 minutes. Ease 4 of 5. We fixed both of their complaints. | [Tester feedback and fixes](docs/TESTER_FEEDBACK.md), [recordings](docs/evidence/tester-videos.md) | ⚠️ Only 2 testers. No judge, cafe or fan tester yet. |
| The problem is real | Impact 25 / Problem 20 | Three sourced numbers. The brief's own words. | [The problem](#the-problem) | ⚠️ No interview with a local business yet |
| Who in Al Dhafra gains | Impact 25 / Feasibility and impact 15 | AED 43,300 of each AED 94,160 pilot episode goes to local young people, judges and suppliers. | [Who gains](#who-in-al-dhafra-gains) | ⚠️ Planned. Nothing paid yet. |
| What is new | Novelty 25 / 15 | Seven emirate teams, one season, across Al Dhafra's own festivals. We credit what came first. | [What already exists](#what-already-exists-and-how-we-differ) | ✅ |
| It can last | Sustainability 20 / Feasibility 15 | Pilot first, then a season. Plan B if money does not come. A priced smallest test. | [Cost and who pays](#cost-and-who-pays) | ⚠️ No funding or host agreed yet |
| A local partner | Bonus 10 | Three cafes agreed in writing on social media. Messages to a Liwa date business and the Al Dhafra Youth Council. | [Partnerships](#partnerships) | ⚠️ Written yes received. Screenshots being added. |

## Try it in three minutes

1. Open the [leaderboard](https://dhafra7.com/table) and the [broadcast view](https://dhafra7.com/overlay) side by side.
2. On a phone, open the [judge screen](https://dhafra7.com/judge). PIN `1111` (The Well Run).
3. Enter a time for each team. Press Publish. Both screens update within seconds.

Every other role, with its PIN, is on **[dhafra7.com/judges](https://dhafra7.com/judges)**.

| Role | Page | PIN or code |
| --- | --- | --- |
| Judge | [/judge](https://dhafra7.com/judge) | `1111`, `2222`, `3333` |
| Fan: predict and watch two simulated episodes | [/experience](https://dhafra7.com/experience) | none |
| Partner cafe: check a fan pass | [/cafe](https://dhafra7.com/cafe) | `4401` |
| Young person: course, shift, check-in | [/crew](https://dhafra7.com/crew) | check-in code `GATE18` |
| Resident: apply to a team | [/join](https://dhafra7.com/join) | none |
| Organiser (look only, contacts hidden) | [/organiser](https://dhafra7.com/organiser) | `0000` |

## The problem

| Fact | Number | Source |
| --- | --- | --- |
| Visits to Liwa International Festival, 12 Dec 2025 to 3 Jan 2026 (23 days) | over 700,000 | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/) |
| Guests in Al Dhafra's hotels, all of 2025 | 147,900 | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/tourism/abu-dhabis-culture-and-tourism-sectors-delivered-strong-growth-in-2025-with-26m-visitors/) |
| Share of UAE residents' local trip spending that went to Dubai, Eid Al Adha 2025 | 70% | [Visa, via Economy Middle East](https://economymiddleeast.com/news/uae-residents-favor-local-luxury-as-domestic-trips-surge-with-dubai-capturing-70-percent-of-spending-visa) |

The [Tatweer brief](https://tatweerhackathon.com/hackathon) says it plainly: "Most of the value of those visits leaves when the visitors do."

**Limits.** Festival visits and hotel guests measure different things. One person can visit many times. Many visitors camp. No public source gives spending per festival visitor. Our pilot must measure it. Sources checked 18 to 19 Dec 2026.

## Who in Al Dhafra gains

Figures for one pilot episode, from our [pilot budget](evidence/sustainability/pilot-budget). Nothing has been paid yet.

| Who | What they gain | How much, per episode | Proof today |
| --- | --- | --- | --- |
| Young people from Al Dhafra, 16 to 30 | 40 paid shifts of 5 hours, at AED 60 an hour | AED 12,000 | ⚠️ Sign-up, course, booking and check-in are built. Pay is simulated. |
| Young people from Al Dhafra | A paid course, up to 40 people | AED 6,000 | ⚠️ Course and mini tests are built |
| Local masters who judge | 3 paid judging days | AED 6,000 | ⚠️ Judge screen is built. No judge recruited yet. |
| Local suppliers | Well and lane, palm fronds, firepits, market tokens | AED 19,300 | ❌ No quote yet |
| Partner cafes and shops | Fan pass holders visit. The cafe picks and pays for its own offer. | Not known. Counted per scan. | ⚠️ Cafe screen is built. Real and test visits are kept apart. |
| **Total paid to local people** | | **AED 43,300 of AED 94,160** | |

Visitors gain a team to follow and a reason to come back. We do not count visitor spending as impact until a pilot measures it.

## What already exists, and how we differ

| What exists | Who runs it | What it does well | What Dhafra7 adds |
| --- | --- | --- | --- |
| [Al Dhafra Grand Kingfish Championship](https://www.rrcdr.gov.ae/en/Media-Centre/News/News_498) | Abu Dhabi Heritage Authority | A season champion on points over three Al Dhafra stages: Al Sila, Al Mugheirah and the finale. It shows season points already work here. | One sport and single anglers. We use teams from each emirate, a different skill at each stop, and a fan table. |
| [Emirates Villages Run Series](https://emiratesvillagesrunseries.ae/about) | Emirates Council for Balanced Development | Races in all seven emirates, with village heritage and farmers' markets | It moves across the UAE. We bring all seven emirates to one region, and keep the hosts local. |
| [Emirates Villages Games](https://www.mediaoffice.abudhabi/en/sport/emirates-council-for-balanced-development-launches-emirates-villages-games-transforming-traditional-emirati-skills-into-sporting-challenges/) | Emirates Council for Balanced Development | Heritage skills turned into sport challenges | One event. Teams are not emirates. No season. |
| [Freij Al Dhafra](https://github.com/ashrafismailco-lgtm/freij-dhafra) | Another Track 2 team | Phone heritage games with a live ranking | The contest lasts one session in one room. Ours lasts a season, across real festivals. |
| [AWDA festival passport](https://github.com/maazkhan-spec/awda-festival-passport) | Another Track 2 team | Stall stamps and reorder rewards | It rewards shopping. Our fan pass is a side benefit of following a team. |
| [Official Liwa festival app](https://play.google.com/store/apps/details?hl=en-US&id=com.liwa.app) | Festival organisers | Planning, camping and dining | Discovery, not a competition. |

**What is new** is the mix. Seven permanent emirate teams. One season table across Al Dhafra's existing festivals. Local judges, paid local crew and local suppliers in the rules. We found no initiative with all of these. We do not claim a world first.

## Changes since Milestone 3

Milestone 3 closed on 15 Dec 2026 at 23:59 UAE time. Times below are UAE time.

| Date | What changed | Commit |
| --- | --- | --- |
| 17 Dec | Homepage frames the championship against the Liwa dunes | [10f8d09](https://github.com/dhafra7/dhafra7/commit/10f8d09) |
| 18 Dec | A judge's typo was silently dropped. Now the whole entry is rejected and the team is named. Found by our tests. | [b0d2c7f](https://github.com/dhafra7/dhafra7/commit/b0d2c7f) |
| 18 Dec | Free fan pass, partner cafe screen, fan pass counts for the organiser | [8ee590d](https://github.com/dhafra7/dhafra7/commit/8ee590d) |
| 18 Dec | Experience: predict, then watch two simulated episodes, Liwa then Dalma, on one season table | [7bc6eef](https://github.com/dhafra7/dhafra7/commit/7bc6eef), [a242f1f](https://github.com/dhafra7/dhafra7/commit/a242f1f), [83bd9cb](https://github.com/dhafra7/dhafra7/commit/83bd9cb) |
| 18 Dec | Automated scoring, fan pass and prediction tests. Evidence folder. | [02a0537](https://github.com/dhafra7/dhafra7/commit/02a0537) |
| 18 Dec | Survey asks about gender and spending at local stalls | [02da515](https://github.com/dhafra7/dhafra7/commit/02da515) |
| 18 Dec | Challenge photos replaced with licensed ones | [e9b6d92](https://github.com/dhafra7/dhafra7/commit/e9b6d92) |
| 19 Dec | API runs next to the database, so pages load faster | [cb1294b](https://github.com/dhafra7/dhafra7/commit/cb1294b) |
| 19 Dec | **Tester 1:** applicants now see how selection works and when they hear back. **Tester 2:** crew now see where the check-in code comes from. | [a415448](https://github.com/dhafra7/dhafra7/commit/a415448) |
| 19 Dec | Judges page. Look-only organiser PIN that hides testers' contacts. | [a415448](https://github.com/dhafra7/dhafra7/commit/a415448) |
| 19 Dec | Homepage states the problem with sources. Experience ends on who in Al Dhafra gains. Test shifts pay the budget's AED 60 an hour. | [a9e2297](https://github.com/dhafra7/dhafra7/commit/a9e2297) |

## Testable claims

We wrote these on 19 Dec 2026, before any pilot. The targets are our own choice. Results stay "not yet tested" until we have them.

| # | Claim | How we test it | We are wrong if | Result |
| --- | --- | --- | --- | --- |
| 1 | A new judge can score without help | A first-time tester judges one challenge on their own phone | They cannot publish alone within 3 minutes, or the second screen takes over 10 seconds | Automated: ✅ updates in seconds. Human judge: not yet tested. |
| 2 | Cafe staff can use the fan pass at the counter | Staff at a partner cafe check a pass, with no coaching | They need help, or it takes over 1 minute | Not yet tested |
| 3 | Young people in Al Dhafra want the shifts | Open crew sign-up for 4 weeks before a pilot | Fewer than 40 sign up, or fewer than half finish the course | Not yet tested |
| 4 | Fans come back for a second stop | Fan passes made at episode 1, then scanned at episode 2 | Fewer than 1 in 5 episode 1 pass holders are scanned at episode 2 | Not yet tested |
| 5 | Most of the money stays local | Payments recorded during a pilot | Under 40% of the pilot spend goes to Al Dhafra people and suppliers. Our plan is 46%. | Not yet tested |

## Cost and who pays

**Stage 0, today:** the website and tests. Built on free tiers and team time.
**Stage 1:** one pilot episode inside a host festival. **About AED 94,160.** Every line is an estimate. Full table: [pilot budget](evidence/sustainability/pilot-budget).
**Stage 2:** a seven-stop season, only after the pilot works.

| Pilot line | AED | Basis |
| --- | --- | --- |
| Youth crew wages | 12,000 | Proposed rate. Needs a staffing quote. |
| Youth crew course | 6,000 | Assumption |
| Local master judges | 6,000 | Assumption |
| Challenge builds, bought locally | 19,300 | Assumption |
| Team travel, 35 people | 14,000 | Assumption |
| Prizes | 15,000 | Our choice |
| Medical standby | 4,300 | Old Dubai fees. Needs an Abu Dhabi quote. |
| Insurance, licence, promotion | 9,000 | Licence fee sourced. The rest assumed. |
| Contingency, 10% | 8,560 | Standard |
| **Total** | **94,160** | |

**Money committed today: AED 0.** The host festival lends shade and seats in this plan. That is not agreed. **Not costed yet:** accommodation, boats to Dalma, kit storage, food-safety checks, sponsor branding.

**Smallest real test.** One challenge, one venue, one operator. We price it with real quotes in [smallest-test](evidence/sustainability/smallest-test).

**Plan B.** If funding does not come, we run one challenge at an existing event with lent kit. Partner cafes keep funding their own offers. We do not commit to a season without money. Details: [funding and operating plan](evidence/sustainability/funding-and-operating-plan).

**Who we ask, in order:** Emirates Council for Balanced Development, Abu Dhabi Heritage Authority, Al Dhafra Youth Council. They already fund similar events. None has agreed to anything.

## Partnerships

| Partner | What happened | Proof | Status |
| --- | --- | --- | --- |
| A Liwa date business | We sent a message about a pilot | [Screenshots](docs/evidence/outreach-evidence) | Asked |
| Al Dhafra Youth Council | We sent a message about youth crew | [Screenshots](docs/evidence/outreach-evidence) | Asked |
| 911 Cafe, Trove Sweets, Maison Aliza | Agreed in writing, on social media, to offer a fan pass treat (18 Dec) | Screenshots, contacts hidden, being added to [evidence/partnerships](evidence/partnerships/redacted-cafe-confirmations) | ⚠️ Agreed. Offers and towns to be confirmed. |

A friendly reply is not a partnership. We add a partner as confirmed only with a written yes in [evidence/partnerships](evidence/partnerships).

## Testers

Two outside testers used the live site on their own phones on 15 Dec 2026. One applied to a team. One joined the youth crew. Both finished in 10 minutes and rated ease 4 of 5. Each pointed out one gap. We fixed both. Details, quotes and fixes: [docs/TESTER_FEEDBACK.md](docs/TESTER_FEEDBACK.md).

## How scoring works

Each challenge ranks the seven teams. First earns 7 points, last earns 1. Ties share rank and points. The leaderboard sums all published challenges. The tie-break is first places, then second places. Judges correct a result by publishing again.

A challenge is scored by `time` (lower wins), `points` (higher wins) or `rank` (the judge enters places). Rounds and challenges are data in `lib/seed.ts`.

## Run it locally

```bash
git clone https://github.com/dhafra7/dhafra7.git
cd dhafra7
npm install
npm run build && npm start -- -p 3007
```

Open http://localhost:3007. With no database set, the app keeps everything in memory.

Tests, with the server running:

```bash
BASE_URL=http://localhost:3007 python3 scripts/smoke-test.py
BASE_URL=http://localhost:3007 python3 scripts/scoring-tests.py evidence/testing/test-results/scoring-tests.md
```

To deploy: create a Supabase project, run `supabase/schema.sql`, and deploy on Vercel with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Set `ORGANISER_PIN`, `ORGANISER_DEMO_PIN` and the `JUDGE_PIN_*` variables to replace the demo PINs.

## Repository map

```
app/                 Pages and API routes (Next.js App Router)
  judges/            One page for judges: every screen, PINs, live counts
  join/ register/    Applications and team selection
  judge/             Judge phone screen
  table/ overlay/    Leaderboard and broadcast view
  crew/              Crew sign-up, course, shifts, check-in
  organiser/         Organiser season book
  experience/        Simulated two-episode season, ending on who gains
  fan/ cafe/         Fan pass and the partner cafe screen
lib/                 Data model, scoring, seed data, pilot figures (impact.ts)
evidence/            Evidence for judges
survey/              The community survey (separate app)
docs/                Simulation statement, tester feedback, AI disclosure
```

Next.js 15, React 19, TypeScript, one Postgres table on Supabase, hosted on Vercel.

## Team and AI use

Three team members made every commit. How we used AI tools: [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md).

Code under the [MIT licence](LICENSE). The concept, name and content belong to the team.
