/**
 * Git & GitHub: The Complete Course — Subject A3 of School A (Programming).
 *
 * The registry's binding course plan, delivered in full:
 *   Module 1 — Local Version Control   (Part A: 6 lessons)
 *   Module 2 — Branching and GitHub    (Part B: 7 lessons)
 *   Module checkpoints                  (12 questions each, pass 80%)
 *   Final exam                          (20 questions, 30 min, pass 80%)
 *   Project                             (Your Learning Journal Repository)
 *
 * Thirteen lessons, about 6.5 hours of lesson time (plus exercises,
 * checkpoints, exam and project) — matching the registry's planned
 * ~10.5 hours of guided study.
 *
 * Authoring honesty, per the platform's standards: every terminal session
 * in this course was executed and captured by scripts/verify-git-outputs.sh
 * (git 2.47.3, pinned identity Maya Chen <maya@example.com>, pinned dates),
 * so every hash and timestamp learners see is genuine and reproducible.
 * Sessions that vary machine-to-machine are shown with outputNote instead
 * of presented as verified output; nothing is invented.
 */
import type { GitCourse } from "@/lib/gitcourse/types";
import { PART_A } from "./part-a";
import { PART_B } from "./part-b";
import { FINAL_EXAM } from "./exam";

export const GIT_COURSE: GitCourse = {
  slug: "git-github",
  title: "Git & GitHub: The Complete Course",
  subtitle: "Version control, branching, and collaboration — never lose work again, and work like a team from day one",
  description:
    "A complete journey through version control from zero: why projects need history, the three zones every change travels through, deliberate commits and the message discipline that makes logs readable, reading history like a detective, and undoing mistakes at three scales — amend, restore, revert, reset. Then the social layer: branches for parallel work, merging (including walking calmly into conflicts and resolving them), remotes with clone, push and pull, forks for projects you do not own, pull requests and reviews, and the issue-driven workflow every modern data team runs on. Every terminal session is real — executed and captured with pinned dates and authors, so every hash and output you study is genuine and reproducible.",
  level: "Beginner (absolute zero assumed)",
  audience: "Anyone starting the Academy — no prerequisites at all; this may be your very first subject",
  parts: [PART_A, PART_B],
  finalExam: FINAL_EXAM,
};
