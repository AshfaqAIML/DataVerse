/**
 * Helpers for the DataVerse Academy Course Audit & Authoring Prompt Pack
 * docx generator. Palette WM-1 (Warm Teal), cover recipe R1 (English-aware),
 * table builder, prompt-card renderer, fixed prompt blocks.
 */
const {
  Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, TableLayoutType,
} = require("docx");

// ---------------------------------------------------------------- palette
const PAL = {
  primary: "15857A",      // WM-1 teal
  accent: "FF6A3B",       // WM-1 orange
  body: "000000",
  secondary: "606060",
  headerBg: "15857A",
  headerText: "FFFFFF",
  innerLine: "D5D0C8",
  surface: "F0EDE5",
  cover: {
    bg: "F4F1E9", titleColor: "15857A", subtitleColor: "606060",
    metaColor: "707070", footerColor: "A0A0A0", accent: "FF6A3B",
  },
};

const FONT_BODY = { ascii: "Times New Roman", eastAsia: "SimSun" };
const FONT_HEAD = { ascii: "Times New Roman", eastAsia: "SimHei" };

const allNoBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
};
const noBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
};

// ------------------------------------------------------------- text builders
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 180, line: 312 },
    children: [new TextRun({ text, bold: true, size: 32, color: PAL.primary, font: FONT_HEAD })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 140, line: 312 },
    children: [new TextRun({ text, bold: true, size: 28, color: PAL.primary, font: FONT_HEAD })],
  });
}
function h3(text, pageBreakBefore) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    pageBreakBefore: !!pageBreakBefore,
    spacing: { before: 200, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 24, color: "1A1A1A", font: FONT_HEAD })],
  });
}
/** English body paragraph: justified, no first-line indent, 1.3x spacing. */
function body(runs, opts = {}) {
  const children = Array.isArray(runs)
    ? runs
    : [new TextRun({ text: runs, size: 24, color: PAL.body, font: FONT_BODY })];
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: opts.after ?? 120, line: 312 },
    keepNext: opts.keepNext || false,
    children,
  });
}
function run(text, o = {}) {
  return new TextRun({
    text, size: o.size ?? 24, bold: o.bold || false, italics: o.italics || false,
    color: o.color ?? PAL.body, font: o.font ?? FONT_BODY,
  });
}
function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 240, line: 276 },
    children: [new TextRun({ text, size: 20, color: PAL.secondary, font: FONT_BODY, italics: true })],
  });
}
function tableTitle(text) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 160, after: 100, line: 276 },
    children: [new TextRun({ text, bold: true, size: 21, color: PAL.secondary, font: FONT_BODY })],
  });
}

// ---------------------------------------------------------------- tables
function cellPara(text, o = {}) {
  return new Paragraph({
    alignment: o.align || AlignmentType.LEFT,
    spacing: { line: 264, after: 0 },
    children: [new TextRun({
      text: String(text), size: o.size ?? 19, bold: o.bold || false,
      color: o.color ?? PAL.body, font: FONT_BODY,
    })],
  });
}
function mkTable(headers, rows, widths, o = {}) {
  const headRow = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map((t, i) => new TableCell({
      width: { size: widths[i], type: WidthType.PERCENTAGE },
      shading: { type: ShadingType.CLEAR, fill: PAL.headerBg },
      margins: { top: 70, bottom: 70, left: 110, right: 110 },
      children: [cellPara(t, { bold: true, color: PAL.headerText, align: o.headAlign || AlignmentType.LEFT })],
    })),
  });
  const dataRows = rows.map((r, ri) => new TableRow({
    cantSplit: true,
    children: r.map((cell, ci) => new TableCell({
      width: { size: widths[ci], type: WidthType.PERCENTAGE },
      shading: { type: ShadingType.CLEAR, fill: ri % 2 === 1 ? PAL.surface : "FFFFFF" },
      margins: { top: 60, bottom: 60, left: 110, right: 110 },
      children: [cellPara(cell, {
        bold: o.boldCols ? o.boldCols.includes(ci) : false,
        align: o.alignCols && o.alignCols[ci] ? o.alignCols[ci] : AlignmentType.LEFT,
      })],
    })),
  }));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: PAL.primary },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: PAL.primary },
      left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: PAL.innerLine },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [headRow, ...dataRows],
  });
}

