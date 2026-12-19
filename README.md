<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.svg">
  <img src="docs/readme/banner-light.svg" alt="Dhafra7: Al Dhafra Championship, season 2026-27" width="100%">
</picture>

**Seven teams of UAE residents, one per emirate, compete in challenges staged inside the festivals Al Dhafra already holds.** One season table carries the points from one festival town to the next, so a fan who backs their emirate's team in Liwa has a reason to come back for the next round. Local experts set and judge each challenge, and young people from Al Dhafra work the rounds as paid crew.

<p align="center">
  <sub>Tatweer Hackathon 2026, Track 2 (Community).</sub>
  <br><br>
  <a href="https://youtu.be/t1uvp-e_OYM"><b>▶ Watch the demo video</b></a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="https://dhafra7.com/judges"><b>Every screen and its PIN: dhafra7.com/judges</b></a>
  <br>
  <a href="https://dhafra7.com">Live&nbsp;site</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="JUDGES.md"><b>JUDGES.md</b>:&nbsp;all&nbsp;proof&nbsp;in&nbsp;one&nbsp;file</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="evidence/README.md">Evidence</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="docs/SIMULATION.md">What&nbsp;is&nbsp;simulated</a>
</p>

<p align="center">
  <img src="docs/readme/judge-to-broadcast.gif" width="100%" alt="A judge publishes the Firepit Machboos scores on a phone, and the leaderboard and festival big screen update.">
  <br>
  <sub>One tap publishes the result to the leaderboard and broadcast. Simulated round in Liwa.</sub>
</p>

> [!NOTE]
> **Where it stands.** Every role works on the live site today: teams apply, judges score, fans follow and cafes check passes. Eight outside testers have used it, and three local cafes have said yes in writing to take part. The championship itself is a proposal, ready to pilot: the season on the site is simulated, and the next step is a host festival.

<p align="center">
  <a href="#tested-by-real-people">Testers</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#try-it-in-five-minutes">Try it</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#the-problem">Problem</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#who-in-al-dhafra-gains">Who&nbsp;gains</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#partners-and-outreach">Partners</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#what-already-exists-and-how-we-differ">Precedents</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#a-first-pilot-cost-and-who-pays">Pilot</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#how-scoring-works">Scoring</a>&nbsp;&nbsp;|&nbsp;&nbsp;<a href="#technical-overview">Technical&nbsp;overview</a>
</p>

## At a glance, by judging criterion

