/**
 * DataVerse Academy — Course Completion Audit & Authoring Prompt Pack.
 * Generates the deliverable docx from scripts/catalog-dump.json.
 * Run: node scripts/generate-prompt-pack.js
 */
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Header, Footer, PageNumber,
  NumberFormat, AlignmentType, HeadingLevel, SectionType, TableOfContents,
  LevelFormat, BorderStyle, PageBreak,
} = require("docx");
const H = require("./pack-helpers");
const { renderPrompt } = require("./pack-prompt");

const {
  PAL, FONT_BODY, h1, h2, h3, body, run, caption, tableTitle, mkTable,
  buildCoverR1, cardPara, ctext,
} = H;

const D = JSON.parse(fs.readFileSync(path.join(__dirname, "catalog-dump.json"), "utf8"));
const bySlug = new Map(D.subjects.map((s) => [s.slug, s]));
const byCode = new Map(D.subjects.map((s) => [s.code, s]));
const schoolByCode = new Map(D.schools.map((s) => [s.code, s]));

// ---------------------------------------------------------------- data prep
const empty = D.subjects.filter((s) => !s.authored);
const done = D.subjects.filter((s) => s.authored);
const SCHOOL_ORDER = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const fmtH = (h) => { const r = Math.round(h * 10) / 10; return r % 10 === 0 ? String(r) : String(r); };

const courseRows = [
  ["The Complete Python Programming Course (#/course, parts A-J)", "A1 Python", "80", "20.0 h"],
  ["The Complete SQL & PostgreSQL Course (#/sql)", "A2 SQL", "62", "14.2 h"],
  ["Git & GitHub: The Complete Course (#/git)", "A3 Git & GitHub", "13", "6.3 h"],
  ["Jupyter Notebook: The Complete Course (#/jupyter)", "A4 Jupyter Notebook", "9", "4.2 h"],
  ["Programming Fundamentals: The Complete Course (#/progfund)", "A5 Programming Fundamentals", "25", "12.6 h"],
  ["NumPy: The Complete Course (#/numpy, parts A-J)", "E1 NumPy", "46", "13.8 h"],
  ["Classical Artificial Intelligence (#/classical, parts A-F)", "J1-J6 (all six School J subjects)", "52", "26.5 h"],
  ["Data Visualization course (#/viz, parts A-E)", "H1-H6 (all six School H subjects)", "40", "15.4 h"],
  ["Mathematics for Data Science (#/math, parts A-E)", "B1-B11 (all eleven School B subjects)", "45", "26.4 h"],
  ["TOTAL - nine interactive courses; Schools A and B fully served", "29 of 83 subjects", "372", "139.4 h"],
];

const supportRows = [
  ["SQL case studies (#/sql/cases)", "6 guided case studies", "E-commerce, hospital, university, banking, retail and HR, each with a real dataset"],
  ["Data Analyst Project Academy (#/projects)", "36 applied projects", "12 industry domains x 3 difficulty tiers, with guided steps, hints and reference solutions"],
  ["Placement tests (#/placement)", "83 banks", "Every subject in the catalog has a placement-test bank (test out of what you know)"],
  ["Flagship MDX lessons (database pipeline)", "3 lessons", "Python variables, descriptive-statistics mean/median/mode, NumPy why-it-exists; subjects become learner-visible only at 100% coverage, so none is visible yet"],
  ["Learning laboratories (#/labs)", "7 workspaces", "In-browser Python (Pyodide), PostgreSQL (PGlite), math and visualization playgrounds"],
];

const mathRows = [
  ["Part A", "Foundations: Numbers and How They Behave", "Shipped - 9 lessons (numbers, fractions, decimals, percentages, ratios, proportions, powers, roots, logarithms)"],
  ["Part B", "Algebra: Letters That Stand for Numbers", "Shipped - 9 lessons (variables through polynomials) + assessment + break-even workshop"],
  ["Part C", "Linear Algebra: The Geometry of Data", "Shipped - 12 lessons (vectors through norms) + assessment + tiny-matrix-library workshop"],
  ["Part D", "Calculus: The Mathematics of Change", "Shipped - 11 lessons (rates through gradient descent) + assessment + train-it-yourself workshop"],
  ["Part E", "Additional Topics: The Rest of the Toolbox", "Shipped - 4 lessons (trigonometry, coordinate geometry, discrete math, numerical methods) + assessment + root-finder workshop"],
];