// ------------------------------------------------------- cover (R1, English)
/** English-aware word wrapping for cover titles (max 3 lines). */
function wrapEnglish(title, charsPerLine) {
  const words = title.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + (cur ? " " : "") + w).length <= charsPerLine || !cur) {
      cur = cur ? cur + " " + w : w;
    } else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  // orphan prevention: merge a very short last line
  if (lines.length > 1 && lines[lines.length - 1].length <= 8) {
    const last = lines.pop();
    lines[lines.length - 1] += " " + last;
  }
  return lines;
}
function calcTitleLayoutEn(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  // average English char at 1pt ~ 11 twips wide (0.55 em)
  const cplAt = (pt) => Math.floor(maxWidthTwips / (pt * 11));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    lines = wrapEnglish(title, cplAt(titlePt));
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = wrapEnglish(title, cplAt(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}
function calcCoverSpacing(params) {
  const {
    titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0,
  } = params;
  const SAFETY = 1200;
  const usableHeight = pageHeight - marginTop - marginBottom - SAFETY;
  const titleHeight = titleLineCount * (titlePt * 23 + 200);
  const subtitleHeight = hasSubtitle ? (12 * 23 + 600) : 0;
  const englishLabelHeight = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaHeight = metaLineCount * (10 * 23 + 100);
  const implicitParaHeight = 3 * 300;
  const contentHeight = titleHeight + subtitleHeight + englishLabelHeight + metaHeight + fixedHeight + implicitParaHeight;
  const remainingSpace = usableHeight - contentHeight;
  const safeRemaining = Math.max(remainingSpace, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(safeRemaining * 0.45);
  const rawBottom = Math.floor(safeRemaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(safeRemaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}
function buildCoverR1(config) {
  const C = config.palette;
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayoutEn(config.title, availableWidth, 40, 24);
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
      children: [new TextRun({
        text: config.englishLabel.split("").join("  "), size: 18, color: C.accent,
        font: { ascii: "Arial", eastAsia: "SimHei" }, characterSpacing: 40,
      })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({
        text: titleLines[i], size: titleSize, bold: true, color: C.titleColor,
        font: { eastAsia: "SimHei", ascii: "Arial" },
      })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 800, line: 322, lineRule: "atLeast" },
      children: [new TextRun({
        text: config.subtitle, size: 24, color: C.subtitleColor,
        font: { eastAsia: "Microsoft YaHei", ascii: "Arial" },
      })],
    }));
  }
  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({
        text: line, size: 24, color: C.metaColor,
        font: { eastAsia: "Microsoft YaHei", ascii: "Arial" },
      })],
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
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: C.bg }, borders: noBorders,
        verticalAlign: "top",
        children,
      })],
    })],
  })];
}

// ---------------------------------------------------------- prompt card
const RAIL = { style: BorderStyle.SINGLE, size: 14, color: PAL.accent, space: 14 };
function cardPara(runs, o = {}) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { left: 260, right: 120 },
    border: { left: RAIL },
    spacing: { after: o.after ?? 70, line: 260, lineRule: "atLeast" },
    keepNext: o.keepNext || false,
    children: runs,
  });
}
function ctext(text, o = {}) {
  return new TextRun({
    text, size: o.size ?? 20, bold: o.bold || false, italics: o.italics || false,
    color: o.color ?? "1A1A1A", font: FONT_BODY,
  });
}
function cardLabel(label) {
  return cardPara(
    [ctext(label, { bold: true, size: 19, color: PAL.primary })],
    { after: 40, keepNext: true },
  );
}

module.exports = {
  PAL, FONT_BODY, FONT_HEAD, allNoBorders, noBorders,
  h1, h2, h3, body, run, caption, tableTitle, mkTable, cellPara,
  buildCoverR1, cardPara, ctext, cardLabel,
};
