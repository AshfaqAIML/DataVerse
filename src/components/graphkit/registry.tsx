"use client";

/**
 * graphkit/registry.ts — the GraphKit catalogue: every reusable chart
 * component with the metadata the Graph Lab gallery needs. Each entry
 * carries a `render` closure wiring honest demo data, so the gallery is a
 * live catalogue of working components, not descriptions.
 */

import { useState, type ComponentType, type ReactNode } from "react";
import { LineChart, AreaChart, BarChart, TimeSeriesChart, demoTrainingCurves, demoEnrolmentMix, demoGrowthBars, demoTelemetry } from "./standard";
import { ScatterPlot, BubbleChart, Histogram, BoxPlot, demoStudyCloud, demoPlanets, demoBimodal, demoBoxGroups } from "./dist";
import { FunctionPlot, VectorDiagram, demoFunctionFamily } from "./mathplot";
import { ProbabilityDistribution, SamplingDistributionSim } from "./stats";
import { Heatmap, MatrixViz, demoCorrelationMatrix } from "./matrixviz";
import { RadarChart, PolarChart, demoSkillRadar } from "./radial";
import { NetworkGraph, SearchTree, DecisionTree, demoPrerequisiteNetwork, demoClassPoints } from "./graphs";
import { FlowDiagram, SankeyDiagram, demoPipeline, demoCohortSankey } from "./flow";
import { AlgorithmExecutionViz } from "./algorithm";

export type GkGroup = "cartesian" | "distributions" | "mathematical" | "matrix" | "radial" | "graphs" | "flow" | "algorithms";

export interface GkEntry {
  id: string;
  group: GkGroup;
  title: string;
  blurb: string;
  tags: string[];
  /** full-width presentation in the gallery */
  wide?: boolean;
  /** the component itself (for external reuse) */
  component: ComponentType<Record<string, unknown>>;
  /** demo wiring for the gallery */
  render: () => ReactNode;
}

export const GK_GROUPS: Array<{ id: GkGroup; label: string; blurb: string; hue: string }> = [
  { id: "cartesian", label: "Cartesian charts", blurb: "The analytical workhorses — lines, areas, bars, clouds, bins and time", hue: "var(--dv-viz-1)" },
  { id: "distributions", label: "Statistical distributions", blurb: "Parametric families and live simulation laboratories", hue: "var(--dv-viz-9)" },
  { id: "mathematical", label: "Mathematical plots", blurb: "Function graphers and vector geometry with live parameters", hue: "var(--dv-viz-2)" },
  { id: "matrix", label: "Matrix views", blurb: "Grids of values with scientific colour scales", hue: "var(--dv-viz-5)" },
  { id: "radial", label: "Radial charts", blurb: "Radar profiles and polar curves on drafting grids", hue: "var(--dv-viz-12)" },
  { id: "graphs", label: "Graphs & trees", blurb: "Networks, traversals and learned decision structures", hue: "var(--dv-viz-7)" },
  { id: "flow", label: "Flow diagrams", blurb: "Pipelines and conserving Sankey ribbons", hue: "var(--dv-viz-11)" },
  { id: "algorithms", label: "Algorithm execution", blurb: "Real algorithms, replayed step by step", hue: "var(--dv-viz-4)" },
];

const corr = demoCorrelationMatrix();

