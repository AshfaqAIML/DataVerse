"use client";

/**
 * CourseDesign — everything the shared final-course views need to know
 * about one concrete course beyond its content: routing, hue, school
 * framing, and the handful of copy lines that differ course to course.
 *
 * Authored courses currently driven by it: Jupyter Notebook (A4) and
 * Programming Fundamentals (A5). The Git & GitHub course (A3) keeps its
 * own components; this engine is its generalized successor.
 */
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { UseFinalCourseProgress } from "@/lib/finalcourse/progress";

export interface CourseFeature {
  icon: LucideIcon;
  title: string;
  text: string;
}

export interface CourseDesign {
  /** Route key: "#/jupyter/…" → "jupyter" */
  routeKey: string;
  /** Short course name for breadcrumbs and buttons, e.g. "Jupyter" */
  shortName: string;
  /** Full name for buttons next to breadcrumbs, e.g. "Jupyter Notebook course" */
  breadcrumbName: string;
  /**
   * Literal Tailwind hue classes (Tailwind's scanner needs the full class
   * name in source — config files carry the literals, views apply them).
   * e.g. hueSolidClass: "bg-hue-jupyter", hueTextClass: "text-hue-jupyter"
   */
  hueSolidClass: string;
  hueTextClass: string;
  /** CSS color for the textbook reader accent, e.g. "var(--dv-viz-11)" */
  accent: string;
  /** Textbook-shell course key (reader prefs/bookmarks namespace), e.g. "jupyter" */
  readerKey: string;

  /** e.g. "School A · Programming" */
  schoolLabel: string;
  /** e.g. "#/school/programming" */
  schoolHref: string;
  /** e.g. "#/subject/jupyter-notebook" */
  subjectHref: string;
  /** Label for the subject link button, e.g. "Subject A4 in the Academy" */
  subjectLabel: string;
  /** Icon shown on the subject link button (e.g. NotebookPen, Braces) */
  subjectIcon: LucideIcon;

  /** Hero badge (small pill above the title) */
  heroBadge: string;
  /** Hero paragraph under the course title */
  heroText: string;
  /** The 4th hero stat: what the fourth number counts */
  stat4Label: string;
  /** "sessions" counts code blocks; "verified" also counts code blocks */
  stat4Kind: "sessions" | "verified";
  /** Curriculum heading line, e.g. "The curriculum — two modules, A and B" */
  curriculumHeading: string;
  /** Curriculum sub-line under the heading */
  curriculumSub: string;
  /** Final-exam card description */
  examText: string;
  /** The four "How this course teaches" cards */
  features: CourseFeature[];
  /** How the part page frames its exercises panel (one short paragraph) */
  exerciseNote: ReactNode;
  /** Label for starter/solution panels on the part page */
  codePanelLabel: string;
  /** Tutor-rail walkthrough prompt (one line about this course's code) */
  tutorWalkthrough: string;
  /** Optional subject-specific hero visualization (the signature screen) */
  heroVisual?: ReactNode;
  /** Reset-confirm message on the course home */
  resetMessage: string;

  /** This course's persisted progress store */
  useProgress: UseFinalCourseProgress;
}
