"use client";

/**
 * NumPy course route family — code-split from the page (#/numpy only loads
 * when the learner opens the NumPy course).
 */
import { NUMPY_COURSE } from "@/content/numpy";
import { NumpyHomeView } from "@/components/numpy/home";
import { NumpyPartView } from "@/components/numpy/part";
import { NumpyLessonView } from "@/components/numpy/lesson";
import { NumpyPlaygroundView } from "@/components/numpy/playground-page";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type NumpyRoute = Extract<Route, { view: "numpy-home" | "numpy-part" | "numpy-lesson" | "numpy-playground" }>;

export default function NumpyRouter({ route, navigate }: { route: NumpyRoute; navigate: NavigateFn }) {
  const part = route.view === "numpy-part" ? NUMPY_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "numpy-home" && <NumpyHomeView course={NUMPY_COURSE} navigate={navigate} />}
      {route.view === "numpy-playground" && <NumpyPlaygroundView />}
      {route.view === "numpy-part" &&
        (part ? (
          <NumpyPartView course={NUMPY_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the NumPy course home"
            hash="#/numpy"
            tone="text-hue-numpy"
          />
        ))}
      {route.view === "numpy-lesson" && <NumpyLessonView course={NUMPY_COURSE} slug={route.slug} navigate={navigate} />}
    </>
  );
}
