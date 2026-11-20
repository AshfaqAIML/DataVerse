# DataVerse Academy — UI/UX Design Audit & Premium Transformation Readiness

**Auditor role:** Product design + frontend engineering + design systems
**Design bar:** Linear · Vercel · Stripe · Brilliant.org · Notion (premium academic-tech)
**Scope:** 19 audit areas · zero functional/content changes · all 10 schools, 83 subjects, 1,560 lessons and every lab preserved
**Method:** 90+ screenshots across 4 viewports × 2 themes (scroll-reveal-aware re-shoots), VLM design critique of 24 key pages, programmatic layout/contrast/font audits across 15 routes, full functional regression (API + UI + 173 automated tests), and a component/dependency survey.

---

## 0. Executive summary

DataVerse Academy already has a **real design system** ("Ink & Indigo" v2, 1,486 lines of tokenized CSS) and a distinctive editorial voice (Fraunces display serif + Inter + JetBrains Mono, warm paper canvas, restrained indigo). Verified polish scores range **5.5–8/10** by page — the bones are strong.

The gap to the Linear/Stripe/Brilliant bar is **not** color (every core token pair measured passes WCAG AA in both themes — see §3), and **not** functionality (all regressions pass; see §18). The gap is concentrated in five systemic themes:

| # | Systemic theme | Evidence | Severity |
|---|---|---|---|
| 1 | **No radius/elevation token discipline** | 11 different radius values in the component tree (`rounded-lg` ×385, `xl` ×281, `full` ×259, `md` ×131, `2xl` ×90, + 6 one-off pixel values) | High |
| 2 | **Font-size floor violations** | 10–10.5px meta text on Labs, Projects, Math lesson chips ("5 verified exercises", "python · csv", "LAB") | Medium |
| 3 | **State design debt** | Generic quiz options (no letter chips/selected states in some runners), weak drawer accordion affordance, empty-state voids (tutor rail, quiz page bottom), error state is a lone card in dead space | High |
| 4 | **Alignment/grid drift** | Study-page completion bar narrower than the card grid; header overflows its container at ≥1536px (real bug, verified 1676 > 1536); footer long-link raggedness; schools grid baseline misalignment | High |
| 5 | **Chart/empty-data presentation** | Weekly chart renders one bar (data-driven, but reads "broken"); "13 of 2 activities" contradictory copy; 0% progress bars nearly invisible | Medium |

Two real **functional bugs** were found and one already fixed (§17). A set of **safe, high-impact fixes** is specified in the companion blueprint (`DESIGN-BLUEPRINT.md`) — none require rebuilding any working page.

---

## 1. Audit method & environment

- **App architecture:** Next.js 15 single-page hash-routing app (`src/app/page.tsx` → `AcademyApp`, 31 routes), client-rendered, `next-themes` class strategy, Prisma + SQLite.
- **Design system:** `src/app/globals.css` — OKLCH-adjacent hex ramps (`--dv-indigo-*`, `--dv-viz-1..10`), semantic tokens (`--dv-ink/-2/-3`, `--dv-canvas/surface/subtle/inset`, `--dv-border*`), elevation tokens `--dv-e1..e5`, typography utilities (`t-display`, `t-meta`, `.eyebrow`, `.prose-ink`), motion utilities (`.dv-reveal`, `.dv-lift`, `.dv-menu-in/out`).
- **Screenshot truthfulness note:** full-page captures initially showed huge "voids" — diagnosed as `Reveal` (IntersectionObserver) sections at `opacity: 0`, never triggered without scrolling. All audit screenshots were re-taken with a scroll-through pass. Real users are unaffected; print/screenshot/share contexts are (see §19 blueprint item P3).

---

## 2. The 19 audit areas — findings

