// DataVerse Academy — UI/UX Design Audit & Redesign Blueprint (docx generator)
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, PageNumber, PageBreak,
  BorderStyle, WidthType, ShadingType, TableLayoutType, SectionType,
  TableOfContents, ImageRun, NumberFormat, VerticalAlign,
} = require("docx");
const fs = require("fs");

// ---------------------------------------------------------------- palette
// DM-1 Deep Cyan (tech / digital) — body heading color uses darkened accent
const P = {
  bg: "162235", accent: "37DCF2", accentDark: "1B6B7A",
  cover: { titleColor: "FFFFFF", subtitleColor: "B0B8C0", metaColor: "90989F", footerColor: "687078" },
  table: { headerBg: "1B6B7A", headerText: "FFFFFF", accentLine: "1B6B7A", innerLine: "C8DDE2", surface: "EDF3F5" },
  heading: "1B6B7A", body: "000000", meta: "555F6B",
};

const noBorders = { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE } };
const allNoBorders = { ...noBorders, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } };

// ---------------------------------------------------------------- helpers
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 160, line: 312 },
    children: [new TextRun({ text, bold: true, size: 32, color: P.heading, font: { ascii: "Times New Roman", eastAsia: "SimHei" } })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: P.heading, font: { ascii: "Times New Roman", eastAsia: "SimHei" } })],
  });
}
function body(text, opts = {}) {
  const runs = Array.isArray(text) ? text : [{ text }];
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, after: 120 },
    children: runs.map((r) => new TextRun({ text: r.text, bold: !!r.bold, italics: !!r.i, size: 24, color: r.color || P.body, font: { ascii: "Times New Roman", eastAsia: "SimSun" } })),
    ...(opts.keepNext ? { keepNext: true } : {}),
  });
}
function bullet(text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, after: 80 },
    bullet: { level: 0 },
    children: [new TextRun({ text, size: 24, color: P.body, font: { ascii: "Times New Roman", eastAsia: "SimSun" } })],
  });
}
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 200, line: 312 },
    children: [new TextRun({ text, size: 20, italics: true, color: P.meta, font: { ascii: "Times New Roman" } })],
  });
}
function figure(path, px, wPx, cap) {
  const w = wPx, h = Math.round(px[1] * w / px[0]);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 40 },
      children: [new ImageRun({ type: "jpg", data: fs.readFileSync(path), transformation: { width: w, height: h } })],
    }),
    caption(cap),
  ];
}
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };
function th(text, wPct) {
  return new TableCell({
    width: wPct ? { size: wPct, type: WidthType.PERCENTAGE } : undefined,
    margins: cellMargins, verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill: P.table.headerBg },
    children: [new Paragraph({ spacing: { line: 312 }, children: [new TextRun({ text, bold: true, size: 21, color: P.table.headerText, font: { ascii: "Times New Roman" } })] })],
  });
}
function td(text, opts = {}) {
  const runs = Array.isArray(text) ? text : [{ text }];
  return new TableCell({
    margins: cellMargins, verticalAlign: VerticalAlign.CENTER,
    ...(opts.fill ? { shading: { type: ShadingType.CLEAR, fill: opts.fill } } : {}),
    children: [new Paragraph({
      spacing: { line: 312 },
      children: runs.map((r) => new TextRun({ text: r.text, bold: !!r.bold, size: 20, color: r.color || P.body, font: { ascii: "Times New Roman" } })),
    })],
  });
}
function table(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine },
      insideVertical: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine },
    },
    rows: rows.map((r, i) => new TableRow({
      children: r,
      cantSplit: true,
      tableHeader: i === 0,
    })),
  });
}

