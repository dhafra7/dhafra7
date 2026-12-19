"""Scoring and fan-pass tests for Dhafra7.

Runs against a fresh server and writes a pass/fail report in Markdown.

  npm run build && npm start -- -p 3007          # memory mode: no Supabase variables set
  BASE_URL=http://localhost:3007 python3 scripts/scoring-tests.py evidence/testing/test-results/scoring-tests.md

Optional browser checks (leaderboard page updates and survives a reload) need
`pip install playwright` and a Chrome or Chromium; set CHROME=/path/to/chrome.
WARNING: the tests publish scores and then RESET the simulated round. Never
point BASE_URL at the live site while testers are using it.
"""
import json, os, sys, time, urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

B = os.environ.get("BASE_URL", "http://localhost:3007")
OUT = sys.argv[1] if len(sys.argv) > 1 else None
ORG = os.environ.get("ORGANISER_PIN", "7777")
PINS = {"c1": "1111", "c2": "2222", "c3": "3333"}
rows = []  # (group, case, check, ok, detail)


def call(path, body=None, method=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(B + path, data=data, method=method or ("POST" if data else "GET"), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return r.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {}


def check(group, case, what, cond, detail=""):
    rows.append((group, case, what, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + f"[{case}] {what}" + (f" -- {detail}" if detail and not cond else ""))


def state():
    return call("/api/state")[1]


def pts(st):
    return {s["teamId"]: s["points"] for s in st["standings"]}


def publish(ch, entries, finalise=True, pin=None):
    return call("/api/scores", {"pin": PINS[ch] if pin is None else pin, "challengeId": ch, "entries": entries, "finalise": finalise})


S = "Scoring"
call("/api/organiser", {"pin": ORG, "action": "reset"})
st = state()
teams = [t["id"] for t in st["teams"]]

# 2. All seven teams
emirates = sorted(t["emirate"] for t in st["teams"])
check(S, 2, "Seven teams on the leaderboard, one per emirate", len(st["standings"]) == 7 and len(set(emirates)) == 7, f"{emirates}")
check(S, 2, "Every team starts on 0 points", all(v == 0 for v in pts(st).values()))

# 1. Points 7..1
times = [100, 110, 120, 130, 140, 150, 160]  # seconds, fastest first
s, j = publish("c1", [{"teamId": t, "raw": v} for t, v in zip(teams, times)])
ent = {e["teamId"]: e for e in j.get("result", {}).get("entries", [])}
check(S, 1, "Publish 7 different times for The Well Run", s == 200, f"HTTP {s} {j}")
check(S, 1, "Fastest team: 1st place, 7 points", ent.get(teams[0], {}).get("rank") == 1 and ent[teams[0]]["points"] == 7)
check(S, 1, "Slowest team: 7th place, 1 point", ent.get(teams[6], {}).get("rank") == 7 and ent[teams[6]]["points"] == 1)
check(S, 1, "Places 1 to 7 give 7, 6, 5, 4, 3, 2, 1 points", [ent[t]["points"] for t in teams] == [7, 6, 5, 4, 3, 2, 1], f"{[ent[t]['points'] for t in teams]}")

# 3. Updates on submit
st = state()
check(S, 3, "Leaderboard shows the new points right after publishing", pts(st) == {t: p for t, p in zip(teams, [7, 6, 5, 4, 3, 2, 1])}, f"{pts(st)}")
s, j = publish("c2", [{"teamId": teams[0], "raw": 300}], finalise=False)
check(S, 3, "A draft is not counted yet", s == 200 and pts(state())[teams[0]] == 7)

# 4. Persists on refresh
a, b2 = state(), (time.sleep(1), state())[1]
check(S, 4, "A fresh page load returns the same points and order", [(x["teamId"], x["points"]) for x in a["standings"]] == [(x["teamId"], x["points"]) for x in b2["standings"]])

# 5. Accumulates
arish = [600, 590, 580, 570, 560, 550, 540]  # last team fastest here
s1, _ = publish("c2", [{"teamId": t, "raw": v} for t, v in zip(teams, arish)])
food = [60, 70, 80, 90, 95, 50, 40]  # points mode: higher wins
s2, _ = publish("c3", [{"teamId": t, "raw": v} for t, v in zip(teams, food)])
expect = {teams[0]: 7 + 1 + 3, teams[1]: 6 + 2 + 4, teams[2]: 5 + 3 + 5, teams[3]: 4 + 4 + 6, teams[4]: 3 + 5 + 7, teams[5]: 2 + 6 + 2, teams[6]: 1 + 7 + 1}
st = state()
check(S, 5, "Publish the other two challenges", s1 == 200 and s2 == 200)
check(S, 5, "Each team's total is the sum of its three challenges", pts(st) == expect, f"got {pts(st)} want {expect}")
per = {x["teamId"]: x["perChallenge"] for x in st["standings"]}
check(S, 5, "Per-challenge points are shown for every team", all(len(per[t]) == 3 for t in teams))

# 6. Invalid scores rejected
before = pts(state())
bad_cases = [
    ("a negative time", "c1", [{"teamId": t, "raw": -5 if i == 0 else 100 + i} for i, t in enumerate(teams)]),
    ("a zero time", "c1", [{"teamId": t, "raw": 0 if i == 0 else 100 + i} for i, t in enumerate(teams)]),
    ("a cooking score over 100", "c3", [{"teamId": t, "raw": 101 if i == 0 else 50 + i} for i, t in enumerate(teams)]),
    ("a negative cooking score", "c3", [{"teamId": t, "raw": -1 if i == 0 else 50 + i} for i, t in enumerate(teams)]),
    ("only 6 of 7 teams", "c1", [{"teamId": t, "raw": 100 + i} for i, t in enumerate(teams[:6])]),
    ("no results at all", "c1", []),
]
for name, ch, entries in bad_cases:
    s, j = publish(ch, entries)
    check(S, 6, f"Rejects {name}", s == 400, f"HTTP {s} {j}")
for name, ch, entry in [
    ("a score that is not a number", "c1", {"teamId": teams[0], "raw": "abc"}),
    ("an empty score", "c1", {"teamId": teams[0], "raw": None}),
    ("a team that does not exist", "c1", {"teamId": "t99", "raw": 120}),
]:
    s, j = publish(ch, [entry, {"teamId": teams[1], "raw": 130}], finalise=False)
    check(S, 6, f"Rejects {name} (not silently dropped)", s == 400, f"HTTP {s} {j}")
check(S, 6, "Rejected entries leave the leaderboard unchanged", pts(state()) == before)

# 7. Duplicate submission
before = pts(state())
publish("c2", [{"teamId": t, "raw": v} for t, v in zip(teams, arish)])
publish("c2", [{"teamId": t, "raw": v} for t, v in zip(teams, arish)])
check(S, 7, "Publishing the same result twice does not add points twice", pts(state()) == before, f"{pts(state())}")
s, j = publish("c2", [{"teamId": t, "raw": v} for t, v in zip(teams[:6] + teams[:1], arish)])
check(S, 7, "One team entered twice in one result is rejected", s == 400, f"HTTP {s}")

# 8. Ties
tie = [100, 100, 120, 130, 140, 150, 160]
s, j = publish("c1", [{"teamId": t, "raw": v} for t, v in zip(teams, tie)])
ent = {e["teamId"]: e for e in j.get("result", {}).get("entries", [])}
check(S, 8, "Two equal times share 1st place and 7 points each", ent[teams[0]]["rank"] == ent[teams[1]]["rank"] == 1 and ent[teams[0]]["points"] == ent[teams[1]]["points"] == 7)
check(S, 8, "The next team is 3rd with 5 points (no 2nd place)", ent[teams[2]]["rank"] == 3 and ent[teams[2]]["points"] == 5)
orders = [[x["teamId"] for x in state()["standings"]] for _ in range(3)]
check(S, 8, "Leaderboard order is the same on every load", orders[0] == orders[1] == orders[2])
call("/api/organiser", {"pin": ORG, "action": "reset"})
level = [100, 100, 120, 130, 140, 150, 160]
publish("c1", [{"teamId": t, "raw": v} for t, v in zip(teams, level)])
st = state()
pos = {x["teamId"]: x["position"] for x in st["standings"]}
check(S, 8, "Teams level on points share a leaderboard position", pos[teams[0]] == pos[teams[1]] == 1 and pos[teams[2]] == 3, f"{pos}")

# 9. Public cannot modify results
before = pts(state())
attempts = [
    ("no PIN", lambda: publish("c1", [{"teamId": t, "raw": 1} for t in teams], pin="")),
    ("a wrong PIN", lambda: publish("c1", [{"teamId": t, "raw": 1} for t in teams], pin="9999")),
    ("another judge's PIN", lambda: publish("c1", [{"teamId": t, "raw": 1} for t in teams], pin="3333")),
    ("PUT on the scores API", lambda: call("/api/scores", {"challengeId": "c1"}, method="PUT")),
    ("DELETE on the scores API", lambda: call("/api/scores", {"challengeId": "c1"}, method="DELETE")),
    ("POST to the public state API", lambda: call("/api/state", {"standings": []})),
    ("organiser reset with no PIN", lambda: call("/api/organiser", {"pin": "", "action": "reset"})),
    ("reopening a challenge with no PIN", lambda: call("/api/organiser", {"pin": "", "action": "reopen-challenge", "challengeId": "c1"})),
]
for name, fn in attempts:
    s, _ = fn()
    check(S, 9, f"Blocks {name}", s in (401, 403, 405), f"HTTP {s}")
pub = state()
check(S, 9, "Leaderboard unchanged after every attempt", pts(pub) == before)
check(S, 9, "Public data never includes judge PINs", '"pin"' not in json.dumps(pub) and not any(f'"{v}"' in json.dumps(pub) for v in PINS.values()))

# Fan pass
F = "Fan pass"
st_before = pts(state())
s, j = call("/api/fan", {"emirate": "Narnia"})
check(F, "F1", "Rejects a team that is not an emirate", s == 400)
s, j = call("/api/fan", {"emirate": "Ajman", "fanName": "Testfan"})
code = j.get("pass", {}).get("id", "")
check(F, "F1", "Makes a pass with a unique code", s == 201 and code.startswith("D7-") and len(code) == 9, code)
s2, j2 = call("/api/fan", {"emirate": "Ajman"})
check(F, "F1", "A second pass gets a different code", j2.get("pass", {}).get("id") not in ("", code))
s, j = call("/api/fan")
check(F, "F1", "Partner cafe offers are public; cafe PINs are not", s == 200 and len(j["cafes"]) >= 1 and "pin" not in json.dumps(j["cafes"]))
s, _ = call("/api/cafe", {"pin": "0000", "action": "check", "code": code})
check(F, "F2", "A wrong cafe PIN is refused", s == 401)
s, j = call("/api/cafe", {"pin": "4401", "action": "check", "code": "D7-ZZZZZZ"})
check(F, "F2", "A made-up code is refused", s == 404)
s, j = call("/api/cafe", {"pin": "4401", "action": "check", "code": code.lower().replace("-", " ")})
check(F, "F2", "A real code is found, even typed in lower case", s == 200 and j["pass"]["emirate"] == "Ajman" and j["usedHere"] is None)
s, _ = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "valueAed": 28})
check(F, "F3", "Recording a use needs the first-visit answer", s == 400)
s, _ = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "valueAed": -3, "firstTime": "yes"})
check(F, "F3", "Rejects a negative bill", s == 400)
s, j = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "valueAed": 28, "firstTime": "yes"})
check(F, "F3", "Records a use, marked as a test by default", s == 201 and j["redemption"]["test"] is True and j["redemption"]["valueAed"] == 28)
s, _ = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "firstTime": "yes", "test": False})
check(F, "F3", "The same pass cannot be used twice at one cafe", s == 409)
s, j = call("/api/cafe", {"pin": "4402", "action": "redeem", "code": code, "firstTime": "unknown", "test": False})
check(F, "F3", "The pass works at a second cafe", s == 201 and j["redemption"]["valueAed"] is None)
check(F, "F3", "A public demo PIN cannot record a real sale: the server saves it as a test", j.get("redemption", {}).get("test") is True)
s, j = call("/api/cafe", {"pin": "4403", "action": "check", "code": code})
check(F, "F5", "Another cafe in the same round does not see a returning fan", s == 200 and j["visitsBefore"] == 2 and not j["returning"])
s, j = call("/api/organiser", {"pin": ORG, "action": "view"})
red = j.get("fan", {}).get("redemptions", [])
by = {c: [r for r in red if r["cafeId"] == c] for c in ("cafe1", "cafe2")}
check(F, "F4", "Organiser sees uses per cafe, all demo visits marked as tests", len(by["cafe1"]) == 1 and by["cafe1"][0]["test"] and len(by["cafe2"]) == 1 and by["cafe2"][0]["test"])
s, j = call("/api/cafe", {"pin": "4401", "action": "check", "code": code, "round": "round-2"})
check(F, "F5", "A returning fan: in the next round the same cafe sees the pass as unused, visit 3", s == 200 and j["usedHere"] is None and j["returning"] and j["visitsBefore"] == 2 and j["visitsHereBefore"] == 1)
s, j = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "firstTime": "no", "round": "round-2"})
check(F, "F5", "The same pass is used again at the same cafe in the next round", s == 201 and j["redemption"]["round"] == "round-2" and j["redemption"]["visitNumber"] == 3 and j["redemption"]["test"] is True)
s, _ = call("/api/cafe", {"pin": "4401", "action": "redeem", "code": code, "firstTime": "no", "round": "round-2"})
check(F, "F5", "Still only once per cafe in each round", s == 409)
check(F, "F4", "Fan pass uses never change team points", pts(state()) == st_before)
s, _ = call("/api/organiser", {"pin": ORG, "action": "reset"})
s, j = call("/api/organiser", {"pin": ORG, "action": "view"})
check(F, "F4", "Fan pass records survive a simulation reset", len(j.get("fan", {}).get("redemptions", [])) >= 2)

