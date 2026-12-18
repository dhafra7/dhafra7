# Milestone 3 submission: draft text

Paste into the dashboard form. Replace every bracket. Keep it in English. Last save counts.

---

## Repository

`https://github.com/dhafra7/dhafra7`

## What works today

Dhafra7 is a yearly championship in which seven teams of ordinary UAE residents, one per emirate, compete in challenges that can only happen in Al Dhafra, staged inside the festivals the region already holds. Al Dhafra's people are the judges, the vendors and the trained, paid crew. Software sits in the background. Our working core is that backbone, live at `https://dhafra7.com`:

- **Championship engine.** Team selection by emirate: residents apply individually, the organiser shortlists, trials and selects 3 to 5 people with a captain, then announces the squad. Judges sign in with a PIN on a phone and enter one number per team; the server ranks the teams, awards 7 down to 1 points, handles ties, and the season table updates within three seconds. Provisional results are visible but do not count until published. A big-screen overlay view exists for the festival ground or a stream.
- **Youth crew academy.** A young person from Al Dhafra applies, completes a short crew course (four core mini lessons with mini tests, plus a lesson for their role), receives a certificate, books a paid shift at the round (capacity enforced), checks in on the day with the shift lead's code, and sees hours and pay logged for their CV.
- **Round guide.** The public page for Round 1: the three challenges, how to reach Liwa by the new Etihad Rail service and by car with sources, what is nearby that weekend, and the Dhafra7 Souq stall list.
- **Organiser season book.** Teams, judges, crew applicants, roster with check-ins, tester feedback, export and reset.

**Simulation, declared.** Round 1 in the app is a simulation inside the real Liwa International Festival (11 Dec 2026 to 2 Jan 2027, Tal Moreeb, 22.983 N 53.783 E). Festival, dates, venue, train times and fares are real and sourced on the page. Teams, judges, scores, shifts and stalls are placeholders. No event has been staged. Details in `docs/SIMULATION.md`.

## Who tested it and what we learned

Two external testers used the live site on their own phones on 15 Dec 2026. Each followed a tester script, then filled in our feedback form. Full write-up: `docs/TESTER_FEEDBACK.md`.

**Tester 1.** Role: student. Followed script A (team applicant). Applied to join an emirate team and checked their status in 10 minutes. Ease 4/5, excitement 4/5. Confused by: nothing. Would use it: yes. Missing: how people are selected, and when they hear back. Would travel to Al Dhafra for it: yes.

**Tester 2.** Role: working professional with family in Al Dhafra. Followed script C (youth crew). Applied, did the crew course, booked a shift and checked in, in 10 minutes. Ease 4/5, excitement 4/5. Confused by: where to find the shift lead's check-in code. Would they want the job: "Yes, it would be a nice opportunity to gain experience and earn money while helping others." Would travel to Al Dhafra for it: yes.

**Learnings across both.**
- Both finished their flow in about 10 minutes with no help.
- Both said they would travel to Al Dhafra to take part or watch.
- Applicants need to see the selection steps and a reply date. Crew need to know the check-in code comes from the shift lead on the day.

Raw feedback exports: `docs/evidence/`.

## Link that shows it working

[Video link, two to three minutes: 30 seconds on the idea, 90 seconds of a judge publishing and the table and overlay changing, then the crew flow, 30 seconds of what testers said.]
Live demo: `https://dhafra7.com` (judge PIN 1111; every screen and PIN on https://dhafra7.com/judges).

## Evidence of who gains (optional but strong)

- Partner: [Entity, date, who you spoke to, what they said. Example: "Al Dhafra Youth Council programme coordinator, 14 Dec, by phone: interested in the crew academy for their bootcamp cohort; asked for a one-page proposal."]
- Vendor: [Town, what they sell, their answer on post-festival sales and a no-commission stall.]
- Demand: [N] residents asked about joining an emirate team: [ ] yes, [ ] maybe, [ ] no, top barrier [ ]. [N] youth asked about paid shifts: [ ] yes.

## AI disclosure

Our team set the requirements, reviewed and tested the site, and handled outreach directly. We used Claude, ChatGPT and Gemini for research, code generation, interface improvements, illustrations and drafting. See `docs/AI_DISCLOSURE.md` for details.