// ---------------------------------------------------------------- cover (R1)
function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  const charWidth = (pt) => pt * 20;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  const breakAfter = new Set([..."\uFF0C\u3002\u3001\uFF1B\uFF1A\uFF01\uFF1F", ..."\u7684\u4E0E\u548C\u53CA\u4E4B\u5728\u4E8E\u4E3A", ..."-_\u2014\u2013\u00B7/", ..." \t"]);
  function split(t, cpl) {
    if (t.length <= cpl) return [t];
    const lines = []; let rem = t;
    while (rem.length > cpl) {
      let br = -1;
      for (let i = cpl; i >= Math.floor(cpl * 0.6); i--) if (i < rem.length && breakAfter.has(rem[i - 1])) { br = i; break; }
      if (br === -1) { const lim = Math.min(rem.length, Math.ceil(cpl * 1.3)); for (let i = cpl + 1; i < lim; i++) if (breakAfter.has(rem[i - 1])) { br = i; break; } }
      if (br === -1) br = cpl;
      lines.push(rem.slice(0, br).trim()); rem = rem.slice(br).trim();
    }
    if (rem) lines.push(rem);
    if (lines.length > 1 && lines[lines.length - 1].length <= 2) { const last = lines.pop(); lines[lines.length - 1] += last; }
    return lines;
  }
  let pt = preferredPt, lines;
  while (pt >= minPt) {
    const cpl = charsPerLine(pt);
    if (cpl < 2) { pt -= 2; continue; }
    lines = split(title, cpl);
    if (lines.length <= 3) break;
    pt -= 2;
  }
  if (!lines || lines.length > 3) { lines = split(title, charsPerLine(minPt)); pt = minPt; }
  return { titlePt: pt, titleLines: lines };
}
function calcCoverSpacing(params) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false, metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0 } = params;
  const SAFETY = 1200;
  const usable = pageHeight - marginTop - marginBottom - SAFETY;
  const titleH = titleLineCount * (titlePt * 23 + 200);
  const subH = hasSubtitle ? (12 * 23 + 600) : 0;
  const engH = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaH = metaLineCount * (10 * 23 + 100);
  const implicit = 3 * 300;
  const content = titleH + subH + engH + metaH + fixedHeight + implicit;
  const remaining = Math.max(usable - content, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(remaining * 0.45), rawBottom = Math.floor(remaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  return { topSpacing, midSpacing: Math.max(remaining - topSpacing - bottomSpacing, 0), bottomSpacing };
}
function buildCoverR1(config) {
  const C = config.palette;
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: C.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: C.accent, space: 8 } },
      children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: C.accent, font: { ascii: "Calibri", eastAsia: "SimHei" }, characterSpacing: 40 })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: C.titleColor, font: { eastAsia: "SimHei", ascii: "Arial" } })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL }, spacing: { after: 800 },
      children: [new TextRun({ text: config.subtitle, size: 24, color: C.subtitleColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
    }));
  }
  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: line, size: 24, color: C.metaColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: C.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: C.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: C.footerColor, font: { ascii: "Arial" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: C.bg }, borders: noBorders, children })],
    })],
  })];
}

// ---------------------------------------------------------------- content
const bodyChildren = [];

// 1. Executive Summary
bodyChildren.push(h1("1. Executive Summary"));
bodyChildren.push(body("DataVerse Academy was audited end to end as a principal frontend engineering, visual QA and accessibility review. The audit covered all 19 requested areas across more than 40 hash-routed views, on desktop (1440 px), tablet (834 px) and mobile (390 px) viewports, in both the Daylight (light) and Observatory (dark) themes. Evidence was gathered through 80-plus full-page screenshots, DOM geometry measurement, WCAG 2.1 contrast computation on the live design tokens, vision-model review of the screenshot set, the platform's automated test suite (173 tests), API regression calls, and live in-browser execution of Python and SQL engines."));
bodyChildren.push(body("The overall verdict is positive: the redesign rests on a genuinely strong design system (Ink and Indigo v2), typography is distinctive and disciplined, layouts are coherent, and every core learning feature remains functional. One critical defect and one systemic theme defect were found and fixed during this audit:"));
bodyChildren.push(bullet("Critical (P0) — global header overflow: in the signed-out state the header row measured 1533 px inside a 1280 px container, clipping the My dashboard button 173 px past the right edge of a 1440 px viewport on every route. Fixed by compacting the search trigger below 2xl, hiding the redundant My dashboard quick-button below 2xl, and tightening nav padding. Verified: overflow 0 at 1440, 1280 and 1024 px, signed in and signed out."));
bodyChildren.push(bullet("High (P1) — Data Visualization course theme island: 257 hardcoded slate/white Tailwind classes ignored the token system, rendering white cards and fixed-gray chart labels on the dark canvas (16 white elements measured on one dark page) and low-contrast labels in light mode. Fixed by mapping every class onto the existing semantic tokens; dark mode now renders zero off-theme elements and chart SVG fills are token-driven."));
bodyChildren.push(bullet("High (P1) — contrast: the light-theme muted ink token measured 4.42:1 on surface-subtle (below the 4.5:1 AA threshold) and 11 input placeholders used ink at 50-70 percent opacity (1.96:1 to 3.10:1). Fixed by darkening the token to 5.09:1+ on all three light surfaces and restoring full-opacity placeholder text."));
bodyChildren.push(body("Functional regression testing passed: 173 of 173 automated tests before and after the fixes; registration, login, session handling, course discovery, search, notes, bookmarks, progress, quiz and challenge rendering, Python execution (verified live: print(40 + 2) returned 42), SQL execution (verified live: SELECT COUNT(*) returned 18), and administrative RBAC (403 with the correct permission message for students). No layout was rebuilt and no educational content was altered. Section 8 lists the exact code changes; section 9 states what could not be verified live."));

