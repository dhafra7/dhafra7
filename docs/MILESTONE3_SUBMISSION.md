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

**Tester 1.** Role: [e.g. university student, Dubai]. Date: [ ]. How: [video call / link sent]. Followed script A (applicant) on their own phone. Applied in [ ] minutes, [attached a document / did not], checked their status. Confused by: [ ]. Said: "[quote]". We changed: [ ].

**Optional tester 3.** Role: [e.g. sports coach]. Followed script B (judge): scored seven teams and published in [ ] seconds, confirmed the table and the tie were correct. Said: "[quote]".

**Tester 2.** Role: [e.g. secondary school teacher, Al Ain]. Date: [ ]. How: [ ]. Followed script C (Al Dhafra youth crew). Applied, passed the four core lessons [first time / after retrying one], passed the usher lesson, booked the [ ] shift, checked in, saw [ ] hours and AED [ ] logged. Confused by: [ ]. Would they want the job: [ ]. Missing: [ ]. We changed: [ ].

[Tester 3, if any.]

**Learnings across both.** [Three bullets. Example shapes: "Judges wanted to see the provisional ranking before publishing, so we added live rank preview." "Youth asked how they get paid; the pay record needs a payout step." "Nobody read the simulation banner until asked; it is now shorter and on every page."]

Raw feedback exports: `docs/evidence/`.

## Link that shows it working

[Video link, two to three minutes: 30 seconds on the idea, 90 seconds of a judge publishing and the table and overlay changing, then the crew flow, 30 seconds of what testers said.]
Live demo: `https://dhafra7.com` (judge PIN 1111, organiser PIN 7777).

## Evidence of who gains (optional but strong)

- Partner: [Entity, date, who you spoke to, what they said. Example: "Al Dhafra Youth Council programme coordinator, 14 Dec, by phone: interested in the crew academy for their bootcamp cohort; asked for a one-page proposal."]
- Vendor: [Town, what they sell, their answer on post-festival sales and a no-commission stall.]
- Demand: [N] residents asked about joining an emirate team: [ ] yes, [ ] maybe, [ ] no, top barrier [ ]. [N] youth asked about paid shifts: [ ] yes.

## AI disclosure

Our team set the requirements, reviewed and tested the site, and handled outreach directly. We used Claude, ChatGPT and Gemini for research, code generation, interface improvements, illustrations and drafting. See `docs/AI_DISCLOSURE.md` for details.
