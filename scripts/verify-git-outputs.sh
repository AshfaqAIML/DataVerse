#!/usr/bin/env bash
#
# verify-git-outputs.sh — produces the REAL terminal outputs embedded in
# "Git & GitHub: The Complete Course" (src/content/git/*.ts).
#
# Every session runs with pinned identity and dates, so commit hashes are
# genuine AND reproducible:
#   author/committer: Maya Chen <maya@example.com>
#   fixed timestamps (see the T1..T9 constants below)
#
# Output: scratch/git-outputs.txt — a single transcript, sectioned by
# lesson, that the course content must match verbatim.
#
# Usage: bash scripts/verify-git-outputs.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="/tmp/gitcourse"   # fixed path: remote URLs in outputs are stable and reproducible
rm -rf "$WORK"
mkdir -p "$WORK"
OUT="$ROOT/scratch/git-outputs.txt"
mkdir -p "$ROOT/scratch"

export GIT_AUTHOR_NAME="Maya Chen"
export GIT_AUTHOR_EMAIL="maya@example.com"
export GIT_COMMITTER_NAME="Maya Chen"
export GIT_COMMITTER_EMAIL="maya@example.com"
export GIT_CONFIG_NOSYSTEM=1
export HOME="$WORK/home"
mkdir -p "$HOME"
git config --global user.name "Maya Chen"
git config --global user.email "maya@example.com"
git config --global init.defaultBranch main   # match the course's stated setup

# Pinned moments in the story (Nov 2026, a data-analysis project)
T1="2026-11-02T09:00:00+00:00"   # project starts
T2="2026-11-02T09:05:00+00:00"
T3="2026-11-02T09:12:00+00:00"
T4="2026-11-03T10:00:00+00:00"
T5="2026-11-03T10:08:00+00:00"
T6="2026-11-04T11:00:00+00:00"
T7="2026-11-05T15:00:00+00:00"
T8="2026-11-06T09:30:00+00:00"
T9="2026-11-06T09:45:00+00:00"

at() {  # at <timestamp> <command with quoting>
  local ts="$1"; shift
  GIT_AUTHOR_DATE="$ts" GIT_COMMITTER_DATE="$ts" eval "$*"
}