// 2. Scope and Methodology
bodyChildren.push(h1("2. Scope and Methodology"));
bodyChildren.push(h2("2.1 Surfaces audited"));
bodyChildren.push(body("The application is a single-page Next.js experience with hash routing (one user-visible route plus 40-plus internal views): the academy home, explore catalogue, learning schools and subject pages, roadmaps, projects hub, career centre, placement hub, the Python course (parts A-J, lessons, playground), the SQL course (lessons, laboratory, case studies), the Mathematics course (lessons, diagnostic), the NumPy course (lessons, playground), Classical AI (textbook reader, lab), Data Visualization (lessons, drills, playground), the Data Analyst Project Academy, student dashboard, assessment centre, assessment runner, coding challenge, lesson study reader, AI tutor, and the global shell (header, navigation, mobile sheet, footer, search palette, dialogs)."));
bodyChildren.push(h2("2.2 Methods"));
bodyChildren.push(bullet("Screenshot sweeps with agent-browser at 1440 x 900, 834 x 1120 and 390 x 844, in light and dark themes; 80-plus full-page captures with per-route hydration waits."));
bodyChildren.push(bullet("DOM geometry measurement: horizontal overflow (scrollWidth minus clientWidth), per-element clipping, and header segment widths on every route."));
bodyChildren.push(bullet("Contrast computation: WCAG 2.1 ratios computed in Python directly from the design token values in globals.css, for both themes and all surface pairs, plus effective-color analysis of opacity-faded text."));
bodyChildren.push(bullet("Vision-model review: 21 structured visual QA passes over the screenshot set (typography, spacing, colour, layout, components, placeholder detection), with every finding re-verified against the DOM before acceptance; misreads caused by small or low-contrast text were themselves treated as evidence of a legibility defect."));
bodyChildren.push(bullet("Functional regression: the platform test suite (bun test, 173 tests across 9 files), API calls with a real student session (login, me, courses, search, notes create, bookmarks, progress overview, admin RBAC), UI sign-in through the real dialog, and live in-browser execution of the Python and SQL engines."));
bodyChildren.push(bullet("Type safety: TypeScript no-emit check before and after the fixes (37 pre-existing error lines, unchanged by this work; zero new errors introduced)."));

// 3. Design System Assessment
bodyChildren.push(h1("3. Design System Assessment"));
bodyChildren.push(body("The platform runs on design system v2, Ink and Indigo, defined in a single 1,482-line globals.css with a three-layer architecture that is strictly one-directional: raw palette ramps (indigo, blue, violet, neutrals), semantic tokens (--dv-canvas, --dv-surface, --dv-ink, --dv-primary, --dv-focus-ring and neighbours) that both themes redefine, and a Tailwind bridge mapping every shadcn semantic slot onto the dv tokens. A theme switch is a zero-JS variable flip on the html class. The type register is Fraunces (display), Inter (UI), Newsreader (prose and mathematics) and JetBrains Mono (code, tabular data), all self-hosted with font-display swap. Motion is token-driven (duration and easing scales), scroll reveal is transition-based with a prefers-reduced-motion override that forces content visible, and elevation runs on a small shadow scale (e1-e3)."));
bodyChildren.push(body("This is a mature foundation: colour is consistent, radii are disciplined (rounded-lg on controls, rounded-xl/2xl on cards), spacing follows a steady 4 px rhythm, and the light Daylight and dark Observatory themes are genuinely designed rather than inverted. The audit found the system's weaknesses at its edges: one feature area built outside it (the Data Visualization course, now migrated), a muted-ink token one step too light for AA on tinted surfaces, and opacity-faded placeholder text that fell far below the threshold. No architectural change is recommended; the token system absorbed every fix in this audit without touching a component contract."));

