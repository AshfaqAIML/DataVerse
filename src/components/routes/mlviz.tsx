"use client";

/**
 * ML Laboratory route family (#/mllab) — the live-computed ML/DL benches.
 * Code-split from the page.
 */
import { MLLaboratory } from "@/components/mlviz/studio";
import type { NavigateFn, Route } from "./route-types";

type MlLabRoute = Extract<Route, { view: "mllab" }>;

export default function MlLabRouter({ route, navigate }: { route: MlLabRoute; navigate: NavigateFn }) {
  return <MLLaboratory bench={route.bench} demo={route.demo} navigate={navigate} />;
}
