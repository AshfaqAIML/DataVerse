# Matplotlib Course — Round 31 Release Validation Report

**Course:** Matplotlib: The Complete Course (School E, subject E6)
**Validation round:** Round 31 — post-release validation and learner acceptance testing
**Date:** 2026-12-04
**Validator role:** senior QA architect / education reviewer / curriculum auditor / browser-testing engineer / accessibility reviewer / release manager

---

## 1. Release verdict

**ACCEPTED WITH LIMITATIONS.**

The complete learning product — 18 parts, 78 lessons, 216 auto-graded
exercises, 144 lesson assessments, one 20-question final examination —
is published, coherent, navigable, and machine-verified end to end. Five
genuine P1 grading defects (platform-parity) and one P2 assessment-validity
defect (answer-position bias) were found **and repaired** in this round,
each with a committed regression gate. The limitations that remain are
documented in §11 and are all either platform-design decisions or
account-owner actions, none of which block a beginner from completing the
course successfully.

## 2. Release baseline (verified)

| Item | Value | Evidence |
|---|---|---|
| Local branch | `main` == `origin/main` == `ea0814f` | `git status` after reconciliation; platform auto-snapshots reset out |
| Implementation commit | `6a15e15` feat(matplotlib): Part R + final exam | verified present locally and remotely |
| Evidence commit | `ea0814f` worklog: Round 30 deployment evidence | verified present locally and remotely |
| Production build | BUILD_ID `r86pjJJDara7OeGxVkDME` (Round 31 rebuild) | `next build` exit 0, 51 pages, peak RSS 2.0 GB |
| Deployment URL | https://data-verse-azure.vercel.app | HTTP 200; live QA §8 |
| Python pins | Python 3.12.16, matplotlib 3.8.4, numpy 2.0.2, pandas 2.2.3 (native) | `.venv-mpl` rebuilt from pins; browser engine uses the vendored Pyodide wheels of the same versions |
| Parts / lessons / minutes | 18 / 78 / 2680 min | static audit, syllabus==course exact match |
| Exercises | 216 (12 per part; 4 beginner / 4 intermediate / 4 advanced per part) | static audit: all unique ids, all with hint + starter + solution + expectedOutput |
| Lesson assessments | 144 (8 per part) | static audit: 3–4 options, exactly one correct, feedback on every option, explanation |
| Lesson quiz questions | 240 (2–5 per lesson) | static audit, same structural checks |
| Final exam | 1 exam, 20 questions, 45 minutes, 80% pass | registry + unit tests + browser |
| Unit tests | 405/405 pass, 338,289 expect() calls, 13 files | `npm test` (403 historical + 2 new Round 31 guards) |
| Full-course output verification | 1065/1065, 0 failed (six batches A–C…P–R, post-fix) | `scripts/verify-mpl-outputs.ts` |
| Browser-parity gate (new) | 312/312 tasks, 0 mismatches | `scripts/check-mpl-browser-parity.ts` (all 216 exercise solutions executed under the vendored Pyodide and compared against expected outputs; tryIt and project starters run cleanly) |
| TypeScript / ESLint | exit 0 / exit 0 on the full mpl scope incl. changed files | `npx tsc --noEmit`; `npx eslint …` |
| OAuth regression | A–F green (initiation → Google, cancelled, state mismatch ×2, fake-code rejection, dialog, banner scrub) | `scripts/oauth-browser-qa-round19.sh` against the standalone |

## 3. Curriculum completeness audit — all 78 lessons

Machine-readable inventory: `download/mpl-release-inventory-r31.json`
(78 lesson records, 216 exercise records, defect list).

**Audited (100% of lessons, static):** part assignment, lesson id, title,
ordering, duration, course-index registration, content blocks, objectives,
why-section, terms, mistakes, takeaways, knowledge-check quiz, code
examples, PlotDoc cards, plotDemo registration, PlotViz blocks, project.
Every lesson has ≥1 block; all 78 match the pinned syllabus byte-exactly
(titles, minutes, order); `mp-01`..`mp-78` each registered exactly once;
Parts A–R in order; no "Not yet published" anywhere on the course home.