// 4. Findings Register
bodyChildren.push(h1("4. Findings Register"));
bodyChildren.push(body("Severity scale: P0 breaks the visual integrity of every page; P1 fails an accessibility or theme-consistency bar; P2 is a visible polish defect; P3 is a judgement call. Status reflects this session's work: Fixed means implemented and re-verified; Deferred means documented with a recommended approach in section 10."));
bodyChildren.push(h2("4.1 Fixed this session"));
bodyChildren.push(table([
  [th("ID", 8), th("Severity", 12), th("Finding and location", 56), th("Evidence", 24)],
  [td("F-01"), td("P0"), td("Header horizontal overflow on every route, signed out. Header row 1533 px inside the 1280 px max-w-7xl container; the My dashboard pill clipped 173 px past the 1440 px viewport right edge; whole-page content shifted left with a ragged right margin. Components: academy/shell.tsx, academy/account.tsx, academy/search.tsx."), td("DOM measurement; reproduced on 28 routes")],
  [td("F-02"), td("P1"), td("Data Visualization course rendered as a light-theme island: 257 hardcoded slate/white classes across Playground.tsx, lesson.tsx, part.tsx, home.tsx, charts.tsx; 16 pure-white elements on one dark page; chart SVG fills fixed to slate grays."), td("DOM background sampling, both themes")],
  [td("F-03"), td("P1"), td("Light-theme --dv-ink-3 measured 4.42:1 on surface-subtle (AA requires 4.5:1 for normal text). globals.css token layer."), td("WCAG computation from tokens")],
  [td("F-04"), td("P1"), td("11 input placeholders and code line numbers used ink-3 at 50-70 percent opacity: effective contrast 1.96:1 to 3.10:1. Files: tutor, auth-dialogs, explore, AssessmentRunner, classicalai blocks/lesson/code, LabWorkspace."), td("Effective-color analysis; vision misreads")],
  [td("F-05"), td("P2"), td("Dashboard daily-goal card displayed an impossible-looking fraction when the goal was exceeded (13 of 2) with a 100 percent ring. StudentDashboard.tsx."), td("DOM text extraction; seed data reproduces")],
]));
bodyChildren.push(h2("4.2 Deferred (documented, not implemented)"));
bodyChildren.push(table([
  [th("ID", 8), th("Severity", 12), th("Finding and location", 56), th("Notes", 24)],
  [td("F-06"), td("P2"), td("Chart tick labels small relative to card scale (dashboard weekly chart, viz lesson charts); vision review read 12 px ticks as illegible at reduced scale. Dashboard uses recharts (12 px ticks); viz charts are hand-rolled SVG at 11 px."), td("Legible at full size; size bump recommended")],
  [td("F-07"), td("P2"), td("Explore catalogue card anatomy inconsistencies: title weight varies between rows, right-edge badges drift vertically, description-to-badge spacing tight on long-titled rows (Exponents and Logarithms)."), td("No hard overlap found (measured); spacing pass recommended")],
  [td("F-08"), td("P2"), td("Assessment centre cards uneven: some cards lack the difficulty badge, completed cards leave description rows empty, zero-percent progress renders as a thin dash."), td("Component anatomy pass recommended")],
  [td("F-09"), td("P2"), td("Assessment runner stat row renders the infinity glyph for unlimited attempts in the UI font while sibling values are numerals; visual mismatch noted in review."), td("Cosmetic; mono or word form suggested")],
  [td("F-10"), td("P2"), td("SQL Lab pre-run state reads unfinished: results pane shows only a hint line; sidebar column height unbalanced with the editor; a hint line reads oddly at small size."), td("Empty-state design pass recommended")],
  [td("F-11"), td("P2"), td("Dark hero glow: a light radial wash behind the home hero graphic reads as a light-theme leftover in Observatory."), td("Dark-scoped tone-down recommended")],
  [td("F-12"), td("P2"), td("Mobile and tablet hero illustration: floating chips (formula, code, chart cards) crowd and slightly collide at 390 px and 834 px."), td("Spacing/scale pass at breakpoints")],
  [td("F-13"), td("P3"), td("Classical AI reader: justified prose creates rivers in narrow columns; sidebar section labels wrap awkwardly; GOAL/definition annotation microcopy is faint."), td("Judgement: justify only in wide columns")],
  [td("F-14"), td("P3"), td("Roadmap hours column inset misaligned with week labels; decimal hours not tabular-aligned; Locked badge plus lock icon redundant on every row."), td("Alignment pass recommended")],
  [td("F-15"), td("P3"), td("Unicode subscripts (s-zero and peers) render slightly small against the Newsreader baseline in the Classical AI formulas."), td("Font-metric judgement; acceptable")],
]));
bodyChildren.push(caption("Findings F-01 to F-05 were implemented and verified this session; F-06 to F-15 are documented for the next iteration with approaches in section 10."));

