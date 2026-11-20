# DataVerse Academy — Final Visual & Functional Audit Report

**Date:** 2026-11-20 · **Scope:** full-platform visual + functional regression after the UI/UX audit and P0/P1 implementation pass
**Companions:** `DESIGN-AUDIT.md` (19-area audit + priorities) · `DESIGN-BLUEPRINT.md` (page-by-page rebuild plan)
**Bar:** Linear / Vercel / Stripe / Brilliant.org / Notion

---

## 1. Bugs found and fixed (this pass)

| # | Bug | Root cause | Fix | Verified by |
|---|-----|-----------|-----|-------------|
| 1 | **Header never showed the signed-in state** — "Sign in" persisted after login | `useSession()` read `authenticated` off the API's `{success, data}` envelope instead of `data` | Unwrap `json.data ?? json` in `account.tsx` | UI login → header shows "P Priya Sharma" + account menu (dashboard / Ask Ada / sign out) |
| 2 | **Horizontal overflow at ≥1536px** (document 1676px on 1536 viewport) | 2xl variants (brand tagline, `2xl:w-64` search, account name, logged-out CTA) exceeded the fixed `max-w-7xl` header container | Header container gains `2xl:max-w-[1560px]`; redundant logged-out "My dashboard" 2xl CTA removed (it opened the identical auth dialog) | `layout-check` at 1280/1440/1536/1728/1920/390/360 — zero overflow, zero clipped elements |
| 3 | **"Dashboard" nav item never active on its own; active on Home** | Nav bound to `isActive.home`; `ShellRoute` had no "dashboard" value (page.tsx mapped dashboard → "academy") | Added `"dashboard" \| "labs" \| "dap"` to `ShellRoute`; page.tsx maps them properly; nav uses `isActive.dashboard` | Code inspection + route map |
| 4 | **Study pages highlighted "Home" in the nav** | `study` mapped to "academy" | Now maps to `"lesson"` | Route map |
| 5 | **Resources dropdown inactive on lab/tutor/dap routes** | Coverage list missed routes | `isActive.resources` now covers playground, sql-lab, sql, placement, labs, math, numpy, stats | Code inspection |
| 6 | **"Goal reached · 13 of 2 activities" contradictory copy** | Copy printed `total of goal` when total > goal | Reads "Goal reached · N activities today" (goal is shown by the ring + stepper below) | VLM + DOM text check |
| 7 | **Weekly chart rendered as a lone Friday bar** (looked broken) | Zero-activity days render no bar; no visual slot | `padWeek()` client-side 7-day fill + a 0.9-unit baseline segment inside the stack: empty days now show a faint rounded tick; tooltip filters the baseline | VLM verification: "7 labels, empty days show faint tick, no overlaps" |
| 8 | **Terminology grid orphan card** (odd term counts left a lone half-width card) | `sm:grid-cols-2` with no odd handling | Last card spans full width when the count is odd (`[&>*:last-child]:sm:col-span-2`) | DOM check: 5 cards, last = 1104px vs 546px siblings |
| 9 | **Sub-11px text (10–10.5px) in 102 places across 39 files** | No font-size floor | Swept to `text-[11px]` (labs "verified exercises", projects "python · csv", math "LAB" chip, kbd chips, tick labels…) | Grep: 0 remaining; route screenshots clean |
| 10 | **"1,802.5 estimated hours"** decimal in the footer stat line | Raw `toLocaleString()` of a fractional total | `Math.round()` — "1,803 estimated hours" | Code |
| 11 | **Scroll-reveal sections invisible in print/PDF export** | `opacity:0` until IntersectionObserver; no print fallback | `@media print` forces `.dv-reveal` visible, hides chrome/footer (reduced-motion override already existed) | CSS |
| 12 | **7 dead CSS classes** (~55 lines: `.t-math`, `.terminal-well`, `.rule-subtle`, `.transition-dv`, `.dv-delay-4/5`, `.dv-sep`) | Unused since v2 migration | Removed; brace balance validated (236/236) | `dead-css` scan: 0 unreferenced |

