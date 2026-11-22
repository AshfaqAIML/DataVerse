/**
 * Data Analysis: The Complete Course — course assembly.
 *
 * The flagship interactive course of School D (Data Analysis): collect, clean,
 * transform, explore, explain — the whole craft from question to case study.
 *
 * One part per registry subject cluster, bridged per-part onto the school's
 * subjects in src/lib/academy/student.ts (the classical-ai pattern). The
 * end-of-course final exam ships with Part H; until then the course is a
 * plain Course (no exam card renders).
 *
 * Authoring law: agent-ctx/DATA-AUTHORING-MASTER.md. Every python output in
 * every part is machine-verified by scripts/verify-data-outputs.ts.
 */
import type { DataCourse } from "@/lib/datacourse/types";
import { PART_A } from "./part-a";

export const DATA_COURSE: DataCourse = {
  slug: "data-analysis",
  title: "Data Analysis: The Complete Course",
  subtitle: "From mess to meaning — the craft of turning raw reality into honest answers",
  description:
    "The complete craft of data analysis, taught as the profession actually runs it: sharpen the question before " +
    "touching data, collect honestly, clean what reality broke, reshape for analysis, explore without fooling " +
    "yourself, explain so a decision can act — then the business layer and end-to-end case studies that prove the " +
    "whole loop. Every dataset real, every Python output executed, one small fruit stand carried across the course.",
  level: "beginner",
  audience:
    "Absolute beginners — no statistics or programming assumed. Excel is taught as its own tool in Part G; Python arrives gently from lesson one.",
  parts: [PART_A],
};
