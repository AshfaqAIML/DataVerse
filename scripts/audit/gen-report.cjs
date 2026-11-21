/**
 * DataVerse Academy — Final Visual & Functional Audit Report (.docx)
 * R1 cover (DM-1 palette) + TOC + English formal report body.
 */
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageBreak, PageNumber, Header, Footer, TableOfContents, TableLayoutType,
  NumberFormat, SectionType, TabStopType, LeaderType,
} = require("docx");
const fs = require("fs");

/* ---------------- palette: DM-1 Deep Cyan (tech) ---------------- */
const PAL = {
  bg: "162235", accent: "1B6B7A",
  cover: { titleColor: "FFFFFF", subtitleColor: "B0B8C0", metaColor: "90989F", footerColor: "687078" },
  table: { headerBg: "1B6B7A", headerText: "FFFFFF", accentLine: "1B6B7A", innerLine: "C8DDE2", surface: "EDF3F5" },
  primary: "0F2436", body: "1A2B36", secondary: "5A6B7A", ok: "1B7A4E", warn: "96601A",
};

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

/* ---------------- cover helpers (from design-system.md) ---------------- */
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([" ", "-", "—", ":", "·", "_"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop();
    lines[lines.length - 1] += " " + last;
  }
  return lines;
}

function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  // English chars are narrower than CJK; use ~0.55 x pt x 20 per char
  const charWidth = (pt) => pt * 20 * 0.55;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = splitTitleLines(title, charsPerLine(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}

function calcCoverSpacing(p) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838 } = p;
  const SAFETY = 1200;
  const usable = pageHeight - SAFETY;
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
  return { topSpacing, bottomSpacing };
}

function buildCoverR1(config) {
  const P = config.palette;
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Calibri", eastAsia: "SimHei" }, characterSpacing: 40 })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.titleColor, font: { eastAsia: "SimHei", ascii: "Arial" } })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL }, spacing: { after: 800 },
      children: [new TextRun({ text: config.subtitle, size: 24, color: P.subtitleColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
    }));
  }
  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: line, size: 24, color: P.metaColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders, children })],
    })],
  })];
}

/* ---------------- body builders ---------------- */
const EN = "Times New Roman";

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 160, line: 312 },
    children: [new TextRun({ text, bold: true, size: 30, color: PAL.primary, font: { ascii: EN, eastAsia: "SimHei" } })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 26, color: PAL.primary, font: { ascii: EN, eastAsia: "SimHei" } })],
  });
}
function body(text, opts = {}) {
  const runs = Array.isArray(text) ? text : [{ text }];
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { line: 312, after: opts.after ?? 120 },
    children: runs.map(r => new TextRun({
      text: r.text, bold: !!r.bold, italics: !!r.i,
      size: 22, color: r.color || PAL.body, font: { ascii: EN, eastAsia: "SimSun" },
    })),
  });
}
function bullet(text, opts = {}) {
  const runs = Array.isArray(text) ? text : [{ text }];
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, after: 60 },
    bullet: { level: 0 },
    children: runs.map(r => new TextRun({
      text: r.text, bold: !!r.bold, size: 22, color: r.color || PAL.body, font: { ascii: EN, eastAsia: "SimSun" },
    })),
  });
}

/* zebra table */
function zebra(headerCells, rows, widths) {
  const T = PAL.table;
  const mkCell = (txt, i, isHeader, rowIdx) => new TableCell({
    width: widths ? { size: widths[i], type: WidthType.PERCENTAGE } : undefined,
    shading: { type: ShadingType.CLEAR, fill: isHeader ? T.headerBg : (rowIdx % 2 === 1 ? T.surface : "FFFFFF") },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: isHeader ? T.headerBg : T.innerLine },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: T.innerLine },
      left: NB, right: NB,
    },
    children: [new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276 },
      children: [new TextRun({
        text: String(txt), bold: isHeader,
        size: isHeader ? 20 : 19,
        color: isHeader ? T.headerText : PAL.body,
        font: { ascii: EN, eastAsia: "SimSun" },
      })],
    })],
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: headerCells.map((c, i) => mkCell(c, i, true, 0)) }),
      ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => mkCell(c, i, false, ri)) })),
    ],
  });
}

const spacer = () => new Paragraph({ spacing: { after: 80 } });

