/** Generate src/lib/mplcourse/colormaps.generated.ts from the extracted
 * /tmp/mpl-colormaps.json (produced by scripts/tmp/extract-mpl-colormaps.py
 * against the PINNED matplotlib 3.8.4 build — the same version the browser
 * Pyodide engine runs). This keeps the generated module honest: the colors
 * the course shows are the colors matplotlib actually produces. */
import { readFileSync, writeFileSync } from "node:fs";

const data = JSON.parse(readFileSync("/tmp/mpl-colormaps.json", "utf8")) as Record<
  string,
  { family: string; stops: string[] }
>;

const lines: string[] = [];
lines.push("/**");
lines.push(" * REAL matplotlib colormap data — extracted from the pinned build");
lines.push(" * (matplotlib 3.8.4, the exact version the in-browser engine runs) by");
lines.push(" * scripts/tmp/extract-mpl-colormaps.py + scripts/tmp/gen-mpl-colormaps.ts.");
lines.push(" * Each entry carries 64 hex color stops sampled evenly across the map's full");
lines.push(" * range, so every gradient strip the course renders shows the colors a");
lines.push(" * learner will actually get — never an approximation.");
lines.push(" * Do not edit by hand; regenerate instead.");
lines.push(" */");
lines.push("");
lines.push("export type ColormapFamily = \"sequential\" | \"diverging\" | \"qualitative\" | \"cyclic\" | \"misc\";");
lines.push("");
lines.push("export interface ColormapData {");
lines.push("  name: string;");
lines.push("  family: ColormapFamily;");
lines.push("  /** 64 hex color stops sampled across the full range. */");
lines.push("  stops: string[];");
lines.push("}");
lines.push("");
lines.push("export const COLORMAPS: ColormapData[] = [");
for (const [name, info] of Object.entries(data)) {
  const stops = info.stops.map((s) => `"${s}"`).join(", ");
  lines.push(`  { name: "${name}", family: "${info.family}", stops: [${stops}] },`);
}
lines.push("];");
lines.push("");
lines.push("export const COLORMAP_BY_NAME: Record<string, ColormapData> = Object.fromEntries(");
lines.push("  COLORMAPS.map((c) => [c.name, c]),");
lines.push(");");
lines.push("");

writeFileSync("src/lib/mplcourse/colormaps.generated.ts", lines.join("\n"));
console.log(`wrote src/lib/mplcourse/colormaps.generated.ts (${Object.keys(data).length} maps)`);
