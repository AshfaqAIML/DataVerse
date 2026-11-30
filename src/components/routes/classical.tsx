"use client";

/**
 * Classical AI (School J) course route family — code-split from the page
 * (#/classical only loads when the learner opens the Classical AI course).
 */
import { CLASSICAL_AI_COURSE } from "@/content/classical-ai";
import { ClassicalCourseHome } from "@/components/classicalai/home";
import { ClassicalPartView } from "@/components/classicalai/part";
import { ClassicalLessonView } from "@/components/classicalai/lesson";
import { ClassicalAILab } from "@/components/classicalai/lab/host";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type ClassicalRoute = Extract<Route, { view: "classical-home" | "classical-part" | "classical-lesson" | "classical-lab" }>;

export default function ClassicalRouter({ route, navigate }: { route: ClassicalRoute; navigate: NavigateFn }) {
  const part = route.view === "classical-part" ? CLASSICAL_AI_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "classical-home" && <ClassicalCourseHome course={CLASSICAL_AI_COURSE} navigate={navigate} />}
      {route.view === "classical-part" &&
        (part ? (
          <ClassicalPartView course={CLASSICAL_AI_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the course home"
            hash="#/classical"
            tone="text-viz3"
          />
        ))}
      {route.view === "classical-lesson" && (
        <ClassicalLessonView course={CLASSICAL_AI_COURSE} slug={route.slug} navigate={navigate} />
      )}
      {route.view === "classical-lab" && <ClassicalAILab labId={route.lab} navigate={navigate} />}
    </>
  );
}