{
echo "=================================================================="
echo " GIT COURSE OUTPUT VERIFICATION  —  git $(git --version | awk '{print $3}')"
echo " every block below is a real executed session; compare verbatim"
echo "=================================================================="

# ------------------------------------------------------------- L1
echo
echo "=== [L1] Life Without Version Control ============================"
mkdir -p "$WORK/without-git" && cd "$WORK/without-git"
touch "report.xlsx" "report_joan.xlsx" "report_final.xlsx" "report_final_FINAL2.xlsx"
echo "=== L1: ls of the folder"
ls
echo "=== L1: ls with the zips too"
touch "analysis.zip" "analysis_v2.zip" "analysis_v2_NEW.zip"
ls

# ------------------------------------------------------------- L2
echo
echo "=== [L2] Repositories and the Staging Area ========================"
mkdir -p "$WORK/temp-analysis" && cd "$WORK/temp-analysis"
echo "=== L2: git init -b main (in a folder called temp-analysis)"
git init -b main
echo "=== L2: git status — fresh repo, one untracked file"
printf 'city,revenue\nOsaka,41200\n' > sales.csv
git status
echo "=== L2: git add sales.csv, then git status — staged"
git add sales.csv
git status
echo "=== L2: edit AFTER staging, then git status — both zones at once"
printf 'city,revenue\nOsaka,41200\nKyoto,28950\n' > sales.csv
git status
echo "=== L2: git diff (working directory vs staging)"
git diff
echo "=== L2: git diff --staged (staging vs last commit)"
git diff --staged

# ------------------------------------------------------------- L3
echo
echo "=== [L3] Your First Commits ======================================="
mkdir -p "$WORK/field-notes" && cd "$WORK/field-notes"
git init -b main >/dev/null
printf 'Pollution monitoring notes\n' > README.md
echo "=== L3: git status — nothing staged yet"
git status --short
echo "=== L3: git add README.md"
git add README.md
echo "=== L3: git commit -m 'Start project: pollution monitoring notes'"
at "$T1" 'git commit -m "Start project: pollution monitoring notes"'
echo "=== L3: git commit -m 'Expand README with site list'"
printf 'Pollution monitoring notes\n\nSites: north gate, river bend\n' > README.md
git add README.md
at "$T2" 'git commit -m "Expand README with site list"'
echo "=== L3: git commit -m 'Add sensor calibration notes'"
printf 'Calibration drift: 0.3%%/month\n' > calibration.txt
git add calibration.txt
at "$T3" 'git commit -m "Add sensor calibration notes"'
echo "=== L3: git log --oneline"
git log --oneline
echo "=== L3: git status — clean tree"
git status
echo "=== L3: .gitignore demo"
printf 'calibration.txt\n' > .gitignore
printf 'Calibration drift: 0.3%%/month (rev 2)\n' > calibration.txt
echo "=== L3: git status --short with .gitignore present but not added"
git status --short
echo "=== L3: after adding .gitignore, what changed?"
git add .gitignore
git status --short

# ------------------------------------------------------------- L4
echo
echo "=== [L4] log, diff, and show ======================================"
mkdir -p "$WORK/revenue-report" && cd "$WORK/revenue-report"
git init -b main >/dev/null
printf '# Revenue report\n\nDraft one paragraph.\n' > report.md
git add report.md
at "$T1" 'git commit -m "Add first draft of revenue report"'
printf '# Revenue report\n\nQ3 revenue grew 12%% quarter over quarter.\n' > report.md
git add report.md
at "$T2" 'git commit -m "Replace draft paragraph with Q3 growth figure"'
printf 'sources.txt\n' > sources.txt
git add sources.txt
at "$T3" 'git commit -m "Add sources file"'
echo "=== L4: git log"
git log
echo "=== L4: git log --oneline"
git log --oneline
echo "=== L4: git log --oneline --stat (last 2)"
git log --oneline --stat -2
echo "=== L4: working-tree edit, then git diff"
printf 'sources.txt\nmethodology.md\n' > sources.txt
git diff
echo "=== L4: git diff --staged after adding the change"
git add sources.txt
git diff --staged
echo "=== L4: git show HEAD --stat"
git show HEAD --stat
echo "=== L4: git show with a short hash (use full log first for the reader)"
git log --oneline

# ------------------------------------------------------------- L5
echo
echo "=== [L5] Amend and Restore ========================================"
mkdir -p "$WORK/checkout-fix" && cd "$WORK/checkout-fix"
git init -b main >/dev/null
printf 'SELECT city, SUM(revenue)\nFROM sales;\n' > query.sql
git add query.sql
at "$T1" 'git commit -m "Add revenue query"'
echo "=== L5: a typo commit message — fix with --amend"
printf 'SELECT city, SUM(revenue)\nFROM sales\nGROUP BY city;\n' > query.sql
git add query.sql
at "$T2" 'git commit -m "Ad revenue query with grouping"'
echo "=== L5: spot the typo — now amend the message"
at "$T3" 'git commit --amend -m "Add revenue query with grouping"'
echo "=== L5: git log --oneline after amend"
git log --oneline
echo "=== L5: git log -1 --stat"
git log -1 --stat
echo "=== L5: restore --staged — unstage a file"
printf 'SELECT city, SUM(revenue)\nFROM sales\nGROUP BY city\nORDER BY 2 DESC;\n' > query.sql
git add query.sql
echo "=== L5: status first"
git status --short
echo "=== L5: git restore --staged query.sql, then status"
git restore --staged query.sql
git status --short
echo "=== L5: git restore — discard a working-tree change"
git diff --stat
git restore query.sql
git status --short
echo "=== L5: query.sql after restore"
cat query.sql

# ------------------------------------------------------------- L6
echo
echo "=== [L6] Reverting vs Resetting ==================================="
mkdir -p "$WORK/pipeline-notes" && cd "$WORK/pipeline-notes"
git init -b main >/dev/null
printf 'step 1: load\n' > steps.md
git add steps.md
at "$T1" 'git commit -m "Add load step"'
printf 'step 1: load\nstep 2: clean\n' > steps.md
git add steps.md
at "$T2" 'git commit -m "Add clean step"'
printf 'step 1: load\nstep 2: clean\nstep 3: transform (broken)\n' > steps.md
git add steps.md
at "$T3" 'git commit -m "Add transform step"'
printf 'step 1: load\nstep 2: clean\nstep 3: transform (broken)\nstep 4: export (broken)\n' > steps.md
git add steps.md
at "$T4" 'git commit -m "Add export step"'
echo "=== L6: the log so far"
git log --oneline
echo "=== L6: git revert HEAD --no-edit (undo export)"
at "$T5" 'git revert HEAD --no-edit'
echo "=== L6: git log --oneline after revert"
git log --oneline
echo "=== L6: steps.md after revert"
cat steps.md
echo "=== L6: reset --soft demo (fresh mini repo)"
mkdir -p "$WORK/reset-demo" && cd "$WORK/reset-demo"
git init -b main >/dev/null
printf 'a\n' > file.txt
git add file.txt
at "$T1" 'git commit -m "Commit A"'
printf 'a\nb\n' > file.txt
git add file.txt
at "$T2" 'git commit -m "Commit B"'
printf 'a\nb\nc\n' > file.txt
git add file.txt
at "$T3" 'git commit -m "Commit C"'
printf 'a\nb\nc\nd\n' > file.txt
git add file.txt
at "$T4" 'git commit -m "Commit D"'
echo "=== L6: log before reset"
git log --oneline
echo "=== L6: git reset --soft HEAD~1 (undo D: move branch, keep D's changes staged)"
git reset --soft HEAD~1
echo "=== L6: status after soft reset — D's changes wait in staging"
git status --short
echo "=== L6: log after soft reset"
git log --oneline
echo "=== L6: git reset HEAD~1 (mixed: undo C too, keep changes but unstaged)"
git reset HEAD~1
echo "=== L6: status after mixed reset"
git status --short
echo "=== L6: git reset --hard HEAD~1 (hard: undo B too, throw the changes away)"
git reset --hard HEAD~1
echo "=== L6: status after hard reset"
git status --short
echo "=== L6: log after hard reset"
git log --oneline

# ------------------------------------------------------------- L7
echo
echo "=== [L7] Creating and Switching Branches ========================="
mkdir -p "$WORK/branching" && cd "$WORK/branching"
git init -b main >/dev/null
printf '# Park attendance\n\nMonthly totals for 2026.\n' > attendance.md
git add attendance.md
at "$T1" 'git commit -m "Add attendance notes"'
echo "=== L7: git branch (list — only main exists)"
git branch
echo "=== L7: git switch -c add-peak-hours"
git switch -c add-peak-hours
echo "=== L7: git branch again"
git branch
echo "=== L7: git branch weeknight-events (create without switching)"
git branch weeknight-events
echo "=== L7: git branch (with *)"
git branch
echo "=== L7: work on add-peak-hours, then log --oneline --all"
printf '# Park attendance\n\nMonthly totals for 2026.\n\nPeak hours: 10:00-12:00 and 15:00-17:00.\n' > attendance.md
git add attendance.md
at "$T2" 'git commit -m "Document weekend peak hours"'
git log --oneline --all
echo "=== L7: git switch main, then cat the file (peak hours gone?)"
git switch main
cat attendance.md
echo "=== L7: git switch - (back to previous branch)"
git switch -
echo "=== L7: git branch --list with the current marked"
git branch

# ------------------------------------------------------------- L8
echo
echo "=== [L8] Merging Branches ========================================="
mkdir -p "$WORK/merging" && cd "$WORK/merging"
git init -b main >/dev/null
printf '# Menu\n\nCoffee 3.50\n' > menu.md
git add menu.md
at "$T1" 'git commit -m "Add opening menu"'
echo "=== L8: fast-forward merge — feature branch ahead of main"
git switch -c add-tea
printf '# Menu\n\nCoffee 3.50\nTea 2.80\n' > menu.md
git add menu.md
at "$T2" 'git commit -m "Add tea to the menu"'
echo "=== L8: switch to main and look at the menu"
git switch main
cat menu.md
echo "=== L8: git merge add-tea (fast-forward)"
git merge add-tea
echo "=== L8: git log --oneline --graph --all"
git log --oneline --graph --all
echo "=== L8: menu after fast-forward"
cat menu.md
echo "=== L8: a true merge commit — branch first, THEN main moves, then the branch commits"
git switch -c add-sandwiches
git switch main
printf 'Loyalty card: every 8th coffee free\n' > loyalty.md
git add loyalty.md
at "$T3" 'git commit -m "Add loyalty card note"'
git switch add-sandwiches
printf '# Menu\n\nCoffee 3.50\nTea 2.80\n\nHam sandwich 4.90\n' > menu.md
git add menu.md
at "$T4" 'git commit -m "Add sandwiches to the menu"'
echo "=== L8: the graph before merging — genuinely diverged"
git log --oneline --graph --all
echo "=== L8: git merge add-sandwiches --no-edit (main has moved: true merge)"
git switch main
at "$T5" 'git merge add-sandwiches --no-edit'
echo "=== L8: git log --oneline --graph after the merge"
git log --oneline --graph
echo "=== L8: menu.md after merge"
cat menu.md
echo "=== L8: --no-ff comparison (what the graph would look like)"
git log --oneline --graph --all

# ------------------------------------------------------------- L9
echo
echo "=== [L9] Resolving Conflicts ======================================"
mkdir -p "$WORK/conflict" && cd "$WORK/conflict"
git init -b main >/dev/null
printf 'title: Weekly metrics\ncutoff: friday\nowner: maya\n' > report.yaml
git add report.yaml
at "$T1" 'git commit -m "Add report settings"'
echo "=== L9: two branches change the same line"
git switch -c move-cutoff
printf 'title: Weekly metrics\ncutoff: monday\nowner: maya\n' > report.yaml
git add report.yaml
at "$T2" 'git commit -m "Move cutoff to Monday"'
git switch main
printf 'title: Weekly metrics\ncutoff: saturday\nowner: maya\n' > report.yaml
git add report.yaml
at "$T3" 'git commit -m "Move cutoff to Saturday"'
echo "=== L9: git merge move-cutoff — conflict!"
git merge move-cutoff 2>&1 || true
echo "=== L9: git status during the conflict"
git status
echo "=== L9: git diff shows both sides"
git diff
echo "=== L9: the file with conflict markers"
cat report.yaml
echo "=== L9: resolve to monday, add, commit"
printf 'title: Weekly metrics\ncutoff: monday\nowner: maya\n' > report.yaml
git add report.yaml
at "$T4" 'git commit -m "Resolve cutoff conflict in favour of Monday"'
echo "=== L9: git log --oneline --graph after resolution"
git log --oneline --graph
echo "=== L9: git status after resolution"
git status
echo "=== L9: git merge --abort demo (recreate the conflict first)"
git switch -c price-change
printf 'price: 10\n' > pricing.txt
git add pricing.txt
at "$T5" 'git commit -m "Set price to 10"'
git switch main
printf 'price: 12\n' > pricing.txt
git add pricing.txt
at "$T6" 'git commit -m "Set price to 12"'
git merge price-change 2>&1 || true
echo "=== L9: aborting the merge returns to the clean pre-merge state"
git merge --abort
git status
echo "=== L9: pricing.txt after abort"
cat pricing.txt

# ------------------------------------------------------------- L10
echo
echo "=== [L10] clone, push, pull ======================================="
# a bare repo plays the role of the shared remote (exactly how a server sees it)
mkdir -p "$WORK/remotes" && cd "$WORK/remotes"
git init --bare project-central.git >/dev/null
echo "=== L10: what a bare repo looks like on disk (it IS the .git folder)"
ls project-central.git | head -8
echo "=== L10: clone the empty central repo (a warning is expected)"
git clone project-central.git maya-copy 2>&1 || true
cd maya-copy
echo "=== L10: what did we get?"
git remote -v
git branch -a
echo "=== L10: first work on the clone, then push"
printf '# Project central\n\nShared notes.\n' > README.md
git add README.md
at "$T1" 'git commit -m "Add project README"'
echo "=== L10: git push -u origin main"
at "$T1" 'git push -u origin main'
echo "=== L10: a colleague clones the same central repo"
cd "$WORK/remotes"
git clone project-central.git joan-copy 2>&1
cd joan-copy
echo "=== L10: Joan's clone has the README already"
cat README.md
echo "=== L10: Joan pulls (up to date) — and pushes her own commit"
at "$T2" 'git pull'
printf 'Joan: parked under sources/\n' > joan-notes.md
git add joan-notes.md
at "$T2" 'git commit -m "Add Joan onboarding notes"'
at "$T2" 'git push'
echo "=== L10: back in maya-copy — pull brings Joan's work down"
cd "$WORK/remotes/maya-copy"
at "$T3" 'git pull'
ls
echo "=== L10: fetch vs pull — fetch shows what WOULD arrive"
cd "$WORK/remotes"
git clone project-central.git fetch-demo 2>&1 >/dev/null
cd fetch-demo
cd "$WORK/remotes/maya-copy"
printf 'Maya: added after Joan\n' >> README.md
git add README.md
at "$T4" 'git commit -m "Append Maya follow-up note to README"'
at "$T4" 'git push' >/dev/null
cd "$WORK/remotes/fetch-demo"
echo "=== L10: git fetch, then git status (fetch alone changes nothing)"
git fetch
git status
echo "=== L10: git log main..origin/main — commits that WOULD arrive"
git log main..origin/main --oneline
echo "=== L10: git pull completes the update"
git pull
cat README.md

# ------------------------------------------------------------- L11
echo
echo "=== [L11] Forks and Branch Conventions ==========================="
cd "$WORK"
echo "=== L11: git branch --list with conventions (from the branching demo)"
cd "$WORK/branching"
git branch
echo "=== L11: a naming-convention table lives in prose; here is a real branch list from a repo that follows it"
mkdir -p "$WORK/naming-demo" && cd "$WORK/naming-demo"
git init -b main >/dev/null
printf 'x\n' > a.txt; git add a.txt; at "$T1" 'git commit -m "Initial commit"' >/dev/null
git branch feat/search-filter
git branch fix/null-dates-in-parser
git branch docs/update-setup-guide
git branch chore/bump-numpy-2-1
git branch --list

# ------------------------------------------------------------- L12
echo
echo "=== [L12] Pull Requests and Reviews ==============================="
mkdir -p "$WORK/pr-demo" && cd "$WORK/pr-demo"
git init -b main >/dev/null
printf 'rows = ["alpha", "beta"]\n' > data.txt
git add data.txt
at "$T1" 'git commit -m "Add seed data"'
echo "=== L12: a reviewed PR flow on the command line — propose, review, merge"
git switch -c feat/search-filter
printf 'def search_filter(rows, term):\n    return [r for r in rows if term in r]\n' > filter.py
git add filter.py
at "$T2" 'git commit -m "Add search filter helper"'
echo "=== L12: compare branches before merging (what a PR shows as changed)"
git switch main
git log main..feat/search-filter --oneline
echo "=== L12: the diff a reviewer would read"
git diff main..feat/search-filter
echo "=== L12: review applied — the author pushes a fix to the PR branch"
git switch feat/search-filter
printf 'def search_filter(rows, term):\n    \"\"\"Return only rows containing term (case-insensitive).\"\"\"\n    term = term.lower()\n    return [r for r in rows if term in r.lower()]\n' > filter.py
git add filter.py
at "$T3" 'git commit -m "Make search case-insensitive per review"'
echo "=== L12: the PR is approved — merge with --no-ff so history marks it"
git switch main
at "$T4" 'git merge --no-ff feat/search-filter -m "Merge pull request #12: Add search filter helper"'
echo "=== L12: the merge is visible in history — like a merged PR"
git log --oneline --graph

# ------------------------------------------------------------- L13
echo
echo "=== [L13] Issues and Project Workflow ============================="
mkdir -p "$WORK/team-workflow" && cd "$WORK/team-workflow"
git init -b main >/dev/null
printf '# Sales dashboard\n' > README.md
git add README.md
at "$T1" 'git commit -m "Add sales dashboard README"'
echo "=== L13: commits that reference issues (the #12 link)"
git switch -c fix/sales-typo 2>/dev/null >/dev/null
printf '# Sales dashboard\n\nFixed the header typo reported in issue #12.\n' > README.md
git add README.md
at "$T2" 'git commit -m "Fix header typo

Closes #12"'
echo "=== L13: git log --grep to find every commit tied to an issue"
git log --grep="#12" --oneline
echo "=== L13: git log --grep by convention keyword"
git log --grep="Fix" --oneline -i
echo "=== L13: the closing commit in full"
git log -1

echo
echo "=================================================================="
echo " END OF TRANSCRIPT — content blocks must match these outputs"
echo "=================================================================="
} > "$OUT" 2>&1

echo "Transcript written to $OUT"
echo "Lines: $(wc -l < "$OUT")"
