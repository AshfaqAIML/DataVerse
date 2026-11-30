"use client";

/**
 * Statistics course route family — code-split from the page (#/stats only
 * loads when the learner opens the statistics course).
 */
import { STATS_COURSE } from "@/content/stats";
import { StatHomeView } from "@/components/stats/home";
import { StatPartView } from "@/components/stats/part";
import { StatLessonView } from "@/components/stats/lesson";
import { StatDiagnosticView } from "@/components/stats/diagnostic";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type StatsRoute = Extract<Route, { view: "stats-home" | "stats-part" | "stats-lesson" | "stats-diagnostic" }>;

export default function StatsRouter({ route, navigate }: { route: StatsRoute; navigate: NavigateFn }) {
  const part = route.view === "stats-part" ? STATS_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "stats-home" && <StatHomeView course={STATS_COURSE} navigate={navigate} />}
      {route.view === "stats-diagnostic" && <StatDiagnosticView course={STATS_COURSE} navigate={navigate} />}
      {route.view === "stats-part" &&
        (part ? (
          <StatPartView course={STATS_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the statistics course home"
            hash="#/stats"
            tone="text-hue-stats"
          />
        ))}
      {route.view === "stats-lesson" && <StatLessonView course={STATS_COURSE} slug={route.slug} navigate={navigate} />}
    </>
  );
}
