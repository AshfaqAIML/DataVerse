/**
 * PART E — BAYES AND HONEST INFERENCE: Belief, Evidence, Humility
 *
 * Eight lessons: the Bayesian mindset, belief updating and grid
 * approximation, credible intervals and decisions under loss, Bayesian A/B
 * testing and Naive Bayes, likelihood and maximum likelihood, permutation
 * tests, regression to the mean and the winner's curse, and the inference
 * checklist that closes the course.
 *
 * Authoring rules (mirrored in scripts/verify-stats-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine);
 *     se-01 pins sd-11 and sb-04 (the cross-part honesty chains).
 *
 * Lesson content lives in fragments/ (authored in chunks); this file is the
 * assembled part shell.
 */
import type { StatPart } from "@/lib/statscourse/types";
import { fragE1 } from "./fragments/e-1";
import { fragE2 } from "./fragments/e-2";
import { fragE3 } from "./fragments/e-3";
import { fragE4, fragEAssessment, fragEWorkshop } from "./fragments/e-4";

export const partE: StatPart = {
  letter: "E",
  title: "Bayes and Honest Inference: Belief, Evidence, Humility",
  tagline: "Updating honestly — and the traps that wait for winners",
  description:
    "The course's last arc reassembles everything: probability as belief, data as evidence, decisions as " +
    "commitments. You will update posteriors chunk by chunk, build credible intervals you are allowed to " +
    "believe in, run A/B tests without α, meet the likelihood idea that unifies every estimator in the " +
    "course, and shuffle labels into permutation tests. Then the traps that catch even careful teams — " +
    "regression to the mean, the winner's curse, the p-hacking machine — and the checklist of honest " +
    "practice that closes the course.",
  outcomes: [
    "Update beliefs sequentially with Bayes' rule and grid approximation — no calculus anywhere",
    "Summarize posteriors, build credible intervals, and make decisions under explicit loss",
    "Run a Bayesian A/B test and a Naive Bayes classifier, and say exactly what 'naive' costs",
    "Explain maximum likelihood and recognize it as the idea behind every estimator already met",
    "Name regression to the mean, the winner's curse, and p-hacking — and walk a study through the honest-practice checklist",
  ],
  subjects: ["bayesian-statistics", "statistical-inference"],
  lessons: [...fragE1, ...fragE2, ...fragE3, ...fragE4],
  assessment: fragEAssessment,
  workshop: fragEWorkshop,
};
