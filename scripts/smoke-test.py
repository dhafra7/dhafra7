# Smoke test for Dhafra7 working core. Run against a fresh server:
#   BASE_URL=http://localhost:3000 python3 scripts/smoke-test.py
# It registers a team, scores all three challenges, runs a youth through the
# crew flow, saves feedback and a team application, and finally RESETS the simulation.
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
s,j=call("/api/teams",{"emirate":"Sharjah","name":"Sharjah Sands","captainName":"Tester A","captainContact":"05x","members":["M1","M2"]}); check(s==201 and j["team"]["placeholder"]==False, "register claims Sharjah placeholder")
s,j=call("/api/teams",{"emirate":"Sharjah","name":"Another","captainName":"X","captainContact":"y","members":[]}); check(s==409, "second registration for Sharjah rejected")
s,j=call("/api/judge",{"pin":"0000"}); check(s==401, "wrong judge pin rejected")
s,j=call("/api/judge",{"pin":"1111"}); check(s==200 and [c["id"] for c in j["challenges"]]==["c1"], "timing marshal sees only C1")
teams=[t["id"] for t in j["teams"]]
s,j=call("/api/scores",{"pin":"1111","challengeId":"c2","entries":[],"finalise":False}); check(s==403, "judge cannot score another challenge")
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":teams[0],"raw":150.2},{"teamId":teams[1],"raw":140.0}],"finalise":False}); check(s==200 and j["status"]=="live", "provisional save with 2 teams")
s,j=call("/api/state"); check(all(x["points"]==0 for x in j["standings"]), "provisional results do not count on table")
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":teams[0],"raw":150.2},{"teamId":teams[1],"raw":140.0}],"finalise":True}); check(s==400, "publish blocked until all 7 teams have a result")
times=[150.2,140.0,161.5,140.0,170.0,155.3,180.1]
s,j=call("/api/scores",{"pin":"1111","challengeId":"c1","entries":[{"teamId":t,"raw":v} for t,v in zip(teams,times)],"finalise":True}); check(s==200 and j["status"]=="final", "C1 published")
ent={e["teamId"]:e for e in j["result"]["entries"]}
check(ent[teams[1]]["rank"]==1 and ent[teams[3]]["rank"]==1 and ent[teams[1]]["points"]==7 and ent[teams[0]]["rank"]==3 and ent[teams[0]]["points"]==5, "tie handling: two firsts share 7 pts, next is 3rd with 5")
s,j=call("/api/scores",{"pin":"2222","challengeId":"c2","entries":[{"teamId":t,"raw":600+i*10} for i,t in enumerate(teams)],"finalise":True}); check(s==200, "C2 published")
s,j=call("/api/scores",{"pin":"3333","challengeId":"c3","entries":[{"teamId":t,"raw":60+i*5} for i,t in enumerate(teams)],"finalise":True}); check(s==200, "C3 published (points mode)")
s,j=call("/api/state"); top=j["standings"][0]; check(top["teamId"]==teams[1] and top["points"]==7+6+2, "season table leader correct (Dubai 15 pts)")
print("   table:", [(x["emirate"],x["points"]) for x in j["standings"]])
# crew
s,j=call("/api/crew/apply",{"name":"Tester B","age":19,"town":"Madinat Zayed","contact":"05y","rolesWanted":["Usher","Souq staff"],"languages":"Arabic, English"}); check(s==201, "crew application accepted"); code=j["applicant"]["id"]; print("   code",code)
s,j=call("/api/crew/apply",{"name":"Kid","age":12,"town":"Liwa (Mezaira'a)","contact":"x","rolesWanted":["Usher"]}); check(s==400, "under-16 rejected")
s,j=call("/api/crew/shifts",{"code":code,"shiftId":"s1"}); check(s==403, "booking blocked before module")
s,j=call("/api/crew/quiz",{"code":code,"answers":[0,0,0,0,0]}); check(s==200 and not j["passed"], "failing quiz reported")
s,j=call("/api/crew/quiz",{"code":code,"answers":[2,1,2,1,1]}); check(s==200 and j["passed"] and j["certificateCode"], "passing quiz certifies"); 
s,j=call("/api/crew/shifts",{"code":code,"shiftId":"s1"}); check(s==201, "shift booked")
s,j=call("/api/crew/shifts"); check([x for x in j["shifts"] if x["id"]=="s1"][0]["booked"]==1 and "checkinCode" not in j["shifts"][0], "shift list shows booking, hides check-in code")
s,j=call("/api/crew/checkin",{"code":code,"shiftId":"s1","checkinCode":"WRONG"}); check(s==401, "wrong check-in code rejected")
s,j=call("/api/crew/checkin",{"code":code,"shiftId":"s1","checkinCode":"gate18"}); check(s==200 and j["entry"]["checkedInAt"], "check-in works (case-insensitive)")
s,j=call(f"/api/crew/me?code={code}"); check(j["applicant"]["status"]=="checked-in" and j["totals"]["payAed"]==160 and j["totals"]["hoursWorked"]==4, "pay record: 4 h x AED 40 = 160")
s,j=call("/api/feedback",{"testerRole":"student","script":"B","completed":"yes","minutes":6,"confusing":"nothing","wouldUse":"yes","missing":"","quote":"nice"}); check(s==201, "feedback saved")
# team applications
app={"emirate":"Ajman","name":"Tester C","whatsapp":"050 123 4567","email":"","adult":True,"consent":True,"challenge":"stars","from":"survey"}
s,j=call("/api/join",app); check(s==201 and j["counts"]["Ajman"]==1 and j["total"]==1, "application saved and counted")
s,j=call("/api/join",{**app,"emirate":"Dubai","whatsapp":"+971501234567"}); check(s==200 and j["total"]==1 and j["counts"]["Dubai"]==1, "same number applying again updates the one record")
s,j=call("/api/join",{**app,"whatsapp":"","email":""}); check(s==400, "application without contact rejected")
s,j=call("/api/join",{**app,"whatsapp":"0509999999","website":"x"}); check(s==400, "honeypot rejected")
s,j=call("/api/join"); check(j["total"]==1 and "name" not in json.dumps(j), "public counts carry no names")
s,j=call("/api/organiser",{"pin":"1","action":"view"}); check(s==401, "organiser wrong pin")
s,j=call("/api/organiser",{"pin":"7777","action":"view"}); check(s==200 and len(j["applicants"])==1 and len(j["feedback"])==1 and j["shifts"][0]["checkinCode"], "organiser book shows applicants, feedback, check-in codes")
check(j["applications"][0]["name"]=="Tester C" and j["applications"][0]["from"]=="survey", "organiser book shows team applications")
s,j=call("/api/organiser",{"pin":"7777","action":"reopen-challenge","challengeId":"c1"}); check([c for c in j["challenges"] if c["id"]=="c1"][0]["status"]=="live", "organiser reopens challenge")
s,j=call("/api/organiser",{"pin":"7777","action":"reset"}); check(len(j["applicants"])==0 and all(t["placeholder"] for t in j["teams"]), "reset restores simulation")
for p in ["/","/table","/overlay","/register","/judge","/crew","/crew/learn","/crew/shifts","/crew/me","/organiser","/feedback","/join"]:
    with urllib.request.urlopen(B+p) as r: check(r.status==200, f"page {p} renders")
print("ALL PASS")
