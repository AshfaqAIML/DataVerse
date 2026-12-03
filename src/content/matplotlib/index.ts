/**
 * MPL_COURSE — "Matplotlib: The Complete Course" (School E's E6 subject).
 *
 * A complete, independently teachable matplotlib programme, from "what is
 * a chart?" to publication-quality scientific figures. The pinned plan is
 * the 18-part syllabus in src/lib/mplcourse/syllabus.ts (Parts A-R,
 * 78 lessons, slugs mp-01..mp-78); parts appear here as they are written
 * and verified — nothing is listed before its content exists.
 *
 * Every `output` field in every part is the REAL output of running the
 * code with the same build the browser playground runs (matplotlib 3.8.4,
 * numpy 2.0.2, Python 3.12) — verified twice per part by
 * scripts/verify-mpl-outputs.ts. Lesson demos render live in the browser
 * on the real Pyodide matplotlib engine; the interactive structure
 * visualizations (PlotViz) compute from real extracted colormap data.
 */
import type { MplCourse } from "@/lib/mplcourse/types";
import { PART_A } from "./part-a";
import { PART_B } from "./part-b";
import { PART_C } from "./part-c";
import { PART_D } from "./part-d";
import { PART_E } from "./part-e";
import { PART_F } from "./part-f";
import { PART_G } from "./part-g";
import { PART_H } from "./part-h";
import { PART_I } from "./part-i";
import { PART_J } from "./part-j";
import { PART_K } from "./part-k";
import { PART_L } from "./part-l";
import { PART_M } from "./part-m";
import { PART_N } from "./part-n";
import { PART_O } from "./part-o";
import { PART_P } from "./part-p";
import { PART_Q } from "./part-q";
import { PART_R } from "./part-r";

export const MPL_COURSE: MplCourse = {
  slug: "matplotlib-complete",
  title: "Matplotlib: The Complete Course",
  subtitle: "From your first plot to publication-quality figures — every output verified",
  description:
    "A complete journey through Python's foundational visualization engine: why charts work at all, the Figure-Axes-Axis-Artist hierarchy that makes the whole library navigable, the four core chart calls (lines, points, bars, histograms), and on through customization, color and accessibility, multi-panel layouts, statistical charts, annotations, advanced plot types, images, NumPy and pandas integration, time series, 3D, animation, interactivity, publication design, performance and testing workflows. Every plotting call gets a complete reference card with a runnable, machine-verified example; every lesson ships live figure demos that render in your browser on the real matplotlib engine; every hard structure gets an interactive explorer.",
  level: "Beginner to Advanced",
  audience:
    "Python learners who want to command the engine underneath nearly every Python chart — future analysts, scientists and engineers who refuse to copy-paste incantations",
  parts: [PART_A, PART_B, PART_C, PART_D, PART_E, PART_F, PART_G, PART_H, PART_I, PART_J, PART_K, PART_L, PART_M, PART_N, PART_O, PART_P, PART_Q, PART_R],
};
