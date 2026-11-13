/**
 * SCHOOL C — STATISTICS (C1 excerpt)
 *
 * Subjects authored so far: descriptive-statistics. The remaining School C
 * subjects (statistics-thinking, probability-foundations, ...) are queued
 * curriculum authoring — see docs/content/CONTENT_SYSTEM.md for the pipeline
 * this file feeds.
 *
 * NOTE: prerequisites reference subjects from other schools (e.g.
 * algebra-fundamentals, School B) that are still being authored. The
 * full-registry graph validation in validate.ts activates once every school
 * file exists; the content pipeline only joins by slug, which is unaffected.
 */
import { ch, exam, L, mod, proj } from "../../dsl";
import type { SubjectDef } from "../../types";

export const schoolC: SubjectDef[] = [
  {
    slug: "descriptive-statistics",
    school: "C",
    code: "C1",
    title: "Descriptive Statistics",
    blurb: "Summarize a whole dataset with a handful of honest numbers — averages, spread, shape and outliers.",
    difficulty: "beginner",
    track: "foundation",
    prerequisites: ["algebra-fundamentals"],
    softPrerequisites: [],
    objectives: [
      "Compute and interpret the mean, median and mode of a dataset",
      "Measure spread with range, quartiles, variance and standard deviation",
      "Describe the shape of a distribution and spot skewness",
      "Identify outliers and decide defensibly what to do with them",
      "Build descriptive summaries with Python and NumPy",
    ],
    outcomes: [
      "A learner can choose and justify the right average for a given dataset",
      "A learner can compute a five-number summary and read a box plot without help",
      "A learner can explain why an average can mislead and fix the report",
    ],
    modules: [
      mod(
        "Summarizing Data with Numbers",
        "The center, the spread, and the numbers editors ask for first.",
        ["Compute mean, median and mode by hand and with code", "Quantify spread with range, quartiles and standard deviation"],
        ["calculation", "concept-check", "interpret-results", "predict-output"],
        [
          ch("The Center of the Data", "Three ways of naming a typical value — and when each one lies", [
            L("Mean, Median, and Mode", 35, ["mean", "median", "mode", "outlier"], "The three averages, built from scratch, and the pull of extreme values."),
            L("Choosing the Right Average", 30, ["skewness", "resistant statistic", "reporting"], "Income, house prices, response times — why the median wins when data is skewed."),
            L("Range and Quartiles", 30, ["range", "quartile", "percentile"], "Where the data sits: quartiles and percentiles from first principles."),
          ]),
          ch("The Spread of the Data", "How far do values wander from the center?", [
            L("Variance and Standard Deviation", 35, ["variance", "standard deviation", "deviation"], "The average squared distance from the mean — derived, not decreed."),
            L("The Five-Number Summary", 30, ["five-number summary", "box plot", "IQR"], "The five numbers that sketch any distribution in seconds."),
            L("Identifying Outliers", 30, ["outlier", "IQR rule", "data quality"], "The 1.5 IQR rule, why it exists, and what to do when it fires."),
          ]),
        ]
      ),
      mod(
        "Summarizing Data with Pictures",
        "Histograms, shapes and the charts that summarize honestly.",
        ["Build and read histograms and box plots", "Name a distribution's shape and connect it to the numbers"],
        ["concept-check", "interpret-results", "calculation", "case-analysis"],
        [
          ch("Frequency and Distributions", "Counting into shape", [
            L("Frequency Tables and Histograms", 30, ["frequency", "histogram", "bin"], "Binning choices, and what a histogram shows that a table cannot."),
            L("Shape: Skewness and Modality", 30, ["skewness", "unimodal", "bimodal"], "Left-tailed, right-tailed, two-peaked — shape drives which tools apply."),
          ]),
          ch("Box Plots and Beyond", "The one-chart summary and its blind spots", [
            L("Box Plots", 30, ["box plot", "whisker", "median"], "Reading box plots at a glance and comparing groups fairly."),
            L("Reading Misleading Charts", 30, ["truncated axis", "chart junk", "honesty"], "The classic tricks — and the fixes every analyst should demand."),
          ]),
        ]
      ),
      mod(
        "Summarizing Tables",
        "Proportions, contingency and the arithmetic of comparison.",
        ["Summarize categorical data with proportions and cross-tabs", "Standardize values to compare across scales"],
        ["calculation", "concept-check", "interpret-results", "dataset-task"],
        [
          ch("Counts into Rates", "Percentages, rates and risk", [
            L("Proportions and Percentages", 30, ["proportion", "percentage", "base rate"], "Which denominator? The question behind every honest percentage."),
            L("Contingency Tables", 35, ["contingency table", "marginal", "conditional"], "Two categorical variables, one table, three ways to slice."),
          ]),
          ch("Comparing Across Scales", "Standardization", [
            L("Rates and Risk", 30, ["rate", "risk", "incidence"], "Counts lie without denominators — the per-100k habit."),
            L("Standardizing with z-Scores", 35, ["z-score", "standardization", "normal distribution"], "How many standard deviations from typical, and what that buys."),
          ]),
        ]
      ),
      mod(
        "Descriptive Statistics in Practice",
        "From numbers to narratives, with code and case studies.",
        ["Produce descriptive summaries in Python", "Write an honest summary of a real dataset"],
        ["dataset-task", "interpret-results", "write-code", "case-analysis"],
        [
          ch("Code and Cases", "Doing it in Python", [
            L("Descriptive Statistics in Python", 35, ["numpy", "mean", "std", "summary"], "NumPy one-liners for every statistic in this subject."),
            L("Case Study: A/B Test Readout", 35, ["lift", "mean per group", "variance"], "Describe two groups so a decision meeting can trust the readout."),
          ]),
          ch("Communicating the Summary", "Honesty is a skill", [
            L("Describing Data Responsibly", 30, ["reporting", "context", "uncertainty"], "Context, denominators and the summary sentences that survive review."),
            L("Checkpoint Case Study", 40, ["exploratory summary", "five-number summary", "narrative"], "A full dataset, from raw CSV to a one-page honest summary."),
          ]),
        ]
      ),
    ],
    finalExam: exam("Descriptive Statistics Final", 45, 18),
    projects: [
      proj(
        "One-Page Data Portrait",
        "Choose a real dataset and produce a one-page portrait: the three averages, a five-number summary, one chart, and a paragraph that a non-technical reader would trust.",
        6,
        "independent",
        ["A computed summary table (mean, median, mode, quartiles, std)", "One labeled chart", "A 150-word honest narrative"],
        ["Correct arithmetic on the chosen dataset", "Justified choice of average given the shape", "Chart follows the honesty rules from the misleading-charts lesson"],
        ["Python", "NumPy", "Matplotlib"]
      ),
    ],
    placementEligible: true,
    keywords: ["average", "mean", "median", "mode", "spread", "histogram", "outlier", "summary statistics"],
  },
];
