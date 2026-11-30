"use client";

/**
 * Visualization surface route family — the Data Visualization Academy
 * (#/viz) plus the shared visualization studios (Graph Lab, Analytics
 * Studio, Math Studio, Visual Library). Code-split from the page.
 */
import { DATA_VIZ_COURSE } from "@/content/dataviz";
import { DataVizHome } from "@/components/dataviz/home";
import { DataVizPartView } from "@/components/dataviz/part";
import { DataVizLessonView } from "@/components/dataviz/lesson";
import { VizPlayground } from "@/components/dataviz/Playground";
import { VisualLibrary, VisualFocus } from "@/components/viz/library";
import { GraphLab } from "@/components/graphkit/gallery";
import { AnalyticsStudio } from "@/components/bik/studio";
import { MathStudio } from "@/components/mathkit/studio";
import type { NavigateFn, Route } from "./route-types";

type VizRoute = Extract<
  Route,
  | { view: "viz-home" | "viz-part" | "viz-lesson" | "viz-playground" }
  | { view: "graphlab" }
  | { view: "insights" }
  | { view: "mathlab" }
  | { view: "visuals" }
  | { view: "visual"; id: string }
>;

export default function VizRouter({ route, navigate }: { route: VizRoute; navigate: NavigateFn }) {
  const vizPart = route.view === "viz-part" ? DATA_VIZ_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "viz-home" && <DataVizHome course={DATA_VIZ_COURSE} navigate={navigate} />}
      {route.view === "viz-playground" && <VizPlayground />}
      {route.view === "viz-part" &&
        (vizPart ? (
          <DataVizPartView course={DATA_VIZ_COURSE} part={vizPart} navigate={navigate} />
        ) : (
          <div className="mx-auto max-w-2xl px-4 py-20 text-center">
            <p className="text-sm text-ink-3">Part {route.letter} of the Data Visualization course is not published yet.</p>
            <a href="#/viz" className="mt-3 inline-block text-sm font-semibold text-viz-10 hover:underline">
              ← Back to the course
            </a>
          </div>
        ))}
      {route.view === "viz-lesson" && <DataVizLessonView course={DATA_VIZ_COURSE} slug={route.slug} navigate={navigate} />}
      {route.view === "graphlab" && <GraphLab navigate={navigate} />}
      {route.view === "insights" && <AnalyticsStudio navigate={navigate} />}
      {route.view === "mathlab" && <MathStudio navigate={navigate} />}
      {route.view === "visuals" && <VisualLibrary navigate={navigate} />}
      {route.view === "visual" && <VisualFocus id={route.id} navigate={navigate} />}
    </>
  );
}
