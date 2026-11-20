/**
 * Renders one self-contained authoring prompt (copy-paste card) for an
 * empty registry subject. Data source: scripts/catalog-dump.json.
 */
const { cardPara, ctext, cardLabel, PAL } = require("./pack-helpers");

const fmtH = (h) => {
  const r = Math.round(h * 10) / 10;
  return r % 1 === 0 ? String(r) : String(r);
};

function prereqSentence(subject, bySlug) {
  const hard = (subject.prerequisites || []).map((s) => bySlug.get(s)).filter(Boolean);
  const soft = (subject.softPrerequisites || []).map((s) => bySlug.get(s)).filter(Boolean);
  let out = "";
  if (hard.length) {
    const names = hard.map((s) => s.title + " (" + s.code + ")").join("; ");
    out += "The only prior work assumed is completion of: " + names +
      ". When an idea from those courses is used, re-anchor it in one or two plain sentences the first time.";
  } else {
    out += "No prerequisites at all are assumed - this course may be a learner's very first step in the academy; nothing is taken for granted, not even basic computer literacy beyond opening a browser.";
  }
  if (soft.length) {
    out += " Recommended (helpful but never blocking) before this course: " +
      soft.map((s) => s.title + " (" + s.code + ")").join("; ") + ".";
  }
  return out;
}

const LESSON_ANATOMY = [
  "Every lesson manuscript contains, in this order: (1) What you will learn - 3 to 7 outcomes the learner can DO (compute, explain, build), never topic labels. (2) Why this topic matters - one concrete scenario from data work where this idea decides something real, 50 words minimum. (3) Prerequisites - the named earlier lessons this one relies on, one line each; a first lesson states: None - this is where you start. (4) Everyday-life explanation - a physical-world analogy that genuinely maps, zero jargon, zero notation, 80 words minimum. (5) Conceptual explanation - the idea stated precisely but still in plain language; the heart of the lesson, 150 words minimum. (6) Formal definition - the textbook wording, introduced only now that the idea exists. (7) Important terminology - every new term defined once, precise definition plus a plain-English gloss. (8) Step-by-step explanation - numbered steps that trace one complete, concrete example. (9) Visual explanation - a labelled diagram, table or ASCII sketch that carries weight prose cannot. (10) Worked examples - full statements solved step by step, each ending with a check of why the answer is sane. (11) Code demonstration - runnable code with line-by-line commentary and its true executed output, wherever the subject involves code. (12) Common mistakes - the errors learners actually make here, each with its fix. (13) Practical applications - named tools, decisions and artifacts from the working world. (14) Key takeaways - 3 to 7 sentences that would survive the learner forgetting the lesson. (15) Practice exercises and (16) Knowledge check, exactly as specified in QUALITY RULES. (17) Further reading - official documentation first, descriptive link text, never bare URLs.",
];

const QUALITY_RULES = [
  "Absolute-beginner discipline. Define every term at first use; never use notation you have not introduced; open every new idea with an everyday scenario before any formalism; never say simply or obviously.",
  "Verified outputs only. Every code block is shown with its real, executed output. Never invent an output, a version number, a benchmark figure or an API signature. Every number in every worked example is computed step by step where the reader can follow.",
  "Practice ladder. Every lesson ends with at least 3 exercises rising from recall to application to transfer, each with up to 3 progressive hints and a full worked solution, plus a knowledge check of at least 3 questions whose distractors are real misconceptions - every option carries feedback explaining why it is right or wrong.",
  "Honesty. No filler, no coming-soon sections, no as-mentioned-above, no paragraphs recycled across lessons. Where you compare tools or methods, state honestly when each one wins and loses.",
  "Continuity. Lessons build strictly in the given order; each lesson's Prerequisites section names the earlier lessons it depends on, and no lesson depends on a later one.",
  "Honest scope. Honor each lesson's planned minutes within about 20 percent and its declared type (concept, code, worked-example, guided-practice, reading, review). If a lesson cannot honestly fill its planned minutes, end it with a one-line note saying so instead of padding.",
];

function deliverablesBlock(subject) {
  const n = subject.lessonCount;
  const cp = subject.modules.map((m) => m.checkpoint);
  const cpDesc = cp.length
    ? "Each module's checkpoint quiz (" + cp.map((c) => c.questions + " questions, " + c.minutes + " min, pass " + c.passingScore + "%").join("; ") + "), with answer key and per-option feedback."
    : "Each module's checkpoint quiz, with answer key and per-option feedback.";
  const fe = subject.finalExam;
  const projs = subject.projects.map((p) =>
    "The project brief: " + p.title + " (" + p.tier + " tier, about " + p.hours + " hours) with its requirements, guided steps, deliverables and review rubric.");
  return [
    "1. Complete manuscripts for all " + n + " lessons, in course order, each following LESSON ANATOMY in full.",
    "2. " + cpDesc,
    "3. The final exam: " + fe.title + " - " + fe.minutes + " minutes, " + fe.questions + " questions, pass mark " + fe.passingScore + "%, with a full answer key.",
    ...projs.map((p, i) => (i === 0 ? "4. " + p : "   " + p)),
    "5. A closing course outline table mapping every lesson to the course goals it serves. Do not skip, merge, reorder or rename lessons: the COURSE PLAN is a binding contract. Begin with Lesson 1 and proceed in order.",
  ];
}

