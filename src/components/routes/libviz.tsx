"use client";

/**
 * Library Studio route family (#/libviz) — the interactive NumPy / pandas /
 * plotting / scikit-learn demos. Code-split from the page.
 */
import { LibraryStudio } from "@/components/libviz/studio";
import type { NavigateFn, Route } from "./route-types";

type LibvizRoute = Extract<Route, { view: "libviz" }>;

export default function LibvizRouter({ route, navigate }: { route: LibvizRoute; navigate: NavigateFn }) {
  return <LibraryStudio lib={route.lib} demo={route.demo} navigate={navigate} />;
}