// 5. Area verdicts
bodyChildren.push(h1("5. Area-by-Area Verdicts"));
bodyChildren.push(body("Each of the 19 requested areas, with the verdict from this audit's evidence. Verdicts: Pass (meets the platform bar), Pass with notes (sound, with a deferred polish item), Fixed (defect found and fixed this session)."));
bodyChildren.push(table([
  [th("Area", 26), th("Verdict", 14), th("Key evidence", 60)],
  [td("1. Homepage"), td("Fixed"), td("Strong editorial hero and sections; header overflow (F-01) fixed; dark hero glow deferred (F-11); mobile hero chip crowding deferred (F-12).")],
  [td("2. Global navigation and header"), td("Fixed"), td("Overflow clipped the account cluster on every route; verified 0 px overflow at 1440/1280/1024 both auth states; nav underline, dropdowns and mobile sheet intact.")],
  [td("3. Footer"), td("Pass with notes"), td("Four-column editorial footer is sound; microcopy contrast improved via token fix (F-03); vision misreads of footer copy were themselves contrast evidence.")],
  [td("4. Course catalogue (Explore)"), td("Pass with notes"), td("Filters, live counts and cards work; card anatomy inconsistencies deferred (F-07).")],
  [td("5. Learning schools"), td("Pass"), td("All ten school pages render from the registry; mega-menu and school pages consistent.")],
  [td("6. Career roadmaps"), td("Pass with notes"), td("Staged roadmap with pace control works; hours-column alignment and Locked-badge redundancy deferred (F-14).")],
  [td("7. Course detail pages"), td("Pass"), td("Six course homes (Python, SQL, Math, NumPy, Classical AI, DataViz) all render consistently; stats rows and part cards sound.")],
  [td("8. Module and chapter pages"), td("Pass"), td("Part views for every course letter render with consistent anatomy; no overflow measured.")],
  [td("9. Individual lesson pages"), td("Pass with notes"), td("All six lesson readers render; Python lesson ASCII diagram alignment and code-block output padding noted as minor; math lesson caption sizes fine.")],
  [td("10. Mathematical equations"), td("Pass"), td("Equations render cleanly in Newsreader (vision review: renders cleanly); unicode subscripts slightly small (F-15); inline math-as-text in one floating-point example is authored copy, not a rendering defect.")],
  [td("11. Code blocks and examples"), td("Pass with notes"), td("Syntax highlighting, verified-output captions and playground gutters consistent; line-number opacity fixed (F-04); output flush-to-edge padding noted.")],
  [td("12. Exercises and quizzes"), td("Pass with notes"), td("Runner and challenge pages functional (API and rendering verified); card anatomy (F-08) and infinity glyph (F-09) deferred.")],
  [td("13. Student dashboard"), td("Fixed"), td("Live data, chart, streaks and skills render; the 13-of-2 goal fraction fixed (F-05); chart tick size deferred (F-06).")],
  [td("14. Interactive laboratories"), td("Pass"), td("Python execution verified live (42); SQL execution verified live (18 rows counted); Pyodide and PGlite boot correctly; SQL Lab empty-state polish deferred (F-10).")],
  [td("15. AI tutor"), td("Pass with notes"), td("Signed-in chat UI, history, lesson-context attachment and graceful service-busy handling verified; a live model response could not be produced in this environment (see 9.3).")],
  [td("16. Admin interface"), td("Not present"), td("No admin UI exists by design in this build; administrative functionality is API-only and RBAC-verified (403 with permission message for students).")],
  [td("17. Forms, dialogs, dropdowns"), td("Fixed"), td("Auth dialog validated live (sign-in succeeded through the UI); placeholder contrast fixed (F-04); dropdowns, sheets and menus animate with exit states.")],
  [td("18. Light theme"), td("Fixed"), td("Daylight consistent platform-wide after token fix (F-03) and dataviz migration (F-02).")],
  [td("19. Dark theme"), td("Fixed"), td("Observatory consistent after dataviz migration (zero white elements on the previously worst page); dark hero glow deferred (F-11).")],
  [td("20. Mobile and tablet layouts"), td("Pass with notes"), td("Zero horizontal overflow measured on all 10 mobile and 6 tablet routes re-checked; hamburger sheet verified open; hero illustration crowding deferred (F-12).")],
]));
bodyChildren.push(caption("Responsive behaviour was requested as area 20 in the testing checklist and is included above."));

// 6. Priorities
bodyChildren.push(h1("6. Design Priorities and Dependencies"));
bodyChildren.push(body("Priority 1 (done): restore global header integrity. This was the only defect that touched every page; it depended only on three class-level edits (search trigger, account quick-button, nav padding) and carried zero content risk. It had to land first because it invalidated screenshot evidence for every other finding."));
bodyChildren.push(body("Priority 2 (done): bring the Data Visualization course inside the theme system. A 257-class mechanical mapping onto existing tokens; the dependency was that the tokens already covered every needed role (surface, border, ink), so no new tokens were required. The mapping deliberately preserved the course's teal subject accent, adding dark-companion shades rather than replacing the hue."));
bodyChildren.push(body("Priority 3 (done): close the contrast gaps. The ink-3 token darkening is a one-line token change that repaints the platform; placeholder opacity restorations are per-component class edits. Both depended on the contrast computation being done from tokens rather than screenshots, otherwise the fix cannot be verified."));
bodyChildren.push(body("Priority 4 (next iteration): component anatomy passes, in this order because each builds on the last: (a) assessment and explore card anatomy (F-07, F-08) once, since both share card primitives; (b) chart label sizing (F-06), which touches the recharts theme in the dashboard and the hand-rolled viz SVG scales; (c) SQL Lab empty state (F-10), which is a design task (what the pane promises before first run), not a CSS fix; (d) hero illustration spacing at small breakpoints (F-12) and the dark hero glow (F-11), which should be done together on the home hero only."));
bodyChildren.push(body("Dependencies and risk: every implemented change is class-level or token-level; none touches layout structure, data flow, or educational content, and the full test suite passing before and after is the regression gate. The deferred items mostly live in shared card and chart components, so they should be landed as single-purpose PRs with before/after screenshots, not mixed with feature work."));

// 7. Blueprint
bodyChildren.push(h1("7. Page-by-Page Redesign Blueprint"));
bodyChildren.push(body("For each page family: current state, the safest high-impact changes (those implemented this session are marked DONE), and deferred improvements. The platform's design direction is retained deliberately; the blueprint refines rather than reimagines, per the constraint that working pages must not be blindly rebuilt."));

