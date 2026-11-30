"use client";

/**
 * Data Analysis (School D) course route family — code-split from the page
 * (#/data only loads when the learner opens the Data Analysis course).
 */
import { DATA_COURSE } from "@/content/data-analysis";
import { DataHomeView } from "@/components/dataanalysis/home";
import { DataPartView } from "@/components/dataanalysis/part";
import { DataLessonView } from "@/components/dataanalysis/lesson";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type DataRoute = Extract<Route, { view: "data-home" | "data-part" | "data-lesson" }>;

export default function DataRouter({ route, navigate }: { route: DataRoute; navigate: NavigateFn }) {
  const part = route.view === "data-part" ? DATA_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "data-home" && <DataHomeView course={DATA_COURSE} navigate={navigate} />}
      {route.view === "data-part" &&
        (part ? (
          <DataPartView course={DATA_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Module ${route.letter} not found`}
            back="Back to the Data Analysis course home"
            hash="#/data"
            tone="text-hue-data"
          />
        ))}
      {route.view === "data-lesson" && <DataLessonView course={DATA_COURSE} slug={route.slug} navigate={navigate} />}
    </>
  );
}