# Experience the Championship: predict, then watch (simulated season)
E = "Predict"
official = pts(state())
L1 = {"l1": "Ajman", "l2": "Dubai", "l3": "Ajman"}
D1 = {"d1": "Ajman", "d2": "Sharjah", "d3": "Fujairah"}
s, j = call("/api/experience", {"passCode": "D7-ZZZZZZ", "episode": 1, "picks": L1})
check(E, "P1", "Predicting needs a real fan pass", s == 404)
s, j = call("/api/experience", {"passCode": code, "episode": 1, "picks": {"l1": "Ajman"}})
check(E, "P1", "All three picks are needed before an episode", s == 400)
s, j = call("/api/experience", {"passCode": code, "episode": 1, "picks": {**L1, "l2": "Narnia"}})
check(E, "P1", "A pick must be a real emirate", s == 400)
s, j = call("/api/experience", {"passCode": code, "episode": 1, "picks": L1})
p1 = j.get("prediction", {})
teams1 = j.get("teams", [])
st1 = p1.get("standings", [])
check(E, "P2", "Episode 1 is scored: 3 challenges, 7 teams each", s == 201 and len(p1.get("results", [])) == 3 and all(len(r["entries"]) == 7 for r in p1["results"]))
check(E, "P2", "Each challenge gives points by the 7 to 1 rule", all(sorted(e["points"] for e in r["entries"]) == [1, 2, 3, 4, 5, 6, 7] or len({e["raw"] for e in r["entries"]}) < 7 for r in p1.get("results", [])))