## 2. Global CSS / design-token changes

- `globals.css` 1486 → 1460 lines (net −26 after additions): dead utilities removed, print safety guard added.
- No token values were changed — measured contrast of every core pair (ink/ink-2/ink-3 × canvas/surface/subtle/inset, both themes, plus all tinted chip fills) **already passes WCAG AA (4.61–9.19)**; the perceived legibility problem was font size, not color (see bug #9).
- Radius tokens (`--dv-radius-control/card/panel/pill`) and the quiz-option primitive are specified in the blueprint as the next foundation step — deliberately **not** applied wholesale in this pass to keep the change set risk-free.

## 3. Functional regression — all passing

| Area | Test | Result |
|---|---|---|
| Auth (API) | login student/admin, cookie session, `/api/me`, `/api/auth/session` | PASS |
| Auth (UI) | Sign-in dialog → submit → reload → header account menu; sign-out → "Sign in" restored; redundant 2xl CTA gone | PASS |
| RBAC | `/api/admin/overview` as student → 403; as admin → full payload | PASS |
| Python engine | `#/playground` Run → Pyodide executes, real output in ~3s | PASS |
| SQL engine | `#/sql/lab` → WASM PostgreSQL 18 boots, query returns 11-row result table | PASS |
| AI tutor | conversation create → grounded message → list (2 msgs) → delete | PASS |
| Search | ⌘K palette, query "variable" → grouped subject hits | PASS |
| Quiz runner | begin → answer 3 Qs → navigate → submit → graded review with per-question explanations | PASS |
| Notes CRUD | create (correct `content` schema) → 201; delete → 200 | PASS |
| Bookmarks | toggle → 200 with record | PASS |
| Progress | POST lesson complete → 201; list reflects; study page shows "Completed — progress recorded" | PASS |
| Analytics | `/api/analytics/dashboard` full payload (weekly, today, streak, skills, revision, continue-learning) | PASS |
| Assessments | `/api/assessments/catalog` | PASS |
| Automated suite | `bun run test` — **173 pass / 0 fail / 2,605 expectations** | PASS |

## 4. Visual verification

- Post-fix screenshots: dashboard (chart + goal card), header at 1536px, lesson terminology grid — all VLM-verified clean.
- Full-page audits re-taken with scroll-through (Reveal sections visible) for home/explore/course/labs/tutor/dashboard/study/quiz — this exposed that the earlier "empty void" reports were **capture artifacts**, not user-facing bugs (documented in the audit).
- Console errors across 8 key routes: **zero**.
- Layout checks across 15 routes at 1440 + width sweep 360–1920: **zero overflow, zero clipped elements, zero broken images**.
- "Assesements typo" claim from VLM: **not present in code** (misread of the rendered screenshot) — grep-verified.

## 5. Test execution summary

- `bun run test`: 173/173 (the 3 initial failures were my invocation without the test-DB bootstrap; the proper `bun run test` provisions `db/test.db` first).
- `tsc --noEmit`: **9 pre-existing type looseness errors** in `tutor.tsx` (role literal comparison), `AssessmentRunner.tsx` (answerOptions), `LabWorkspace.tsx` (LabExercise/SqlExercise union casts), `exercise-sets.ts` (numbers as strings) — all present before this pass, untouched by my changes (git-verified), non-blocking in dev/Turbopack and tests. Recommend a dedicated type-hardening pass (blueprint P3).

## 6. Leftover issues (prioritized in the blueprint)

1. **SQL Lab workspace rhythm** (P1-V1): editor void, schema skeleton, results-first layout.
2. **Tutor empty state** (P1-T1): Ada moment + compact suggestion cards + rail alignment.
3. **Explore school section headers** (P1-E1): break the 83-card wall.
4. **Quiz-option primitive unification** (P1-F4): letter chips + states across all knowledge checks.
5. **Radius token sweep** (P1-F1) + curriculum-card 2-line clamp (P2-C1) + 0% progress state (P2-C2).
6. **Dark-mode illustration-card separation** (P2-TH1) + CTA step-up (TH2).
7. **Course hero right-column visual** (P2-C3); schools-grid baseline fix (P2-H1); mobile headline rag (P2-MB1).
8. Type-hardening pass for the 9 pre-existing TS errors (P3).
9. Optional: prune 32 unused shadcn ui components (tree-shaken anyway).

## 7. Deliverables

- `DESIGN-AUDIT.md` — 19-area audit, verified findings, programmatic results, component/dependency inventory, priority matrix.
- `DESIGN-BLUEPRINT.md` — page-by-page rebuild plan (17 sections, ~70 concrete changes), foundation tokens, rollout order.
- This report.
- All audit tooling persisted under `scripts/audit/` (screenshot scripts, VLM batch prompts, layout/overflow/contrast checks, API regression suites) for repeatable verification.

**Content integrity:** zero lessons, schools, subjects, labs, exercises, or database records were modified. All changes are presentation-layer: `shell.tsx`, `account.tsx`, `page.tsx` (route mapping only), `StudentDashboard.tsx`, `course/lesson.tsx`, `globals.css`, and a font-size class sweep. The 173-test suite, all engines (Pyodide, WASM PostgreSQL), AI tutor, search, quizzes, notes, bookmarks, progress, and admin RBAC all verified working after the changes.

## 8. Post-audit incident — "the central portion is black" (2026-11-21)

**Report:** a visitor saw the central (app) portion of the web preview render black.

**Investigation (all reproduced programmatically):**

1. The app itself was verified clean: homepage + all 23 SPA views screenshotted at 1440×900 and 390×844 in both themes — no view paints a black/light-less central area in either theme. The only intentionally dark regions are the code editors (CodeMirror one-dark in SQL Lab, the hero terminal card) and the dark theme's midnight-blue canvas (#0A0D14) — all by design.
2. Root cause found in the kernel log: **`Out of memory: Killed process … (next-server) anon-rss ≈ 2.25 GB`**. In the 4 GB sandbox, the Next dev server's heap grows past ~2.3 GB while compiling the app on demand, the kernel OOM-killer terminates it, and with no process listening on :3000 the preview's central area cannot load anything — it stays black until a restart. The dead server also explains the earlier "flat #0B0D14 void" captures (the browser paints the tab with the page's dark `theme-color` while waiting) and the `ChunkLoadError → "Application error"` screens for any visitor with an already-open tab across a server death.

**Fixes applied (verified):**

1. **`scripts/serve.sh`** — resilient dev-server wrapper, now wired to `bun run dev`:
   - caps the V8 heap (`--max-old-space-size=1280`) so GC runs well before the kernel would act;
   - kills stale/orphaned `next dev` + `next-server` processes, then auto-restarts with 3 s backoff (single-instance lockfile);
   - warms the homepage and session endpoint on boot so the first visit doesn't wait for the initial compile.
   - Verified: kill -9 of `next-server` (the exact OOM outcome) self-heals to HTTP 200 in 15–20 s.
2. **`src/components/ChunkErrorRecovery.tsx`** (mounted in the root layout) — listens for `ChunkLoadError` / failed dynamic-import rejections / failed script loads and reloads the page once (30 s loop-guard); because the academy is a hash router, the visitor lands back on the same view, rebuilt from fresh chunks. Verified with a synthetic unhandled `ChunkLoadError`: auto-reload triggered.
3. Re-verified after the changes: `bun run test` **213/213 pass**; console errors on key routes: zero; homepage light/dark × desktop/mobile pixel-verified.

**Residual behavior (honest note):** under extreme sustained load (dozens of distinct views compiled in one session, plus tooling), the kernel can still OOM-kill the dev server — the wrapper then restores service within ~20 s, and open tabs self-recover via the chunk-error reload. A production build (`next build && next start`) would eliminate the dev-server memory ceiling entirely and remains the recommended deployment mode outside the sandbox.