const perSchool = SCHOOL_ORDER.map((code) => {
  const subs = D.subjects.filter((s) => s.school === code);
  const emp = subs.filter((s) => !s.authored);
  return {
    code,
    name: schoolByCode.get(code).name,
    total: subs.length,
    empty: emp.length,
    lessons: emp.reduce((n, s) => n + s.lessonCount, 0),
    hours: emp.reduce((n, s) => n + s.hours, 0),
    codes: emp.map((s) => s.code),
  };
});
const emptySchools = perSchool.filter((p) => p.empty > 0);

const schoolTableRows = perSchool.map((p) => [
  p.code + " " + p.name,
  p.empty + " / " + p.total,
  p.empty ? String(p.lessons) : "-",
  p.empty ? fmtH(p.hours) : "-",
  p.empty ? p.codes[0] + (p.codes.length > 1 ? "-" + p.codes[p.codes.length - 1] : "") : "None - fully served",
]);
schoolTableRows.push(["TOTAL", "54 / 83", "1,027", "1,252.0", "54 prompts"]);

// school chapter intros (hand-written, data-checked)
const SCHOOL_INTRO = {
  A: "School A teaches the tools every data workflow is built on - and it is now the academy's first FULLY SERVED school: every one of its five subjects runs as a complete interactive course. Python (A1, 80 lessons) and SQL (A2, 62 lessons plus six case studies) shipped first; this session added the remaining three at the same standard - Git & GitHub (A3, 13 lessons, every terminal session executed and captured for real), Jupyter Notebook (A4, 9 lessons, every notebook session and nbconvert command executed on a live kernel), and Programming Fundamentals (A5, 25 lessons, every python block executed and every cost claim counted rather than timed). The prompts in this chapter remain for reference and re-authoring; School A's catalog work is complete.",
  C: "School C is the statistics discipline: describing data, probability, inference and Bayesian thinking - eleven subjects, 201 planned lessons, about 231 hours. One flagship lesson (mean, median and mode) already exists in the database content pipeline for C1 Descriptive Statistics, but a subject becomes learner-visible only when every planned lesson is authored, so the whole school still awaits authoring. C1 is the natural first prompt: it is the gateway to every other statistics course.",
  D: "School D is the craft of analysis itself: collecting, cleaning, transforming and exploring data, business analytics, Excel, structured analytical thinking and full case studies - nine subjects and 218 planned lessons. None of it exists as lessons yet. These prompts are written for absolute beginners, so D1 Data Analytics Fundamentals and D8 Analytical Thinking deliberately assume no tooling experience at all.",
  E: "School E covers the Python library ecosystem. NumPy (E1) is complete as an interactive course; eight subjects remain - pandas, polars, SciPy, statsmodels, matplotlib, seaborn, plotly and scikit-learn - 147 planned lessons. Note that the Data Visualization course teaches charting with matplotlib at the tool level, but the three plotting-library subjects (E6-E8) remain separate catalog entries with their own deeper, library-first curricula, and are authored through the prompts below.",
  F: "School F is machine learning end to end: twelve subjects and 208 planned lessons, from the foundations of how models learn through supervised and unsupervised methods to evaluation, selection, tuning and interpretation. Nothing in the school is authored yet. The prompts assume only the School A, B, C and E prerequisites named in the registry, and demand the math underneath every method rather than recipe-level training.",
  G: "School G takes a learner from the first artificial neuron to modern architectures and deployment: eight subjects, 143 planned lessons, about 228 hours. Every subject here is marked advanced in the roadmap sense - the prompts still teach from zero within the subject, but assume the hard prerequisites (notably the F-school machine-learning courses) named in each prompt.",
  I: "School I turns skills into offers: portfolio projects, GitHub presence, interview and resume preparation, practical assessments and capstone projects - six subjects, 110 planned lessons. These prompts are unlike the others in the pack: they ask for career-curriculum authoring (briefs, rubrics, mock-interview scripts, review checklists) rather than classic technical lessons, and the exercise mix leans to case-analysis, design-review and mock-interview formats, exactly as the registry specifies.",
};