/** All paragraphs of one prompt card (excluding the H3 heading). */
function renderPrompt(subject, bySlug) {
  const out = [];
  const push = (t, o) => out.push(cardPara([ctext(t, o)]));

  // ROLE -------------------------------------------------------------
  out.push(cardLabel("ROLE"));
  push("You are a senior instructional designer and subject-matter expert writing for DataVerse Academy, a data-science education platform whose teaching promise is: intuition first, then plain words, then the proper names, then pictures, then derivations with no leaps, then worked numbers, then real runnable code, and finally the exact place working data teams use the idea. Author the complete course specified below as production-ready lesson manuscripts for absolute beginners.");

  // AUDIENCE ---------------------------------------------------------
  out.push(cardLabel("AUDIENCE - ABSOLUTE BEGINNERS IN THIS SUBJECT"));
  push("This course is written for absolute beginners in " + subject.title + ": learners starting this subject from zero. " +
    prereqSentence(subject, bySlug) +
    " Beyond the stated prior work, assume nothing: no university mathematics, no programming experience, no previous exposure to the tools. The registry labels this subject " +
    subject.difficulty + "; that label describes where the course sits in the academy roadmap, not extra assumed knowledge - it means pace carefully, check understanding often, and keep every explanation honest and jargon-free.");

  // COURSE IDENTITY --------------------------------------------------
  out.push(cardLabel("COURSE IDENTITY"));
  push("Subject " + subject.code + " - " + subject.title + ". School " + subject.school + ": " + subject.schoolName + " (" + subject.track + " track).");
  push("Catalog promise: " + subject.blurb);
  const chapterCount = subject.modules.reduce((n, m) => n + m.chapters.length, 0);
  push("Planned scope: " + subject.modules.length + " modules, " + chapterCount + " chapters, " + subject.lessonCount +
    " lessons, about " + fmtH(subject.hours) + " hours of guided study, plus checkpoints, a final exam and " +
    subject.projects.length + " project" + (subject.projects.length > 1 ? "s" : "") + ".");
  const kinds = [...new Set(subject.modules.flatMap((m) => m.exerciseKinds))];
  push("Practice-set exercise mix across the course: " + kinds.join(", ") + ".");

  // GOALS & OUTCOMES --------------------------------------------------
  out.push(cardLabel("COURSE GOALS"));
  subject.objectives.forEach((g) => push("- " + g));
  out.push(cardLabel("SUCCESS OUTCOMES"));
  subject.outcomes.forEach((g) => push("- A learner " + g.replace(/^A learner (can )?/i, (m) => m.toLowerCase())));

  // COURSE PLAN ------------------------------------------------------
  out.push(cardLabel("COURSE PLAN - THE BINDING STRUCTURE"));
  let lessonNo = 0;
  subject.modules.forEach((m, mi) => {
    out.push(cardPara([ctext("MODULE " + (mi + 1) + " - " + m.title, { bold: true })], { keepNext: true, after: 40 }));
    push("Summary: " + m.summary);
    push("Module outcomes: " + m.outcomes.join(" / "));
    m.chapters.forEach((c, ci) => {
      out.push(cardPara([ctext("Chapter " + (mi + 1) + "." + (ci + 1) + " - " + c.title, { bold: true, italics: true })], { keepNext: true, after: 40 }));
      push("Focus: " + c.focus);
      c.lessons.forEach((l) => {
        lessonNo += 1;
        push("L" + lessonNo + ". " + l.title + " [" + l.type + ", " + l.minutes + " min] - " + l.summary);
      });
    });
    push("Module " + (mi + 1) + " checkpoint: " + m.checkpoint.minutes + " minutes, " + m.checkpoint.questions +
      " questions, pass mark " + m.checkpoint.passingScore + "%.", { after: 110 });
  });

  // FINAL EXAM & PROJECTS ---------------------------------------------
  out.push(cardLabel("ASSESSMENTS"));
  push("Final exam: " + subject.finalExam.title + " - " + subject.finalExam.minutes + " minutes, " +
    subject.finalExam.questions + " questions, pass mark " + subject.finalExam.passingScore +
    "%. Author it together with the module checkpoints listed in the COURSE PLAN.");
  if (subject.projects.length) {
    out.push(cardLabel("PROJECT" + (subject.projects.length > 1 ? "S" : "")));
    subject.projects.forEach((p) => {
      out.push(cardPara([ctext(p.title + " (" + p.tier + " tier, about " + p.hours + " hours)", { bold: true })], { keepNext: true, after: 40 }));
      push("Brief: " + p.brief);
      push("Deliverables: " + p.deliverables.join(" / "));
      push("Review rubric: " + p.rubric.join(" / "));
      push("Tools: " + p.tools.join(", ") + ".", { after: 110 });
    });
  }

  // FIXED BLOCKS -------------------------------------------------------
  out.push(cardLabel("LESSON ANATOMY - EVERY LESSON FOLLOWS THIS"));
  LESSON_ANATOMY.forEach((t) => push(t));
  out.push(cardLabel("QUALITY RULES - NON-NEGOTIABLE"));
  QUALITY_RULES.forEach((t, i) => push((i + 1) + ". " + t));
  out.push(cardLabel("DELIVERABLES"));
  deliverablesBlock(subject).forEach((t) => push(t));

  return out;
}

module.exports = { renderPrompt };
