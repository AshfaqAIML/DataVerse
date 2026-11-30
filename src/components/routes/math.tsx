"use client";

/**
 * Mathematics course route family — code-split from the page (#/math only
 * loads when the learner opens the math course).
 */
import { MATH_COURSE } from "@/content/math";
import { MathHomeView } from "@/components/math/home";
import { MathPartView } from "@/components/math/part";
import { MathLessonView } from "@/components/math/lesson";
import { DiagnosticView } from "@/components/math/diagnostic";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type MathRoute = Extract<Route, { view: "math-home" | "math-part" | "math-lesson" | "math-diagnostic" }>;

export default function MathRouter({ route, navigate }: { route: MathRoute; navigate: NavigateFn }) {
  const part = route.view === "math-part" ? MATH_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "math-home" && <MathHomeView course={MATH_COURSE} navigate={navigate} />}
      {route.view === "math-diagnostic" && <DiagnosticView course={MATH_COURSE} navigate={navigate} />}
      {route.view === "math-part" &&
        (part ? (
          <MathPartView course={MATH_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the math course home"
            hash="#/math"
            tone="text-hue-math"
          />
        ))}
      {route.view === "math-lesson" && <MathLessonView course={MATH_COURSE} slug={route.slug} navigate={navigate} />}
    </>
  );
}