bodyChildren.push(h2("7.1 Global shell (header, nav, footer, search)"));
bodyChildren.push(bullet("DONE — Compact the search trigger to an icon button below the 2xl breakpoint (1536 px), restoring the field with the Cmd-K hint on wide screens; hide the signed-out My dashboard quick-pill below 2xl (Dashboard remains in the nav, the mobile sheet and the account menu); uniform nav item padding."));
bodyChildren.push(bullet("DONE — Placeholder and hint text at full muted-ink contrast across the shell, dialogs and search."));
bodyChildren.push(bullet("Deferred — Footer microcopy could take one step larger size on mobile; the search palette content itself was not redesigned this session."));

bodyChildren.push(h2("7.2 Homepage"));
bodyChildren.push(bullet("Current: editorial hero with mixed serif italics, trust strip, machine-verification story, school and course showcases. Strong and distinctive."));
bodyChildren.push(bullet("DONE — Header integration (the page's ragged right margin is gone)."));
bodyChildren.push(bullet("Deferred — Tone the light radial glow behind the hero down in Observatory (F-11); ease floating-chip spacing at 390-834 px (F-12)."));

bodyChildren.push(h2("7.3 Explore, schools, subjects"));
bodyChildren.push(bullet("Current: registry-driven catalogue with live counts, filter chips, prerequisite state. Sound."));
bodyChildren.push(bullet("Deferred — Card anatomy pass: uniform title weight, badge vertical alignment, description-to-badge spacing on long rows (F-07)."));

bodyChildren.push(h2("7.4 Course homes and part pages (six courses)"));
bodyChildren.push(bullet("Current: consistent anatomy (hero, stats, part cards); verified across Python, SQL, Math, NumPy, Classical AI, DataViz."));
bodyChildren.push(bullet("DONE — Data Visualization home and part pages migrated onto the token system (F-02)."));
bodyChildren.push(bullet("Deferred — Stat-row wrapping harmonisation on the Python course hero (238-question label wraps); meta-row rhythm on SQL database cards."));

bodyChildren.push(h2("7.5 Lesson readers (six disciplines)"));
bodyChildren.push(bullet("Current: each discipline keeps a distinct reader personality on a shared spine (breadcrumb, objectives, sections, checkpoints). Equations render cleanly; code blocks carry verified-output captions."));
bodyChildren.push(bullet("DONE — DataViz lesson fully tokenized, including chart SVG fills; classical code line-numbers and input placeholders to full contrast (F-04)."));
bodyChildren.push(bullet("Deferred — Code-block output padding at the bottom edge; ASCII diagram column alignment (Python lesson 1); Classical justified-text rivers (F-13); GOAL-annotation microcopy size."));

bodyChildren.push(h2("7.6 Laboratories and playgrounds"));
bodyChildren.push(bullet("Current: Python playground (Pyodide) and NumPy playground verified booting; SQL Lab (PGlite) runs real queries; Classical AI lab and viz playground render."));
bodyChildren.push(bullet("DONE — Nothing needed functionally; execution verified live."));
bodyChildren.push(bullet("Deferred — SQL Lab pre-run empty state design (F-10); sidebar/editor column balance."));

bodyChildren.push(h2("7.7 Assessments (centre, runner, challenge)"));
bodyChildren.push(bullet("Current: centre lists checkpoints, timed quizzes and finals with live attempt state; runner verified rendering a real checkpoint; challenge page renders the seeded exercise."));
bodyChildren.push(bullet("DONE — Placeholder contrast in runner inputs (F-04)."));
bodyChildren.push(bullet("Deferred — Card anatomy (F-08); infinity-glyph stat styling (F-09)."));

bodyChildren.push(h2("7.8 Student dashboard"));
bodyChildren.push(bullet("Current: live greeting, weekly chart, courses, skills, roadmap, revision, achievements; data all real (seeded mid-course student)."));
bodyChildren.push(bullet("DONE — Daily-goal card copy: when the goal is reached it now reads Goal reached, with the activity count as supporting detail, instead of an impossible 13 of 2 (F-05)."));
bodyChildren.push(bullet("Deferred — Chart tick sizing (F-06); greeting-card canvas tint could be one step cleaner."));

bodyChildren.push(h2("7.9 AI tutor (Ada)"));
bodyChildren.push(bullet("Current: signed-in chat with lesson-context attachment, conversation history, suggestion chips; honest auth gate for guests."));
bodyChildren.push(bullet("DONE — Input placeholder contrast (F-04)."));
bodyChildren.push(bullet("Deferred — History-item trailing ellipsis affordance (truncation exists; the affordance could be clearer); starter-chip hover states could be richer."));

bodyChildren.push(h2("7.10 Roadmaps, projects, career, placement, DAP"));
bodyChildren.push(bullet("Current: all hubs render and navigate; roadmap pace controls present; placement and DAP pages sound."));
bodyChildren.push(bullet("Deferred — Roadmap hours-column alignment and Locked-badge redundancy (F-14); none of these pages had blocking defects."));