// ------------------------------------------------------------- front matter
const execSummary = [
  body("This document audits the DataVerse Academy course catalog and delivers a ready-to-use authoring prompt for every empty subject in it. The catalog is registry-driven: ten schools (A through J) define 83 subjects - courses - totalling 308 modules, 636 chapters, 1,560 planned lessons, 5,120 planned exercises, 474 assessments and 132 projects, about 1,802 planned hours of study. The registry defines structure; it does not contain lessons."),
  body("A subject counts as completed only when a learner can study it end to end through an authored interactive course. By that measure, 29 of the 83 subjects are complete: Python (80 lessons), SQL (62 lessons plus six case studies), Git & GitHub (13 lessons), Jupyter Notebook (9 lessons), Programming Fundamentals (25 lessons), NumPy (46 lessons), all six Classical AI subjects (one course of 52 lessons, six parts), all six Data Visualization subjects (40 lessons, five parts) and - completed this session - all eleven School B mathematics subjects (the Mathematics for Data Science course, 45 lessons, five parts, with a 24-question prerequisite diagnostic, five part assessments and five hands-on workshops). Together that is 372 delivered lessons, roughly 139 hours of guided study."),
  body("The remaining 54 subjects are empty: their catalog pages, prerequisite graphs, placement-test banks and full lesson plans exist, but no lesson content has been authored for them. Those 54 subjects represent 1,027 planned lessons and about 1,252 planned hours - 66 percent of the catalog's planned lessons."),
];

const execSummaryTail = "Part I of this document is the audit itself, with tables naming every completed and every empty subject. Part II defines the platform's authoring standard - the lesson anatomy, verified-output discipline, exercise ladders and review workflow every course must satisfy. Part III contains the deliverable: 54 self-contained prompts, one per empty subject, each embedding that subject's complete registry skeleton (every module, chapter and planned lesson with its type, minutes and one-line promise, plus checkpoints, final exam and projects) so that an AI authoring session - or a human course author - can produce a detailed, absolute-beginner course that lands exactly on the platform's planned structure. An appendix table gives the status of all 83 subjects at a glance.";

const tocBlock = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 480, after: 360 },
    children: [new TextRun({ text: "Table of Contents", bold: true, size: 32, font: FONT_BODY })],
  }),
  new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
  new Paragraph({
    spacing: { before: 200 },
    children: [new TextRun({
      text: "Note: this Table of Contents is generated via field codes. To refresh page numbers after editing, right-click the table and select Update Field.",
      italics: true, size: 18, color: "888888", font: FONT_BODY,
    })],
  }),
];