/* ================================================================ content */
const visualRows = [
  ["1. Typography", "Pass", "Fraunces/Inter/Newsreader/JetBrains Mono hierarchy consistent; VLM review found no broken hierarchy on any sheet"],
  ["2. Colour consistency", "Fixed then pass", "Six categorical viz hues fell below AA as small text on their tints; ramp darkened (Sec. 5.4)"],
  ["3. Spacing", "Pass", "No misaligned grids or inconsistent gaps found in 9 reviewed contact sheets"],
  ["4. Page layouts", "Pass", "All 30 route families render the designed layout at 4 viewports"],
  ["5. Navigation", "Pass", "Desktop bar, mega menu, mobile drawer, footer all verified by scripted clicks"],
  ["6. Buttons", "Fixed then pass", "Lab mode counter chip 2.8:1 and dark Run button 2.08:1; both re-tokened"],
  ["7. Cards and panels", "Fixed then pass", "Lab exercise titles truncated to one line; now two-line clamp"],
  ["8. Borders and shadows", "Pass", "Elevation tokens consistent; no raw shadows found"],
  ["9. Light theme", "Pass", "Full screenshot sweep, zero defects flagged by VLM review"],
  ["10. Dark theme", "Fixed then pass", "White-on-success/danger fills failed 2.1-2.6:1; solid tokens introduced"],
  ["11. Mathematical rendering", "Pass", "Unicode math lines, KaTeX on the study route, no raw LaTeX leakage; scrollable lines now focusable"],
  ["12. Code blocks", "Fixed then pass", "One-dark editor contrast lifted (Sec. 5.6); editors now carry accessible names"],
  ["13. Charts", "Fixed then pass", "Algorithm-visualizer state marks migrated off raw Tailwind palette onto viz tokens"],
  ["14. Forms", "Pass", "Auth dialog, tutor input, notes area verified; empty-submit validation state captured"],
  ["15. Dialogs", "Pass", "Auth dialog opens/closes, focus trapped by Radix; mobile drawer navigates"],
  ["16. Loading states", "Pass", "Skeleton states captured via API throttling on the study route"],
  ["17. Empty states", "Pass", "Fresh-account dashboard, empty notes, and unknown-lesson states captured"],
  ["18. Error states", "Pass", "Lesson-not-found and unknown-subject render graceful recovery states"],
  ["19. Animations", "Pass", "Motion system verified; prefers-reduced-motion neutralizes all animation classes"],
  ["20. Responsive behaviour", "Fixed then pass", "One horizontal overflow on the labs hub at 360-390px; fixed and guarded globally"],
];

const functionalRows = [
  ["Authentication", "Pass", "Sign-in via the real UI dialog (student, instructor, admin); session API; logout; RBAC enforced on /api/users"],
  ["Navigation", "Pass", "Desktop nav buttons, mega menu, mobile drawer, footer links, keyboard lesson arrows"],
  ["Course discovery", "Pass", "Explore catalogue, school pages, subject pages, home course cards"],
  ["Mathematics curriculum", "Pass", "Course home, part pages, lesson reader all render from the registry"],
  ["Module / chapter navigation", "Pass", "Part views, textbook outline tree, prev/next links"],
  ["Lesson rendering", "Pass", "All five course readers (Python, SQL, Math, NumPy, Classical AI) plus the DB-backed study route"],
  ["Mathematical equations", "Pass", "Custom unicode math renderer verified; zero KaTeX failures on the study route"],
  ["Student progress", "Pass", "Dashboard shows seeded progress; POST /api/progress verified in tests"],
  ["Exercises", "Pass", "Exercise lists on study route and in all seven labs"],
  ["Quizzes", "Pass", "Assessment Center lists quizzes; runner opens with radio-based questions"],
  ["Python execution", "Pass", "Lab Run executes on the browser engine and produces console output"],
  ["SQL execution", "Pass", "SQL Lab Run executes on PGlite and renders result tables"],
  ["AI tutor", "Pass", "Chat sends and receives an on-topic reply (p-value question)"],
  ["Search", "Pass", "Ctrl-K search returns courses, lessons and glossary for 'python'"],
  ["Notes", "Pass", "Textbook rail notes write and persist to localStorage"],
  ["Bookmarks", "Pass", "Bookmark toggle persists across reloads"],
  ["Administrative functionality", "Pass", "Admin sign-in, users API with pagination, role-gated access verified"],
];