**Verified in browser (100% of lessons):** all 78 lesson pages render with
"What you will learn", the knowledge-check section, the "Mark this lesson
complete" control, and footer navigation ("Previous" absent only on
mp-01, "Up next" absent only on mp-78) — 498/498 navigation checks green
across the 18 part pages (titles, lesson counts, tabs) and 78 lessons.

**Content quality (reviewed against the defect criteria):** no incorrect
technical claims found; no missing explanations blocking an example; all
claimed outputs real (1065/1065); no contradictions found between lessons;
no broken references (all `mp-XX` cross-references resolve to published
lessons); progression fundamentals → NumPy/Pandas → statistics/time-series
→ 3D → animation → interactivity → publication → performance → testing →
capstone follows the syllabus.

**Curriculum continuity:** the transition between all 18 parts was
reviewed at the syllabus and spot-lesson level; foundational skills
(e.g. the Figure–Axes hierarchy of mp-03, the color rules of Part D, the
layout engines of Part E) are reused and extended in later parts as
designed; Part R's capstone integrates Parts J–Q explicitly.

## 4. Exercise audit — all 216 exercises

- **Registry (static, 100%):** unique ids; correct part mapping; 4/4/4
  tier structure per part; prompts ≥ 120 chars; every exercise has a
  hint, a starter, a worked solution, and an expected output
  (216/216 on each).
- **Execution (100%):** all 216 solutions executed against the pinned
  native build by the output verifier (part of 1065/1065) and against
  the vendored browser engine by the new parity gate (312 tasks).
  Figures are generated where required; numerical precision is handled
  correctly (see defect D1 for the one exception found and fixed).
- **Grading (100% + browser):** the browser "Check" flow was exercised
  end to end on 23 exercises (one tier-rotated exercise per part across
  all 18 parts, plus the 5 repaired ones), including the REJECTED flow
  (wrong output → "Output does not match yet" with an expected/actual
  diff and no solved badge). Solutions do not depend on hidden state;
  data is embedded per the standalone-cell doctrine.
- **Learner workflow (browser):** open exercise → read task → reveal
  hint (`<details>` opens) → reveal worked solution → type the solution
  → Run → output appears → Check → "Output matches — solved!" → solved
  badge → state persists after reload. All steps verified, all green.

## 5. Lesson assessment audit — all 144 questions

- **Registry (static, 100%):** correct registration; unique ids; correct
  part mapping; 3–4 options; exactly one correct option (144/144);
  feedback on every option; non-empty explanations; no duplicate
  prompts within or across parts.
- **Answer-key validation (programmatic + browser):** the correct answer
  is defensible in every question reviewed in the browser; distractors
  are plausible; feedback explains why each option is right or wrong.
- **Defect found and fixed (D2, P2):** answer-position bias — 139/144
  assessments and 224/240 lesson quizzes had the correct option FIRST.
  A first-option clicker passed ~95% without reading. Rebalanced to
  36/36/36/36 (assessments) and 65/63/58/54 (quizzes) by swapping whole
  option objects (feedback travels with its option; no text rewritten);
  guarded by a new unit test.