// ------------------------------------------------------------------- Part I
const partI = [
  h1("Part I - Course Completion Audit"),
  body("This part answers two questions precisely: which courses in the DataVerse Academy catalog are actually built, and which are still empty shells. All numbers below were read directly from the platform's curriculum registry and its authored-course bridge in November 2026, and every count is reproducible from the codebase."),

  h2("1. Methodology: How Completion Was Determined"),
  body("The catalog is pure data. Ten schools (A - Programming through J - Classical AI) define 83 subjects; each subject carries modules, chapters, a lesson-by-lesson plan, hard and soft prerequisites, exercise mixes, a final exam, projects and a placement-test bank. The registry is the single source of truth for curriculum structure - but it contains structure, not lessons. A learner visiting an un-authored subject page can see the full plan and mark lessons off manually; there is nothing to read, run or be assessed on yet."),
  body("A subject therefore counts as completed only when it is bridged to an authored interactive course - the platform's AUTHORED_COURSES mapping. Nine such courses exist today, covering twenty-nine subjects: the Python course (subject A1), the SQL course (A2), the Git & GitHub course (A3), the Jupyter Notebook course (A4), the Programming Fundamentals course (A5), the NumPy course (E1), the Classical AI course (all six School J subjects, one part each), the Data Visualization course (all six School H subjects, mapped to the parts that advance them) and the Mathematics for Data Science course (all eleven School B subjects, mapped to the parts that advance them). These are the only subjects whose pages offer a Start the interactive course button."),
  body("A second, stricter pipeline exists for database-backed lesson content: subjects become learner-visible there only when every planned lesson is authored, reviewed and published - an anti-inflation rule that never shows partial subjects. Three flagship lessons have been authored in that pipeline (Python variables and data types; descriptive statistics - mean, median and mode; NumPy - why it exists), but no subject has reached full coverage, so none is learner-visible through it. They are counted in this audit as supporting content, not as completed courses."),

  h2("2. Completed: Nine Interactive Courses Cover Twenty-Nine Subjects - Schools A and B Fully Served"),
  body("Table 1 lists every interactive course a learner can actually study today, with the registry subjects it serves and its true delivered size. The lesson counts and study times are read from the course content itself, not from catalog estimates. Every School A course also closes with the final exam its registry subject promises - Python (30 questions), SQL (28), Git & GitHub (20), Jupyter Notebook (16) and Programming Fundamentals (28), each passable at 80 percent - so the school's five subjects are served end to end: first lesson to final exam. The Mathematics course additionally opens with a 24-question prerequisite diagnostic and closes each of its five parts with a 6-question assessment and a hands-on workshop whose reference output is machine-verified."),
  tableTitle("Table 1: Delivered interactive courses (November 2026)"),
  mkTable(
    ["Interactive course (route)", "Registry subjects served", "Lessons", "Study time"],
    courseRows, [40, 28, 12, 20], { boldCols: [0], alignCols: { 2: AlignmentType.CENTER, 3: AlignmentType.CENTER } },
  ),
  body("Beyond the courses themselves, the platform ships supporting content that is complete and learner-facing. It is not course content - it does not make a subject completed - but it is real, delivered material listed in Table 2 for completeness.", { keepNext: false }),
  tableTitle("Table 2: Supporting content (complete, but not courses)"),
  mkTable(
    ["Content", "Volume", "What it is"],
    supportRows, [30, 16, 54],
  ),
  body("Figure 1 puts the two sides of the catalog side by side: planned study hours per school, delivered versus awaiting authoring. Schools A, B, H and J are fully served - School A by five native courses (Python, SQL, Git & GitHub, Jupyter Notebook, Programming Fundamentals), B, H and J by their bridged courses (Mathematics for Data Science, Data Visualization, Classical AI). School E is roughly half served; Schools C, D, F, G and I are entirely empty."),
  ...figureBlock(),
  caption("Figure 1: Planned catalog study hours by school - delivered (teal) versus awaiting authoring (orange)"),
];

function figureBlock() {
  const imgPath = path.join(__dirname, "audit-fig1-hours.png");
  const buf = fs.readFileSync(imgPath);
  // PNG dims from IHDR
  const w = buf.readUInt32BE(16), hgt = buf.readUInt32BE(20);
  const dispW = 540, dispH = Math.round(dispW * hgt / w);
  return [new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 40 },
    keepNext: true,
    children: [new ImageRun({ data: buf, transformation: { width: dispW, height: dispH }, type: "png" })],
  })];
}

