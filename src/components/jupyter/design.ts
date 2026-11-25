"use client";

/**
 * JUPYTER_DESIGN — the CourseDesign that drives the shared final-course
 * views for "Jupyter Notebook: The Complete Course" (subject A4).
 */
import {
  BookOpen,
  ClipboardCheck,
  Dumbbell,
  NotebookPen,
  MonitorPlay,
} from "lucide-react";
import { createFinalCourseProgress } from "@/lib/finalcourse/progress";
import { createElement } from "react";
import { JupyterHeroViz } from "@/components/viz/hero-visuals";
import type { CourseDesign } from "@/components/finalcourse/design";

export const useJupyterProgress = createFinalCourseProgress("dataverse-jupyter-course-progress-v1");

export const JUPYTER_DESIGN: CourseDesign = {
  routeKey: "jupyter",
  shortName: "Jupyter",
  breadcrumbName: "Jupyter Notebook course",
  hueSolidClass: "bg-hue-jupyter",
  hueTextClass: "text-hue-jupyter",
  accent: "var(--dv-viz-11)",
  readerKey: "jupyter",

  schoolLabel: "School A · Programming",
  schoolHref: "#/school/programming",
  subjectHref: "#/subject/jupyter-notebook",
  subjectLabel: "Subject A4 in the Academy",
  subjectIcon: NotebookPen,

  heroBadge: "Absolute beginner friendly · every session executed and real",
  heroText:
    "For someone who has finished the basics of Python and is ready for the environment where data work actually happens. Two modules take you from \"what is a cell?\" to the full professional loop — kernels you manage, run order you can trust, markdown narration, real CSV analysis, inline charts, exports for every audience, and the eight-rule checklist that makes a notebook reproducible. Every notebook session and every nbconvert command in this course was executed and captured for real: every counter, output, and traceback is genuine and reproducible.",

  stat4Label: "verified code sessions",
  stat4Kind: "sessions",
  curriculumHeading: "The curriculum — two modules, A and B",
  curriculumSub:
    "Each module: complete lessons, tiered exercises, a 12-question checkpoint (80% to pass), and a project.",
  examText:
    "Sixteen questions across both modules, rising from recall to transfer — cells and counters, kernel lifecycle, run order, markdown, data reading, plotting, exports, and the checklist. Pass at 80% (13/16) in 25 minutes. Every answer explains itself on review.",

  features: [
    {
      icon: BookOpen,
      title: "Lessons that assume nothing",
      text: "Every idea starts from everyday life, then builds to the formal version. Cell counters, kernels, and run order are taught as mechanics, not mysteries.",
    },
    {
      icon: MonitorPlay,
      title: "Real sessions, not screenshots",
      text: "Every notebook session ran on a live Jupyter kernel and every nbconvert command on a real shell — execution counts, outputs, and even the PDF failure are genuine and reproducible.",
    },
    {
      icon: Dumbbell,
      title: "Practice at three levels",
      text: "Beginner, intermediate and advanced exercises per module — concept checks, session forensics, debugging stories, and design reviews, with hints and worked solutions. Some grade themselves in the browser.",
    },
    {
      icon: ClipboardCheck,
      title: "Checkpoints, exam, projects",
      text: "Twelve-question module checkpoints, a sixteen-question final exam, and two projects: the Run-Order Repair Job and Your Data Lab Notebook — the full loop, proven by Restart & Run All.",
    },
  ],

  exerciseNote:
    "These exercises live in your own notebook environment — real cells, real kernel, real outputs. Do the work yourself, then compare against the worked solution and mark it honestly.",
  codePanelLabel: "Notebook session",
  tutorWalkthrough: "Walk me through this lesson's notebook sessions, cell by cell",
  heroVisual: createElement(JupyterHeroViz, { className: "w-full" }),
  resetMessage:
    "Reset all Jupyter Notebook course progress in this browser? This cannot be undone.",

  useProgress: useJupyterProgress,
};
