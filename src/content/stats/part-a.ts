/**
 * PART A — DESCRIBING DATA: The Honest Summary
 *
 * Ten lessons: what data even is (cases, variables), the three averages and
 * when each one lies, the spread of the data (quartiles, variance, standard
 * deviation), the outliers the 1.5 IQR rule flags, the shapes histograms
 * reveal, rates and cross-tabs, z-scores as a common currency, and the honest
 * readout that survives review — the course's foundation in describing a
 * whole dataset with numbers you can defend.
 *
 * Authoring rules (mirrored in scripts/verify-stats-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine).
 *
 * Lesson content lives in fragments/ (authored in chunks); this file is the
 * assembled part shell.
 */
import type { StatPart } from "@/lib/statscourse/types";
import { fragA1 } from "./fragments/a-1";
import { fragA2 } from "./fragments/a-2";
import { fragA3 } from "./fragments/a-3";
import { fragA3b } from "./fragments/a-3b";
import { fragA4, fragAAssessment, fragAWorkshop } from "./fragments/a-4";

export const partA: StatPart = {
  letter: "A",
  title: "Describing Data: The Honest Summary",
  tagline: "A thousand rows become five numbers you can defend",
  description:
    "Everyone has nodded at an \"average\" they did not trust. This part teaches the numbers and pictures that " +
    "summarize a whole dataset honestly — the center, the spread, the shape, the outliers — and the habits that " +
    "make a summary survive review. By the end you can take any table of raw numbers and return a one-page " +
    "portrait a decision meeting can trust: which average, which spread, which chart, and the exact sentence " +
    "that says what the summary does not.",
  outcomes: [
    "Name the parts of a dataset — cases, variables, types — and spot the columns that lie about what they are",
    "Compute and choose among the mean, median and mode, and say which one a skewed dataset deserves",
    "Quantify spread with quartiles, the five-number summary, variance and standard deviation",
    "Flag outliers with the 1.5 IQR rule and decide defensibly what to do with them",
    "Read and build histograms, box plots, rates and cross-tabs, standardize with z-scores, and write the honest readout",
  ],
  subjects: ["descriptive-statistics", "statistics-thinking"],
  lessons: [...fragA1, ...fragA2, ...fragA3, ...fragA3b, ...fragA4],
  assessment: fragAAssessment,
  workshop: fragAWorkshop,
};