bodyChildren.push(h2("7.11 Forms, dialogs, dropdowns, themes, responsive"));
bodyChildren.push(bullet("DONE — Auth dialog verified live end to end; dropdown menus, mobile sheet, dialogs all animate with exit states; both themes now consistent platform-wide."));
bodyChildren.push(bullet("DONE — Zero horizontal overflow measured on all re-checked mobile (10) and tablet (6) routes after the header fix."));
bodyChildren.push(bullet("Deferred — Hero-illustration responsive spacing (F-12); footer microcopy size on mobile."));

// 8. Implementation log
bodyChildren.push(h1("8. Implementation Log"));
bodyChildren.push(body("Every change is class-level or token-level; no layout structure, no data flow, no educational content was touched. Files changed (13), with the verification for each change:"));
bodyChildren.push(table([
  [th("Change", 44), th("Files", 28), th("Verification", 28)],
  [td("Search trigger compacts to icon below 2xl; field with Cmd-K kbd restored at 2xl+"), td("academy/search.tsx"), td("Header row 1280 px at 1440 viewport; field visible at 1536+ (class audit)")],
  [td("Signed-out My dashboard quick-pill hidden below 2xl (remains in nav, sheet, account menu)"), td("academy/account.tsx"), td("No clipped buttons at 1280/1440; account menu link present")],
  [td("Nav item padding harmonised (px-1.5 at all breakpoints)"), td("academy/shell.tsx"), td("Overflow 0 signed-out and signed-in at 1440 and 1280")],
  [td("Light --dv-ink-3 darkened from #6D7080 to #63667A with rationale comment"), td("app/globals.css"), td("Computed 5.09-5.66:1 on canvas, surface and surface-subtle (was 4.42 on the latter)")],
  [td("8 input placeholders restored to full ink-3; code line numbers to ink-3/80"), td("academy/tutor.tsx, auth-dialogs.tsx, explore.tsx; assessments/AssessmentRunner.tsx; classicalai/blocks.tsx, lesson.tsx, code.tsx; labs/LabWorkspace.tsx"), td("No sub-AA faded classes remain (grep-verified); placeholder contrast now 5.09:1+")],
  [td("Daily-goal copy: Goal reached with activity count when target met"), td("dashboard/StudentDashboard.tsx"), td("DOM text now reads Goal reached with the count; ring still 100 percent")],
  [td("257 dataviz classes mapped onto tokens (bg-surface, border-border-subtle, text-ink-2/3, teal dark-companions); chart SVG fills to CSS variables"), td("dataviz/Playground.tsx, lesson.tsx, part.tsx, home.tsx, charts.tsx"), td("Dark page: 0 white elements (was 16); light page: cards on surface, fills read ink tokens from the DOM")],
]));
bodyChildren.push(...figure("scripts/audit/figures/fig-header-before.jpg", [1240, 230], 560, "Figure 1. Header before the fix (signed out, 1440 px): the account cluster is clipped 173 px past the viewport edge."));
bodyChildren.push(...figure("scripts/audit/figures/fig-header-after.jpg", [1240, 258], 560, "Figure 2. Header after the fix: the row fits its 1280 px container; search is a compact icon; nothing is clipped."));
bodyChildren.push(...figure("scripts/audit/figures/fig-viz-before.jpg", [1240, 1153], 400, "Figure 3. Data Visualization lesson in dark theme before: white cards and fixed-gray labels on the Observatory canvas."));
bodyChildren.push(...figure("scripts/audit/figures/fig-viz-after.jpg", [1240, 1291], 400, "Figure 4. After the token migration: dark surfaces, token-driven chart labels, no light-theme leftovers."));

