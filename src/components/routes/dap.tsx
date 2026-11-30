"use client";

/**
 * Data Analytics Projects (DAP) route family — #/dap and #/dap/project/<id>.
 * Code-split from the page.
 */
import { DapHome } from "@/components/dap/home";
import { DapWorkspace } from "@/components/dap/workspace";
import type { NavigateFn, Route } from "./route-types";

type DapRoute = Extract<Route, { view: "dap-home" | "dap-project" }>;

export default function DapRouter({ route, navigate }: { route: DapRoute; navigate: NavigateFn }) {
  return (
    <>
      {route.view === "dap-home" && <DapHome navigate={navigate} />}
      {route.view === "dap-project" && <DapWorkspace projectId={route.id} navigate={navigate} />}
    </>
  );
}
