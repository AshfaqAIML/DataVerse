# DataVerse Academy — Page-by-Page Rebuild Blueprint

**Companion to:** `DESIGN-AUDIT.md`
**Constraint:** every change is presentation-layer only. No route, data model, lesson content, lab engine, or copy rewrite beyond the two flagged copy bugs. All educational content (10 schools · 83 subjects · 1,560 lessons · 7 lab disciplines) untouched.

**Design direction.** Premium academic-tech, referencing:
- **Linear** — token discipline, hairline borders, dense-but-calm surfaces, keyboard-first utilities.
- **Vercel** — monochrome restraint with one accent, code/terminal craft, dark-mode step-up.
- **Stripe** — editorial narrative sections, pre-flight cards, illustration-in-hero.
- **Brilliant.org** — interactive figures, numbered chapter rhythm, letter-chip quiz affordances.
- **Notion** — quiet typography, generous reading measure, icon-led nav rows.

---

## 0. Foundation layer (land once, then consume everywhere)

### F1 · Radius tokens
```css
:root {
  --dv-radius-control: 8px;   /* inputs, small chips, buttons w/ border */
  --dv-radius-card: 12px;     /* cards, list rows, menu items */
  --dv-radius-panel: 16px;    /* feature panels, dialogs, editors */
  --dv-radius-pill: 9999px;
}
```
Tailwind mapping (or a `.r-control/.r-card/.r-panel` utility family). Sweep order: shell → cards → labs → dialogs. Eliminates the 11-value scatter (`rounded-lg` 385 / `xl` 281 / `full` 259 / `md` 131 / `2xl` 90 / one-offs).

### F2 · Font-size floor
Global grep-and-fix: every `text-[10px]`/`text-[10.5px]` → 11px minimum; meta/caption pattern becomes `text-[12px]` where the card can afford it. Known sites: labs "5 verified exercises", projects "python · csv" chips, math "LAB" label, footer legal line.

### F3 · Section-header unification (lesson family)
One pattern for every lesson surface: `eyebrow-caps label + rule` for prose sections; `icon + semibold heading` reserved for callouts (terminology/mistakes/takeaways/check). Kill the green-left-bar variant on `#/lesson/*` (keep it on math, which uses it as a chapter device).

### F4 · Quiz option primitive (extract to `academy/shared.tsx`)
Letter chip (A/B/C/D) + label + hover/focus/selected/correct/incorrect states. Consume in: course lesson knowledge-check, math exercises, viz lesson, classical lesson, assessment runner (already has chips — align styling to the primitive).

### F5 · Empty/error state recipe
`icon tile + one-line title + one-line explanation + primary CTA (+ secondary link)` inside a vertically-centered `min-h-[60vh]` region. Apply to: study "Lesson not found", tutor rail, SQL schema boot, assessments list empty, dashboard revision card.

---

## 1. Global shell (`shell.tsx`)

| # | Change | Type |
|---|---|---|
| S1 | Fix 2xl overflow: header container `max-w-7xl 2xl:max-w-[1560px]`; verify brand+nav+utilities ≤ container at 1536/1728/1920 | Bug fix |
| S2 | Remove logged-out "My dashboard" 2xl CTA (duplicate of "Sign in" — same dialog) | UX fix |
| S3 | "Dashboard" nav active state → own route binding (`route === "dashboard"`) | Bug fix |
| S4 | Expand `isActive.resources` to include labs, sql/cases, dap, tutor routes | Consistency |
| S5 | Footer: normalize long programme links (`max-w-[16rem] leading-snug`, left rag acceptable; optionally shorten labels with `title=` full name); format hours as integer ("1,802 estimated hours") | Polish |
| S6 | Mobile drawer: accordion rows gain inset tint + count chips ("12 programmes"); strengthen selected item state; ensure illustration card clips cleanly | Polish |
| S7 | Desktop nav item padding audit so the row never exceeds ~820px (guard for S1) | Guard |

## 2. Home (`academy/home.tsx`)

