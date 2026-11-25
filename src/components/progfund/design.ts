"use client";

/**
 * PROGFUND_DESIGN — the CourseDesign that drives the shared final-course
 * views for "Programming Fundamentals: The Complete Course" (subject A5).
 */
import {
  Braces,
  BookOpen,
  ClipboardCheck,
  Dumbbell,
  Gauge,
} from "lucide-react";
import { createFinalCourseProgress } from "@/lib/finalcourse/progress";
import { createElement } from "react";
import { ProgFundHeroViz } from "@/components/viz/hero-visuals";
import type { CourseDesign } from "@/components/finalcourse/design";

export const useProgFundProgress = createFinalCourseProgress("dataverse-progfund-course-progress-v1");

export const PROGFUND_DESIGN: CourseDesign = {
  routeKey: "progfund",
  shortName: "Programming Fundamentals",
  breadcrumbName: "Programming Fundamentals course",
  hueSolidClass: "bg-hue-progfund",
  hueTextClass: "text-hue-progfund",
  accent: "var(--dv-viz-12)",
  readerKey: "progfund",

  schoolLabel: "School A · Programming",
  schoolHref: "#/school/programming",
  subjectHref: "#/subject/programming-fundamentals",
  subjectLabel: "Subject A5 in the Academy",
  subjectIcon: Braces,

  heroBadge: "Absolute beginner friendly · every output executed and real",
  heroText:
    "For someone who knows Python's syntax and wants the ideas underneath it. Four modules take you from \"two names can be one object\" to Big-O honesty, hand-built stacks, queues and hash tables, searching and sorting measured by counted comparisons, recursion on nested data, and the design discipline — signatures, single responsibilities, cohesion — that makes code a pleasure to review. Every python block in this course was executed for real, and every cost claim is counted, never timed.",

  stat4Label: "verified code sessions",
  stat4Kind: "sessions",
  curriculumHeading: "The curriculum — four modules, A to D",
  curriculumSub:
    "Each module: complete lessons, tiered exercises, a 12-question checkpoint (80% to pass), and a project.",
  examText:
    "Twenty-eight questions across all four modules, rising from recall to transfer — memory mechanics, call stacks, data structure costs, the algorithm canon, recursion, and design judgment. Pass at 80% (23/28) in 45 minutes. Every answer explains itself on review.",

  features: [
    {
      icon: BookOpen,
      title: "Lessons that assume nothing",
      text: "Every idea starts from an everyday analogy — luggage tags, chalkboards, phone books, shoe racks — then builds to the exact mechanics. No jargon without a definition.",
    },
    {
      icon: Gauge,
      title: "Costs counted, never timed",
      text: "Every performance claim is demonstrated with counted comparisons and operation counters: honest on every machine at once. The wall between n² and n log n is something you will have counted yourself.",
    },
    {
      icon: Dumbbell,
      title: "Practice at three levels",
      text: "Beginner, intermediate and advanced exercises per module — predict-the-output, debugging, parsons, design reviews — many with browser-graded playground checks and all with worked solutions.",
    },
    {
      icon: ClipboardCheck,
      title: "Checkpoints, exam, four projects",
      text: "Twelve-question module checkpoints, a twenty-eight-question final exam, and four builds: the Prediction Ledger, the Data Structure Library, the Complexity Benchmark Lab, and the Report Generator refactor.",
    },
  ],

  exerciseNote:
    "These exercises are real programming work — predict, write, debug, review. Runnable ones have a Check button that runs your code in the browser; the rest you grade honestly against the worked solution.",
  codePanelLabel: "Python session",
  tutorWalkthrough: "Walk me through this lesson's code, line by line",
  heroVisual: createElement(ProgFundHeroViz, { className: "w-full" }),
  resetMessage:
    "Reset all Programming Fundamentals course progress in this browser? This cannot be undone.",

  useProgress: useProgFundProgress,
};