- **Browser flows:** all-correct 8/8 → "Passed — 80% or better";
  boundary 7/8 → PASSES (threshold ceil(8×0.8)=7); all-wrong 0/8 →
  "Not yet passed"; retake resets; review shows Your answer / Correct
  answer; score persists after reload. Answers lock after selection (the
  product's immediate-feedback design — documented, not a defect).

## 6. Final examination audit

| Property | Required | Verified |
|---|---|---|
| Questions | 20 | 20 (registry, unit test, browser) |
| Duration | 45 minutes | presented as guidance (see L1) |
| Pass threshold | 80% | 16/20 (Math.ceil(20×0.8)); boundary tested |
| Part coverage | 18 part-specific + 2 integrative | mfx-1..18 → A..R in course order; mfx-19 INT over J/F/K/O/Q; mfx-20 INT over E/D/P/R — exactly the specified mapping |
| Duplication | none | unique ids; no prompt shared with the 144 lesson assessments; no exam-internal duplicates |
| Answer positions | not exploitable | 5/5/5/5 (verified again post-rebalance) |

- **Answer-key validation:** every option has feedback; exactly one
  correct answer; distractors plausible; explanations consistent with
  the published lessons; nothing depends on undocumented material.
- **Scoring (browser):** submit disabled until all 20 answered (also at
  19/20); answer changes allowed before submission; 20/20 → "Passed";
  **16/20 (exactly 80%) → PASSED** — the boundary Round 30 did not test;
  15/20 → "Not yet passed". Unanswered questions block submission by
  design (all-must-answer).
- **Persistence:** result survives reload and navigation; course home
  shows "Last attempt: 15/20" and a Retake CTA; retake clears answers.
- **Eligibility and gating:** the exam card appears on the course home
  gated by `finalExamEligible(course)` — a PUBLICATION gate (every
  pinned syllabus part published with its full lesson count), not a
  per-learner completion gate. Post-release this is always true
  (18/18 parts, 78/78 lessons). This matches the documented product
  design (the exam is "open regardless" of learner progress; the exam
  page itself says so). Lessons being published is NOT confused with a
  learner having completed them anywhere in the UI.
- **Timing (L1):** the 45-minute duration is advisory — there is no
  enforced countdown or automatic submission at the deadline (the
  platform-wide final-exam design: open-book, untimed, retakeable).
  Documented as a limitation, not silently claimed.

## 7. Python execution and browser runtime

**Engine:** vendored Pyodide 0.27.7 (wasm32) + matplotlib 3.8.4 +
numpy 2.0.2 + pandas 2.2.3, served from `/vendor/pyodide/` on the same
origin (no CDN dependency). The worker (`/workers/pyodide-runner.js`,
19,690 bytes, byte-identical on the live deployment) enforces the
package allowlist and executes course code with post-run cleanup.

**Verified in the browser (production standalone, all green — 25/25):**
engine initialisation; matplotlib/numpy/pandas imports; code execution;
error display; figure collection and rendering; repeated execution
("Run again"); state cleanup between runs; **error recovery** (a
deliberate crash shows the Python traceback, and the very next run in
the same editor works).

**Advanced functionality (regression-tested in the real browser):**
- **Part M (animation):** a real FuncAnimation run produces frames over
  the `__anim_frames__` channel; the frame inspector renders; Next /
  Previous frame buttons step the sequence; the frame slider tracks;
  a rerun resets the frame index to 0 (stale-index guard verified).
- **Part N (interactive):** the `__dv_interact__` session opens with
  real matplotlib widgets; moving the HTML slider delivers `set_val`
  into the engine and the live output updates; clicking the figure
  delivers a real MouseEvent to the callback; a rerun replaces the
  session cleanly.
- **Part O (publication):** the raster-vs-vector demo runs in-browser
  and presents the export facts (formats, bytes, DPI).
- **Part P / Q / R:** the performance, testing-workflow, and capstone
  demos all execute in the browser engine and render their figures.

## 8. Browser QA and the live deployment

All browser QA ran against the production standalone (never the dev
server); the live site was additionally tested directly.

| Suite | Scope | Result |
|---|---|---|
| Navigation | 18 part pages + all 78 lessons | 498/0 |
| Exercise workflow | 23 exercises incl. the reject flow | all green |
| Assessment workflow | 3 parts full flows + lesson quiz | 20/0 |
| Final exam | eligibility, boundary, persistence | 19/0 |
| Runtime deep-dive | engine, M/N/O/P/Q/R, errors | 25/0 |
| A11y / responsive / themes | mobile 390×844 + 360×760, dark, contrast, keyboard, headings, labels | 41/0 |
| Deployed site (live) | home, course home, parts A/J/R, mp-01/42/78, exam, **real engine demo on the live domain**, mobile, zero console errors, zero failed assets | 19/0 |
| OAuth regression | A–F against the standalone | green |

**Responsive:** no horizontal overflow at 390×844 or 360×760 on the
academy home, course home, part page, lesson page, and exam page; code
blocks remain readable (width + ≥12px font).

**Themes:** light and dark render across page types; the dark class
persists across reload; content-text contrast measured 8.5:1 (light) —
small 11px muted sidebar labels measure ~3.7:1 (see P3-2).

**Accessibility (practical review, NOT a formal WCAG certification):**
heading hierarchy valid (h1 present, no skipped levels) on course home,
lesson, and exam pages; keyboard Tab reaches 8+ interactive controls
with a visible focus indicator; no icon-only buttons without accessible
names on the lesson page; the Python editor exposes
`aria-label="Python code editor"`; rendered figure images carry alt
text; the frame inspector and interactive controls expose aria-labels
and range inputs; assessment options are real buttons (not styled
divs). Chart explanations do not rely on color alone (the figureNote
prose describes each figure).

**Runtime stability:** zero uncaught page errors and zero failed
chunk/asset requests across every suite (including the live domain).

## 9. Performance and first-use experience (measured, not guessed)

Measured on the production standalone, desktop viewport, cold browser
cache (per-page engine boot; the browser HTTP-caches the engine for
later pages):

| Measurement | Time |
|---|---|
| First engine boot + full demo run (mp-63, incl. figure render) | 10.1 s |
| Warm rerun of the same demo | 0.5 s |
| First pandas demo run (fresh page, new worker + pandas import) | 13.5 s |
| First animation run (frames + channel) | 10.4 s |
| First interactive session | 10.5 s |
| Lab preset execution (engine warm from page boot) | 8.9 s |

Breakdown: the ~10 s first-run figure is dominated by engine download +
matplotlib import (~8 s of it), with Python execution and figure
rendering under ~2 s; warm reruns are sub-second. The UI communicates
this honestly ("First run downloads the Python engine once…"
/ "Downloading the engine once…" / "Running…"). No learner-facing delay
was found that warrants a redesign; no performance thresholds were
invented.

## 10. Defects found, fixed, and remaining

### Fixed in this round (with regression gates)

- **D1 (P1 × 5) — platform-parity grading failures.** The native
  verifier proves expected outputs on x86-64 (numpy default int int64),
  while the learner's browser engine is wasm32 (int32). Five exercises
  printed platform-typed numpy scalars or float drift, so the browser
  "Check" REJECTED correct solutions:
  `mpa-i1`, `mpb-b3`, `mpb-a2` (bar heights / stored x data printed as
  `[np.int64(...)]`), `mpl-a1` (argsort indices), and `mpe-a3`
  (4-decimal tight-layout solver values that differ between builds).
  **Fix:** platform-independent prints (`int(...)` conversions; census
  quantized to 2 decimals with the platform nuance taught in the
  prompt) — the NumPy course's pinned-dtype doctrine. **Regression
  gates:** the new browser-parity gate (all 216 solutions executed
  under the vendored Pyodide and compared to expected outputs) plus a
  unit test forbidding numpy integer reprs in expected outputs.
  Browser re-verified: all 5 now grade PASS.
- **D2 (P2) — answer-position bias.** 139/144 assessments and 224/240
  quizzes had the correct option first (the exam was already balanced
  5/5/5/5 by Round 30). **Fix:** seeded whole-option-object swaps —
  36/36/36/36 (assessments) and 65/63/58/54 (quizzes); no question text
  rewritten. **Regression gate:** a unit test capping any answer
  position at 60%.

### Remaining limitations (documented, not fixed)

- **L1 (P3) — exam duration is advisory.** No enforced countdown or
  deadline auto-submission; platform-wide final-exam design is
  open-book, untimed, retakeable. The 45-minute figure is presented as
  guidance. Changing this would be a feature decision, not a defect
  repair.
- **L2 (P3) — lesson code-block outputs show native numpy reprs.** Four
  display-only lesson code blocks (mp-06 area, mp-28, mp-40, mp-75)
  claim outputs containing `np.int64(...)` — accurate for the pinned
  native build a local learner runs, but an in-browser run of the same
  code prints `np.int32(...)`. Values are identical; only the dtype
  wrapper differs; the blocks are not browser-graded. Left as-is
  (locked content, no learner harm); noted for a future content pass.
- **P3-2 — muted sidebar label contrast.** 11px muted UI labels in the
  reader rail measure ~3.7:1 in light theme (below the 4.5:1 AA target
  for normal-size text). Lesson body text measures 8.5:1. A future
  design pass could darken `--muted-foreground` slightly.
- **P3-3 — worklog card-count phrasing.** Round 30's worklog said
  "165+6 PlotDoc cards"; the registry count is 165 total (Part R
  contributed 6). Corrected here; no app change.
- **P3-4 — the NumPy course's parity gate runner is uncommitted.**
  `scripts/check-numpy-browser-parity.ts` is committed but invokes
  `scripts/tmp/pyodide-diff-runner.mjs`, which is not. Round 31 commits
  a parameterized successor (`scripts/pyodide-parity-runner.mjs`); the
  numpy gate's one-line runner path can be pointed at it in a future
  round (out of this round's scope).
- **Unchanged honest gaps:** no real Google consent round-trip in QA
  (the account owner's action); in-browser execution uses the client
  Pyodide engine rather than a server sandbox (by design, since Round 13).

## 11. Coverage matrix (what was tested how)

| Area | Static audit | Automated execution | Browser (local standalone) | Browser (live deployment) |
|---|---|---|---|---|
| 18 parts / 78 lessons / syllabus | 100% | — | 100% (nav suite) | sampled (A, J, R, mp-01/42/78) |
| 216 exercises | 100% registry | 100% native + 100% wasm parity | 23 full learner flows | — |
| 144 assessments | 100% + answer keys | — | 3 parts full + lesson quiz | — |
| 20-question exam | 100% + coverage map | scoring maths (unit) | full flows incl. 16/20 boundary | render + 20 questions |
| Outputs claimed in lessons | — | 1065/1065 native | — | — |
| Python engine + M/N/O/P/Q/R | — | — | all capabilities | 1 live demo run |
| PlotDoc (165 cards) | 100% (examples verified natively) | examples verified | sampled via lessons | — |
| PlotViz (18 modes / 31 blocks) | 100% mode coverage | — | sampled (SVG rendering) | — |
| Lab (25 presets) | 100% unique ids | — | preset switch + engine run + mobile | — |
| Progress / gating | code review | — | persistence across reloads | — |
| OAuth | — | — | A–F | — |
| Mobile / themes / a11y | — | — | 5 page types × 2 viewports + dark | mobile spot-check |

## 12. Git changes (this round)

- `src/content/matplotlib/part-{a..r}.ts` — 5 exercise parity fixes
  (part-a, part-b ×2, part-e, part-l) + answer-position rebalance
  across all 18 files (whole-option swaps only).
- `tests/unit/mpl-viz.test.ts` — two regression guards
  (no platform-dependent numpy integer reprs; no answer position > 60%).
- `scripts/check-mpl-browser-parity.ts` (new) — the matplotlib
  browser-parity gate.
- `scripts/pyodide-parity-runner.mjs` (new) — the committed,
  parameterized Pyodide parity runner.
- `worklog.md` — Round 31 entry.
- This report: `docs/MPL_RELEASE_VALIDATION_R31.md`.
- Not committed (by doctrine): QA scratch scripts, screenshots, probe
  files, `.env`, cookies, the inventory JSON (a QA deliverable in
  `download/`, not project documentation).

Deployment: pushed to `origin/main`; Vercel auto-deploys; the post-push
verification (in the worklog) proves the live site serves the Round 31
build byte-identically (chunk md5 comparison).