| # | Change |
|---|---|
| H1 | Schools grid: switch to `grid grid-cols-2` rows with `items-start` + fixed min-height per row (kills baseline drift when descriptions wrap) |
| H2 | Trust chips: `whitespace-nowrap` + `flex-wrap` guard; shorten "Every output machine-verified" to fit one line at 390px |
| H3 | Dark pass: illustration card surfaces `--dv-surface-subtle` fill + `border-subtle` + one-step-brighter internal labels; CTA fill `indigo-500` in dark |
| H4 | Game-tree ✕/? glyphs: replace with muted `--dv-viz-4`/`ink-3` styled glyphs (intentional annotation look) |
| H5 | "An academy built the honest way" measure → `max-w-[60ch]` |
| H6 | Hero headline rag: `text-balance` + max-width so line breaks compose ("Learn the Foundations." / "Master the Intelligence." / "Build the Future.") |

## 3. Explore (`academy/explore.tsx`)

| # | Change |
|---|---|
| E1 | Group list by school: sticky school header row (code chip + name + "N subjects") between runs; keep card anatomy |
| E2 | Filter chips: enlarge color dots to 10px with `ring-1 ring-border`; second row wraps with `gap-1.5` rhythm |
| E3 | Card meta row: reserve a fixed-height badge line (`min-h-[24px]`) so wrapped descriptions never collide with badges |
| E4 | Locked vs Ready rows: differentiate trailing affordance (locked = muted lock, ready = accent arrow w/ hover translate) |

## 4. Schools (`academy/school.tsx`)

| # | Change |
|---|---|
| SC1 | Roadmap timeline: add a right-side companion panel (progress summary or "what you'll be able to do" list) to fill the empty column on desktop; or center the timeline with alternating sides below step 4 |
| SC2 | Timeline step hover: rail segment fills, number badge lifts — make it the signature component |

## 5. Course detail (`course/*`)

| # | Change |
|---|---|
| C1 | Curriculum cards: `line-clamp-2` descriptions everywhere (consistent truncation), full text via `title=` |
| C2 | Progress bar: visible track (`h-1.5 bg-surface-inset`) + label states ("Not started" / "3 of 80 · 4%") |
| C3 | Hero right column: reuse the math-plot/code artifact family from home (school-tinted) — no new artwork system needed |
| C4 | Stats band: equal-height tiles (label wraps accounted); tabular numerals enforced |

## 6. Module page (`course/part.tsx`)

| # | Change |
|---|---|
| P1 | Lesson rows: completed/current/upcoming states (check chip / accent left-rule + "Continue" tag / muted code) — data already exists in progress records |
| P2 | Tab bar: active tab gets ink text + accent underline; inactive `text-ink-3` |
| P3 | De-emphasize "a-01" codes to mono 11px `text-ink-3` right-aligned meta (move out of the title line) |

## 7. Lesson reader (`course/lesson.tsx` + family)

| # | Change |
|---|---|
| L1 | Adopt F3 (one header system) + F4 (quiz primitive) |
| L2 | Terminology grid: `sm:grid-cols-2` + when odd count, last card `sm:col-span-2` |
| L3 | Tables: header row left-aligned, `text-ink-2 font-medium`, zebra `bg-surface-subtle/40` on alternate rows |
| L4 | ASCII keyboard figure → designed 3-step flow (You write → Machine reads → You see) with icons and arrows (pure JSX/SVG, no image assets) |
| L5 | Micro-caps labels → 11px + `text-ink-2` |
| L6 | Sticky "On this page" rail ≥xl (mirror the classical-ai lesson) |

## 8. Math lessons (`math/*`)

| # | Change |
|---|---|
| M1 | ℤ→ℚ→ℝ flow: horizontal on ≥lg (4 nodes + arrows), vertical on small screens |
| M2 | Chapter 2 prose: split into 2-3 paragraphs with a pull-quote of the key sentence |
| M3 | Worked examples: one row style (mono value chip + explanation), all lines boxed consistently |
| M4 | "LAB" chip → 11px; difficulty pills → 11px + AA-verified fills |
| M5 | Chapter accent discipline: purple = chapter structure, amber = traps, green = execution, red ONLY for warnings |

## 9. Code blocks (all families)