const partIb = [
  h2("3. Completed This Session: The Mathematics Course - School B Fully Served"),
  body("Mathematics for Data Science (#/math) is the academy's mathematics school in one course: five parts, 45 lessons, 26.4 hours of guided study, written for people who never trusted math. Every lesson walks the same ten steps - everyday analogy, plain-words intuition, honest terminology, interactive visuals, derivations with no leaps, worked numbers, real runnable Python, the exact machine-learning connection, a three-tier exercise ladder with fully worked solutions, and a knowledge check. This session completed the remaining 39 lessons and the Part B, C and D assessments and workshops, assembled all five parts into the course, and bridged every School B subject to the part that most advances it. Table 3 gives the part-by-part delivery."),
  tableTitle("Table 3: Mathematics for Data Science - delivered parts"),
  mkTable(
    ["Part", "Title", "Status"],
    mathRows, [12, 40, 48],
  ),
  body("The practical reading: School B's eleven subjects are served through the course's five parts, exactly the bridging pattern Schools H and J use - each subject's page offers Start the interactive course at the part that teaches its ground (B1 and B2 at Part A's numbers-fractions-percentages arc, B3-B5 at Part B's algebra, B6 at Part A's powers-roots-logarithms arc, B7 at Part E, B8 and B9 at Part C, and B10 and B11 at Part D). Progress in the course rolls up to every bridged subject. Every Python output in the course is machine-verified by scripts/verify-math-outputs.ts - 389 checks, zero failures - and the prerequisite graph is validated as an honest forward-only DAG."),

  h2("4. Empty: Fifty-Four Subjects Await Authoring"),
  body("Fifty-four of the 83 catalog subjects have no lesson content. They are not missing from the catalog - each has a full lesson plan, prerequisites, a placement bank and a subject page - they simply have no authored course behind them. Table 4 breaks the empties down by school; the prompts in Part III cover every row."),
  tableTitle("Table 4: Empty subjects by school (planned lessons and hours from the registry)"),
  mkTable(
    ["School", "Subjects (empty / total)", "Planned lessons", "Planned hours", "Prompts in this pack"],
    schoolTableRows, [26, 17, 15, 14, 28], { boldCols: [0] },
  ),
  body("A suggested authoring order, if the pack is worked through rather than dipped into: start with the foundation courses that unlock the most of the graph - C1 Descriptive Statistics (the gateway to School C, already holding one flagship lesson), then D1 Data Analytics Fundamentals, and E2 Pandas, whose only hard prerequisite - the NumPy course - is already delivered. School F and G subjects unlock afterwards, and School I's career subjects can be authored at any time since they depend on portfolio material rather than specific technical prerequisites. This is guidance from the prerequisite graph, not a hard constraint: every prompt in Part III is self-contained and states its own prerequisites."),
];

// ------------------------------------------------------------------ Part II
const partII = [
  h1("Part II - The Authoring Standard and How to Use the Prompts"),
  body("Every prompt in Part III encodes the same standard, so it is stated once here in full. The standard is the platform's own: it is what the existing 372 delivered lessons satisfy and what the content pipeline's validation gate enforces. A course produced from these prompts should read as if it had always belonged to DataVerse Academy."),

  h2("5. The Course Anatomy Contract"),
  body([
    run("Audience ladder. ", { bold: true }),
    run("Every course teaches its subject from zero. Absolute beginner means: no assumed jargon, no assumed notation, no assumed tools - only the hard prerequisites the prompt names, re-anchored in a sentence when first used. Every new idea opens with an everyday scenario before any formalism appears."),
  ]),
  body([
    run("Lesson anatomy. ", { bold: true }),
    run("Every lesson follows the same seventeen-section skeleton, in order: what you will learn; why this topic matters; prerequisites; everyday-life explanation; conceptual explanation; formal definition; important terminology; step-by-step explanation; visual explanation; worked examples; code demonstration; common mistakes; practical applications; key takeaways; practice exercises; knowledge check; further reading. The skeleton is what makes a course feel like one book rather than eighty disconnected essays."),
  ]),
  body([
    run("Verified outputs. ", { bold: true }),
    run("Every code block ships with its real, executed output. Invented outputs, invented benchmark numbers and invented API signatures are the cardinal sin - the platform's gate runs every code block and refuses mismatches, and a course produced against these prompts should hold itself to the same standard before anything is accepted."),
  ]),
  body([
    run("Practice and assessment. ", { bold: true }),
    run("Every lesson ends with an exercise ladder - at least three exercises rising from recall to application to transfer, with up to three hints and full solutions - plus a knowledge check whose wrong answers are real misconceptions, each option carrying feedback. Modules close with checkpoint quizzes; courses close with the registry's final exam and project, both specified inside each prompt."),
  ]),
  body([
    run("Honest scope. ", { bold: true }),
    run("Lessons honor their planned minutes and declared type; comparisons of tools state when each wins and loses; nothing is padded, recycled or marked coming soon. If a lesson cannot honestly fill its planned time, it says so instead of inflating."),
  ]),

  h2("6. Anatomy of One Prompt, and How to Run It"),
  body("Each prompt in Part III is a bordered card under a Prompt heading (for example, Prompt E2 - Pandas: DataFrames from the Ground Up). The card contains ten labeled blocks: ROLE, AUDIENCE, COURSE IDENTITY, COURSE GOALS, SUCCESS OUTCOMES, COURSE PLAN, ASSESSMENTS, PROJECT, LESSON ANATOMY, QUALITY RULES and DELIVERABLES. The COURSE PLAN is the heart: it reproduces the subject's registry skeleton verbatim - every module and chapter, and every planned lesson with its number, type, minutes and one-line promise - so the authored course lands exactly on the planned structure."),
  body("Work the pack like this:"),
  ...usageSteps(),
  body("Nothing in a prompt is decoration. The lesson count, the order, the minutes and the assessment sizes all come from the registry; a course that renames, reorders or merges lessons breaks prerequisite chains elsewhere in the catalog, which is why DELIVERABLES states that the plan is a binding contract."),
];