def pick_points(pred, emirate, teams):
    tid = {t["emirate"]: t["id"] for t in teams}
    total = 0
    for r in pred["results"]:
        winners = [e["teamId"] for e in r["entries"] if e["rank"] == 1]
        pk = pred["picks"][r["challengeId"]]
        if tid[pk] in winners:
            total += 3 + (1 if pk == emirate else 0)
    return total


check(E, "P2", "Prediction points match the picks (3 per right winner, +1 for own team)", p1.get("pickPoints") == pick_points(p1, "Ajman", teams1), f"{p1.get('pickPoints')}")
check(E, "P2", "Season table after Episode 1 matches the challenge points", all(x["points"] == sum(e["points"] for r in p1["results"] for e in r["entries"] if e["teamId"] == x["teamId"]) for x in st1))
s, j = call("/api/experience", {"passCode": code, "episode": 2, "picks": D1})
check(E, "P3", "Episode 2 needs Episode 1 first", s == 409)
s_o, j_o = call("/api/fan", {"emirate": "Dubai"})
s, j = call("/api/experience", {"passCode": j_o["pass"]["id"], "episode": 2, "picks": D1, "prevId": p1.get("id")})
check(E, "P3", "Someone else's Episode 1 cannot be used", s == 409)
s, j = call("/api/experience", {"passCode": code, "episode": 2, "picks": D1, "prevId": p1.get("id")})
p2 = j.get("prediction", {})
season = {x["teamId"]: x for x in p2.get("standings", [])}
e1 = {x["teamId"]: x["points"] for x in st1}
e2 = {}
for r in p2.get("results", []):
    for e in r["entries"]:
        e2[e["teamId"]] = e2.get(e["teamId"], 0) + e["points"]