const fixSummaryRows = [
  ["F1", "Labs hub horizontal overflow at 360-390px", "Aurora ambient-glow pseudo-element bled 12% past its host", "Media query clamps horizontal inset to 0 below 640px"],
  ["F2", "No document-level overflow guard", "Any future bleed could create page-wide sideways scroll", "overflow-x-clip on the app root wrapper (CSS Overflow 3; vertical scroll unaffected)"],
  ["F3", "Pre-hydration hash changes were reverted", "Next.js App Router bootstrap replaceState strips fragments changed before hydration", "Route hook re-asserts the intended fragment when it is emptied"],
  ["F4", "Six viz hues below AA as text (3.0-4.2:1)", "Categorical ramp was tuned for 3:1 chart marks, not 4.5:1 text", "Light-theme values darkened 6-30% toward ink; all now clear 4.5:1 on their tints"],
  ["F5", "White text on success/danger fills failed in dark theme (2.08-2.62:1)", "Text-tone tokens were used as button backgrounds", "New --dv-success-solid / --dv-danger-solid tokens; 11 call sites migrated"],
  ["F6", "Editor contrast and naming", "One-dark stock background stranded coral at 4.38:1 and stone at 3.86:1; editors unnamed", "Chrome theme raised above one-dark (uses --dv-editor-bg): every palette colour now clears 5.3:1; aria-label on both editors"],
  ["F7", "Shortcut kbd chips 3.8:1", "bg-white/20 lightened the backing under white text", "bg-black/25 translucent chips (3 files)"],
  ["F8", "Math lines not keyboard-scrollable", "overflow-x regions must be focusable (WCAG 2.1.1)", "tabIndex=0 plus Formula aria-label on math lines; four lesson code/output pre blocks likewise"],
  ["F9", "SVG figures missing titles", "role=img graphics need accessible names", "Alt text injected as <title> at render time"],
  ["F10", "Empty table headers", "Authored tables may leave a header cell blank", "Screen-reader fallback text in three table renderers"],
  ["F11", "Unlabelled / nested complementary landmarks", "Two unlabeled asides; aside inside aside", "Unique aria-labels on both rails; inner aside demoted to div"],
  ["F12", "Lab exercise titles truncated to one line", "Meaning lost on longer titles", "Two-line clamp with leading-snug"],
  ["F13", "11 raw Tailwind palette usages", "Violated the documented token-only rule", "Migrated to viz tokens; grep guard now returns zero"],
  ["F14", "Unused .dv-status class", "Duplicated Tailwind sr-only; zero references", "Removed after dependency check"],
];

