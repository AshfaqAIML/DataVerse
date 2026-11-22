"use client";

/**
 * LabHost — maps a statistics lesson's lab declaration to its interactive
 * component from the Statistics Visual Library
 * (src/components/viz/stats-viz.tsx). One place to keep the dispatch, so
 * content files stay pure data.
 */
import type { StatLabKind } from "@/lib/statscourse/types";
import {
  HistogramViz,
  BoxPlotViz,
  DistributionViz,
  NormalViz,
  SamplingViz,
  ConfidenceViz,
  HypothesisViz,
  CorrelationViz,
  RegressionViz,
  ProbabilityViz,
} from "@/components/viz/stats-viz";

export function LabHost({ lab, title }: { lab: StatLabKind; title?: string }) {
  switch (lab) {
    case "histogram":
      return <HistogramViz />;
    case "boxplot":
      return <BoxPlotViz />;
    case "distribution":
      return <DistributionViz />;
    case "normal":
      return <NormalViz />;
    case "sampling":
      return <SamplingViz />;
    case "confidence":
      return <ConfidenceViz />;
    case "hypothesis":
      return <HypothesisViz />;
    case "correlation":
      return <CorrelationViz />;
    case "regression":
      return <RegressionViz />;
    case "probability":
      return <ProbabilityViz />;
    default:
      return (
        <div className="rounded-xl border border-warning-border bg-warning-bg p-4 text-sm text-warning-text">
          Unknown lab: {lab}
        </div>
      );
  }
}