| # | Change |
|---|---|
| B1 | Python Playground editor: syntax highlighting (reuse the SQL editor's tokenizer approach or a lightweight highlighter already in the dependency tree) |
| B2 | Lesson playgrounds: add line numbers to match SQL lab |
| B3 | Terminal cards: unified `--dv-radius-panel`, warm-dark chrome in light theme (keep), consistent traffic-light dot size |

## 10. Exercises & assessment runner

| # | Change |
|---|---|
| Q1 | F4 quiz primitive across all knowledge checks |
| Q2 | Knowledge-check counter ("1/3 · 0 correct") → 12px + progress dots |
| Q3 | Assessment runner pre-flight card: vertically center in `min-h-[70vh]`; add "Pass mark: 80%" caption style; keep stats strip (already excellent) |

## 11. Student dashboard (`dashboard/StudentDashboard.tsx`)

| # | Change |
|---|---|
| D1 | Fix "13 of 2" → "Goal reached · 13 activities today (goal 2)" |
| D2 | Weekly chart: pad client-side to the full 7 days (zeros render as baseline ticks); rounded bar caps; segment colors → `--dv-primary` / `--dv-viz-5` / `--dv-viz-2` with distinct lightness |
| D3 | "Recommended revision" void: when empty → F5 empty state (or collapse the card) |
| D4 | Achievements: badge tier states (locked = outline + ink-3 icon; earned = tinted fill + accent ring), retire the generic star |
| D5 | Goal card: align ring/banner/stepper spacing; "58%" label offset 8px from the fill; stepper hit-target ≥32px |
| D6 | Stat tiles: 12px captions, consistent single-line labels (rewrite the one wrapping label) |

## 12. Labs

| # | Change |
|---|---|
| V1 | SQL Lab: results pane is the primary region — editor auto-height (`min-h-[220px]`, grow with content), results table directly beneath with row-count + timing meta; schema card shows skeleton rows while the engine boots; boot banner gets a spinner + step label; kbd chip in Run button gets proper padding |
| V2 | Lab index cards: meta 11.5–12px; icon tiles per discipline (exists) + one-line "engine" tag |
| V3 | Playground: B1 highlighting; notes card joins the editor card visually (same panel family) |

## 13. AI tutor (`academy/tutor.tsx`)

| # | Change |
|---|---|
| T1 | Empty state: centered Ada mark (reuse BrandGlyph family), one-line prompt, 4 compact suggestion cards (icon + text) |
| T2 | Composer: `bg-surface` field + `border-border-subtle` + focus ring; send button enabled/disabled states with real contrast |
| T3 | Rail: min-height aligns with chat panel; history items get favicon-style topic chips + truncation with tooltip |
| T4 | Reduce footer weight on tool pages (optional): compact footer variant for `#/tutor`, `#/sql/lab`, `#/playground` |

## 14. Forms / dialogs / dropdowns

| # | Change |
|---|---|
| FD1 | Auth dialog: field focus rings unified to `--dv-focus-ring`; error state keeps inline text (verified good) |
| FD2 | Dropdowns: radius → F1 card token; item hover `bg-accent` (already); add `shadow-e3` consistency check |

## 15. Themes

| # | Change |
|---|---|
| TH1 | Dark illustration cards: surface-subtle fill + border + label step-up |
| TH2 | Dark primary CTA: one step brighter fill (`indigo-500`) |
| TH3 | Verify both themes on every F1/F2 sweep target (screenshot pair per route) |

## 16. Mobile / tablet

| # | Change |
|---|---|
| MB1 | Home hero headline: `text-balance` + tighter size step at <sm |
| MB2 | Drawer accordions: F5 affordance + count chips |
| MB3 | Stepper/touch targets ≥32px globally (`h-9` floor for icon buttons) |
| MB4 | Re-verify 390/360 after S1 (overflow guard) |

## 17. Systemic

| # | Change |
|---|---|
| SY1 | `@media print { .dv-reveal { opacity: 1 !important; transform: none !important; } }` |
| SY2 | Remove 7 dead CSS classes (~35 lines) |
| SY3 | Optional: prune 32 unused shadcn files (tree-shaken in build; housekeeping only) |
| SY4 | Radius sweep per F1 with a codemod-style grep pass |

---

## Rollout order (safest → boldest)

1. **P0 bug fixes** (S1–S4, D1, D2) — each independently shippable, verifiable in one screenshot pair.
2. **Foundation tokens** (F1, F2) — no visual surprises, just discipline.
3. **Component primitives** (F4, F5) + their consumers (L1, Q1, T1, V1-schema, D3).
4. **Page sweeps** (H, E, C, P, L, M, D, V, T families) — one page family per change set, screenshot-verified light+dark.
5. **Theme + mobile passes** (TH, MB) — final, verified across the matrix.

Every step keeps the route table, content modules, engines, and database records untouched. Verification protocol per step: scroll-through screenshot (light + dark) + layout-check script + zero console errors + `bun run test` (173 tests must stay green).