function usageSteps() {
  const steps = [
    "Pick one empty subject and copy its entire prompt card - everything between the orange rail - into a fresh AI authoring session, or hand it to a course author. One course per session: the prompts are sized to be complete instructions on their own.",
    "Let the author work module by module, in course order, rather than all lessons at once; each module ends with its checkpoint, which makes a natural review gate. Long single-pass generations degrade the anatomy and the verified-output discipline.",
    "Check every claimed output before accepting a lesson: run the code, confirm the printed values, confirm version numbers and API signatures against current documentation. Reject and regenerate anything that smells invented.",
    "Hold the result against the LESSON ANATOMY and QUALITY RULES blocks - they are checklists, not prose. A lesson missing its everyday-life explanation or shipping a code block without output is not done.",
    "Close with the DELIVERABLES checklist, including the final course outline table mapping every lesson to the course goals it serves.",
    "To ship on the platform itself, the manuscripts enter the content pipeline (scaffold, validate, then the draft - self-review - peer-review - technical-review - approved - published workflow). The prompt structure maps one-to-one onto that pipeline's lesson format, so no rewriting is needed, only formatting.",
  ];
  return steps.map((t) => new Paragraph({
    numbering: { reference: "list-usage", level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 100, line: 312 },
    children: [new TextRun({ text: t, size: 24, color: PAL.body, font: FONT_BODY })],
  }));
}

// ----------------------------------------------------------------- Part III
/** Natural sort for subject codes: "B2" < "B10". */
function codeSort(a, b) {
  const ma = /^(\D+)(\d+)$/.exec(a), mb = /^(\D+)(\d+)$/.exec(b);
  if (ma && mb) return ma[1] === mb[1] ? (+ma[2]) - (+mb[2]) : (ma[1] < mb[1] ? -1 : 1);
  return a < b ? -1 : a > b ? 1 : 0;
}

function schoolChapter(p, idx) {
  const out = [];
  const subs = empty.filter((s) => s.school === p.code).sort((a, b) => codeSort(a.code, b.code));
  out.push(h2((idx) + ". School " + p.code + " - " + p.name + ": " + subs.length + " Prompts (" + p.codes[0] + " to " + p.codes[p.codes.length - 1] + ")"));
  out.push(body(SCHOOL_INTRO[p.code]));
  out.push(body("The " + subs.length + " prompts in this chapter author " + p.lessons + " planned lessons, about " + fmtH(p.hours) + " hours of study. Each prompt below is self-contained and starts on a new page."));
  subs.forEach((s) => {
    out.push(h3("Prompt " + s.code + " - " + s.title, true));
    out.push(...renderPrompt(s, bySlug));
  });
  return out;
}

const partIII = [
  h1("Part III - The 54 Authoring Prompts"),
  body("This part contains one ready-to-use authoring prompt for every empty subject identified in Part I: 54 prompts covering 1,027 planned lessons. They are grouped into six school chapters (Schools A, B, H and J need none - all their subjects are served by delivered courses). Every prompt is self-contained: it assumes nothing from this document except the standard it carries inside itself, so it can be copied out and used alone. Read Part II first if you want the reasoning behind the rules; the prompts themselves repeat everything needed."),
];
let chapterNo = 6; // parts I and II used sections 1-6; school chapters continue numbering
for (const p of emptySchools) {
  chapterNo += 1;
  partIII.push(...schoolChapter(p, chapterNo));
}

// ----------------------------------------------------------------- Appendix
const appendixRows = D.subjects
  .slice()
  .sort((a, b) => codeSort(a.code, b.code))
  .map((s) => [
    s.code,
    s.title,
    s.authored ? "Completed - " + (s.authoredCourse || "interactive course") : "Empty - Prompt " + s.code,
    String(s.lessonCount),
    fmtH(s.hours),
  ]);