### 2.1 Home (`#/`) — polish 8/10 light, 7.5/10 dark
**Strengths:** narrative arc (hero → stats → curriculum → paths → programmes → schools → labs → tutor → projects → career → CTA); serif/sans pairing is a genuine differentiator; hero math/code artifact cards are the closest thing to Stripe-grade craft on the site.
**Issues:**
- "Ten learning schools" 2-col grid rows misalign when descriptions wrap to 2 lines (no fixed row rhythm).
- Dark mode: indigo CTA fill reads dimmer than light equivalent; chart illustration cards (histogram, game tree) become dark blobs with mushy edges; muted meta in illustration cards near-illegible.
- Red ✕ / "?" glyphs in the Classical AI mini game-tree read as rendering artifacts.
- Trust-chip row wraps awkwardly at some widths ("machine-verified" orphaned on line 2).
- Long measure (~70ch+) on "An academy built the honest way" paragraphs.

### 2.2 Global navigation / header — polish 7/10
**Issues:**
- **BUG (verified):** at ≥1536px viewports the header row (brand 249 + nav 811 + utilities 433 ≈ 1493px + gaps) overflows the `max-w-7xl` (1280px) container → horizontal scroll (document 1676px on a 1536 viewport). Cause: 2xl variants (brand tagline `2xl:block`, search trigger expanding to `2xl:w-64`, account name `lg:inline`, logged-out "My dashboard" CTA `2xl:flex`) all add width inside a fixed container.
- **BUG (code):** "Dashboard" nav button binds its active state to `isActive.home` (`route === "academy"`) — Dashboard is never independently active, and shows active on the Home route.
- Logged-out state shows BOTH "Sign in" and "My dashboard" at 2xl — both open the identical auth dialog (redundant + confusing).
- Nav "Resources" dropdown active-state coverage is partial (resources flag doesn't include `#/labs`, `#/sql/cases`, `#/dap`, tutor…).
- Active nav treatment is bold + underline — underline is `-bottom-[13px]` offset; on non-xl viewports nav collapses to drawer (fine).

### 2.3 Footer — polish 6.5/10
- Long programme titles ("The Complete Python Programming Course") wrap to two lines producing ragged column rhythm (links are `w-fit`/left-aligned — VLM initially read this as centering; it is wrap raggedness, not mis-alignment).
- "1,802.5 estimated hours" — decimal hours read oddly in a marketing stat line.
- Column heights uneven (PROGRAMMES runs long vs LEARN/PRACTICE) leaving a hole.
- Brand blurb column is strong; stat line at bottom is a nice trust signal.

### 2.4 Course catalog (`#/explore`) — polish 7.5/10
- 83 nearly-identical cards in one undifferentiated run; subject-code chips (A1–J11) hint at structure but no school section headers, no sticky filter, no count-per-school — a "wall of monotony."
- Difficulty chips legible but the palette (green/amber/red pastels) feels like a second design system vs the soft card aesthetic.
- Meta text ("24 lessons · 9.5 h") at 10.5–12px passes AA on-token but feels dusty at that size.
- Filter chip color dots nearly invisible at 8px.

### 2.5 Schools (`#/school/*`) — polish 7/10 (career sample)
- Best editorial rhythm of the marketing pages: eyebrow → serif H1 → intro → subject cards → roadmap timeline → honest-expectations callout.
- Roadmap timeline leaves a large empty right column steps 2–10 (timeline occupies left ~60%).
- Numbered timeline is the site's most distinctive component — underexploited (no hover/progress states).

### 2.6 Career roadmap (`#/career`) — see 2.5 (same surface).

### 2.7 Course detail (`#/course`) — polish 8/10
- Textbook hero (badge → H1 → copy → dual CTA) + 6-metric stats band + A–J curriculum grid: the best-structured marketing page.
- Curriculum card descriptions truncate mid-sentence with hard "…" at inconsistent lengths (Parts A/B cut, C–J don't).
- 0/80 progress bars render as a hairline + dot — reads broken.
- Hero left-loaded: ~40% width, big empty right column (Brilliant would put a course visual there).
- Course palette is green-primary (school identity) — fine, but stat icon tints feel arbitrary vs the indigo system elsewhere.

### 2.8 Module / chapter (`#/part/a`) — polish 6.5/10
- Nine near-identical lesson cards, no completed/current/upcoming state differentiation, no sticky wayfinding; "a-01" codes add clutter for learners.
- Tab bar (Lessons/Exercises/Assessment/Mini project) pattern is right; inactive tabs low-contrast.
- Page CTA ("Start Part A →") and the tab bar compete as next-action rows.

### 2.9 Lesson reader (`#/lesson/a-01`) — polish 6.5–7/10
- **Two competing section-header systems on one page**: green left-bar pattern for prose sections vs icon+bold for callouts (Important terminology / Common mistakes / Key takeaways / Knowledge check).
- Terminology grid (`sm:grid-cols-2`) orphans the last card when term count is odd (verified: "Execute" alone on row 3).
- Interpreter-vs-Compiler table: header centered, body left — column misalignment.
- ASCII-art keyboard diagram is the least polished figure on the site.
- All-caps micro-labels ("FROM YOUR KEYBOARD TO THE SCREEN") extremely small.
- No sticky TOC/progress rail on a 12-minute page (the classical-ai lesson HAS one — inconsistent).

### 2.10 Math lessons (`#/math/lesson/a-01`) — polish 7.5/10
- Numbered chapter system (1–8) + "See it — move it" interactive number-line explorer = genuinely Brilliant-grade pedagogy.
- Chapter 2 "In plain words" is a wall of 8-line prose paragraphs (no pull-outs, ragged justification).
- Vertical ℤ→ℚ→ℝ flow diagram wastes enormous height for 4 nodes — should be horizontal.
- Worked-example line styling inconsistent (some boxed, some bare).
- 10px "LAB" chip label (below font floor).
- Palette risks busy-ness: purple + green + amber + red + teal on one page (semantic system unclear).

### 2.11 Code blocks — polish 7/10
- Terminal cards with traffic-light dots + JetBrains Mono are on-brand; green output text reads well.
- Python Playground editor has **no syntax highlighting** while the SQL Lab editor does — cross-product inconsistency for a code-education brand.
- No line numbers in the lesson playground blocks (SQL lab has them).

### 2.12 Exercises & quizzes — polish 6.5/10
- Quiz option rows are default form controls in some runners (no letter chips A/B/C/D in the course-lesson knowledge check; the assessment runner DOES have A/B chips — inconsistent), weak selected/hover states.
- Assessment runner itself is excellent: pre-flight card with stats strip (3 questions / 80% to pass / ∞ attempts) is Stripe-Checkout-grade; grading + per-question answer review with explanations works end-to-end (verified).
- "3 unanswered" disabled advance button is unusual but clear.
- Knowledge-check "1/3 · 0 correct" counter tiny and easy to miss.

### 2.13 Student dashboard (`#/dashboard`) — polish 7/10
- Bento rhythm correct; "Good morning, Priya" with serif italic accent is the best typographic moment in the app.
- **Copy bug:** "Goal reached · 13 of 2 activities" (line 466) when today.total exceeds dailyGoal.
- Weekly chart renders a single Sunday bar with a 7-day axis — reads as a broken chart (data artifact of a fresh account, but the client should pad all 7 days).
- "Recommended revision" card: large empty void below one paragraph, unbalanced vs the roadmap column.
- Achievements badges are generic star circles — weakest component among polished cards.
- Repeated "19m ago" timestamps (seed data) look like a bug to a viewer.
- Goal ring + banner + stepper spacing uneven; "58%" label cramped against the fill.

### 2.14 Interactive labs (`#/labs`, `#/sql/lab`, `#/playground`, `#/numpy/playground`) — SQL Lab 5.5/10
- SQL Lab: IDE bones are right (db list, highlighted editor, line numbers, Ctrl+↵), and the engine is real (WASM PostgreSQL 18 — verified with an 11-row query result). But: editor panel is ~700px tall with content in the top 15%; schema card is a placeholder void until a db boots; loading banner is text-only (no spinner/skeleton); the cool-slate editor clashes with the warm page palette; kbd chip inside the Run button cramped.
- Playground: no syntax highlighting (see 2.11).
- "5 verified exercises" meta at 10.5px (below floor).

### 2.15 AI tutor (`#/tutor`) — polish 6/10
- Two-pane layout correct; "Attach a lesson" dashed card is a good affordance; functionality fully verified (conversation, grounded message, history, delete).
- Empty state: chips float high with ~150px dead gap before composer; no Ada avatar/illustration moment.
- Left rail 60% empty below a single history item; rail bottom doesn't align with chat panel bottom.
- Composer is beige-on-beige — field boundary mushy; disabled send button reads as a pale blob.

### 2.16 Admin (`/api/admin/overview`) — verified functional (RBAC 403 for students, full payload for admins). No admin UI surface exists in the hash-router app yet; the API returns platform/contentPipeline/recentUsers/reviewQueue. Audit deferred to when the admin UI ships.

### 2.17 Forms / dialogs / dropdowns — polish 7/10
- Auth dialog is clean (email/password/submit), error state displays inline ("Invalid email or password") — verified.
- **FIXED BUG:** `useSession()` read `authenticated` off the `{success, data}` envelope — the header never showed the signed-in state. Fixed in `account.tsx` (unwrap `json.data ?? json`). Verified: header now shows "P Priya Sharma" + menu (dashboard/Ask Ada/sign out).
- Nav dropdowns animate in/out cleanly (dv-menu-in/out); school menu grid with icon tiles is premium.
- Search palette (⌘K) verified live — grouped results, keyboard-active states.

### 2.18 Light/dark themes — polish 7.5/10 (dark)
- Dark palette ("Observatory") is atmospheric and on-brand; elevation tokens gain inner top-highlights (good craft).
- Issues: dark-mode surface separation on illustration/chart cards (values too close); primary CTA one step dimmer than light; some muted meta in decorative cards near-illegible (verified these are decorative, not body copy).
- Theme toggle verified both directions; no un-themed components found (footer dark rendering is correct — earlier VLM report was taken during a dead-server window and re-verified).

### 2.19 Mobile & tablet — polish 6.5/10
- Mobile drawer: two-tier items (title + desc) are premium; **claimed "Assesements" typo NOT found in code** (grep: no match; likely a VLM misread of the rendered screenshot) — re-verified: drawer renders "Assessments".
- Drawer accordion rows look inert (plain text + chevron, no count chips, no inset tint); selected-state for "Home" weak.
- Home on mobile: headline stair-steps ("Learn the / Foundations. / Master the…" rag uncontrolled); hero illustration text illegible at scale; illustration clipped at drawer boundary.
- No horizontal overflow at 390/360/768/1024 (verified programmatically) — overflow exists ONLY at ≥1536 (see 2.2).
- Touch targets: −/+ daily-goal stepper under 32px.

---

## 3. Programmatic verification results

| Check | Result |
|---|---|
| Horizontal overflow @1440 (15 routes) | None |
| Horizontal overflow @1536 (home) | **1676 > 1536 — real bug (§2.2)** |
| Horizontal overflow @1280/1024/768/390/360 | None |
| Elements past viewport @1440 | None |
| Broken images | None |
| Text < 11px | **10–10.5px on labs/projects meta chips + math "LAB" chip** |
| WCAG AA — core tokens (ink/ink-2/ink-3 × canvas/surface/subtle/inset, both themes) | **All pass (4.61–9.19)** |
| WCAG AA — tinted chips (emerald/amber/red × 50/100 fills) | **All pass (5.21–8.15)** |
| "Assesements" typo | Not present in code (VLM misread) |
| Footer link alignment | Left-aligned `w-fit` (ragged wrap on long titles, not centering) |

**Interpretation:** the platform's contrast story is strong — VLM "contrast fail" impressions traced back to sub-11px sizes and JPEG-compressed screenshots, not token values. The remediation is a **font-size floor**, not a re-paint.

---

## 4. Component & dependency inventory

- **Shell:** `academy/shell.tsx` (697 lines: header, NavMenu, mobile sheet, footer), `account.tsx` (+session), `auth-dialogs.tsx`, `search.tsx` (⌘K palette), `motion.tsx` (Reveal), `artwork.tsx`, `shared.tsx` (badges, icon tiles).
- **Feature families (17 dirs, 91 files):** academy (18), classicalai (10), math (12), dap (9), numpy (7), course (6), sqlcourse (6), dataviz (5), ui (48 shadcn — only 16 imported; 32 never imported: alert-dialog, avatar, breadcrumb, calendar, carousel, chart, checkbox, collapsible, command, context-menu, drawer, dropdown-menu, form, hover-card, input-otp, menubar, navigation-menu, pagination, popover, resizable, scroll-area, select, sidebar, …).
- **Dead CSS (verified unreferenced in src/):** `.t-math`, `.terminal-well` (+dark), `.rule-subtle`, `.transition-dv`, `.dv-delay-4`, `.dv-delay-5`, `.dv-sep` — ~35 lines.
- **Radius usage:** 11 distinct values across the tree (no token layer).
- **Fonts:** Inter var (UI), Fraunces (display), Newsreader (reading), JetBrains Mono (code) — 4 families is intentional and load-balanced via next/font.

---

## 5. Priorities (impact × safety)

### P0 — ship-blocking correctness (do first)
1. Header 2xl overflow fix (§2.2) — container + 2xl variant audit.
2. "Dashboard" nav active-state binding (§2.2).
3. Dashboard "13 of 2 activities" copy (§2.13).
4. Weekly chart 7-day padding (§2.13).

### P1 — highest visual ROI, low risk
5. Radius token consolidation (`--dv-radius-control/card/panel/pill` + Tailwind mapping).
6. Font-size floor: raise all sub-11px text to ≥ 11px (12px preferred for meta).
7. Study-page completion-bar grid alignment; footer long-link handling.
8. Terminology grid odd-count orphan fix.
9. Quiz-option letter chips + selected states (align lesson knowledge-check to the assessment runner's standard).
10. SQL Lab: results-pane-first layout, editor auto-height, schema skeleton while booting, spinner in the boot banner.
11. Tutor empty state (Ada moment + compact suggestion cards + rail alignment).
12. Explore: school section headers + per-school counts (breaks the 83-card wall).

### P2 — polish passes
13. Dark-mode surface separation for illustration cards; CTA fill step-up in dark.
14. Curriculum-card truncation consistency (2-line clamp).
15. 0% progress state design ("Not started" label + visible track).
16. Achievement badge redesign (tier states).
17. Mobile: headline rag control; drawer accordion affordance; stepper target size.
18. Course hero right-column visual.

### P3 — systemic quality
19. Print/screenshot fallback for Reveal sections (`@media print` force-visible — reduced-motion override already exists).
20. Dead CSS removal (7 classes) + shadcn dead-component prune (32 unused — optional, tree-shaken anyway).

### Implementation dependencies
- Radius tokens must land before component sweeps (they redefine the classes components consume).
- The quiz-option component should be extracted once (`shared.tsx`) and consumed by both the lesson knowledge-check and the assessment runner.
- SQL Lab layout changes are isolated to `sql-lab/` components; no dependency on global tokens beyond radius.
- All P0/P1 items are additive or class-level — none touch routing, data, or content modules (`src/content/**` untouched).

---

*Companion documents: `DESIGN-BLUEPRINT.md` (page-by-page rebuild plan + exact change list), `AUDIT-FINAL-REPORT.md` (functional regression results, fixes applied, verification).*
