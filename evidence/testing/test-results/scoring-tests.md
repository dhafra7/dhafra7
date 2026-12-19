# Scoring, fan pass and prediction test results

Automated run: 19 Dec 2026, 20:48 UAE time. Script: `scripts/scoring-tests.py`. Browser checks: run in headless Chrome.
Server: local production build (`npm run build && npm start`), memory storage, the same code as the site.

**Result: 74 of 74 checks passed.**

| # | Test case | Check | Result |
|---|---|---|---|
| 2 | All seven teams appear | Seven teams on the leaderboard, one per emirate | PASS |
| 2 | All seven teams appear | Every team starts on 0 points | PASS |
| 1 | Points: 1st gets 7, 7th gets 1 | Publish 7 different times for The Well Run | PASS |
| 1 | Points: 1st gets 7, 7th gets 1 | Fastest team: 1st place, 7 points | PASS |
| 1 | Points: 1st gets 7, 7th gets 1 | Slowest team: 7th place, 1 point | PASS |
| 1 | Points: 1st gets 7, 7th gets 1 | Places 1 to 7 give 7, 6, 5, 4, 3, 2, 1 points | PASS |
| 3 | Leaderboard updates when a judge publishes | Leaderboard shows the new points right after publishing | PASS |
| 3 | Leaderboard updates when a judge publishes | A draft is not counted yet | PASS |
| 4 | Results stay after a refresh | A fresh page load returns the same points and order | PASS |
| 5 | Points add up across challenges | Publish the other two challenges | PASS |
| 5 | Points add up across challenges | Each team's total is the sum of its three challenges | PASS |
| 5 | Points add up across challenges | Per-challenge points are shown for every team | PASS |
| 6 | Invalid scores are rejected | Rejects a negative time | PASS |
| 6 | Invalid scores are rejected | Rejects a zero time | PASS |
| 6 | Invalid scores are rejected | Rejects a cooking score over 100 | PASS |
| 6 | Invalid scores are rejected | Rejects a negative cooking score | PASS |
| 6 | Invalid scores are rejected | Rejects only 6 of 7 teams | PASS |
| 6 | Invalid scores are rejected | Rejects no results at all | PASS |
| 6 | Invalid scores are rejected | Rejects a score that is not a number (not silently dropped) | PASS |
| 6 | Invalid scores are rejected | Rejects an empty score (not silently dropped) | PASS |
| 6 | Invalid scores are rejected | Rejects a team that does not exist (not silently dropped) | PASS |
| 6 | Invalid scores are rejected | Rejected entries leave the leaderboard unchanged | PASS |
| 7 | No double points from a repeat submission | Publishing the same result twice does not add points twice | PASS |
| 7 | No double points from a repeat submission | One team entered twice in one result is rejected | PASS |
| 8 | Ties are handled the same way every time | Two equal times share 1st place and 7 points each | PASS |
| 8 | Ties are handled the same way every time | The next team is 3rd with 5 points (no 2nd place) | PASS |
| 8 | Ties are handled the same way every time | Leaderboard order is the same on every load | PASS |
| 8 | Ties are handled the same way every time | Teams level on points share a leaderboard position | PASS |
| 9 | The public cannot change results | Blocks no PIN | PASS |
| 9 | The public cannot change results | Blocks a wrong PIN | PASS |
| 9 | The public cannot change results | Blocks another judge's PIN | PASS |
| 9 | The public cannot change results | Blocks PUT on the scores API | PASS |
| 9 | The public cannot change results | Blocks DELETE on the scores API | PASS |
| 9 | The public cannot change results | Blocks POST to the public state API | PASS |
| 9 | The public cannot change results | Blocks organiser reset with no PIN | PASS |
| 9 | The public cannot change results | Blocks reopening a challenge with no PIN | PASS |
| 9 | The public cannot change results | Leaderboard unchanged after every attempt | PASS |
| 9 | The public cannot change results | Public data never includes judge PINs | PASS |
| F1 | Fan makes a pass | Rejects a team that is not an emirate | PASS |
| F1 | Fan makes a pass | Makes a pass with a unique code | PASS |
| F1 | Fan makes a pass | A second pass gets a different code | PASS |
| F1 | Fan makes a pass | Partner cafe offers are public; cafe PINs are not | PASS |
| F2 | Cafe checks a code | A wrong cafe PIN is refused | PASS |
| F2 | Cafe checks a code | A made-up code is refused | PASS |
| F2 | Cafe checks a code | A real code is found, even typed in lower case | PASS |
| F3 | Cafe records a use | Recording a use needs the first-visit answer | PASS |
| F3 | Cafe records a use | Rejects a negative bill | PASS |
| F3 | Cafe records a use | Records a use, marked as a test by default | PASS |
| F3 | Cafe records a use | The same pass cannot be used twice at one cafe | PASS |
| F3 | Cafe records a use | The pass works at a second cafe | PASS |
| F3 | Cafe records a use | A public demo PIN cannot record a real sale: the server saves it as a test | PASS |
| F4 | Organiser sees the uses | Organiser sees uses per cafe, all demo visits marked as tests | PASS |
| F5 | Returning fans: once per cafe per round | A returning fan: in the next round the same cafe sees the pass as unused, visit 3 | PASS |
| F5 | Returning fans: once per cafe per round | The same pass is used again at the same cafe in the next round | PASS |
| F5 | Returning fans: once per cafe per round | Still only once per cafe in each round | PASS |
| F4 | Organiser sees the uses | Fan pass uses never change team points | PASS |
| F4 | Organiser sees the uses | Fan pass records survive a simulation reset | PASS |
| P1 | Predict: picks are checked | Predicting needs a real fan pass | PASS |
| P1 | Predict: picks are checked | All three picks are needed before an episode | PASS |
| P1 | Predict: picks are checked | A pick must be a real emirate | PASS |
| P2 | Predict: episode scored by the same engine | Episode 1 is scored: 3 challenges, 7 teams each | PASS |
| P2 | Predict: episode scored by the same engine | Each challenge gives points by the 7 to 1 rule | PASS |
| P2 | Predict: episode scored by the same engine | Prediction points match the picks (3 per right winner, +1 for own team) | PASS |
| P2 | Predict: episode scored by the same engine | Season table after Episode 1 matches the challenge points | PASS |
| P3 | Predict: two episodes, one season table | Episode 2 needs Episode 1 first | PASS |
| P3 | Predict: two episodes, one season table | Someone else's Episode 1 cannot be used | PASS |
| P3 | Predict: two episodes, one season table | Season table adds both episodes for every team | PASS |
| P3 | Predict: two episodes, one season table | Season table shows six challenges per team | PASS |
| P3 | Predict: two episodes, one season table | Prediction points carry over the season | PASS |
| P4 | Predict: fans league, kept apart from official results | Fans' league adds real prediction points by emirate | PASS |
| P4 | Predict: fans league, kept apart from official results | Predictions never change the official leaderboard | PASS |
| 2 | All seven teams appear | Leaderboard page shows all 7 teams before any result | PASS |
| 3 | Leaderboard updates when a judge publishes | Open leaderboard page updates by itself within 3 seconds | PASS |
| 4 | Results stay after a refresh | After a page reload the published points are still shown | PASS |

Re-run it yourself with the commands at the top of `scripts/scoring-tests.py`.
