#!/usr/bin/env bash
# Re-shoot authenticated routes (student@dataverse.academy already logged in).
set -u
AB="agent-browser"
D="scripts/audit/shots-auth"
shot() { $AB screenshot --full --path "$D/$1.png" 2>&1 | tail -1; }
open_route() { $AB open "http://localhost:3000/$1" >/dev/null 2>&1; sleep "$2"; }

# Desktop 1440x900 light
$AB set viewport 1440 900 >/dev/null 2>&1
$AB eval "(() => { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); return 'light'; })()" >/dev/null 2>&1
open_route "#/dashboard" 3.0; shot "31-dashboard-d-light"
open_route "#/assessments" 3.0; shot "32-assessments-d-light"
open_route "#/tutor" 3.0; shot "33-tutor-d-light"
open_route "#/study/cmwohrnbd001qrhfj5832333i" 3.2; shot "34-study-d-light"
open_route "#/assessment/cmwohrnbw002wrhfjw48gd1uh" 3.2; shot "35-quiz-d-light"

# Desktop dark
$AB eval "(() => { document.documentElement.classList.add('dark'); localStorage.setItem('theme','dark'); return 'dark'; })()" >/dev/null 2>&1
open_route "#/dashboard" 3.0; shot "31-dashboard-d-dark"
open_route "#/tutor" 3.0; shot "33-tutor-d-dark"
open_route "#/study/cmwohrnbd001qrhfj5832333i" 3.2; shot "34-study-d-dark"

# Restore light
$AB eval "(() => { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); return 'light'; })()" >/dev/null 2>&1
echo "DONE"