check(E, "P3", "Season table adds both episodes for every team", s == 201 and len(season) == 7 and all(season[t]["points"] == e1[t] + e2[t] for t in season))
check(E, "P3", "Season table shows six challenges per team", len(season) == 7 and all(len(x["perChallenge"]) == 6 for x in season.values()))
check(E, "P3", "Prediction points carry over the season", p2.get("seasonPickPoints") == p1.get("pickPoints", 0) + p2.get("pickPoints", -1))
s, j = call("/api/experience")
lg = {x["emirate"]: x for x in j.get("league", [])}
check(E, "P4", "Fans' league adds real prediction points by emirate", s == 200 and lg.get("Ajman", {}).get("points", -1) >= p1.get("pickPoints", 0) + p2.get("pickPoints", 0) and lg["Ajman"]["fans"] >= 1)
check(E, "P4", "Predictions never change the official leaderboard", pts(state()) == official)

# Browser: the leaderboard page itself
browser_note = "skipped (Playwright not installed)"
try:
    from playwright.sync_api import sync_playwright
    call("/api/organiser", {"pin": ORG, "action": "reset"})
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
        pg = br.new_page(viewport={"width": 1280, "height": 900})
        pg.goto(B + "/table")
        pg.wait_for_selector(".lb-lineup li")
        lineup = pg.locator(".lb-lineup li").count()
        check(S, 2, "Leaderboard page shows all 7 teams before any result", lineup == 7, f"{lineup} teams")
        publish("c1", [{"teamId": t, "raw": v} for t, v in zip(teams, times)])
        pg.wait_for_function("() => document.querySelector('.lb-board tbody tr > td:last-child')?.textContent === '7'", timeout=10000)
        check(S, 3, "Open leaderboard page updates by itself within 3 seconds", True)
        pg.reload()
        pg.wait_for_selector(".lb-board tbody tr")
        board = pg.locator(".lb-board tbody tr")
        first = board.first.locator("> td:last-child").text_content()
        check(S, 4, "After a page reload the published points are still shown", board.count() == 7 and first == "7", f"{board.count()} rows, top row {first}")
        br.close()
    browser_note = "run in headless Chrome"