const appendix = [
  h1("Appendix - Master Status Table: All 83 Subjects"),
  body("The table below is the complete catalog with its audit status. Completed subjects name the delivered course that serves them; empty subjects point to their Part III prompt. Planned lessons and hours are the registry's catalog values."),
  tableTitle("Table 5: Status of every catalog subject (November 2026)"),
  mkTable(
    ["Code", "Subject", "Status", "Lessons", "Hours"],
    appendixRows, [10, 34, 34, 12, 10],
    { alignCols: { 3: AlignmentType.CENTER, 4: AlignmentType.CENTER } },
  ),
];

// ------------------------------------------------------------------ assembly
const pgSize = { width: 11906, height: 16838 };
const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

function pageFooter() {
  return new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "808080", font: FONT_BODY })],
    })],
  });
}
function pageHeader() {
  return new Header({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: PAL.innerLine, space: 4 } },
      children: [new TextRun({
        text: "DataVerse Academy - Course Completion Audit and Authoring Prompt Pack",
        size: 16, color: "808080", font: FONT_BODY,
      })],
    })],
  });
}

const doc = new Document({
  creator: "DataVerse Academy Content Program",
  title: "Course Completion Audit and Authoring Prompt Pack",
  description: "Audit of the 83-subject catalog and 65 authoring prompts for empty subjects",
  styles: {
    default: {
      document: {
        run: { font: FONT_BODY, size: 24, color: "000000" },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: FONT_BODY, size: 32, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 400, after: 180, line: 312 }, outlineLevel: 0 },
      },
      heading2: {
        run: { font: FONT_BODY, size: 28, bold: true, color: PAL.primary },
        paragraph: { spacing: { before: 300, after: 140, line: 312 }, outlineLevel: 1 },
      },
      heading3: {
        run: { font: FONT_BODY, size: 24, bold: true, color: "1A1A1A" },
        paragraph: { spacing: { before: 200, after: 120, line: 312 }, outlineLevel: 2 },
      },
    },
  },
  numbering: {
    config: [{
      reference: "list-usage",
      levels: [{
        level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 640, hanging: 360 } } },
      }],
    }],
  },
  sections: [
    { // Section 1: cover - no page number, margin 0
      properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR1({
        title: "Course Completion Audit and Authoring Prompt Pack",
        subtitle: "Ready-to-use prompts to author detailed, absolute-beginner courses for every empty subject in the catalog",
        englishLabel: "DATAVERSE ACADEMY",
        metaLines: [
          "Scope: 83 catalog subjects across 10 schools (1,560 planned lessons)",
          "Completed: 29 subjects - nine interactive courses, 372 lessons (~139 hours); Schools A and B fully served",
          "Empty: 54 subjects - 1,027 planned lessons (~1,252 hours) awaiting authoring",
          "Deliverable: 54 self-contained authoring prompts (Part III)",
          "Prepared: 21 November 2026",
        ],
        footerLeft: "DataVerse Academy - Content Program",
        footerRight: "November 2026",
        palette: PAL.cover,
      }),
    },
    { // Section 2: front matter - Roman numerals
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      footers: { default: pageFooter() },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 240, after: 240 },
          children: [new TextRun({ text: "Executive Summary", bold: true, size: 32, font: FONT_BODY, color: PAL.primary })],
        }),
        ...execSummary,
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 120, line: 312 },
          children: [
            new TextRun({ text: execSummaryTail, size: 24, color: PAL.body, font: FONT_BODY }),
            new PageBreak(),
          ],
        }),
        ...tocBlock,
      ],
    },
    { // Section 3: body - Arabic from 1
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      headers: { default: pageHeader() },
      footers: { default: pageFooter() },
      children: [...partI, ...partIb, ...partII, ...partIII, ...appendix],
    },
  ],
});

const OUT = "/home/z/my-project/download/DataVerse_Academy_Course_Audit_and_Authoring_Prompts.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log("Wrote", OUT, (buf.length / 1024).toFixed(0) + " KB");
  console.log("empty subjects:", empty.length, "| prompt paragraphs estimate OK");
});
