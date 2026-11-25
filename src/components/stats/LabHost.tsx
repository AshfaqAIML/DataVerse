"use client";

/**
 * LabHost — maps a statistics lesson's lab declaration to its interactive
 * component. MathKit upgrades: the labs whose topics map 1:1 to the
 * Mathematics Studio (box plots, normal, sampling/CLT, confidence,
 * hypothesis testing, correlation, regression) now render their MathKit
 * counterparts — KaTeX formula bars, slider + typed-number controls and
 * computed readouts — on a paper surface matching the reader. The
 * histogram, distribution-family and probability-experiment labs keep
 * their tuned course implementations.
 */
import type { ReactNode } from "react";
import { GkSurfaceProvider } from "@/components/graphkit/frame";
import type { StatLabKind } from "@/lib/statscourse/types";
import {
  HistogramViz,
  DistributionViz,
  ProbabilityViz,
} from "@/components/viz/stats-viz";
import {
  BoxQuartileLab,
  NormalLab,
  SamplingLab,
  ConfidenceLab,
  HypothesisLab,
  CorrelationCovLab,
  RegressionLab,
} from "@/components/mathkit/statslab";

/** Lesson labs render on the paper surface to match the reader. */
function Mk({ children }: { children: ReactNode }) {
  return <GkSurfaceProvider mode="paper">{children}</GkSurfaceProvider>;
}

export function LabHost({ lab, title }: { lab: StatLabKind; title?: string }) {
  switch (lab) {
    case "histogram":
      return <HistogramViz />;
    case "boxplot":
      return (
        <Mk>
          <BoxQuartileLab title="Box plots & quartiles" subtitle="The five-number summary with fences and outliers — the lesson's picture, live." />
        </Mk>
      );
    case "distribution":
      return <DistributionViz />;
    case "normal":
      return (
        <Mk>
          <NormalLab title="The normal distribution" subtitle="Move μ, stretch σ, drag the bounds — probability is area." />
        </Mk>
      );
    case "sampling":
      return (
        <Mk>
          <SamplingLab title="Sampling & the CLT" subtitle="Draw samples from any population and watch the means pile into a bell." />
        </Mk>
      );
    case "confidence":
      return (
        <Mk>
          <ConfidenceLab title="Confidence intervals" subtitle="Choose a level, then check the long-run coverage promise yourself." />
        </Mk>
      );
    case "hypothesis":
      return (
        <Mk>
          <HypothesisLab title="Hypothesis testing" subtitle="One real sample, one full test: statistic, regions, p-value, verdict." />
        </Mk>
      );
    case "correlation":
      return (
        <Mk>
          <CorrelationCovLab title="Correlation & covariance" subtitle="Quadrant colours feed the covariance; r rescales it." />
        </Mk>
      );
    case "regression":
      return (
        <Mk>
          <RegressionLab title="Regression" subtitle="Fit the line yourself, then concede to least squares." />
        </Mk>
      );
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