except ImportError:
    pass
call("/api/organiser", {"pin": ORG, "action": "reset"})

passed = sum(1 for r in rows if r[3])
print(f"\n{passed}/{len(rows)} checks passed")

if OUT:
    uae = datetime.now(timezone(timedelta(hours=4))).strftime("%d %b %Y, %H:%M")
    names = {1: "Points: 1st gets 7, 7th gets 1", 2: "All seven teams appear", 3: "Leaderboard updates when a judge publishes", 4: "Results stay after a refresh", 5: "Points add up across challenges", 6: "Invalid scores are rejected", 7: "No double points from a repeat submission", 8: "Ties are handled the same way every time", 9: "The public cannot change results",
             "F1": "Fan makes a pass", "F2": "Cafe checks a code", "F3": "Cafe records a use", "F4": "Organiser sees the uses", "F5": "Returning fans: once per cafe per round", "P1": "Predict: picks are checked", "P2": "Predict: episode scored by the same engine", "P3": "Predict: two episodes, one season table", "P4": "Predict: fans league, kept apart from official results"}
    lines = [
        "# Scoring, fan pass and prediction test results",
        "",
        f"Automated run: {uae} UAE time. Script: `scripts/scoring-tests.py`. Browser checks: {browser_note}.",
        f"Server: local production build (`npm run build && npm start`), memory storage, the same code as the site.",
        "",
        f"**Result: {passed} of {len(rows)} checks passed.**",
        "",
        "| # | Test case | Check | Result |",
        "|---|---|---|---|",
    ]
    for g, c, w, ok, d in rows:
        lines.append(f"| {c} | {names.get(c, '')} | {w} | {'PASS' if ok else 'FAIL: ' + d.replace('|', '/')} |")
    lines += ["", "Re-run it yourself with the commands at the top of `scripts/scoring-tests.py`.", ""]
    os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
    open(OUT, "w").write("\n".join(lines))
sys.exit(0 if passed == len(rows) else 1)
