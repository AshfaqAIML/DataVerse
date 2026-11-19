#!/bin/bash
# E2E verification — the full student journey through the redesigned surfaces.
# Runs INSIDE a dev-serve.sh session (server + browser in one tool call).
set -u
cd /home/z/my-project
mkdir -p scripts/e2e

AB="agent-browser"
shot() { $AB screenshot "scripts/e2e/$1.png" > /dev/null 2>&1; echo "  [shot] $1.png"; }

echo "===== 1. HOME RENDER ====="
$AB open "http://localhost:3000/" > /dev/null 2>&1
$AB wait --load networkidle > /dev/null 2>&1
sleep 2
shot 01-home
$AB get title

echo ""
echo "===== 2. DASHBOARD (signed out) ====="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 2
shot 02-dashboard-signedout
$AB find text "Your learning dashboard" text 2>/dev/null || echo "  [MISS] signed-out hero"

echo ""
echo "===== 3. SIGN IN ====="
$AB find role button click --name "Sign in / create account" > /dev/null 2>&1 || $AB find text "Sign in" click > /dev/null 2>&1
sleep 1
$AB snapshot -i -c 2>/dev/null | grep -iE "email|password|sign in" | head -5
$AB find label "Email" fill "student@dataverse.academy" > /dev/null 2>&1
$AB find label "Password" fill "Student123!" > /dev/null 2>&1
shot 03-auth-dialog
$AB find role button click --name "Sign in" > /dev/null 2>&1
sleep 4
shot 04-after-login

echo ""
echo "===== 4. DASHBOARD (signed in — Priya) ====="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
shot 05-dashboard-priya
for t in "Continue learning" "Lessons completed" "week" "Today's goal" "Skill development" "Learning roadmap" "Recommended revision" "Achievements" "Recent activity" "Current courses"; do
  $AB find text "$t" text > /dev/null 2>&1 && echo "  [OK] $t" || echo "  [MISS] $t"
done

echo ""
echo "===== 5. ASSESSMENT CENTER ====="
$AB open "http://localhost:3000/#/assessments" > /dev/null 2>&1
sleep 3
shot 06-assessments
for t in "Final Examination: Python Foundations" "Timed Checkpoint: Python Under Pressure" "Timed Final: pandas Analysis Sprint" "Coding challenge" "SQL challenges"; do
  $AB find text "$t" text > /dev/null 2>&1 && echo "  [OK] $t" || echo "  [MISS] $t"
done

echo ""
echo "===== 6. TIMED QUIZ RUNNER ====="
$AB find text "Timed Checkpoint: Python Under Pressure" click > /dev/null 2>&1
sleep 2
shot 07-quiz-brief
$AB find role button click --name "Begin the checkpoint" > /dev/null 2>&1 || $AB find text "Begin" click > /dev/null 2>&1
sleep 2
shot 08-quiz-taking
echo "  -- answering questions --"
# answer all: pick the first option of each; numeric/short gets "6"
for i in 1 2 3 4 5 6; do
  # try radio-style option button (first letter chip) or number input
  $AB find role textbox fill "6" > /dev/null 2>&1
  $AB find first "button[aria-pressed]" click > /dev/null 2>&1
  $AB find role button click --name "Next" > /dev/null 2>&1 || break
  sleep 0.5
done
$AB find role button click --name "Submit for grading" > /dev/null 2>&1 || $AB find text "Submit for grading" click > /dev/null 2>&1
sleep 4
shot 09-quiz-graded
$AB find text "Answer review" text > /dev/null 2>&1 && echo "  [OK] graded review rendered" || echo "  [MISS] graded review"
$AB find text "Why" text > /dev/null 2>&1 && echo "  [OK] explanations present" || echo "  [MISS] explanations"

echo ""
echo "===== 7. PYTHON LAB ====="
$AB open "http://localhost:3000/#/lab/python" > /dev/null 2>&1
sleep 2
shot 10-lab-python
$AB find text "Receipt formatter" text > /dev/null 2>&1 && echo "  [OK] exercise rail" || echo "  [MISS] exercise rail"
# Run the starter (has a deliberate gap — run should still execute and print nothing/partial)
$AB find role button click --name "Run" > /dev/null 2>&1 || $AB find text "Run" click > /dev/null 2>&1
sleep 25  # first pyodide boot + run
shot 11-lab-python-run
$AB find text "Console" text > /dev/null 2>&1 && echo "  [OK] console rendered" || echo "  [MISS] console"
# Check against expected (will fail on starter — that's correct behavior)
$AB find role button click --name "Check" > /dev/null 2>&1 || $AB find text "Check" click > /dev/null 2>&1
sleep 8
shot 12-lab-python-check
$AB find text "Not quite yet" text > /dev/null 2>&1 && echo "  [OK] honest fail state (starter incomplete)" || echo "  [NOTE] check state differs"

echo ""
echo "===== 8. CODING CHALLENGE ====="
$AB open "http://localhost:3000/#/assessments" > /dev/null 2>&1
sleep 2
$AB find text "Greet the learner" click > /dev/null 2>&1
sleep 2
shot 13-challenge
$AB find text "Visible test cases" text > /dev/null 2>&1 && echo "  [OK] visible tests listed" || echo "  [MISS] visible tests"
$AB find role button click --name "Run in browser" > /dev/null 2>&1 || $AB find text "Run in browser" click > /dev/null 2>&1
sleep 20
shot 14-challenge-run
$AB find role button click --name "Submit for grading" > /dev/null 2>&1 || $AB find text "Submit for grading" click > /dev/null 2>&1
sleep 6
shot 15-challenge-graded
$AB find text "tests passed" text > /dev/null 2>&1 && echo "  [OK] server grading returned" || echo "  [MISS] server grading"

echo ""
echo "===== 9. AI TUTOR ====="
$AB open "http://localhost:3000/#/tutor" > /dev/null 2>&1
sleep 3
shot 16-tutor
$AB find text "New conversation" text > /dev/null 2>&1 && echo "  [OK] tutor with sidebar" || echo "  [MISS] sidebar"
$AB find role textbox fill "Explain what a DataFrame is in one short paragraph" > /dev/null 2>&1 || $AB find first "textarea" fill "Explain what a DataFrame is in one short paragraph" > /dev/null 2>&1
$AB find role button click --name "Send message" > /dev/null 2>&1 || $AB find text "Send" click > /dev/null 2>&1
sleep 30
shot 17-tutor-reply
$AB find text "conversation" text > /dev/null 2>&1 | head -1

echo ""
echo "===== 10. STUDY A LESSON ====="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
$AB find role button click --name "Resume lesson" > /dev/null 2>&1 || $AB find role button click --name "Start lesson" > /dev/null 2>&1
sleep 2
shot 18-study-lesson
$AB find role button click --name "Mark lesson complete" > /dev/null 2>&1
sleep 4
shot 19-study-complete
$AB find text "Completed — progress recorded" text > /dev/null 2>&1 && echo "  [OK] progress recorded" || echo "  [MISS] completion"

echo ""
echo "===== 11. CONSOLE + PAGE ERRORS ====="
$AB errors 2>/dev/null | head -12
echo "---- console warnings ----"
$AB console 2>/dev/null | grep -iE "error|warn" | head -8

echo ""
echo "===== DONE ====="