// 9. Verification
bodyChildren.push(h1("9. Verification and Test Results"));
bodyChildren.push(h2("9.1 Automated and functional"));
bodyChildren.push(bullet("Test suite: 173 passed, 0 failed (2,605 assertions, 9 files) before the changes and again after them."));
bodyChildren.push(bullet("TypeScript: 37 pre-existing error lines on the unmodified tree (verified by stashing the changes); identical count after, so zero new type errors were introduced."));
bodyChildren.push(bullet("Auth: registration blocked correctly until roles were seeded, then register/login via API and the real UI dialog both succeed; session persists across reloads; logout works."));
bodyChildren.push(bullet("APIs with a real student session: me, courses, search, notes (create 201), bookmarks, progress overview (with courseId) all return correct payloads; admin overview returns 403 with the permission message for a student."));
bodyChildren.push(bullet("Python execution: print(40 + 2) in the browser playground returned 42 through the real Pyodide engine."));
bodyChildren.push(bullet("SQL execution: SELECT COUNT(*) FROM orders in the SQL Lab returned the count (18) through the real PGlite engine."));
bodyChildren.push(h2("9.2 Visual verification"));
bodyChildren.push(bullet("Overflow: 0 px horizontal overflow on every re-measured route after the header fix (desktop 1440 and 1280; tablet 834; mobile 390), in both auth states."));
bodyChildren.push(bullet("Contrast: computed from the token values; every text-on-surface pair now clears AA in both themes; the previously failing pairs (ink-3 on surface-subtle; all faded placeholders) are resolved."));
bodyChildren.push(bullet("Themes: theme-application was verified per screenshot by DOM class check and background-pixel sampling; 19 mis-themed captures from the harness were re-shot before conclusions were drawn from them."));
bodyChildren.push(bullet("Vision-model before/after review confirmed the header is fully visible with no clipped buttons and no new defects, and that the dark dataviz page now uses dark surfaces with legible chart labels."));
bodyChildren.push(h2("9.3 Honest limits of this verification"));
bodyChildren.push(bullet("The AI tutor's live model response could not be exercised end to end in this environment: the service returned busy and the UI saved the message with an honest notice. The chat UI, history, lesson-context and error handling were verified; the quality of live AI answers is not claimed."));
bodyChildren.push(bullet("There is no admin interface to audit; administrative functionality exists as API endpoints with verified RBAC. No admin UI claims are made."));
bodyChildren.push(bullet("Screenshots in dev mode include the Next.js dev-tools overlay (a small circular button pinned to the left edge); it is excluded from findings and will not exist in production."));
bodyChildren.push(bullet("Full-page screenshots cannot show scroll-revealed sections (they are intentionally opacity-0 until observed); below-fold sections were audited via DOM measurement and interactive checks instead."));

// 10. Remaining
bodyChildren.push(h1("10. Remaining Issues and Recommendations"));
bodyChildren.push(body("Recommended order for the next iteration, none of it blocking:"));
bodyChildren.push(bullet("Assessment and explore card anatomy pass (F-07, F-08): one PR on the shared card primitives - uniform title weight, badge alignment, difficulty badges on all cards, and a designed completed state."));
bodyChildren.push(bullet("Chart label sizing (F-06): raise recharts tick font to 12.5-13 px with the ink-2 token in the dashboard; raise the viz SVG label scale proportionally in charts.tsx."));
bodyChildren.push(bullet("SQL Lab empty state (F-10): design a first-run promise for the results pane (schema preview or a one-line run hint) rather than an empty region."));
bodyChildren.push(bullet("Home hero polish (F-11, F-12): scope the radial glow down in Observatory and add breathing room to the floating chips below 834 px."));
bodyChildren.push(bullet("Classical reader typography (F-13): restrict justified text to the wide prose column; keep sidebar labels left-aligned; bump GOAL-annotation size one step."));
bodyChildren.push(bullet("Roadmap alignment (F-14): align the hours column with the week labels, tabular-align decimal hours, and replace the per-row Locked badge-plus-icon pair with a single affordance."));
bodyChildren.push(body("Environment note: the sandbox repeatedly OOM-killed the Next.js dev server (3.9 GB RAM, no swap; next-server grew to 2.4 GB RSS with the browser and Pyodide pages resident). This is a dev-mode memory characteristic of the audit environment, not an application defect, but a production build is recommended for any long-running preview, and it is worth re-running the visual sweep against a production build where the dev overlay and cold-compile artefacts are absent."));

// ---------------------------------------------------------------- assemble
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };
function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888", font: { ascii: "Times New Roman" } })],
    })],
  });
}

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: "Times New Roman", eastAsia: "SimSun" }, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
    },
  },
  sections: [
    { // cover
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1({
        title: "DataVerse Academy UI/UX Design Audit and Redesign Blueprint",
        subtitle: "Final visual and functional audit of the redesigned learning platform",
        englishLabel: "DESIGN AUDIT",
        metaLines: [
          "Scope: 19 audit areas - 40+ routes - 3 viewports - 2 themes",
          "Method: screenshots, DOM measurement, WCAG computation, 173-test suite",
          "Outcome: 1 critical and 4 high/medium defects fixed and verified",
        ],
        footerLeft: "DataVerse Academy",
        footerRight: "November 2026",
        palette: { bg: P.bg, titleColor: P.cover.titleColor, subtitleColor: P.cover.subtitleColor, metaColor: P.cover.metaColor, accent: P.accent, footerColor: P.cover.footerColor },
      }),
    },
    { // front matter: TOC (roman)
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      footers: { default: pageFooter() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 480, after: 360 },
          children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, font: { ascii: "Times New Roman", eastAsia: "SimHei" }, color: P.heading })],
        }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({ text: "Note: this table of contents is generated via field codes. After editing, right-click it and choose Update Field to refresh page numbers.", italics: true, size: 18, color: "888888" })],
        }),
      ],
    },
    { // body (arabic from 1)
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      footers: { default: pageFooter() },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("download/DataVerse_Academy_Design_Audit_and_Redesign_Blueprint.docx", buf);
  console.log("written", buf.length, "bytes");
});
