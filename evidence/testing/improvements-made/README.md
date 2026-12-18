# Improvements made after testing

Each row is a real problem we found, and what we changed.

| Date | Found by | Problem | Change | Check |
| --- | --- | --- | --- | --- |
| 18 Dec 2026 | Automated scoring tests, first run | A judge's typo (for example "1o5") or an unknown team was silently dropped. The rest saved, so the judge thought all was fine. | The scores API now rejects the whole entry and names the team with the bad value. The judge screen shows that message. | Tests 6 "not silently dropped" pass in [scoring-tests.md](../test-results/scoring-tests.md) |
| 18 Dec 2026 | Automated scoring tests, first run | Two mistakes in our own test script (one test sent a real PIN; one matched the word "Spilled" as "pin"). | Fixed the test script, not the site. | Listed in the [first run](../test-results/scoring-tests-run1-before-fix.md) |
| 19 Dec 2026 | Outside tester 1 (applicant), 15 Dec | Applicants could not see how selection works or when they hear back. | The status page shows the four steps, marks the applicant's step, and says the reply date is set when a host festival confirms Round 1. Commit [35a5950](https://github.com/dhafra7/dhafra7/commit/35a5950). | Re-test not yet done |
| 19 Dec 2026 | Outside tester 2 (youth crew), 15 Dec | Did not know where the shift lead's check-in code comes from. | The check-in box now says the lead gives the code on the day, at the shift's location. Commit [35a5950](https://github.com/dhafra7/dhafra7/commit/35a5950). | Re-test not yet done |
| 19 Dec 2026 | Our own review | The organiser's demo PIN was shown on the live site. Anyone could see testers' contacts or reset data. | New look-only PIN `0000` for judges: names and contacts hidden, no changes allowed. Commit [35a5950](https://github.com/dhafra7/dhafra7/commit/35a5950). | Smoke test checks it |
