#!/usr/bin/env python3
"""Backend verification for the redesigned surfaces (run under dev-serve.sh)."""
import json
import sys
import urllib.request
import urllib.error

BASE = "http://localhost:3000"
COOKIE = None


def req(method, path, body=None, auth=False):
    global COOKIE
    r = urllib.request.Request(BASE + path, method=method)
    r.add_header("Content-Type", "application/json")
    if auth and COOKIE:
        r.add_header("Cookie", COOKIE)
    data = json.dumps(body).encode() if body is not None else None
    try:
        with urllib.request.urlopen(r, data, timeout=30) as resp:
            set_cookie = resp.headers.get("Set-Cookie")
            if set_cookie:
                COOKIE = set_cookie.split(";")[0]
            payload = json.loads(resp.read().decode())
            return resp.status, payload
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode())
        except Exception:
            return e.code, {"raw": True}


def check(label, cond, detail=""):
    print(f"  [{'PASS' if cond else 'FAIL'}] {label}" + (f" — {detail}" if detail and not cond else ""))
    return cond


fails = 0

# 1) catalog (anon)
code, d = req("GET", "/api/assessments/catalog")
print("== /api/assessments/catalog (anon) ==")
fails += not check("200", code == 200, str(code))
data = d.get("data", {})
courses = data.get("courses", [])
kinds = {}
for c in courses:
    for a in c["assessments"]:
        k = a["kind"] + ("+timed" if a["timeLimitMinutes"] else "")
        kinds[k] = kinds.get(k, 0) + 1
print("   courses:", [c["slug"] for c in courses])
print("   quiz kinds:", kinds)
print("   coding challenges:", sum(len(c["codingChallenges"]) for c in courses))
fails += not check("has timed finals", any("+timed" in k and "FINAL" in k for k in kinds))
fails += not check("has FINAL_EXAM", any("FINAL_EXAM" in k for k in kinds))

# 2) login
code, d = req("POST", "/api/auth/login", {"email": "student@dataverse.academy", "password": "Student123!"})
print("== login ==")
fails += not check("200", code == 200, str(code) + str(d)[:200])
print("   user:", d.get("data", {}).get("user", {}).get("name"))

# 3) dashboard (authed)
code, d = req("GET", "/api/analytics/dashboard", auth=True)
print("== /api/analytics/dashboard ==")
fails += not check("200", code == 200, str(code) + str(d)[:300])
dd = d.get("data", {})
print("   weekly days:", len(dd.get("weeklyActivity", [])), "| today:", dd.get("today"), "| dayStreak:", dd.get("dayStreak"))
print("   skills:", [(s["subject"], s["score"]) for s in dd.get("skills", [])])
print("   revision:", [(r["lessonTitle"][:32], r["score"]) for r in dd.get("revision", [])])
print("   continueLearning:", [(c["courseTitle"][:22], c["lessonTitle"][:26]) for c in dd.get("continueLearning", [])])
print("   activity:", len(dd.get("activity", [])), "entries;", [a["title"] for a in dd.get("activity", [])[:3]])
fails += not check("7 weekly days", len(dd.get("weeklyActivity", [])) == 7)
fails += not check("activity feed present", len(dd.get("activity", [])) > 0)

# 4) enrollments POST (self-enroll in statistics-essentials)
code, courses2 = req("GET", "/api/courses?pageSize=50", auth=True)
# find statistics course id via catalog
stats_course = next((c for c in courses if c["slug"] == "statistics-essentials"), None)
if stats_course:
    already = any(e.get("courseId") == stats_course["id"] for e in [])
    code, d = req("POST", "/api/enrollments", {"courseId": stats_course["id"]}, auth=True)
    print("== POST /api/enrollments ==")
    print("   ->", code, str(d)[:160])
    if code == 409 or (d.get("error", {}).get("code") == "CONFLICT"):
        print("   (already enrolled — acceptable)")

# 5) me (overview)
code, d = req("GET", "/api/me", auth=True)
print("== /api/me ==")
fails += not check("200", code == 200, str(code))
ov = d.get("data", {}).get("overview") or {}
print("   xp:", ov.get("xp"), "| lessons:", ov.get("lessonsCompleted"), "| avg quiz:", ov.get("quizAvgScore"))

# 6) quiz attempt flow on the timed statistics checkpoint
code, d = req("GET", "/api/quizzes?pageSize=50", auth=True)
quiz_list = (d.get("data") or [])
timed = next((q for q in quiz_list if "Timed Checkpoint: Distributions" in q.get("title", "")), None)
print("== timed quiz round-trip ==")
if not timed:
    print("   [WARN] timed quiz not in /api/quizzes list (kind filter?) — trying catalog id")
if timed:
    qid = timed["id"]
    code, att = req("POST", f"/api/quizzes/{qid}/attempts", auth=True)
    print("   start attempt ->", code)
    if code == 201:
        aid = att["data"]["id"]
        code, qs = req("GET", f"/api/assessment-attempts/{aid}", auth=True)
        questions = qs.get("data", {}).get("questions", [])
        print("   questions fetched:", len(questions), "kinds:", [q["kind"] for q in questions])
        answers = []
        for q in questions:
            if q["kind"] in ("MCQ", "MULTI_SELECT", "TRUE_FALSE"):
                answers.append({"questionId": q["id"], "selectedOptionIds": []})
            else:
                answers.append({"questionId": q["id"], "text": "6"})  # deliberately wrong-ish
        code, sub = req("POST", f"/api/assessment-attempts/{aid}/submit", {"answers": answers}, auth=True)
        print("   submit ->", code, "| grade:", sub.get("data", {}).get("grade", {}).get("score"))
        fails += not check("attempt graded", code in (200, 201) and sub.get("data", {}).get("grade", {}).get("score") is not None)

# 7) SSE streaming endpoint
code, convs = req("POST", "/api/ai/conversations", {"title": "stream test"}, auth=True)
print("== SSE stream endpoint ==")
if code == 201:
    cid = convs["data"]["id"]
    r = urllib.request.Request(f"{BASE}/api/ai/conversations/{cid}/stream", method="POST")
    r.add_header("Content-Type", "application/json")
    r.add_header("Cookie", COOKIE)
    body = json.dumps({"content": "In one sentence: what is a DataFrame?"}).encode()
    try:
        with urllib.request.urlopen(r, body, timeout=90) as resp:
            ctype = resp.headers.get("Content-Type", "")
            raw = resp.read().decode()
            print("   content-type:", ctype, "| bytes:", len(raw))
            deltas = raw.count("event: delta")
            done = "event: done" in raw
            print("   delta events:", deltas, "| done event:", done)
            print("   sample:", raw[:160].replace("\n", "\\n"))
            fails += not check("SSE stream works", "text/event-stream" in ctype and deltas >= 1 and done)
    except urllib.error.HTTPError as e:
        print("   HTTP", e.code, e.read().decode()[:300])
        fails += 1
else:
    print("   conversation create failed:", code, str(convs)[:200])
    fails += 1

print()
print("FAILURES:", fails)
sys.exit(1 if fails else 0)
