# Tester feedback: Milestone 3

Two external testers used the live site, https://dhafra7.com, on 15 Dec 2026.
Each tester followed one tester script on their own phone.
Then each filled in the feedback form at `/feedback`.
Raw answers: [`tester-feedback-2026-12-15.json`](../evidence/testing/anonymised-tester-feedback/tester-feedback-2026-12-15.json).
Testers gave a role, not a name.

## Summary

| | Tester 1 | Tester 2 |
|---|---|---|
| Role | Student | Working professional |
| Script | A: team applicant | C: Al Dhafra youth crew |
| Finished the script | Yes | Yes |
| Time taken | 10 minutes | 10 minutes |
| Ease (1 to 5) | 4 | 4 |
| Excitement (1 to 5) | 4 | 4 |
| Would travel to Al Dhafra to watch or take part | Yes | Yes |
| Link to Al Dhafra | None | Family there |

## Tester 1: team applicant (script A)

- **What they did.** Applied to join an emirate team, with the individual form. Then checked their status.
- **Confusing.** "Nothing."
- **Would they use it.** "Yes I would be."
- **Missing.** More detail on how people are selected. And when applicants get an answer.
- **What we learned.** The selection steps exist in the app. But applicants cannot see them clearly. They also need a reply date.

## Tester 2: youth crew (script C)

- **What they did.** Applied as crew and did the crew course. Booked a shift and checked in with the shift lead's code. The season book shows the check-in.
- **Confusing.** "I wasn't sure where to find the shift lead code."
- **Would they use it.** "Yes, it would be a nice opportunity to gain experience and earn money while helping others."
- **Missing.** Clearer steps for getting the shift lead's code.
- **What we learned.** Crew need to know the code comes from the shift lead on the day. The check-in screen should say so.

## Learnings across both

1. Both testers finished in about 10 minutes and rated ease 4 of 5.
2. Both said they would travel to Al Dhafra for it. One has family in the region.
3. The crew offer worked as a pitch: experience, pay, and helping others.
4. Two gaps to fix: show the selection steps and reply date to applicants, and explain where the check-in code comes from.

## What we changed because of each tester

| Tester said | What we changed | Where to see it | Commit | Re-tested? |
| --- | --- | --- | --- | --- |
| Tester 1: "More information about how participants are selected and when they will receive a response" | The status page now shows the four selection steps and marks the applicant's step. It says when they hear back: the reply date is set once a host festival confirms Round 1, and is posted on that page. No date is set yet, so we say so. The thank-you screen says the same. | [/join/status](https://dhafra7.com/join/status), [/join](https://dhafra7.com/join) | [a415448](https://github.com/dhafra7/dhafra7/commit/a415448) | Not yet |
| Tester 2: "I wasn't sure where to find the shift lead code" | Under the check-in box: "Your shift lead gives you this code on the day. Find the lead at [shift location] when your shift starts." | [/crew/me](https://dhafra7.com/crew/me) | [a415448](https://github.com/dhafra7/dhafra7/commit/a415448) | Not yet |

Raw answers are unchanged in the export above.
