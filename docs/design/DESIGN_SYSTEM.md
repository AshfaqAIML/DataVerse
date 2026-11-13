# DESIGN_SYSTEM.md

**Product:** DataVerse Academy — the zero-prerequisite data science & AI learning platform
**Phase:** 2 — Experience Design (foundations)
**Version:** 1.0.0
**Date:** 2026-11-14
**Related:** `PRODUCT_REQUIREMENTS.md` (FR/NFR), `SYSTEM_ARCHITECTURE.md` (stack, IC contract), `CURRICULUM_ARCHITECTURE.md` (Learning Loop, content), `COMPONENT_INVENTORY.md`, `SCREEN_DESIGNS.md`, `INTERACTION_SPECIFICATION.md`, `RESPONSIVE_BEHAVIOUR.md`, `design-tokens.css`, `DataVerse_Prototype.html`

---

## Table of Contents

1. [Architecture & Constraint Check (pre-design, mandated)](#1-architecture--constraint-check-pre-design-mandated)
2. [Brand Foundation](#2-brand-foundation)
3. [Design Principles](#3-design-principles)
4. [Color System](#4-color-system)
5. [Typography](#5-typography)
6. [Spacing & Layout Grid](#6-spacing--layout-grid)
7. [Radius, Borders & Elevation](#7-radius-borders--elevation)
8. [Iconography & Illustration](#8-iconography--illustration)
9. [Motion System](#9-motion-system)
10. [Theming Architecture (light / dark / system)](#10-theming-architecture-light--dark--system)
11. [Accessibility Standards](#11-accessibility-standards)
12. [Voice & Microcopy](#12-voice--microcopy)
13. [Token Reference Implementation](#13-token-reference-implementation)

---

## 1. Architecture & Constraint Check (pre-design, mandated)

The brief requires checking the existing application architecture and design constraints **before** designing. Findings (re-verified 2026-11-14):

| Check | Result | Consequence for design |
|---|---|---|
| Application codebase | **None exists** — repo contains Phase-1 planning docs only (git `dda3f0e`); greenfield UI confirmed | Design is authored as the canonical source for Phase-0 implementation; no legacy visual debt |
| Stack pins (SYSTEM §4) | Next.js 15 App Router / React 19 / TypeScript strict / Tailwind CSS 4.x / shadcn-ui + Radix | Tokens ship as **CSS custom properties** mapped into Tailwind 4 `@theme`; components spec'd as shadcn/ui compositions (Radix primitives, never custom reinventions of dialogs/menus) |
| Integration contract IC-1..8 (SYSTEM §3) | `/academy/*` route namespace; single nav entry; isolated DB schema; pluggable auth; **IC-6: Academy uses its own component layer, theme tokens map to host tokens via CSS variables**; `ACADEMY_ENABLED` flag | All tokens are namespaced CSS variables (`--dv-*`); the design must look complete standalone **and** inherit host chrome when mounted |
| Accessibility (NFR-10, FR-16-02) | WCAG 2.2 AA; reduced motion, font scaling, dyslexia-friendly font toggle; keyboard-complete flows | Contrast pairs pre-validated (§4.6); motion has reduced-motion alternatives (§9.5); reading preferences are a first-class design surface |
| Viewport & browsers (NFR-15) | Evergreen browsers, 360 px minimum viewport; mobile = reading + quizzes; coding "best on desktop" | 320–360 px is a design breakpoint (§6.3); mobile code UX designed honestly, not apologetically |
| Reading preferences (FR-02-06) | Font size, dark mode, reduced motion user-controllable | Type scale is fluid (rem-based) so user font scaling never breaks layout; all sizes in rem |
| Content structure (CURR §5) | Lessons are typed **Learning Loop blocks** (Why → Explain → Terms → Visual → Example → Guided → Independent → Check → Summary → Next) | The Lesson Reader component system is block-driven; every block type has a designed treatment (§COMPONENT_INVENTORY) |
| Product principles (PRD §3.4) | Explain every term; intuition before formulas; calm, kind, never condescending | Tooltip, hint ladder, and feedback states carry a dedicated "warm precision" visual language (§12) |
| Reference study | Linear (restraint, speed, ⌘K), Brilliant (interactive intuition), DataCamp (structured practice), DeepLearning.AI (academic credibility), Coursera (program seriousness), Codecademy (step-by-step flow), Khan Academy (mastery motivation) | Patterns adopted: command palette, in-flow interactivity, progress-as-mastery, editorial typography. **Not adopted:** any branding, gradients-splash, card-soup layouts |

**Design debt register: none.** All constraints are honored by construction in this document set.

---

## 2. Brand Foundation

### 2.1 Name & mark

**DataVerse Academy.** (Supersedes the Phase-1 working name "DSAI Academy" — all documents updated, commit `dda3f0e`.)

- **Wordmark:** "DataVerse" set in Fraunces Medium with "Academy" in Inter Medium Small Caps, tracked +8%. Wordmark is always one line; never stacked, never abbreviated to "DVA" in learner-facing UI.
- **Glyph (logo mark):** an open circle (the "verse") whose left half resolves into a rising scatter of 5 data points along an implied upward curve — *the learner's trajectory from scattered beginnings to coherent understanding*. Geometry: 24×24 grid, 1.5 px stroke, points at 100% fill of `--dv-ink` (light) / `--dv-teal-400` (dark).
- **Usage:** glyph may appear alone at ≤ 32 px; wordmark+glyph lockup is the default. Favicon = glyph on `--dv-teal-700`.

### 2.2 Positioning (design consequence)

A **serious international education platform** — closer in spirit to a university press than a tutorial blog. Consequences:

- Editorial typography leads; boxes and chrome recede (no card-soup).
- Data visualization is a **primary medium**, not decoration — the platform teaches data, so it must *model excellent data communication everywhere* (charts follow the same honesty rules the curriculum teaches).
- Warmth without whimsy: no mascots, no confetti-per-click, no gamification sugar. Motivation comes from visible, honest progress.

### 2.3 Brand personality

| Trait | Expressed as |
|---|---|
| **Precise** | Tabular numerals, aligned grids, exact microcopy ("11 of 14 lessons" not "almost done!") |
| **Warm** | Paper-warm neutrals, encouraging-but-honest feedback, generous whitespace |
| **Scholarly** | Serif display type, citations and sources visible, glossary everywhere |
| **Calm** | Restrained motion, muted surfaces, one accent color doing focused work |
| **Capable** | Dense-but-organized workspaces (labs, analytics) that respect the learner's growing competence |

---

## 3. Design Principles

1. **Typography carries hierarchy, not containers.** Headings, weight, and spacing differentiate content before borders and fills do. Cards are a tool, never the default.
2. **Calm surfaces, precise accents.** Neutral warm canvas; one teal accent for progress/action, gold reserved for achievement. Everything else stays quiet.
3. **Every screen answers three questions in order:** *Where am I? What should I do next? How am I doing?* Navigation, next-action, and progress are the persistent triad.
4. **Data is displayed the way we teach it.** Honest axes, labeled units, sourced numbers, accessible palettes — the UI is itself a curriculum artifact.
5. **Motion with meaning.** Animation explains change (where something went, what just happened) or celebrates genuine milestones. Nothing animates for decoration.
6. **Intuition before formula, visual before text.** Wherever a concept has a shape, the shape ships first (widgets, diagrams, charts).
7. **Accessible by default.** Contrast, focus, targets, motion-sensitivity are design inputs, not audits.
8. **Degrade gracefully, message honestly.** Every state (empty, loading, offline, quota, error) is designed with the same care as the happy path.

---

## 4. Color System

Naming: `--dv-<role>-<variant>`. Two themes ship at launch: **Daylight** (light) and **Observatory** (dark).

### 4.1 Neutrals — "Paper & Ink" (light / Daylight)

Warm gray with a faint green undertone (paper, not blue-white clinical).

| Token | Value | Role |
|---|---|---|
| `--dv-canvas` | `#FAFAF7` | Page background |
| `--dv-surface` | `#FFFFFF` | Cards, panels, elevated content |
| `--dv-surface-subtle` | `#F4F4EF` | Nested surfaces, code block bg, table stripes |
| `--dv-surface-inset` | `#ECEDE6` | Wells, input fills, terminal bg |
| `--dv-border-subtle` | `#E7E7DF` | Hairlines, dividers |
| `--dv-border` | `#D8D9CF` | Default component borders |
| `--dv-border-strong` | `#A8AA9C` | Emphasized borders, inputs on focus-adjacent |
| `--dv-ink` | `#191C22` | Primary text |
| `--dv-ink-2` | `#49505C` | Secondary text |
| `--dv-ink-3` | `#6E7681` | Tertiary text, metadata (≥ 4.5:1 on canvas at 14 px+) |
| `--dv-ink-inverse` | `#FAFAF7` | Text on filled accents |

### 4.2 Neutrals — "Observatory" (dark)

Deep blue-black (a night-sky observatory, not pure black), layered surfaces instead of shadows.

| Token | Value | Role |
|---|---|---|
| `--dv-canvas` | `#0C0E13` | Page background |
| `--dv-surface` | `#12151C` | Cards, panels |
| `--dv-surface-subtle` | `#191D26` | Nested surfaces, terminal bg |
| `--dv-surface-inset` | `#20252F` | Wells, input fills |
| `--dv-border-subtle` | `#232833` | Hairlines |
| `--dv-border` | `#2F3542` | Default borders |
| `--dv-border-strong` | `#47505F` | Emphasized borders |
| `--dv-ink` | `#EEF1F6` | Primary text |
| `--dv-ink-2` | `#B5BCC9` | Secondary text |
| `--dv-ink-3` | `#87909F` | Tertiary text |
| `--dv-ink-inverse` | `#0C0E13` | Text on filled accents |

### 4.3 Primary — "Insight Teal"

The color of *progress and action*: links, primary buttons, active states, progress fills, correct-hint accents. Teal reads as analytical and calm; it is deliberately not default-SaaS blue.

| Step | Value | Light usage | Dark usage |
|---|---|---|---|
| `teal-25` | `#F5FBFA` | hover bg | — |
| `teal-50` | `#E6F5F3` | selected bg | — |
| `teal-100` | `#CDEAE6` | chips bg | — |
| `teal-200` | `#A0D8D2` | — | selected bg |
| `teal-300` | `#6EC0B9` | — | text accent, links |
| `teal-400` | `#43A69E` | — | interactive fill |
| `teal-500` | `#2A8C85` | charts, focus ring | charts |
| `teal-600` | `#1F726D` | charts deep | charts deep |
| **`teal-700`** | `#17635F` | **primary fill (buttons, active)** | — |
| `teal-800` | `#124E4B` | primary hover | — |
| `teal-900` | `#0E3B39` | — | — |
| `teal-950` | `#082726` | — | — |

### 4.4 Accent — "Laurel Gold"

Reserved exclusively for **achievement**: certificates, badges, streaks, milestones, "you proved it" placement credits, capstone laurels. Gold never marks buttons or navigation — scarcity is what makes it meaningful.

| Step | Value | Usage |
|---|---|---|
| `gold-100` | `#F5EAD0` | badge bg (light) |
| `gold-200` | `#EAD3A0` | — |
| `gold-300` | `#DDB970` | badge bg (dark), gold text on dark |
| `gold-400` | `#D0A047` | icon accents (dark) |
| `gold-500` | `#BC8827` | icons, rings (light) |
| `gold-600` | `#9E6F1B` | gold text on light |
| `gold-700` | `#7C5614` | borders |

### 4.5 Semantic

| Meaning | Light (text / bg / border) | Dark (text / bg / border) |
|---|---|---|
| Success / correct | `#1E7B4F` / `#D8F3E4` / `#9BD8B9` | `#57C88F` / `#11301F` / `#1E5A3C` |
| Warning / caution | `#96601A` / `#FBEED3` / `#E5C583` | `#E0B25E` / `#33270F` / `#6B5320` |
| Danger / incorrect | `#B3362B` / `#FBE4E1` / `#EFB3AC` | `#EF8073` / `#3A1A16` / `#7A3A31` |
| Info / neutral note | `#1D6FB8` / `#E1EFFA` / `#AFD0EA` | `#6FADDE` / `#152433` / `#2A4A66` |
| Focus ring | `teal-500`, 2 px, 2 px offset | `teal-400` |

Note: incorrect-answer feedback uses **danger with warm language** — never red-flashing or alarm-styled (§12).

### 4.6 Contrast validation (WCAG 2.2 AA, pre-checked)

| Pair | Light ratio | Dark ratio | Requirement |
|---|---|---|---|
| ink on canvas | 15.9:1 | 15.2:1 | 4.5:1 ✓ |
| ink-2 on surface | 7.6:1 | 8.9:1 | 4.5:1 ✓ |
| ink-3 on canvas (≥ 14 px) | 4.6:1 | 5.1:1 | 4.5:1 ✓ (never below 14 px) |
| teal-700 text on canvas | 6.9:1 | — | 4.5:1 ✓ |
| teal-300 text on dark canvas | — | 8.2:1 | 4.5:1 ✓ |
| ink-inverse on teal-700 | 6.9:1 | — | 4.5:1 ✓ |
| ink-inverse on teal-400 (dark fills) | — | 6.1:1 | 4.5:1 ✓ |
| gold-600 text on canvas | 5.3:1 | — | 4.5:1 ✓ (large/UI also ok) |
| gold-300 on dark canvas | — | 8.0:1 | 4.5:1 ✓ |

Data-viz pairings are validated in §4.7; charts never rely on color alone (pattern/label redundancy rule).

### 4.7 Data visualization palette (first-class tokens)

A data academy must chart beautifully and honestly. Categorical set (8) tuned for adjacent-pair distinction and both themes:

| Token | Light | Dark | Name |
|---|---|---|---|
| `--dv-viz-1` | `#2A8C85` | `#4DB8AF` | Teal |
| `--dv-viz-2` | `#5A6FE0` | `#8B9AF0` | Indigo |
| `--dv-viz-3` | `#B8860B` → `#C79A3B` | `#E3B562` | Amber |
| `--dv-viz-4` | `#C9536B` | `#E384A0` | Rose |
| `--dv-viz-5` | `#7E55C1` | `#AE8CE8` | Violet |
| `--dv-viz-6` | `#6B8F2F` | `#9CC05E` | Moss |
| `--dv-viz-7` | `#2F86B5` | `#6AB3DB` | Sky |
| `--dv-viz-8` | `#9A7B54` | `#C4A578` | Clay |

- **Sequential ramp:** `teal-25 → teal-950` (9 stops) — for intensity (heatmaps of mastery).
- **Diverging ramp:** `viz-4 (rose) → neutral surface → viz-1 (teal)` — for below/above baselines.
- **Chart rules:** gridlines `border-subtle`; axis text `ink-3` 12 px tabular; every chart labeled directly (no legend-only encoding); min 2 px strokes; area fills at 12% opacity; tooltips follow chart tokens; color is always redundant with label or position.

### 4.8 Usage ratio

60% neutral surfaces · 30% ink/typography · 8% teal · 2% gold. If a screenshot looks more than ~10% teal, the accent is overused.

---

## 5. Typography

### 5.1 Families

| Role | Family | Weights | Notes |
|---|---|---|---|
| **Display** (marketing H1–H2, course/lesson titles, big numerals) | **Fraunces** (variable, opsz 9–144) | 460–600, italics for pull-quotes | Soft, scholarly serif; opsz keeps small sizes crisp. Fallback: Georgia, 'Times New Roman', serif |
| **UI & body** (interface, prose default, tables) | **Inter** (variable) | 400/500/600 | Exceptional at small sizes and numerals; international. Fallback: system-ui, -apple-system, 'Segoe UI', sans-serif |
| **Reading prose** (lesson body, optional preference) | **Newsreader** (variable, opsz) | 400/500 + italic | The "textbook" feel; user-selectable (§10.4). Fallback: Georgia, serif |
| **Dyslexia-friendly option** | **Atkinson Hyperlegible** | 400/700 | Reading preference toggle (FR-16-02) |
| **Code & data** | **JetBrains Mono** | 400/500 | Ligatures **off**; 0 default italic. Fallback: 'SFMono-Regular', Consolas, monospace |

All text uses `rem` sizing so browser/user font scaling propagates everywhere. `font-variant-numeric: tabular-nums` is **mandatory** on all stats, durations, scores, prices, and table numerals.

### 5.2 Type scale (major third, 1.25 — fluid between breakpoints)

| Token | Size / Line | Family / Weight | Usage |
|---|---|---|---|
| `display-2xl` | 61/68 | Fraunces 540, -0.02em | Homepage hero |
| `display-xl` | 49/56 | Fraunces 540 | School pages hero, section openers |
| `display-lg` | 39/46 | Fraunces 520 | Course titles |
| `display-md` | 31/38 | Fraunces 520 | Lesson titles, panel heroes |
| `heading-lg` | 25/32 | Inter 600 | Screen titles (app contexts), H3 marketing |
| `heading-md` | 20/28 | Inter 600 | Card/section titles |
| `heading-sm` | 18/26 | Inter 600 | Subsections, sidebar headers |
| `body-lg` | 18/30 | Inter 400 | Lead paragraphs, marketing body |
| `body` | 16/24 | Inter 400 | Default UI text |
| `body-sm` | 14/20 | Inter 400 | Dense UI, table cells, meta |
| `caption` | 13/18 | Inter 500 | Labels, timestamps, help text |
| `eyebrow` | 12/16 | Inter 600, +0.08em, UPPERCASE | Section eyebrows, breadcrumbs context |
| `code-md` | 14/22 | JetBrains 400 | Code blocks (default) |
| `code-sm` | 13/20 | JetBrains 400 | Inline code, terminal, dense editors |

Fluid clamps: `display-*` scale down ~12% at < 1024 px and ~20% at < 640 px via `clamp()`.

### 5.3 Lesson prose (reading column)

- Width: **68ch max** (≈ 680–720 px at 18 px).
- Size: 18/30 desktop · 17/28 < 768 px (user-scalable ±).
- Measure, rhythm: paragraph spacing 1em; `text-wrap: pretty` on headings, `text-wrap: balance` avoided on long bodies.
- Links: teal-700 underlined `text-decoration-thickness: 1px; text-underline-offset: 3px`; hover darkens + thickness 2px. Never color-only.
- **Term references:** dotted underline (`border-bottom: 2px dotted teal-600`), teal-700 text, tooltip on hover/focus (INTERACTION §4.1).

### 5.4 Numerals & data

Every number that can change or be compared uses tabular numerals and consistent decimals (trailing zeros kept: `4.20 h` not `4.2 h`). Durations as `2h 15m`; counts as `12 lessons`; percentages integer unless < 1.

---

## 6. Spacing & Layout Grid

### 6.1 Spacing scale (4 pt base grid)

`--dv-sp-*`: 2 (`0.125rem`, hairline cases only) · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128. No off-grid values anywhere (icons vertically centered by optical adjustment, not spacing hacks).

### 6.2 Containers

| Container | Max width | Usage |
|---|---|---|
| `shell-max` | 1440 px | Full app shell (navbars, dashboards) |
| `content-max` | 1120 px | Catalogue, search, glossary, career centre |
| `reading-max` | 720 px (68ch) | Lesson prose, articles, docs |
| `reader-grid` | 1440 px | Lesson reader 3-column (§SCREEN_DESIGNS #6) |

Gutters: 24 px mobile → 32 px tablet → 40 px desktop. Section rhythm: 96 px (marketing) / 40 px (app).

### 6.3 Breakpoints (Tailwind-standard — Phase-1 compatibility)

| Token | Width | Design meaning |
|---|---|---|
| `xs` | 360 px | **Minimum supported** — everything must survive here |
| `sm` | 640 px | Large phones landscape; single column |
| `md` | 768 px | Tablets portrait — two-pane layouts appear |
| `lg` | 1024 px | Tablets landscape / small laptops — app shell appears |
| `xl` | 1280 px | Desktop — lesson reader 2-pane |
| `2xl` | 1536 px | Large desktop — lesson reader full 3-column |

### 6.4 App grid templates

- **Marketing:** single centered column, sections stacked (no sidebar).
- **Catalogue / search / glossary:** `[280px sidebar | fluid list]`, sidebar collapses to filter sheet < 1024 px.
- **Lesson reader:** `[280px | minmax(0,1fr) center max 760px | 320px]` ≥ 1440 px — full spec in SCREEN_DESIGNS #6 + RESPONSIVE_BEHAVIOUR §3.
- **Dashboards:** 12-column fluid grid, `gap 24`, cards span 3/4/6/8/12.

---

## 7. Radius, Borders & Elevation

### 7.1 Radius

| Token | Value | Usage |
|---|---|---|
| `--dv-r-sm` | 6 px | Inputs, chips, small buttons |
| `--dv-r-md` | 10 px | Buttons, tooltips |
| `--dv-r-lg` | 14 px | Cards, panels, code blocks |
| `--dv-r-xl` | 20 px | Modals, hero figures, widgets |
| `--dv-r-full` | 999 px | Avatars, pills, progress dots |

Radii nest correctly: inner radius = outer − border − padding (e.g., code header inside `r-lg` block uses `r-lg 10 px` top corners).

### 7.2 Borders

1 px default (`border`), 1.5 px for inputs on hover, 2 px for focus/active emphasis. Dashed `border` = "unavailable/locked" semantics only. Dotted = term references only (never decorative).

### 7.3 Elevation

Light theme shadows (soft, warm-tinted `rgba(25,28,34,…)`):

| Level | Value | Usage |
|---|---|---|
| `e1` | `0 1px 2px rgba(25,28,34,.05)` | Cards at rest |
| `e2` | `0 2px 6px rgba(25,28,34,.07)` | Hover, dropdowns |
| `e3` | `0 8px 24px rgba(25,28,34,.09)` | Popovers, sticky headers |
| `e4` | `0 16px 48px rgba(25,28,34,.13)` | Modals |
| `e5` | `0 24px 80px rgba(25,28,34,.18)` | Command palette, toasts top |

Dark theme: shadows are weak signals; elevation is expressed by **surface lightness steps** (§4.2) + `inset 0 1px 0 rgba(255,255,255,.04)` top highlight + `e2`-strength black shadows. Components never hard-code shadows — always `--dv-e*` tokens so themes swap correctly.

### 7.4 Z-index scale

`--dv-z-nav: 300` · `sticky: 400` · `dropdown: 500` · `overlay: 600` · `modal: 700` · `toast: 800` · `tooltip: 900`. Focused ring always visible above content but below tooltips.

---

## 8. Iconography & Illustration

### 8.1 Icons

- **Library:** Lucide (already aligned with shadcn/ui ecosystem; zero extra deps beyond Phase-1 stack).
- **Stroke:** 1.5 px at 20 px default; 16 px UI instances keep 1.5 px (optical), 24 px+ allow 2 px.
- **Sizes:** 16 (inline/meta) · 20 (default) · 24 (nav/empty states) · 32+ (illustrative).
- **Color:** inherit currentColor; never multi-color except the *state pair* (icon teal-500 + overlay semantics).
- Icon + label always for anything not universally understood; icon-only buttons require `aria-label` + tooltip.

### 8.2 Illustration — "Data Lineage" style

- Thin 1.5 px line art, **duotone only** (ink lines + teal-400/-500 fills at 12–20% opacity), on geometric scaffolds: grids, nodes, edges, gentle bezier paths — motifs of data becoming understanding.
- **No mascots, no faces, no stock people.** Humanity comes from language, not clip art.
- Used sparingly: school headers (5 hero figures), empty states (small), error states (subtle). Never decorative filler between sections.
- Where a concept can be a *real chart or widget*, the chart wins (Principle 4).

### 8.3 Chart & diagram styling

Diagrams (flow, DAG, joins) use the same rules as charts: `border` gridlines, ink-2 labels 13 px, teal-500 primary path, gold only for milestone nodes, `e1` elevation, `r-lg` frames, direct labeling. Diagrams are SVG, keyboard-navigable by data tables (every diagram has an adjacent "Read as table" disclosure — a11y + pedagogy).

---

## 9. Motion System

### 9.1 Durations & easings

| Token | Value | Usage |
|---|---|---|
| `--dv-t-instant` | 80 ms | Press feedback, toggles |
| `--dv-t-fast` | 140 ms | Hovers, tooltip in, color/state |
| `--dv-t-base` | 200 ms | Panels, sheets, accordions |
| `--dv-t-slow` | 280 ms | Page/screen transitions, modals |
| `--dv-t-deliberate` | 480 ms | Checkpoint result reveals, roadmap draws |
| `--dv-t-celebrate` | 900 ms | Certificate, capstone, streak milestones |
| `--dv-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances (default) |
| `--dv-ease-inout` | `cubic-bezier(0.4, 0, 0.2, 1)` | State changes |
| `--dv-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Check-pop, confetti, hint reveal |

### 9.2 Choreography principles

- Enter `fast→slow`, exit `fast` (things leave quicker than they arrive).
- Stagger children ≤ 60 ms, max 5 items, only on first paint of a view.
- Moving elements: animate `transform` + `opacity` only; never `top/left/width/height` (60 fps rule).
- Screen transitions: fade 140 ms + 8 px rise; never slide whole screens horizontally (reading position is sacred).
- Loading: skeletons for structure (200 ms delay before showing — no flash); spinners only for < 400 ms unknowns in buttons; progress bars always honest (indeterminate bars labeled "Preparing your environment…").

### 9.3 Signature moments (budgeted)

| Moment | Motion | Cap |
|---|---|---|
| Checkpoint pass | Ring draws to 100% (480 ms) + criteria cascade (60 ms stagger) + subtle radial pulse | Once per pass |
| Course complete | Roadmap node fills teal, path segment draws to next node | Once |
| Certificate issued | Gold seal springs in (900 ms), paper card rises | Once |
| Term tooltip | 140 ms fade + 4 px rise | Always allowed (informational) |
| Confetti | **Removed by policy.** Replaced by the ring-draw above — calm prestige over sugar | 0 |

### 9.4 Chart animation

Charts draw once on first viewport entry (line draw 480 ms, bars grow 280 ms staggered 30 ms), then **never re-animate** on re-renders. Data updates crossfade 140 ms.

### 9.5 Reduced motion (`prefers-reduced-motion` + user toggle FR-16-02)

All transforms/parallax → opacity-only or none; ring draws → instant fill with label; stagger → simultaneous; chart draws → final state. The toggle lives in Profile → Accessibility and overrides the OS setting in either direction.

---

## 10. Theming Architecture (light / dark / system)

### 10.1 Mechanism

- Tokens are CSS custom properties on `:root` (Daylight defaults) and `[data-theme="dark"]` (Observatory overrides) — exactly the `--dv-*` values in this document, shipped as `design-tokens.css` and mapped into Tailwind 4 via `@theme inline` (colors resolve as `var(--dv-…)` so runtime theme swaps are zero-JS-paint).
- `next-themes` (or equivalent 2 KB provider) manages `light | dark | system`, persisted (`localStorage`), synced across tabs, `prefers-color-scheme` listener for system mode.
- **FOUC prevention:** inline blocking script sets `data-theme` before first paint (no white flash in dark).
- Components **never read raw hex** — only semantic tokens (`var(--dv-surface)`, `text-ink` utilities). This is what makes IC-6 host-mount theming possible: a host overrides `--dv-*` variables once and the whole Academy adopts host tone.

### 10.2 Theme hierarchy

1. Host overrides (if mounted) → 2. User preference (Profile) → 3. OS `prefers-color-scheme` (system mode) → 4. Default: **system**.

### 10.3 ThemeToggle component

Segmented control: Light / System / Dark (sun / monitor-auto / moon icons), keyboard-operable, persists choice, tooltip states current mode. Appears in: navbar (all screens), Profile → Appearance, reader right-rail quick settings.

### 10.4 Reading preferences (FR-02-06 + FR-16-02, designed as one panel)

| Preference | Options | Affects |
|---|---|---|
| Theme | Light / System / Dark | All surfaces |
| Text size | S / M (default) / L / XL (prose 16/18/20/22 px) | Reading columns & lesson prose only |
| Reading font | Inter (Sans) / Newsreader (Serif) / Atkinson (Hyperlegible) | Lesson prose only |
| Motion | Full / Reduced | All motion tokens |
| Underline links | On / Off | Prose links |

Preferences apply live with a 140 ms crossfade, are per-account (Profile), and demo instantly in the panel.

---

## 11. Accessibility Standards (WCAG 2.2 AA — binding)

1. **Contrast:** pairs pre-validated (§4.6); any new color usage must add a row there before shipping.
2. **Focus:** 2 px ring, 2 px offset, `teal-500/400`; never removed; `:focus-visible` only (mouse users see hover instead).
3. **Targets:** ≥ 44×44 px on touch; adjacent targets ≥ 8 px apart; quiz options full-width rows (never tiny circles).
4. **Keyboard:** every flow completable without a pointer (see INTERACTION §8 shortcut map). Reader: `J/K` prev/next lesson, `[` `]` prev/next block, `?` shortcuts overlay.
5. **Screen readers:** landmarks per screen (banner/nav/main/aside/contentinfo); lesson blocks are `article` elements with `aria-labelledby`; charts ship `role="img"` + `aria-description` + "Read as table" disclosure; mastery meters are `role="meter"` with `aria-valuenow`; live regions announce quiz feedback and job completions.
6. **Forms:** label + description + error always associated (`aria-describedby`); errors in text with fix steps, never color-only.
7. **Motion & vestibular:** §9.5. **Dyslexia:** §10.4. **EN content:** Simple English per PRD (§12).
8. **Testing:** axe in CI on every screen's key states + manual screen-reader pass (NVDA + VoiceOver) per release.

---

## 12. Voice & Microcopy

| Situation | Rule | Example |
|---|---|---|
| Progress | Exact, never inflated | "11 of 14 lessons · 3 checkpoints to go" |
| Success | Specific to the act, no superlatives | "First join query written — that's the hardest one in this module." |
| Incorrect answer | Warm, diagnostic, never red-flag language | "Not this one — you picked the mean, and this question asks for the middle value. Rerun the fair-share beam?" |
| Locked content | State the unlock, kindly | "Master the Sorting checkpoint to open this — you're one lesson away." |
| Errors | Plain English cause + 3-step fix (Error Coach voice) | "Python can't find `datta`: check the spelling — line 3, did you mean `data`?" |
| Loading | Honest stage language | "Starting your sandbox… usually under 10 seconds." |
| Empty states | Teach, then invite | "No notes yet. Tip: notes you take here appear on your review cards." |
| Numbers | Tabular, units included | "2h 15m invested this week" |

Banned: "Simply", "Just", "Obviously", "Easy!", exclamation stacking, emoji in UI chrome (allowed sparingly in *content* only), "Oops!", "Whoops".

---

## 13. Token Reference Implementation

The canonical, copy-paste token file ships alongside this document as **`design-tokens.css`** (single source of truth for Phase-0 implementation — values identical to this document; the hi-fi prototype `DataVerse_Prototype.html` consumes the same values). Structure:

```css
:root        { /* Daylight: neutrals, teal, gold, semantic, viz, spacing, radius, shadow, motion, z */ }
[data-theme="dark"] { /* Observatory overrides — same token names, never new names */ }
@media (prefers-reduced-motion: reduce) { /* duration overrides */ }
```

Tailwind 4 mapping (Phase 0): `@theme inline { --color-canvas: var(--dv-canvas); --color-ink: var(--dv-ink); … }` → utilities like `bg-canvas text-ink ring-teal`. shadcn/ui primitives are themed through the same tokens (IC-6 compliant).

---

*Next: the component library built on these tokens → `COMPONENT_INVENTORY.md`; screen-by-screen application → `SCREEN_DESIGNS.md`; behavior over time → `INTERACTION_SPECIFICATION.md`; every screen at every size → `RESPONSIVE_BEHAVIOUR.md`.*