export const GK_REGISTRY: GkEntry[] = [
  // ------------------------------------------------------------- cartesian
  {
    id: "line",
    group: "cartesian",
    title: "LineChart",
    blurb: "Smooth multi-series curves with snap-to-x tooltips, legend selection, wheel zoom and drag pan.",
    tags: ["curves", "zoom", "pan", "legend", "tooltip", "animation"],
    component: LineChart as ComponentType<Record<string, unknown>>,
    render: () => (
      <LineChart
        title="Model training curves"
        subtitle="Simulated training run — decaying loss with seeded noise; watch the validation gap open late."
        eyebrow="Analytics"
        xLabel="epoch"
        yLabel="cross-entropy loss"
        series={demoTrainingCurves()}
        readouts={[
          { label: "epochs", value: "60" },
          { label: "final train", value: "≈ 0.32" },
          { label: "final val", value: "≈ 0.56" },
        ]}
      />
    ),
  },
  {
    id: "area",
    group: "cartesian",
    title: "AreaChart",
    blurb: "Stacked layers with gradient fills; the tooltip breaks the stack down at the hovered week.",
    tags: ["stacked", "areas", "tooltip", "legend"],
    component: AreaChart as ComponentType<Record<string, unknown>>,
    render: () => (
      <AreaChart
        title="Weekly enrolment mix"
        subtitle="Simulated intake by delivery mode — layers sum to the cohort total."
        eyebrow="Analytics"
        xLabel="week"
        yLabel="enrolments"
        layers={demoEnrolmentMix()}
      />
    ),
  },
  {
    id: "bar",
    group: "cartesian",
    title: "BarChart",
    blurb: "Grown-in bars with value caps, click-to-select, and a log-scale axis for wide ranges.",
    tags: ["bars", "log scale", "select", "tooltip"],
    component: BarChart as ComponentType<Record<string, unknown>>,
    render: () => (
      <BarChart
        title="Growth at n = 256"
        subtitle="Exact operation counts for common complexity classes — logarithmic axis."
        eyebrow="Analytics"
        logScale
        xLabel="complexity class"
        data={demoGrowthBars()}
      />
    ),
  },
  {
    id: "scatter",
    group: "cartesian",
    title: "ScatterPlot",
    blurb: "Glowing point clouds with per-group OLS fits and Pearson r, nearest-point hover and click selection.",
    tags: ["points", "OLS", "correlation", "tooltip", "select", "zoom-ready"],
    component: ScatterPlot as ComponentType<Record<string, unknown>>,
    render: () => (
      <ScatterPlot
        title="Study hours vs assessment score"
        subtitle="Simulated cohort data (seeded) with least-squares fits per group — r values are computed live."
        eyebrow="Statistics"
        xLabel="self-study hours / week"
        yLabel="assessment score"
        groups={demoStudyCloud()}
      />
    ),
  },
  {
    id: "bubble",
    group: "cartesian",
    title: "BubbleChart",
    blurb: "Three dimensions in one plane: x, y and bubble area, with log axes and a size legend.",
    tags: ["bubbles", "3 dimensions", "log axes", "tooltip", "select"],
    component: BubbleChart as ComponentType<Record<string, unknown>>,
    render: () => (
      <BubbleChart
        title="The solar system, to scale"
        subtitle="NASA/IAU fact-sheet values: orbital distance vs mass (log–log), bubble area ∝ moon count."
        eyebrow="Analytics"
        xLabel="distance (AU)"
        yLabel="mass (Earth = 1)"
        sizeLabel="moons"
        logX
        logY
        data={demoPlanets()}
      />
    ),
  },
  {
    id: "histogram",
    group: "cartesian",
    title: "Histogram",
    blurb: "Bin slider, counts/density toggle, computed μ and median markers, and a same-μσ normal overlay.",
    tags: ["bins", "density", "mean", "median", "normal overlay", "tooltip"],
    component: Histogram as ComponentType<Record<string, unknown>>,
    render: () => (
      <Histogram
        title="A bimodal grade distribution"
        subtitle="400 seeded draws from a two-component mixture — try widening the bins until the modes merge."
        eyebrow="Statistics"
        xLabel="score"
        values={demoBimodal()}
      />
    ),
  },
  {
    id: "box",
    group: "cartesian",
    title: "BoxPlot",
    blurb: "Horizontal five-number summaries with 1.5·IQR fences, jittered raw points and outlier markers.",
    tags: ["quartiles", "IQR", "outliers", "tooltip", "points"],
    component: BoxPlot as ComponentType<Record<string, unknown>>,
    render: () => (
      <BoxPlot
        title="Experiment variants compared"
        subtitle="Seeded group distributions — hover a box for its full five-number summary."
        eyebrow="Statistics"
        xLabel="outcome"
        groups={demoBoxGroups()}
      />
    ),
  },
  {
    id: "timeseries",
    group: "cartesian",
    title: "TimeSeriesChart",
    blurb: "Daily values, 7-day mean, percentile band, date-aware tooltips, wheel zoom — and honest loading/empty states.",
    tags: ["time", "moving average", "band", "zoom", "loading", "empty"],
    wide: true,
    component: TimeSeriesChart as ComponentType<Record<string, unknown>>,
    render: () => {
      const t = demoTelemetry();
      return (
        <TimeSeriesChart
          title="Daily active learners"
          subtitle="Simulated telemetry: trend + weekly seasonality + seeded noise, with a p10–p90 band."
          eyebrow="Analytics"
          yLabel="active learners"
          unit=""
          values={t.values}
          bandLow={t.low}
          bandHigh={t.high}
          bandLabel="p10–p90 band"
        />
      );
    },
  },
  // --------------------------------------------------------- distributions
  {
    id: "probability",
    group: "distributions",
    title: "ProbabilityDistribution",
    blurb: "Four parametric families with live parameters, pdf/pmf, cdf overlay and draggable probability bounds.",
    tags: ["normal", "binomial", "poisson", "exponential", "cdf", "probability", "drag"],
    component: ProbabilityDistribution as ComponentType<Record<string, unknown>>,
    render: () => <ProbabilityDistribution family="normal" />,
  },
  {
    id: "sampling",
    group: "distributions",
    title: "SamplingDistributionSim",
    blurb: "The Central Limit Theorem as a running experiment: sample means pile into a bell as you draw.",
    tags: ["CLT", "simulation", "animated", "run/pause", "statistics"],
    wide: true,
    component: SamplingDistributionSim as ComponentType<Record<string, unknown>>,
    render: () => <SamplingDistributionSim />,
  },
  // ------------------------------------------------------------ mathematical
  {
    id: "function",
    group: "mathematical",
    title: "FunctionPlot",
    blurb: "Multi-curve grapher with live parameters, discontinuity handling, hover trace and unlimited wheel zoom.",
    tags: ["functions", "parameters", "trace", "zoom", "pan"],
    component: FunctionPlot as ComponentType<Record<string, unknown>>,
    render: () => <FunctionPlotWithState />,
  },
  {
    id: "vector",
    group: "mathematical",
    title: "VectorDiagram",
    blurb: "Drag two vectors: sum, parallelogram, dot product and the angle between them recompute live.",
    tags: ["vectors", "drag", "dot product", "angle"],
    component: VectorDiagram as ComponentType<Record<string, unknown>>,
    render: () => <VectorDiagram />,
  },
  // ------------------------------------------------------------------ matrix
  {
    id: "heatmap",
    group: "matrix",
    title: "Heatmap",
    blurb: "Diverging correlation scale (or sequential), rotated labels, colorbar and per-cell tooltips.",
    tags: ["correlation", "matrix", "diverging", "colorbar", "tooltip"],
    component: Heatmap as ComponentType<Record<string, unknown>>,
    render: () => (
      <Heatmap
        title="What moves together?"
        subtitle="Pearson r between six learner variables — genuinely computed from 160 seeded samples."
        eyebrow="Analytics"
        scale="diverging"
        domain={[-1, 1]}
        matrix={corr.matrix}
        rowLabels={corr.labels}
        colLabels={corr.labels}
        formatValue={(v) => fmtR(v)}
      />
    ),
  },
  {
    id: "matrix",
    group: "matrix",
    title: "MatrixViz",
    blurb: "Matrix anatomy: structural patterns (identity, triangular, sparse…) with diagonal highlights and hover crosshairs.",
    tags: ["matrix", "structure", "patterns", "tooltip"],
    component: MatrixViz as ComponentType<Record<string, unknown>>,
    render: () => <MatrixViz />,
  },
  // ------------------------------------------------------------------- radial
  {
    id: "radar",
    group: "radial",
    title: "RadarChart",
    blurb: "Multi-series skill polygons sweeping in, glowing vertices, interactive legend with per-series means.",
    tags: ["profiles", "radar", "legend", "tooltip"],
    component: RadarChart as ComponentType<Record<string, unknown>>,
    render: () => {
      const d = demoSkillRadar();
      return (
        <RadarChart
          title="Skill profiles by track"
          subtitle="Two simulated learner profiles — hover a vertex to read the exact score."
          eyebrow="Analytics"
          axes={d.axes}
          series={d.series}
          maxValue={1}
        />
      );
    },
  },
  {
    id: "polar",
    group: "radial",
    title: "PolarChart",
    blurb: "r(θ) families — rose, cardioid, spiral, limaçon — on a polar drafting grid with a θ/r hover probe.",
    tags: ["polar", "parametric", "probe", "parameters"],
    component: PolarChart as ComponentType<Record<string, unknown>>,
    render: () => <PolarChart family="rose" />,
  },
  // ------------------------------------------------------------------- graphs
  {
    id: "network",
    group: "graphs",
    title: "NetworkGraph",
    blurb: "Force-directed layout (computed in-browser), draggable nodes, hover isolation of a node's neighbourhood.",
    tags: ["network", "force layout", "drag", "neighbours"],
    component: NetworkGraph as ComponentType<Record<string, unknown>>,
    render: () => {
      const net = demoPrerequisiteNetwork();
      return (
        <NetworkGraph
          title="The prerequisite network"
          subtitle="The academy's actual subject graph — drag nodes; hover isolates each neighbourhood."
          eyebrow="Graphs"
          nodes={net.nodes}
          edges={net.edges}
        />
      );
    },
  },
  {
    id: "searchtree",
    group: "graphs",
    title: "SearchTree",
    blurb: "A real BST with BFS/DFS execution traces: queue/stack panel, visited order, play/step/scrub.",
    tags: ["BFS", "DFS", "BST", "traversal", "step"],
    wide: true,
    component: SearchTree as ComponentType<Record<string, unknown>>,
    render: () => <SearchTree />,
  },
  {
    id: "decisiontree",
    group: "graphs",
    title: "DecisionTree",
    blurb: "A depth-2 tree actually trained in your browser by information gain, beside its exact data partition.",
    tags: ["decision tree", "entropy", "information gain", "classification"],
    wide: true,
    component: DecisionTree as ComponentType<Record<string, unknown>>,
    render: () => (
      <DecisionTree
        title="A decision tree, trained live"
        points={demoClassPoints()}
        featureNames={["study hours", "practice score"]}
        maxDepth={2}
      />
    ),
  },
  // --------------------------------------------------------------------- flow
  {
    id: "flow",
    group: "flow",
    title: "FlowDiagram",
    blurb: "A staged pipeline with run animation, animated flowing edges and per-stage status glow.",
    tags: ["pipeline", "flow", "animated", "run"],
    component: FlowDiagram as ComponentType<Record<string, unknown>>,
    render: () => {
      const p = demoPipeline();
      return (
        <FlowDiagram
          title="An ML data pipeline"
          subtitle="Simulated durations — press run and watch the work flow stage to stage."
          eyebrow="Systems"
          stages={p.stages}
          links={p.links}
        />
      );
    },
  },
  {
    id: "sankey",
    group: "flow",
    title: "SankeyDiagram",
    blurb: "Conserving ribbon flows with hover isolation — mass balances are verified at render time.",
    tags: ["sankey", "flows", "funnel", "hover"],
    wide: true,
    component: SankeyDiagram as ComponentType<Record<string, unknown>>,
    render: () => {
      const s = demoCohortSankey();
      return (
        <SankeyDiagram
          title="The learning funnel"
          subtitle="A simulated cohort of 1,000 learners by school and outcome — every node balances."
          eyebrow="Analytics"
          unit=" learners"
          nodes={s.nodes}
          links={s.links}
        />
      );
    },
  },
  // ---------------------------------------------------------------- algorithms
  {
    id: "dijkstra",
    group: "algorithms",
    title: "AlgorithmExecutionViz",
    blurb: "Dijkstra settling a weighted grid: frontier glow, distance heat, then the optimal path walked.",
    tags: ["dijkstra", "pathfinding", "grid", "step", "replay"],
    wide: true,
    component: AlgorithmExecutionViz as ComponentType<Record<string, unknown>>,
    render: () => <AlgorithmExecutionViz />,
  },
];

/** Correlation formatter for the heatmap demo (fixed 2 decimals, signed). */
function fmtR(v: number): string {
  return `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`;
}

/** FunctionPlot with live parameter state (gallery wiring). */
function FunctionPlotWithState() {
  const [a, setA] = useState(1.4);
  const [b, setB] = useState(2);
  return (
    <FunctionPlot
      title="Function grapher"
      subtitle="Three live curves — drag the a/b parameters, then wheel-zoom into any feature."
      eyebrow="Mathematics"
      functions={demoFunctionFamily()}
      params={{ a, b }}
      onParamA={setA}
      onParamB={setB}
    />
  );
}

export function findGk(id: string): GkEntry | undefined {
  return GK_REGISTRY.find((e) => e.id === id);
}