/* ================================================================ document */
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: { ascii: EN, eastAsia: "SimSun" }, size: 22, color: PAL.body },
        paragraph: { spacing: { line: 312 } },
      },
    },
  },
  features: { updateFields: true },
  sections: [
    /* -------- cover -------- */
    {
      properties: { page: { margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1({
        palette: { bg: PAL.bg, accent: PAL.accent, ...PAL.cover },
        englishLabel: "FINAL AUDIT REPORT",
        title: "DataVerse Academy: Final Visual and Functional Audit",
        subtitle: "Comprehensive QA of the redesigned learning platform - design system, responsive behaviour, accessibility and functional regression",
        metaLines: [
          "Platform: DataVerse Academy (production build, Next.js 16 App Router)",
          "Audit type: Visual walkthrough, axe-core, scripted functional regression",
          "Coverage: 30 route families x 4 viewports x 2 themes (174 screenshots)",
          "Date: 20-21 November 2026",
        ],
        footerLeft: "DataVerse Academy Engineering",
        footerRight: "Confidential - Internal QA",
      }),
    },
    /* -------- TOC -------- */
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 } },
      },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 480, after: 360 },
          children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, font: { ascii: EN, eastAsia: "SimHei" }, color: PAL.primary })],
        }),
        /* Static TOC. Numbers are the printed FOOTER page numbers (body starts at
           footer 1 on physical page 3 — the cover and TOC sections carry no page
           number), measured from the rendered PDF. Re-measure if the body changes
           length: pdftotext per page, then subtract 2 from the physical page. */
        ...[
          ["1. Executive Summary", 1, 1],
          ["2. Audit Scope and Method", 1, 1],
          ["2.1 Environment", 1, 2],
          ["2.2 Evidence streams", 1, 2],
          ["3. Visual Quality Audit - 20-Point Checklist", 2, 1],
          ["4. Functional Regression Tests", 3, 1],
          ["5. Defects Found and Fixes Applied", 4, 1],
          ["5.1 Navigation race condition (F3) - detail", 4, 2],
          ["5.2 Categorical colour ramp (F4) - detail", 5, 2],
          ["5.3 Solid state fills (F5) - detail", 5, 2],
          ["5.4 Editor accessibility (F6, F8) - detail", 5, 2],
          ["6. Design Tokens, Global CSS and Cleanup", 5, 1],
          ["7. Responsive and Accessibility Verification", 6, 1],
          ["7.1 Responsive", 6, 2],
          ["7.2 Accessibility (WCAG 2.2 AA)", 6, 2],
          ["8. Performance Snapshot", 7, 1],
          ["9. Test Summary", 7, 1],
          ["10. Remaining Issues and Recommendations", 7, 1],
          ["10.1 Known limitations (not claimed as working)", 7, 2],
          ["10.2 Recommendations", 8, 2],
        ].map(([label, page, level]) => new Paragraph({
          spacing: { after: level === 1 ? 100 : 60 },
          indent: level === 2 ? { left: 360 } : undefined,
          tabStops: [{ type: TabStopType.RIGHT, position: 9122, leader: LeaderType.DOT }],
          children: [
            new TextRun({
              text: label,
              bold: level === 1,
              size: level === 1 ? 21 : 20,
              color: level === 1 ? PAL.primary : PAL.secondary,
              font: { ascii: EN },
            }),
            new TextRun({
              text: "\t" + page,
              size: level === 1 ? 21 : 20,
              color: PAL.primary,
              font: { ascii: EN },
            }),
          ],
        })),
        /* no trailing PageBreak: the next section is a NEXT_PAGE section
           break, which already forces the page change (double break = blank page) */
      ],
    },
    /* -------- body -------- */
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: PAL.table.innerLine, space: 4 } },
            children: [new TextRun({ text: "DataVerse Academy - Final Visual & Functional Audit", size: 16, color: PAL.secondary, font: { ascii: EN } })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: PAL.secondary, font: { ascii: EN } })],
          })],
        }),
      },
      children: [
        /* 1 ================= executive summary */
        h1("1. Executive Summary"),
        body([
          { text: "This report documents the final visual and functional audit of the redesigned DataVerse Academy, performed against the production build after the completion of the full redesign programme: the Ink & Indigo design system, the homepage and global navigation, the digital-textbook lesson readers, the interactive visualisation library, the student-facing interfaces (dashboard, laboratories, assessments, AI tutor), the motion system, and the responsive and accessibility pass." },
        ]),
        body([
          { text: "The audit combined four evidence streams: ", },
          { text: "screenshot-based visual review", bold: true },
          { text: " (30 route families captured at 1440, 834, 390 and 360 px widths in both themes - 174 screenshots, reviewed as nine annotated contact sheets), ", },
          { text: "automated accessibility analysis", bold: true },
          { text: " (axe-core across 11 key routes in both viewports plus two dark-theme deep dives), ", },
          { text: "scripted functional regression", bold: true },
          { text: " (32 checks covering all 17 requested functional areas), and the ", },
          { text: "existing test suite", bold: true },
          { text: " (213 tests)." },
        ]),
        body([
          { text: "Outcome: ", bold: true },
          { text: "14 defects were found and fixed", bold: true, color: PAL.accent },
          { text: " - one responsive overflow, one navigation race condition, seven colour-contrast failures, three keyboard/screen-reader gaps, and a set of token-system violations. After the fixes, the final build passes with ", },
          { text: "zero axe violations, zero console or page errors, zero failed requests, zero horizontal overflow across all 240 route/viewport/theme combinations, 26/26 route-integrity checks and 213/213 automated tests", bold: true },
          { text: ". Remaining known limitations are listed honestly in Section 10; no untested feature is claimed to work." },
        ]),

        /* 2 ================= scope */
        h1("2. Audit Scope and Method"),
        h2("2.1 Environment"),
        bullet("Production build (next build, standalone server) on the seeded production database: 15 subjects, 4 published courses, 30 lessons, 10 quizzes, 7 users across all five roles."),
        bullet("Authentication exercised with the three seeded personas: student (mid-course), admin, and a brand-new account for empty states."),
        bullet("Chromium (Playwright) as the test browser; production CSS and JS bundles exactly as users receive them."),
        h2("2.2 Evidence streams"),
        bullet([{ text: "Screenshot sweep: ", bold: true }, { text: "every route captured at 1440x900, 834x1112, 390x844 and 360x740 in Daylight and Observatory themes, with automatic detection of blank pages, console errors, page errors, failed requests and horizontal overflow (element-level offender tracing)." }]),
        bullet([{ text: "Vision review: ", bold: true }, { text: "screenshots stitched into nine labelled contact sheets and reviewed by a vision model under a strict defect-only prompt; every flagged item was verified in the DOM before being accepted or rejected." }]),
        bullet([{ text: "Accessibility: ", bold: true }, { text: "axe-core (WCAG 2.2 AA rule set) on 11 routes x 2 viewports plus dark-theme deep dives on the lesson reader and dashboard; contrast pairs additionally computed numerically for every palette change." }]),
        bullet([{ text: "Functional regression: ", bold: true }, { text: "Playwright scripts driving the real UI - sign-in dialog, nav clicks, search, lesson reading, notes and bookmarks, quiz runner, lab execution (Python and SQL), tutor conversation, admin API." }]),
        bullet([{ text: "Static verification: ", bold: true }, { text: "TypeScript strict compile, ESLint across the whole repository, the design-token grep guard, and a CSS audit for duplicate and unreferenced rules." }]),

        /* 3 ================= visual checklist */
        h1("3. Visual Quality Audit - 20-Point Checklist"),
        body("Each checklist item from the audit brief was verified against the screenshot evidence and the DOM. The table records the final state after fixes; items marked \u201cFixed then pass\u201d failed the first pass and were repaired in this cycle."),
        zebra(["Checklist item", "Result", "Evidence"], visualRows, [22, 14, 64]),
        spacer(),

        /* 4 ================= functional */
        h1("4. Functional Regression Tests"),
        body("All 17 requested areas were exercised against the real application - no feature was accepted on code inspection alone. Evidence column names the concrete interaction performed."),
        zebra(["Area", "Result", "Evidence"], functionalRows, [22, 10, 68]),
        spacer(),

        /* 5 ================= fixes */
        h1("5. Defects Found and Fixes Applied"),
        body("Fourteen fixes were applied, each verified by re-running the relevant audit stream afterwards. None of them altered educational content, and the full test suite passed after every change."),
        zebra(["#", "Defect", "Root cause", "Fix"], fixSummaryRows, [5, 26, 33, 36]),
        spacer(),
        h2("5.1 Navigation race condition (F3) - detail"),
        body("During scripted navigation a hash route changed between first paint and hydration was silently reverted to the home view. Root cause: the Next.js App Router performs a one-time history.replaceState after hydration to reconcile the URL with its router state, and that correction strips a fragment that changed before hydration completes. Direct deep links and all post-hydration navigation were never affected (verified: every nav button, the mega menu, the mobile drawer and browser back/forward all behave correctly). The route hook now remembers the last intended fragment and re-asserts it if it is emptied, which makes the automated flows - and any edge case such as an assistive technology jumping early - recover to the intended view."),
        h2("5.2 Categorical colour ramp (F4) - detail"),
        body("The ten categorical viz hues were designed for chart marks (3:1 against adjacent marks) but are also used for small text on tinted chips - school-code badges and viz-library filters. Six hues measured 3.0-4.2:1 as 13 px text, below the 4.5:1 AA threshold. The light-theme values were darkened 6-30% toward ink (hue identity preserved); every hue now clears 4.5:1 on both white and its own 12% tint. Dark-theme values are untouched - the bright Observatory variants already pass. Charts inherit the same tokens and become more, not less, accessible."),
        h2("5.3 Solid state fills (F5) - detail"),
        body("Eleven components painted white text on the success/danger text-tone tokens. The text tones legitimately brighten in Observatory (they are foreground colours), which dropped white-on-fill contrast to 2.08:1 (Run buttons) and 2.62:1 (Stop). Two new tokens - success-solid and danger-solid - hold fills deep enough for white text in both themes (4.9-6.0:1), documented in the design system. All eleven call sites now use the solid pair."),
        h2("5.4 Editor accessibility (F6, F8) - detail"),
        body("The CodeMirror editors inherited one-dark's stock #282c34 chrome, which stranded two of its token colours below AA (coral 4.38:1, stone 3.86:1). The editors' own chrome theme was raised above one-dark in precedence so the surface is the system editor colour (#0C0E13); the entire one-dark palette now measures 5.3:1 or better, and no syntax colour was changed. Both editors also received accessible names (previously axe flagged the editable region as an unnamed text input), and the scrollable math lines and lesson code panes became keyboard-focusable with labels."),

        /* 6 ================= tokens & css */
        h1("6. Design Tokens, Global CSS and Cleanup"),
        bullet([{ text: "New tokens: ", bold: true }, { text: "--dv-success-solid and --dv-danger-solid (light and dark values, Tailwind bridges, documented in DESIGN_SYSTEM.md section 4.9 with the rationale)." }]),
        bullet([{ text: "Retuned tokens: ", bold: true }, { text: "six light-theme categorical viz values (see 5.2). The dark block redefines all ten hues, so Observatory is unaffected." }]),
        bullet([{ text: "New guards: ", bold: true }, { text: "overflow-x-clip on the app root wrapper (a one-line document guarantee against horizontal scroll) and the aurora mobile inset clamp." }]),
        bullet([{ text: "Removed: ", bold: true }, { text: "the .dv-status utility - zero references after a full dependency check (components, dynamic class construction, docs), and semantically duplicated by Tailwind's sr-only." }]),
        bullet([{ text: "Duplicates audited: ", bold: true }, { text: "103 custom classes scanned; the apparent duplicate definitions of math-display-row, ada-prose and dv-skel are complementary rules (base layout plus responsive/reduced-motion hardening in different cascade contexts), not redundancy - left in place." }]),
        bullet([{ text: "Token discipline: ", bold: true }, { text: "eleven raw Tailwind palette usages inside the algorithm visualizers were migrated onto categorical viz tokens; the grep guard now returns zero genuine violations (the cyan-* family is the sanctioned Array Cyan ramp, resolving to --dv-cyan-* tokens)." }]),
        bullet([{ text: "Docs updated: ", bold: true }, { text: "DESIGN_SYSTEM.md - accurate grep-guard wording and the solid-fill convention." }]),
        bullet([{ text: "Repo lint brought to zero: ", bold: true }, { text: "the five audit .cjs scripts parked at the repository root were relocated under scripts/audit/ (verified unreferenced first), and a scoped ESLint override now permits require() in CommonJS tooling files. The repo-wide lint run - previously 13 errors, all in audit tooling, none in product code - is clean." }]),

        /* 7 ================= responsive & a11y */
        h1("7. Responsive and Accessibility Verification"),
        h2("7.1 Responsive"),
        bullet("240 route x viewport x theme combinations measured: zero horizontal overflow after the fixes (one genuine overflow on the labs hub at 390/360 px before them)."),
        bullet("Mobile lesson experience re-verified: collapsible curriculum drawer, readable math (scrollable, focusable lines), code panes that scroll horizontally on demand, sticky lesson toolbar, touch-sized controls."),
        bullet("Overflow offenders are traced to the element in the harness, so the guard is repeatable for future regressions."),
        h2("7.2 Accessibility (WCAG 2.2 AA)"),
        bullet("axe-core violations: 24 found in the first pass - reduced to zero across all 11 routes, both viewports, and the two dark-theme deep dives."),
        bullet("Keyboard: skip link present as the first tab stop; math lines and code panes focusable; lesson navigation via arrow keys; dialogs managed by Radix primitives."),
        bullet("Semantics: unique labelled landmarks on the textbook rails; named editors; titled SVG figures; no empty table headers."),
        bullet("Contrast: every changed pair computed numerically (Section 5); the pre-validated semantic pairs from the design system were spot-checked and hold (e.g. the dark footer tagline measures 9.94:1)."),
        bullet("Motion: the reduced-motion block neutralises all animation classes; verified present and untrimmed in the final CSS."),

        /* 8 ================= performance */
        h1("8. Performance Snapshot"),
        body("Measured on the production build, cold cache, headless Chromium:"),
        bullet("TTFB 29 ms; DOMContentLoaded 245 ms; First Contentful Paint 492 ms."),
        bullet("9 JS files (3.7 MB transferred) - the heavy runtimes (CPython/WASM, PGlite) load lazily when a lab opens, not on first paint; CSS 45 KB; 5 self-hosted woff2 fonts with two preloaded."),
        bullet("Production build: 33 s, 48 static pages, zero build warnings; standalone server memory stable well below the 4 GB sandbox ceiling (the dev-mode OOM observed earlier in the audit was a dev-server artifact, not present in production)."),
        bullet("No layout shift from animations: the motion system animates only transform and opacity, and the aurora fix removed the one remaining repaint-heavy bleed on mobile."),

        /* 9 ================= tests */
        h1("9. Test Summary"),
        zebra(["Stream", "Scope", "Result"], [
          ["Automated test suite (bun test)", "10 files: unit + integration + API + RBAC + math engine + visual library", "213/213 pass (run four times across the cycle)"],
          ["Route integrity", "26 routes loaded as deep links; heading and content markers asserted", "26/26 pass"],
          ["Screenshot sweep", "30 routes x 4 viewports x 2 themes", "174 screenshots; 0 blank, 0 console errors, 0 page errors, 0 failed requests, 0 overflow"],
          ["Vision-model review", "9 contact sheets, defect-only prompt, DOM-verified", "All flags resolved or disproven"],
          ["axe-core (WCAG 2.2 AA)", "11 routes x 2 viewports + 2 dark deep dives", "24 violations found - 0 after fixes"],
          ["Functional regression", "17 areas, 32 scripted checks via the real UI", "32/32 pass after fixes"],
          ["Static checks", "tsc --noEmit, ESLint (repo-wide), token grep guard", "All clean"],
        ], [24, 46, 30]),
        spacer(),

        /* 10 ================= remaining */
        h1("10. Remaining Issues and Recommendations"),
        h2("10.1 Known limitations (not claimed as working)"),
        bullet([{ text: "Cross-browser: ", bold: true }, { text: "all dynamic testing was Chromium-based. Firefox and Safari behaviour - particularly overflow-x: clip on the wrapper and color-mix() in tokens - is expected to work (baseline 2023 features) but was not exercised in this audit." }]),
        bullet([{ text: "Screen readers: ", bold: true }, { text: "axe verifies static structure, not the live experience. A manual VoiceOver/NVDA pass over the lesson reader and assessment runner is recommended as the next step." }]),
        bullet([{ text: "Low-end devices: ", bold: true }, { text: "first-paint numbers are from a headless desktop context; throttled-CPU profiling was not part of this cycle." }]),
        bullet([{ text: "Pre-hydration hash race: ", bold: true }, { text: "mitigated, not eliminated - the underlying replaceState is upstream Next.js behaviour. All user-reachable paths were verified unaffected." }]),
        bullet([{ text: "Unknown hashes render home silently: ", bold: true }, { text: "e.g. a hand-typed #/sql-lab. This is the designed SPA fallback and no in-app link points to a missing route, but a 404-style notice would be friendlier if deep links are ever shared publicly." }]),
        h2("10.2 Recommendations"),
        bullet("Adopt the audit harness (scripts/audit/) as a regression gate: it is re-runnable in under ten minutes and already encodes the overflow, console, failed-request and blank-page guards."),
        bullet("Add the axe pass to CI on the five highest-traffic routes; the current zero-violation state is cheap to hold and expensive to regain."),
        bullet("Schedule the manual screen-reader pass (10.1) before any public launch claim of WCAG 2.2 AA conformance - axe alone does not certify conformance."),

        body([{ text: "End of report. ", bold: true }, { text: "Every claim above is backed by an artefact in scratch/final-audit/ (screenshots, JSON results, contact sheets) or a re-runnable script in scripts/audit/.", i: true }], { after: 200 }),
      ],
    },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.mkdirSync("/home/z/my-project/download", { recursive: true });
  fs.writeFileSync("/home/z/my-project/download/DataVerse_Academy_Final_Audit_Report.docx", buf);
  console.log("written:", buf.length, "bytes");
});
