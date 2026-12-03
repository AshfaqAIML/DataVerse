"use client";

/**
 * Matplotlib course route family — code-split from the page so the giant
 * course content compiles as its own chunk (#/matplotlib is only loaded
 * when the learner actually opens the course).
 */
import { MPL_COURSE } from "@/content/matplotlib";
import { MPL_FINAL_EXAM } from "@/content/matplotlib/exam";
import { findMplLesson } from "@/lib/mplcourse/types";
import { MplHomeView } from "@/components/mpl/home";
import { MplPartView } from "@/components/mpl/part";
import { MplLessonView } from "@/components/mpl/lesson";
import { MplLabView } from "@/components/mpl/lab-page";
import { MplExamView } from "@/components/mpl/exam";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type MplRoute = Extract<Route, { view: "mpl-home" | "mpl-part" | "mpl-lesson" | "mpl-exam" | "mpl-lab" }>;

export default function MplRouter({ route, navigate }: { route: MplRoute; navigate: NavigateFn }) {
  const part = route.view === "mpl-part" ? MPL_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "mpl-home" && <MplHomeView course={MPL_COURSE} exam={MPL_FINAL_EXAM} navigate={navigate} />}
      {route.view === "mpl-exam" && <MplExamView course={MPL_COURSE} exam={MPL_FINAL_EXAM} navigate={navigate} />}
      {route.view === "mpl-lab" && <MplLabView />}
      {route.view === "mpl-part" &&
        (part ? (
          <MplPartView course={MPL_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found — the course spans Parts A to R.`}
            back="Back to the Matplotlib course"
            hash="#/matplotlib"
            tone="text-teal-700 dark:text-teal-400"
          />
        ))}
      {route.view === "mpl-lesson" &&
        (findMplLesson(MPL_COURSE, route.slug) ? (
          <MplLessonView course={MPL_COURSE} slug={route.slug} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Lesson ${route.slug} not found in the Matplotlib course.`}
            back="Back to the Matplotlib course"
            hash="#/matplotlib"
            tone="text-teal-700 dark:text-teal-400"
          />
        ))}
    </>
  );
}
