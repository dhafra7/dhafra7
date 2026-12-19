# Smoke test for Dhafra7 working core. Run against a fresh server:
#   BASE_URL=http://localhost:3000 python3 scripts/smoke-test.py
# It scores all three challenges, runs a youth through the crew application and course,
# saves feedback, runs team applications through selection to an announced squad,
# and finally RESETS the simulation (team applications are kept, so ids are unique per run).
import json, urllib.request, sys
import os
B=os.environ.get("BASE_URL","http://localhost:3000")
def call(path, body=None, method=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(B+path, data=data, method=method or ("POST" if data else "GET"), headers={"Content-Type":"application/json"})
    try:
        with urllib.request.urlopen(req) as r: return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read())
def check(cond, msg):
    print(("PASS " if cond else "FAIL ")+msg)
    if not cond: sys.exit(1)

s,j=call("/api/state"); check(s==200 and len(j["teams"])==7 and j["round"]["isSimulation"], "state: 7 placeholder teams, simulated round")
s,j=call("/api/teams",{"emirate":"Sharjah","name":"Sharjah Sands","captainName":"Tester A","captainContact":"05x","members":["M1","M2"]}); check(s==410, "direct team claiming is closed (selection instead)")
s,j=call("/api/judge",{"pin":"0000"}); check(s==401, "wrong judge pin rejected")
s,j=call("/api/judge",{"pin":"\u0661\u0661\u0661\u0661"}); check(s==200, "judge PIN typed in Arabic-Indic digits accepted")
s,j=call("/api/judge",{"pin":"1111"}); check(s==200 and [c["id"] for c in j["challenges"]]==["c1"], "timing marshal sees only C1")
teams=[t["id"] for t in j["teams"]]
s,j=call("/api/scores",{"pin":"1111","challengeId":"c2","entries":[],"finalise":False}); check(s==403, "judge cannot score another challenge")
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":teams[0],"raw":150.2},{"teamId":teams[1],"raw":140.0}],"finalise":False}); check(s==200 and j["status"]=="live", "draft save with 2 teams")
s,j=call("/api/state"); check(all(x["points"]==0 for x in j["standings"]), "draft results do not count on table")
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":teams[0],"raw":150.2},{"teamId":teams[1],"raw":140.0}],"finalise":True}); check(s==400, "publish blocked until all 7 teams have a result")
times=[150.2,140.0,161.5,140.0,170.0,155.3,180.1]
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":t,"raw":v} for t,v in zip(teams[:6]+teams[:1],times)],"finalise":True}); check(s==400, "publish blocked when one team is entered twice")
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":t,"raw":v} for t,v in zip(teams,times)],"finalise":True}); check(s==200 and j["status"]=="final", "C1 published")
ent={e["teamId"]:e for e in j["result"]["entries"]}
check(ent[teams[1]]["rank"]==1 and ent[teams[3]]["rank"]==1 and ent[teams[1]]["points"]==7 and ent[teams[0]]["rank"]==3 and ent[teams[0]]["points"]==5, "tie handling: two firsts share 7 pts, next is 3rd with 5")
s,j=call("/api/state"); pos={x["teamId"]:x["position"] for x in j["standings"]}; check(pos[teams[1]]==pos[teams[3]]==1 and pos[teams[0]]==3, "season table: level teams share a position")
s,j=call("/api/scores",{"pin":"2222","challengeId":"c2","entries":[{"teamId":t,"raw":600+i*10} for i,t in enumerate(teams)],"finalise":True}); check(s==200, "C2 published")
s,j=call("/api/scores",{"pin":"3333","challengeId":"c3","entries":[{"teamId":t,"raw":60+i*5} for i,t in enumerate(teams)],"finalise":True}); check(s==200, "C3 published (points mode)")
s,j=call("/api/state"); top=j["standings"][0]; check(top["teamId"]==teams[1] and top["points"]==7+6+2, "season table leader correct (Dubai 15 pts)")
print("   table:", [(x["emirate"],x["points"]) for x in j["standings"]])
# crew
crew={"name":"Tester B","age":19,"town":"Madinat Zayed","contact":"0501234500","rolesWanted":["Usher","Souq staff"],"languages":"Arabic, English","occupation":"University student","experience":["Volunteered at an event"],"days":["Friday","Saturday"],"why":"I want to help visitors enjoy Liwa."}
s,j=call("/api/crew/apply",crew); check(s==201, "crew application accepted"); code=j["applicant"]["id"]; print("   code",code)
s,j=call("/api/crew/apply",{**crew,"contact":"a"}); check(s==400, "crew contact must be a phone or email")
s,j=call("/api/crew/apply",{**crew,"name":"Kid","age":12}); check(s==400, "under-16 rejected")
s,j=call("/api/crew/apply",{**crew,"town":"Other"}); check(s==400, "crew town 'Other' needs a name written")
s,j=call("/api/crew/apply",{**crew,"town":"Other","townOther":"Abu Dhabi","languages":["Arabic","Other"],"languagesOther":"Swahili"}); check(s==201 and j["applicant"]["town"]=="Other: Abu Dhabi" and "Swahili" in j["applicant"]["languages"], "crew 'Other' answers keep what was written")
s,j=call("/api/crew/apply",{**crew,"languages":[]}); check(s==400, "crew needs at least one language")
s,j=call("/api/crew/apply",{**crew,"name":"Teen","age":16}); check(s==400, "under-18 without guardian consent rejected")
s,j=call("/api/crew/apply",{**crew,"name":"Teen","age":16,"guardianName":"Parent","guardianContact":"0501234501","guardianConsent":True}); check(s==201 and j["applicant"]["guardianName"]=="Parent" and j["applicant"]["guardianContact"]=="on file", "under-18 with guardian consent accepted, guardian contact masked")
s,j=call("/api/crew/shifts"); check(j["testRound"], "shift list says the round is a test round")
s,j=call("/api/crew/shifts",{"code":code,"shiftId":"s1"}); check(s==201, "test round: booking works before the course")
s,j=call("/api/crew/shifts",{"code":code,"shiftId":"s1","cancel":True}); s,j=call(f"/api/crew/me?code={code}"); check(j["applicant"]["status"]=="applied" and not j["roster"], "cancelling that booking leaves an uncertified applicant")
s,j=call("/api/crew/quiz",{"code":code,"lessonId":"basics","answers":[0,0,0]}); check(s==200 and not j["passed"], "failing mini test reported")
for lid,ans in [("basics",[2,1,1]),("visitors",[2,0,1]),("safety",[1,1,1])]:
    s,j=call("/api/crew/quiz",{"code":code,"lessonId":lid,"answers":ans}); check(s==200 and j["passed"] and not j["certificateCode"], f"lesson {lid} passed, not yet certified")
