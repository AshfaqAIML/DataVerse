/**
 * PART D — TESTING AND RELATIONSHIPS: Evidence Under Oath
 *
 * Eleven lessons: the logic of hypothesis testing, what a p-value is
 * and is not, the t-test family, errors/power/effect sizes, the
 * multiple-testing problem, correlation, confounders and Simpson's
 * paradox, least-squares regression, reading a regression honestly,
 * multiple regression, and the honest A/B test that assembles the
 * whole part into one weekly workflow.
 *
 * Authoring rules (mirrored in scripts/verify-stats-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine);
 *     sd-02 pins sb-08 and sd-06 pins sa-05 (the cross-part honesty chains).
 *
 * Lesson content lives in fragments/ (authored in chunks); this file is the
 * assembled part shell.
 */
import type { StatPart } from "@/lib/statscourse/types";
import { fragD1 } from "./fragments/d-1";
import { fragD2 } from "./fragments/d-2";
import { fragD3 } from "./fragments/d-3";
import { fragD4 } from "./fragments/d-4";
import { fragD5 } from "./fragments/d-5";
import { fragD6, fragDAssessment, fragDWorkshop } from "./fragments/d-6";

export const partD: StatPart = {
  letter: "D",
  title: "Testing and Relationships: Evidence Under Oath",
  tagline: "From p-values to lines of best fit — making claims that survive review",
  description:
    "The part where statistics becomes a courtroom: hypotheses are put to the data, verdicts come with " +
    "named error rates, and the p-value is cross-examined until it confesses what it does not mean. Then " +
    "the two-variable toolkit — scatterplots, correlation, regression — and the confounders, leverage " +
    "points and collinearity that fool them all, ending with the honest A/B test that assembles every " +
    "tool in the part into the industry's weekly rhythm.",
  outcomes: [
    "Run the five-step hypothesis test — hypotheses, statistic, p-value, decision, report in context — and name the error rates the verdict carries",
    "Read a p-value without the four classic misreadings, and price the difference between statistical and practical significance",
    "Choose the t-test by design, plan studies with power, and survive the multiple-testing problem with corrections and pre-registration",
    "Fit and honestly audit a regression: residuals, leverage, the data's edge, and the confounders that correlation cannot license",
    "Split a pooled slope into partial slopes with multiple regression, and run an end-to-end A/B test that reports effects and intervals, not bare p-values",
  ],
  subjects: ["hypothesis-testing", "correlation", "regression"],
  lessons: [...fragD1, ...fragD2, ...fragD3, ...fragD4, ...fragD5, ...fragD6],
  assessment: fragDAssessment,
  workshop: fragDWorkshop,
};