| Criterion | Our evidence | Check |
| --- | --- | --- |
| **Evidence from real users (20)** | **Eight outside testers** used the live site on their own phones and one laptop. All finished every script they ran, rated ease 4 or 5 of 5 in every run but one, and six said they would travel to Al Dhafra for it. Their feedback led to five main changes. In our survey, 20 of 30 people (67%) would make extra trips to Al Dhafra for it ([results](evidence/survey/README.md)). | [Tested by real people](#tested-by-real-people), [what we changed](docs/TESTER_FEEDBACK.md#what-we-changed-because-of-each-tester) |
| **Working MVP (30)** | **Every role works on dhafra7.com.** A judge's result reaches the leaderboard and festival big screen in seconds. Fans make a pass, cafes check it, and a returning fan counts again next round. Automated tests all pass. | [/judges](https://dhafra7.com/judges), [JUDGES.md](JUDGES.md), [test results](evidence/testing/test-results/scoring-tests.md) |
| **Problem and fit (20)** | **More than 700,000 visitors** came to Liwa International Festival in 23 days, but nobody measures who comes back for the next festival or what they spend locally. Users: teams of residents from all 7 emirates, fans, young people and businesses in Al Dhafra. | [The problem](#the-problem), [Who gains](#who-in-al-dhafra-gains) |
| **Novelty (15)** | **No event we found** runs the same seven emirate teams through one points season across Al Dhafra's festivals. We credit seven precedents. | [What already exists](#what-already-exists-and-how-we-differ) |
| **Feasibility and impact (15)** | **AED 94,160 to 119,570** for one pilot round, costed line by line, with a written Liwa tent quote. AED 43,300 of it is planned to go to local people, based on our price research. | [Pilot](#a-first-pilot-cost-and-who-pays) |
| **Partnership bonus (10)** | **Three local cafes** confirmed in writing that they will take part: 911 Cafe, Trove Sweets and Maison Aliza. | [Screenshots](evidence/partnerships/redacted-cafe-confirmations), [Partners](#partners-and-outreach) |

## Tested by real people

All records are listed in the [evidence index](evidence/README.md).

- **Eight outside testers.** Each used the live site on their own phone or laptop. On 15 Dec a student applied to a team and checked the status, and a working professional with family in Al Dhafra joined the crew, took the course, booked a shift and checked in. On 19 Dec university students judged a challenge, followed a team through the fan demo, applied to a team, and ran the fan pass, cafe check and judging end to end; one student ran four scripts in a row on a laptop. One applicant lives in Al Dhafra. All eight finished every script they ran, in 2 to 10 minutes by their own account. Ease was 4 or 5 of 5 in every run but one, and six of the eight said they would travel to Al Dhafra for it ([findings](docs/TESTER_FEEDBACK.md), [screen recordings](evidence/testing/tester-videos.md)).
- **Their feedback led to five main changes.** The first applicant asked how people are selected and when they hear back, and the crew tester was unsure where the check-in code comes from. The judge had to turn minutes into seconds, and the fan could not tell that Next challenge had worked because the page did not move. Applicants now see the selection steps and when they hear back, crew see that the shift lead gives the code, judges type minutes and seconds, and the replay scrolls up to the next challenge. Two later testers then typed a judge's times in minutes and seconds without trouble, and the application form now says how long the About you text must be, which a third applicant asked for. Next to improve: the second applicant found the pages text-heavy, and the sixth tester found the PINs confusing. The student who ran four scripts was unsure what the fan demo's prediction points mean, so the demo now explains them before the picks, and could not find the judge screen's Save draft, which is hidden once a challenge is published, so tester script B now says so. Still open from them: a clearer next step in the crew flow, more application options such as studying and working at once, and a harder crew quiz ([what we changed](docs/TESTER_FEEDBACK.md#what-we-changed-because-of-each-tester)).
- **Automated tests all pass.** They cover scoring, ties, invalid input, PIN checks, the fan pass and cafe check, the prediction game, and each role's main flow: applying and team selection, judging, the crew course through check-in, and the organiser book. The run on 19 Dec 2026 passed 74 of 74 scoring checks ([results](evidence/testing/test-results/scoring-tests.md)) and 97 of 97 smoke checks. The first scoring run caught two defects, both fixed: a judge's typo or an unknown team was silently dropped instead of rejected.
- **A bilingual survey** for UAE residents, young people in Al Dhafra and local sellers runs at [dhafra7.com/survey](https://dhafra7.com/survey/) ([code](survey)).
- **31 people answered the survey** from 15 to 19 Dec 2026. 20 of 30 (67%) would make at least one extra trip to Al Dhafra for Dhafra7, and 24 of 27 (89%) would spend more than AED 50 at local food and cafe stalls. 20 of 28 (71%) said not knowing what is on or what there is to do makes a trip harder, something a published season of rounds addresses directly. Most wanted challenges: finding the way at night by the stars and rowing a traditional boat ([results](evidence/survey/README.md)).
- **Recorded on the live site since 15 Dec:** 7 team applications, 4 youth crew sign-ups (3 booked a shift and checked in), 11 fan passes for 5 emirates and 13 plays of the fan demo. Many came from tester runs; each went through the same screens a real round would use.

## Try it in five minutes

1. Open the [leaderboard](https://dhafra7.com/table) and the [festival big screen](https://dhafra7.com/overlay) side by side.
2. On a phone, open the [judge screen](https://dhafra7.com/judge) and sign in with PIN `1111` (The Well Run).
3. Enter a time for each team and press **Publish to leaderboard**. Both screens update within a few seconds, and the server works out ranks and points.

**Save draft** keeps a result off the board until it is ready. Once a result is final, **Publish changes** corrects it.

**Every role.** [dhafra7.com/judges](https://dhafra7.com/judges) opens each screen with its PIN:

| Role | Page | PIN or code |
| --- | --- | --- |
| **Judge** | [/judge](https://dhafra7.com/judge) | `1111` The Well Run, `2222` Raise the Arish, `3333` Firepit Machboos |
| **Fan**: pick a team for a free fan pass, predict the winners, watch simulated rounds in Liwa and Dalma | [/experience](https://dhafra7.com/experience) | none |
| **Partner cafe**: check a fan pass | [/cafe](https://dhafra7.com/cafe) | `4401` |
| **Young person**: join the crew, take the course, book a shift, check in | [/crew](https://dhafra7.com/crew) | check-in code `GATE18` |
| **Resident**: apply to your emirate's team, in English or Arabic | [/join](https://dhafra7.com/join) | none |
| **Organiser**: the season book, read only, contacts hidden | [/organiser](https://dhafra7.com/organiser) | `0000` |

Round 1 is a shared test round: what you publish appears for everyone, and you may see an earlier visitor's scores.

<p align="center">
  <img src="docs/readme/role-screens.jpg" width="100%" alt="Four phone screens: a Team Sharjah fan pass with its QR code, a partner cafe confirming the pass is valid, a youth crew page with the certificate, hours and pay, and the team application with Sharjah selected.">
</p>

## The problem

Al Dhafra draws large crowds, in short bursts, at festivals spread across different towns and months:

- **More than 700,000 visitors** came to Liwa International Festival 2026 over 23 days, from 12 December 2025 to 3 January 2026 ([Abu Dhabi Media Office, 20 Feb 2026](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/)). This year's edition runs from 11 December 2026 to 2 January 2027 ([Abu Dhabi Media Office, 18 Oct 2026](https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-liwa-international-festival-2027-liwa-2027-to-take-place-in-al-dhafra-region/)).
- **147,900 overnight guests** stayed in Al Dhafra Region in all of 2025 ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/tourism/abu-dhabis-culture-and-tourism-sectors-delivered-strong-growth-in-2025-with-26m-visitors/)).
- **About 80,000 visitors** came to the 22nd Liwa Dates Festival over 10 days in July 2026, with 97 outlets in its Rutab Market and 68 stalls in its Heritage Souq ([Abu Dhabi Media Office, 26 Jul 2026](https://www.mediaoffice.abudhabi/en/arts-culture/22nd-liwa-dates-festival-attracts-record-breaking-participation-and-visitor-numbers/)).
- **Residents' domestic travel spending rose 68%** over Eid Al Adha 2025 on the year before, and Dubai took 70% of it ([Visa data, via Economy Middle East, 30 Jun 2025](https://economymiddleeast.com/news/uae-residents-favor-local-luxury-as-domestic-trips-surge-with-dubai-capturing-70-percent-of-spending-visa)).
- **Abu Dhabi to Liwa takes 1 hour 20 minutes by train** since Etihad Rail opened its Madinat Zayed and Liwa stops on 30 November 2026, with fares from AED 59 ([Gulf News, 30 Nov 2026](https://gulfnews.com/uae/transport/etihad-rail-liwa-madinat-zayed-ticket-prices-train-times-1.500765486)). Eight trains a day run during the Liwa festival ([Khaleej Times, 6 Dec 2026](https://www.khaleejtimes.com/uae/transport/etihad-rail-8-daily-train-trips-liwa-festival-abu-dhabi)).

Festival visits and overnight guests count different things (one person can visit many times, and many visitors camp), and neither counts who comes back for the next festival or what they spend locally. **Dhafra7 creates that return trip and measures it.** A resident who follows their emirate's team from one Al Dhafra festival to the next comes back, and the people who run each round earn from it.

## Proof that people already compete in heritage events like this

Dhafra7 does not need to invent demand. People already sign up, travel and compete in heritage and team events, many of them inside Al Dhafra. These numbers come from official sources.

| Event | Where | What happened | Source |
|---|---|---|---|
| Al Dhafra Grand Kingfish Championship | Al Dhafra | **1,800 sailors in 327 boats** entered one fishing contest | [ADSC](https://adsc.ae/media-center/press-releases/1-800-sailors-in-327-boats-create-a-picturesque-scene-at-the-al-dhafra-grand-kingfish-championship) |
| Al Sila Marine Festival | Al Sila, Al Dhafra | **42 heritage competitions** in one festival | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/under-the-patronage-of-hamdan-bin-zayed-6th-al-sila-marine-festival-to-take-place-in-al-dhafra-region/) |
| Liwa Dates Festival | Liwa | **465+ farmers** competed, **80,000 visitors** came | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/22nd-liwa-dates-festival-attracts-record-breaking-participation-and-visitor-numbers/) |
| Al Dhafra Festival | Madinat Zayed | **383 competition rounds** across 5 stages | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/under-patronage-of-uae-president-20th-al-dhafra-festival-to-begin-october-27/) |
| Liwa International Festival | Liwa | **700,000+ visits** in one season | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/arts-culture/liwa-international-festival-2026-liwa-2026-highlights-al-dhafra-region-as-leading-winter-tourism-destination-in-abu-dhabi/) |
| Youth Imprint (Al Dhafra Youth Council) | Liwa | **600+ young people and residents** took part | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/community/al-dhafra-youth-council-launches-youth-imprint-initiative/) |
| Emirates Villages Games | Al Ain | About **100 teams of 4** expected for 7 heritage challenges | [Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/sport/emirates-council-for-balanced-development-launches-emirates-villages-games-transforming-traditional-emirati-skills-into-sporting-challenges/) |
| HYROX (global fitness race) | Worldwide | **750,000+ entries** in 80 events in 2025: ordinary people pay to compete | [Infront](https://www.infront.sport/news/keeping-the-world-moving-exciting-growth-across-our-active-lifestyle-portfolio-in-2025) |

### What this tells us

1. **People already compete in Al Dhafra.** Fishers, farmers and youth sign up in the hundreds and thousands.
2. **Heritage skills work as contests.** The UAE government is now turning them into team sport (Emirates Villages Games).
3. **The crowds are already there.** Liwa alone gets 700,000+ visits. Dhafra7 rounds sit inside these festivals, so we don't have to build an audience from zero.
4. **Teams keep fans coming back.** Research shows that supporting a team can encourage people to attend sporting events again ([Trail et al.](https://journals.ku.edu/jams/article/view/5712)). Our pilot will test whether this also works in Al Dhafra.

### What is missing today

No event links these festivals into **one season**, with **seven emirate teams**, **local judges** and **paid Al Dhafra youth crew**. Each festival ends, and its visitors leave. Dhafra7 gives them a reason to return for the next round.

*Honest note: these numbers show that the mechanism already works in the region. They do not prove that Dhafra7 itself will succeed. Only a pilot round can prove that.*

## Who in Al Dhafra gains

| Who | What they gain | Per pilot round (from our price research) | On the site today |
| --- | --- | --- | --- |
| Young people from Al Dhafra, 16 to 30 | Paid shifts after a short paid course, and a record of hours worked | **AED 18,000**: 40 five-hour shifts at AED 60 an hour, and the course for up to 40 people | Sign-up with a guardian's consent under 18, short lessons with quizzes, shift booking, check-in with the shift lead's code, hours and pay record |
| Local experts: race marshals, palm-frond builders, cooks | Setting and judging the challenge in their own craft | **AED 6,000**: three judges at AED 2,000 a day | Judge phone screen: save a draft, publish, correct a final result |
| Local suppliers | Building the well and lane, palm-frond frames, firepits, market tokens | **AED 19,300** | In the pilot budget |
| Cafes and shops in the host town | Fans of all seven teams visiting with a pass, and a count of those visits | Each cafe funds its own offer | Cafe screen: check a pass, log the visit with bill total and first visit. One pass works once per cafe in each round. A fan who comes back next round is counted again, as visit 2, 3 and so on. |
| Host festivals | Visitors who follow a team on to the next festival | | Leaderboard and festival big screen for a screen at the festival ground |
| **Planned local spending, with local suppliers** | | **AED 43,300 of AED 94,160 (46%)** | |

**All of Al Dhafra, not only the host towns.** Ghayathi and Ruwais gain through crew recruitment and training days, local suppliers and partner businesses, even in rounds held elsewhere.

**Residents of all seven emirates** compete and follow as fans, and they make the return trip. Anyone aged 18 or over applies to their emirate's team at [/join](https://dhafra7.com/join), in English or Arabic, and an organiser shortlists and announces a team of up to five, captain included.

## Partners and outreach

### Confirmed partners

Only partners who confirmed in writing that they will work with us are listed here.

<div align="center">
<table>
  <tr>
    <td align="center" valign="top" width="200">
      <img src="docs/readme/partners/911-cafe.png" width="64" height="64" alt="911 Cafe logo"><br>
      <b>911 Cafe</b><br>
      <sub>Confirmed partner</sub>
    </td>
    <td align="center" valign="top" width="200">
      <img src="docs/readme/partners/trove-sweets.png" width="64" height="64" alt="Trove Sweets logo"><br>
      <b>Trove Sweets</b><br>
      <sub>Confirmed partner</sub>
    </td>
    <td align="center" valign="top" width="200">
      <img src="docs/readme/partners/maison-aliza.png" width="64" height="64" alt="Maison Aliza logo"><br>
      <b>Maison Aliza</b><br>
      <sub>Confirmed partner</sub>
    </td>
  </tr>
</table>
</div>

- **Three local cafes confirmed in writing.** On 18 Dec 2026, 911 Cafe, Trove Sweets and Maison Aliza each confirmed on Instagram or WhatsApp that they will take part. 911 Cafe agreed to join the souq with its coffee cart. Trove Sweets chose the Liwa Dates Festival and Madinat Zayed rounds. Maison Aliza said it would be "delighted to participate and collaborate". Each cafe will set its own fan pass offer. All three are listed on the live fan pass, each with its own login to the cafe screen ([screenshots and exact words](evidence/partnerships/redacted-cafe-confirmations)).

### Also on record

- A written tent quote from Alladdin Event Rentals, delivered to Liwa: AED 23,100 ([quote](evidence/sustainability/supplier-quotations)). This is cost proof, not a partnership.

[Full outreach log](evidence/partnerships/outreach/README.md#outreach-log-not-counted-as-partnership)

## What already exists, and how we differ

No event we found combines the same seven emirate teams across several existing Al Dhafra festivals, a different local skill judged by people from the host town at each stop, one season table, paid crew shifts for young people from the region, and a fan pass that counts who comes back. Each part has a precedent:

| Precedent | What it does | What Dhafra7 does differently |
| --- | --- | --- |
| **Emirati Endurance Pentathlon**, Dubai, 25 Nov 2011 ([Gulf News](https://gulfnews.com/sport/motorsport/unique-pentathalon-held-for-national-day-1.933204), [Dubai Chronicle](https://www.dubaichronicle.com/2011/11/28/dubai-first-emirati-endurance-pentathlon-attracts-over-5000-spectators/)) | Seven teams of five in five traditional sports, for one day at Dubai Creek Park, before over 5,000 spectators | A season, not one day: one team per emirate, rounds inside Al Dhafra's festivals, points carried from round to round |
| **Al Dhafra Grand Kingfish Championship**, Abu Dhabi Heritage Authority ([Al Dhafra Region Ruler's Representative Court, 6 Apr 2024](https://www.rrcdr.gov.ae/en/Media-Centre/News/News_498)) | Its fifth edition added a Champion of the Season, on points over three stages: Al Sila, Al Mugheirah and the Al Dhafra finale | Shows a points season across Al Dhafra towns works for one sport. Dhafra7 changes the skill at every stop and keeps the same seven emirate teams. |
| **Emirates Villages Games**, Emirates Council for Balanced Development ([Abu Dhabi Media Office, 14 Dec 2026](https://www.mediaoffice.abudhabi/en/sport/emirates-council-for-balanced-development-launches-emirates-villages-games-transforming-traditional-emirati-skills-into-sporting-challenges/)) | 23 and 24 January 2027 in Al Shuwaib, Al Ain. About 100 teams of four in seven challenges inspired by traditional daily life. | Closest in spirit, but one event in one place, with teams from universities, companies and communities. Dhafra7 has seven fixed emirate teams across Al Dhafra festivals, judged by each host town. |
| **Emirates Villages Run Series** ([about](https://emiratesvillagesrunseries.ae/about)) | Seven races in seven villages, one in each emirate | The series travels to every emirate. Dhafra7 brings all seven emirates to one region. |
| **Dubai Games, Battle of the Cities** ([Dubai Media Office, 14 Feb 2026](https://mediaoffice.ae/en/news/2026/february/14-02/dubai-games-concludes-cities)) | 56 city teams from around the world, scored on performance and time | One event in Dubai, with city teams rather than resident teams from each emirate |
| **Festival and city passports**, such as Abu Dhabi's Little Do's Passport ([Visit Abu Dhabi](https://visitabudhabi.ae/en/plan-your-trip/article-hub/abu-dhabi-little-dos)) | Children collect stamps at attractions, and five unlock a reward | Dhafra7's fan pass follows a team, and shows which fans come back at the next festival |
| **Falak Al Namoos app**, Abu Dhabi Heritage Authority ([Abu Dhabi Media Office](https://www.mediaoffice.abudhabi/en/topic/falak-al-namoos/)) | Registration, rules, schedules and results for heritage competitions | Dhafra7 adds the season table across festivals, crew shifts and the fan pass. Its judging and leaderboard could run alongside. |

## A first pilot: cost and who pays

- **Today.** The site and its tests run on free hosting tiers, with applications, judging, the leaderboard, the crew and the fan pass in place.
- **Pilot.** One round inside one host festival, AED 94,160 to 119,570 (scenarios below).
- **Season.** Seven stops, once the pilot works.

| Pilot line | AED | Basis |
| --- | ---: | --- |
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

The plan assumes the host festival lends shade and seats. The total leaves out accommodation, boats to Dalma, kit storage, food-safety checks and sponsor branding.

**Funding scenarios for the pilot**

| Scenario | AED |
| --- | ---: |
| The host festival lends shade and seats for free | **94,160** |
| We rent them: Alladdin's written quote for Liwa added (tent, 50 chairs, 2 tables) | **117,260** |
| We rent them, with 10% contingency on the quote too | **119,570** |
| **How we plan to fund it** | Team sponsors and vendor fees |

Planned funding: team sponsors and vendor fees, asked for once a host festival agrees. Every line above comes from our price research. The tent line is a written quote. Before the pilot can go ahead: (1) a host festival agrees in writing, (2) sponsors confirm funding for the chosen scenario, (3) permits are issued. The tent quote covers 50 seats, not a full festival crowd.

- **Smaller fallback.** One challenge at an existing event with lent equipment, about AED 4,900 plus AED 1,000 per team, before venue, first aid and insurance ([smallest test](evidence/sustainability/smallest-test)). Partner cafes fund their own offers either way.
- **Funders to approach.** The bodies that run the closest events: the Emirates Council for Balanced Development (Emirates Villages Games) and the Abu Dhabi Heritage Authority (Al Dhafra Grand Kingfish Championship). Who runs each part: [operating plan](evidence/sustainability/funding-and-operating-plan).
- **Next steps.** A host festival's approval, funding and permits, then recruiting judges, crew and teams.

**What a pilot must show.** Targets set on 19 Dec 2026, in advance:

| What we measure | How | Target |
| --- | --- | --- |
| A new judge scores alone | A first-time judge publishes one challenge on their own phone | **Within 3 minutes**, no help, second screen updated within 10 seconds |
| Cafe staff use the pass | Staff at a partner cafe check a pass, with no coaching | **Under 1 minute**, no help |
| Young people want the shifts | Crew sign-up open 4 weeks before the pilot, then hours worked and paid | **At least 40 sign-ups**, and at least half finish the course |
| Fans come back | Passes made at round 1, checked again at round 2, real cafe visits counted apart from tests | **1 in 5** round 1 pass holders seen at round 2 |
| The money stays local | Payments recorded during the pilot | **At least 40%** of spend to Al Dhafra people and suppliers (plan: 46%) |

## How scoring works

Each challenge ranks the seven teams: first earns 7 points, last earns 1. Ties share rank and points. The leaderboard sums all published challenges, and breaks ties on first places, then second places.

A challenge is scored by `time` (lower wins), `points` (higher wins) or `rank` (the judge enters places). Round 1 and its challenges are data in `lib/seed.ts`; the season calendar is in `lib/content.ts`.

## Technical overview

```mermaid
---
config:
  flowchart:
    wrappingWidth: 400
---
flowchart LR
    judge["`**Judge phone**
    /judge, PIN
    sends scores`"]
    screens["`**Leaderboard, broadcast**
    /table, /overlay
    checks every 2–3 s`"]
    staff["`**Cafe and organiser**
    /cafe, /organiser, PIN`"]
    people["`**Residents, crew, fans**
    /join, /crew, /fan
    no PIN`"]
    app["`**Dhafra7 app**
    Next.js on Vercel
    works out ranks
    and points`"]
    db[("`**Supabase**
    applications,
    scores, passes`")]

    judge ==> app
    screens -.-> app
    staff --> app
    people --> app
    app <== read, write ==> db
```

Next.js 15, React 19 and TypeScript, one Postgres table on Supabase, hosted on Vercel. The survey is a separate Vite app that saves answers to a Google Sheet.

<details>
<summary><b>Run it locally</b></summary>

```bash
git clone https://github.com/dhafra7/dhafra7.git && cd dhafra7
npm install && npm run dev
```

Open http://localhost:3000. With no database configured, data lives in memory and resets when the server stops.

**Tests** reset the simulated round, so run them against a local production build, never the live site:

```bash
npm run build && npm start -- -p 3007
# in a second terminal
BASE_URL=http://localhost:3007 python3 scripts/scoring-tests.py evidence/testing/test-results/scoring-tests.md
BASE_URL=http://localhost:3007 python3 scripts/smoke-test.py
```

Browser checks need `pip install playwright`. The survey has its own tests: `cd survey && npm install && npm test && npm run test:e2e`.

**Deploy.** Run `supabase/schema.sql` on a Supabase project, then deploy on Vercel with the variables in [.env.example](.env.example). Set any PIN overrides, including `ORGANISER_DEMO_PIN` and `CAFE_PIN_1` to `CAFE_PIN_3`, before the first request, because the app stores PINs when it first seeds the database.

</details>

<details>
<summary><b>Repository map</b></summary>

```
app/                 Pages and API routes (Next.js App Router)
  page.tsx           Homepage
  judges/            Every screen with its PIN, and live counts
  season/ visit/ about/ contact/
  join/ register/    Applications and team selection
  judge/             Judge phone screen
  table/ overlay/    Leaderboard and festival big screen
  crew/              Crew sign-up, course, shifts, check-in
  organiser/         Organiser season book
  experience/        Two simulated sample rounds: predict, then watch Liwa and Dalma
  fan/ cafe/         Fan pass and the partner cafe screen
  feedback/          Tester feedback form
  api/               JSON endpoints
components/          Shared UI
lib/                 Data model, scoring, seed data, crew course, pilot figures, store
supabase/schema.sql  The one table the app needs
scripts/             Smoke test and scoring tests
evidence/            Testers, tests, outreach, simulated season, pilot cost and operating plan
survey/              The community survey (separate app)
docs/                Simulation statement, tester scripts and feedback, design reference, credits, AI disclosure
```

</details>

## Team and AI use

Built by Aleksandr ([theParitet](https://github.com/theParitet)), Liyan ([Liyan-Z](https://github.com/Liyan-Z)) and Fatima ([fatimasameer20047-lab](https://github.com/fatimasameer20047-lab)), who made every commit. [How we used AI tools](docs/AI_DISCLOSURE.md).

## Licence

Code under the [MIT licence](LICENSE). The concept, name and content belong to the team.