s,j=call("/api/crew/quiz",{"code":code,"lessonId":"respect","answers":[1,1,1]}); check(s==200 and j["passed"] and j["corePassed"]==4 and j["certificateCode"], "four core lessons certify")
# A real round keeps the course first; the seed has only a test round, so check the rule itself.
import subprocess
rule='import("./lib/module.ts").then(({courseBlocksBooking:f})=>console.log(JSON.stringify([f({status:"applied"},"Usher",false),f({status:"certified",lessons:{}},"Usher",false),f({status:"certified",lessons:{usher:{passed:true}}},"Usher",false),f({status:"applied"},"Usher",true)])))'
r=json.loads(subprocess.run(["node","--no-warnings","-e",rule],capture_output=True,text=True,cwd=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..")).stdout)
check(r[0] and "core lessons" in r[0] and r[1] and "lesson" in r[1] and r[2] is None and r[3] is None, "real round: refused before the core and role lessons, allowed after; test round: allowed")
s,j=call("/api/crew/quiz",{"code":code,"lessonId":"usher","answers":[0,1]}); check(s==200 and j["passed"], "usher role lesson passed")
s,j=call("/api/crew/shifts",{"code":code,"shiftId":"s1"}); check(s==201, "shift booked")
s,j=call("/api/crew/shifts"); check([x for x in j["shifts"] if x["id"]=="s1"][0]["booked"]==1 and "checkinCode" not in j["shifts"][0], "shift list shows booking, hides check-in code")
s,j=call("/api/crew/checkin",{"code":code,"shiftId":"s1","checkinCode":"WRONG"}); check(s==401, "wrong check-in code rejected")
s,j=call("/api/crew/checkin",{"code":code,"shiftId":"s1","checkinCode":"gate18"}); check(s==200 and j["entry"]["checkedInAt"], "check-in works (case-insensitive)")
s,j=call(f"/api/crew/me?code={code}"); check(j["applicant"]["status"]=="checked-in" and j["totals"]["payAed"]==240 and j["totals"]["hoursWorked"]==4, "pay record: 4 h x AED 60 = 240")
s1,_=call("/api/crew/shifts",{"code":code,"shiftId":"s2"}); s2,_=call("/api/crew/shifts",{"code":code,"shiftId":"s6"}); check(s1==409 and s2==201, "a shift overlapping one already booked is refused, a separate one is booked")
s,j=call("/api/crew/apply",{**crew,"name":"Teen","age":17,"guardianName":"Parent","guardianContact":"0501234501","guardianConsent":True}); teen=j["applicant"]["id"]
for lid,ans in [("basics",[2,1,1]),("visitors",[2,0,1]),("safety",[1,1,1]),("respect",[1,1,1]),("usher",[0,1])]: call("/api/crew/quiz",{"code":teen,"lessonId":lid,"answers":ans})
s1,_=call("/api/crew/shifts",{"code":teen,"shiftId":"s6"}); s2,_=call("/api/crew/shifts",{"code":teen,"shiftId":"s1"}); check(s1==403 and s2==201, "under 18: a shift ending after 20:00 is refused, an earlier one is booked")
s,j=call("/api/feedback",{"testerRole":"student","script":"C","completed":"yes","minutes":6,"confusing":"nothing","wouldUse":"yes","missing":"","quote":"nice","quoteOk":True,"ease":4,"excitement":5,"wouldTravel":"maybe","dhafraLink":"neither"}); check(s==201 and j["feedback"]["ease"]==4 and j["feedback"]["wouldTravel"]=="maybe" and j["feedback"]["quoteOk"], "feedback saved with ratings")
wrong_types=[("/api/crew/apply",{"name":{"x":1},"contact":5}),("/api/crew/checkin",{"code":5,"shiftId":["s1"],"checkinCode":7}),("/api/crew/shifts",{"code":5,"shiftId":"s1"}),("/api/crew/quiz",{"code":5,"lessonId":"basics","answers":"abc"}),("/api/feedback",{"testerRole":{"a":1},"confusing":5}),("/api/scores",{"pin":1111,"challengeId":"c1","entries":[{"teamId":"t1","raw":{"a":1}}]}),("/api/cafe",{"pin":["4401"],"action":"check","code":5}),("/api/join",{"emirate":"Ajman","name":["x"],"whatsapp":5}),("/api/experience",[1,2])]
codes=[call(p,b)[0] for p,b in wrong_types]; check(all(400<=c<500 for c in codes), f"wrong-typed fields get a 4xx, never a server error {codes}")
# team applications and selection (ids are unique per run because applications survive a reset)
import random
run=str(random.randint(100000,999999))
base={"emirate":"Ajman","name":"Tester C","whatsapp":"050"+run+"1","email":"","adult":True,"consent":True,"challenge":"stars","from":"survey","age":24,"town":"Al Ain","strengths":["endurance","desert"],"fitness":"regular","availability":"all","about":"I run every week and grew up camping in the desert.","gender":"female"}
s,j=call("/api/join"); before=j["total"]; beforeAj=j["counts"]["Ajman"]
s,j=call("/api/join",base); check(s==201 and j["counts"]["Ajman"]==beforeAj+1 and j["total"]==before+1 and j["id"].startswith("JOIN"), "application saved and counted"); first=j["id"]
s,j=call("/api/join",{**base,"emirate":"Ajman","whatsapp":"+97150"+run+"1"}); check(s==200 and j["total"]==before+1 and j["id"]==first, "same number applying again updates the one record")
s,j=call("/api/join",{**base,"whatsapp":"","email":""}); check(s==400, "application without contact rejected")
s,j=call("/api/join",{**base,"about":"short"}); check(s==400 and j["code"]=="about", "application without enough detail rejected")
s,j=call("/api/join",{**base,"whatsapp":"0509999999","website":"x"}); check(s==400, "honeypot rejected")
s,j=call("/api/join"); check("name" not in json.dumps(j), "public counts carry no names")
for fake in ["0301234567","12345678","050123456"]:
    s,j=call("/api/join",{**base,"whatsapp":fake}); check(s==400 and j["code"]=="whatsapp", f"number {fake} that is not a UAE mobile rejected")
s,j=call("/api/join",{**base,"whatsapp":"0501234567","about":"short"}); check(s==400 and j["code"]=="about", "any 05 + 8 digits passes the WhatsApp check")
s,j=call("/api/join",{**base,"strengths":["other"]}); check(s==400 and j["code"]=="strengthOther", "'Other' strength needs a description")
s,j=call("/api/join",{**base,"gender":""}); check(s==400 and j["code"]=="gender", "application without gender rejected")
import base64
pdf=base64.b64encode(b"%PDF-1.4 smoke test certificate").decode()
s,j=call("/api/join",{**base,"docs":[{"name":"x.exe","type":"application/x-msdownload","data":pdf}]}); check(s==400 and j["code"]=="docs", "wrong file type rejected")
s,j=call("/api/join",{**base,"docs":[{"name":"big.pdf","type":"application/pdf","data":base64.b64encode(b"0"*1_100_000).decode()}]}); check(s==400 and j["code"]=="docSize", "oversized file rejected")
s,j=call("/api/join",{**base,"docLink":"https://www.strava.com/athletes/1","docs":[{"name":"certificate.pdf","type":"application/pdf","data":pdf}]}); check(s==200 and j["id"]==first, "supporting document and link saved")
s,j=call("/api/organiser",{"pin":"7777","action":"view"}); mine=[a for a in j["applications"] if a["id"]==first][0]
check(len(mine["docs"])==1 and mine["docLink"].startswith("https://") and "data" not in mine["docs"][0], "organiser sees the document list without file data")
s,j=call("/api/organiser",{"pin":"7777","action":"doc","docId":mine["docs"][0]["id"]}); check(s==200 and j["data"]==pdf, "organiser can open the document")
s,j=call("/api/organiser",{"pin":"0001","action":"doc","docId":mine["docs"][0]["id"]}); check(s==401, "documents need the organiser PIN")
s,j=call("/api/organiser",{"pin":"0000","action":"doc","docId":mine["docs"][0]["id"]}); check(s==403, "the look-only demo PIN cannot open documents")
s,j=call("/api/organiser",{"pin":"0000","action":"reset"}); check(s==403, "the look-only demo PIN cannot reset")
s,j=call("/api/organiser",{"pin":"0000","action":"view"}); demo=[a for a in j["applications"] if a["id"]==first][0]
check(s==200 and j.get("demo") and (demo["whatsapp"] or demo["email"]) == "(hidden)" and demo["name"].startswith("Applicant ") and demo["docLink"]=="(hidden)", "the demo PIN sees the book with contacts hidden")
s,j=call(f"/api/join/status?id={first}&contact=050{run}1"); check(s==200 and j["status"]=="applied", "applicant can check status")
s,j=call(f"/api/join/status?id={first}&contact=0500000000"); check(s==404, "status hidden without the right contact")
ids=[first]
for k in range(2,5):
    s,j=call("/api/join",{**base,"emirate":"Ajman","name":f"Tester {k}","whatsapp":f"050{run}{k}"}); ids.append(j["id"])
P={"pin":"7777"}
s,j=call("/api/organiser",{**P,"action":"view"})
for x in j["applications"]:  # clear earlier runs' Ajman picks so this run starts clean
    if x["emirate"]=="Ajman" and x.get("status") in ("selected","shortlisted"): call("/api/organiser",{**P,"action":"set-status","applicationId":x["id"],"status":"applied"})
s,j=call("/api/organiser",{**P,"action":"set-status","applicationId":ids[0],"status":"shortlisted"}); check(s==200, "organiser shortlists")
for i in ids[:3]: call("/api/organiser",{**P,"action":"set-status","applicationId":i,"status":"selected"})
s,j=call("/api/organiser",{**P,"action":"announce-squad","emirate":"Ajman","teamName":"Ajman Falcons"}); check(s==409, "squad needs a captain")
s,j=call("/api/organiser",{**P,"action":"set-captain","applicationId":ids[3]}); check(s==409, "only a selected person can be captain")
s,j=call("/api/organiser",{**P,"action":"set-captain","applicationId":ids[1]}); check(s==200, "captain chosen")
s,j=call("/api/organiser",{**P,"action":"announce-squad","emirate":"Ajman","teamName":"Ajman Falcons"}); t2=[x for x in j["teams"] if x["emirate"]=="Ajman"][0]; check(s==200 and not t2["placeholder"] and t2["captainName"]=="Tester 2" and len(t2["members"])==2, "squad announced with captain and members")
s,j=call(f"/api/join/status?id={ids[1]}&contact=050{run}2"); check(j["status"]=="selected" and j["captain"] and j["teamName"]=="Ajman Falcons", "selected captain sees the announced squad")
s,j=call("/api/contact",{"name":"Tester","contact":"tester@example.com","topic":"Selling at the souq","message":"Can I bring my dates to Round 1?"}); check(s==201, "contact message sent")
s,j=call("/api/contact",{"name":"Tester","contact":"nope","topic":"Youth crew","message":"Hello there friends"}); check(s==400, "contact without a way to reply rejected")
s,j=call("/api/contact",{"name":"Tester","contact":"0501112233","topic":"Other","message":"Hello there friends"}); check(s==400, "contact 'Other' needs the topic written")
s,j=call("/api/organiser",{"pin":"1","action":"view"}); check(s==401, "organiser wrong pin")
s,j=call("/api/organiser",{"pin":"7777","action":"view"}); check(any(m["topic"]=="Selling at the souq" for m in j["messages"]), "organiser sees contact messages")
s,j=call("/api/organiser",{"pin":"7777","action":"view"}); check(s==200 and len(j["applicants"])==4 and len(j["feedback"])==1 and j["shifts"][0]["checkinCode"], "organiser book shows applicants, feedback, check-in codes")
check(any(a["id"]==first and a["from"]=="survey" and a["town"]=="Al Ain" for a in j["applications"]), "organiser book shows team applications with details")
s,j=call("/api/organiser",{"pin":"7777","action":"reopen-challenge","challengeId":"c1"}); check([c for c in j["challenges"] if c["id"]=="c1"][0]["status"]=="live", "organiser reopens challenge")
s,j=call("/api/organiser",{"pin":"7777","action":"reset"}); check(len(j["applicants"])==0 and all(t["placeholder"] for t in j["teams"]), "reset restores simulation")
for p in ["/","/table","/overlay","/register","/judge","/crew","/crew/learn","/crew/shifts","/crew/me","/organiser","/feedback","/join","/join/status","/season","/visit","/about","/contact"]:
    with urllib.request.urlopen(B+p) as r: check(r.status==200, f"page {p} renders")
print("ALL PASS")
