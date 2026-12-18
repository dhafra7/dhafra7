# Improvements made after testing

Each row is a real problem we found, and what we changed.

| Date | Found by | Problem | Change | Check |
| --- | --- | --- | --- | --- |
| 18 Dec 2026 | Automated scoring tests, first run | A judge's typo (for example "1o5") or an unknown team was silently dropped. The rest saved, so the judge thought all was fine. | The scores API now rejects the whole entry and names the team with the bad value. The judge screen shows that message. | Tests 6 "not silently dropped" pass in [scoring-tests.md](../test-results/scoring-tests.md) |
| 18 Dec 2026 | Automated scoring tests, first run | Two mistakes in our own test script (one test sent a real PIN; one matched the word "Spilled" as "pin"). | Fixed the test script, not the site. | Listed in the [first run](../test-results/scoring-tests-run1-before-fix.md) |
| | Outside tester T__ | | | |
| | Cafe test | | | |
