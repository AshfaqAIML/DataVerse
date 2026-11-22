/**
 * Programming Fundamentals: The Complete Course — Subject A5 of School A
 * (Programming).
 *
 * The registry's binding course plan, delivered in full:
 *   Module 1 — How Programs Work      (Part A: 4 lessons)
 *   Module 2 — Data Structures        (Part B: 8 lessons)
 *   Module 3 — Algorithms             (Part C: 9 lessons)
 *   Module 4 — Abstraction and Design (Part D: 4 lessons)
 *   Module checkpoints                 (12 questions each, pass 80%)
 *   Final exam                         (28 questions, 45 min, pass 80%)
 *   Projects                           (The Prediction Ledger;
 *                                         Build a Data Structure Library;
 *                                         Complexity Benchmark Lab;
 *                                         Refactor the Report Generator)
 *
 * Twenty-five lessons, about 12 hours of lesson time (plus exercises,
 * checkpoints, exam and projects) — matching the registry's planned
 * ~24.5 hours of guided study.
 *
 * Authoring honesty, per the platform's standards: every python block
 * in this course was executed with python3 3.12 and its output pasted
 * verbatim; error-teaching blocks carry the genuine final error line.
 * No wall-clock timings appear in lesson outputs — cost is taught with
 * counted comparisons and operation counters, which are honest on every
 * machine at once. Machine-dependent values (id() addresses) are shown
 * as stable identity checks instead.
 */
import type { FinalCourse } from "@/lib/finalcourse/types";
import { PART_A } from "./part-a";
import { PART_B } from "./part-b";
import { PART_C } from "./part-c";
import { PART_D } from "./part-d";
import { FINAL_EXAM } from "./exam";

export const PROGFUND_COURSE: FinalCourse = {
  slug: "programming-fundamentals",
  title: "Programming Fundamentals: The Complete Course",
  subtitle: "The computer-science ideas under every language — memory, complexity, algorithms, and clean abstraction",
  description:
    "A complete journey beneath the syntax you already know: how names bind to objects and why two names can be one thing, what the call stack is actually doing, and how to trace any program on paper. Then the cost vocabulary of the trade — arrays, stacks, queues, and hash tables, measured with counted comparisons and Big-O honesty — and the canonical algorithms: searching (linear and binary, off-by-one demons included), four sorts from quadratic to n log n, and recursion from base cases through nested-data walkers to deliberate iterative conversions. It closes where working code lives: signatures as contracts, single responsibilities, cohesion and coupling, and the readable-code checklist every teammate expects. Every code block was executed for real; every cost claim is counted, not timed.",
  level: "Beginner+ (A1 Python assumed; Jupyter A4 recommended, never blocking)",
  audience: "Learners who finished Python from Zero to Advanced (A1) and want the computer-science foundations that make every later course — and every code review — legible",
  parts: [PART_A, PART_B, PART_C, PART_D],
  finalExam: FINAL_EXAM,
};
