"use client";

/**
 * mathkit/registry.tsx — the MathKit catalogue: 35 specialized interactive
 * mathematics and statistics labs. Each entry wires the component with its
 * default framing; the Math Studio renders the whole catalogue live.
 */

import type { ComponentType } from "react";
import { LinearExplorer, QuadraticExplorer, PolynomialExplorer, ExponentialExplorer, LogarithmExplorer, TransformationStudio, IntersectionLab } from "./algebra";
import { Vector2DLab, Vector3DView, ScalarMultiplicationLab, MatrixVectorLab, MatrixMultiplyLab, TransformationComposer, EigenExplorer } from "./linalg";
import { LimitExplorer, ContinuityLab, DerivativeLab, TangentLineLab, SecantToTangentLab, GradientFieldLab, PartialDerivativeLab, IntegralLab, OptimizationLab } from "./calculus";
import { CenterMeasuresLab, SpreadLab, FrequencyTableLab, SkewnessLab, BoxQuartileLab, NormalLab, DiscreteFamilyLab, SamplingLab, ConfidenceLab, HypothesisLab, CorrelationCovLab, RegressionLab } from "./statslab";

export type MathKitDomain = "algebra" | "linalg" | "calculus" | "statistics";

export interface MathKitEntry {
  id: string;
  domain: MathKitDomain;
  title: string;
  blurb: string;
  /** topics from the curriculum this lab teaches */
  topics: string[];
  wide?: boolean;
  component: ComponentType<Record<string, unknown>>;
}

export const MATHKIT_DOMAINS: Array<{ id: MathKitDomain; label: string; blurb: string; hue: string }> = [
  { id: "algebra", label: "Algebra", blurb: "Functions, their shapes, their transformations and their crossings", hue: "var(--dv-viz-2)" },
  { id: "linalg", label: "Linear algebra", blurb: "Vectors, matrices, transformations and eigendirections", hue: "var(--dv-viz-5)" },
  { id: "calculus", label: "Calculus", blurb: "Limits, derivatives, integrals, gradients and optimization", hue: "var(--dv-viz-1)" },
  { id: "statistics", label: "Statistics", blurb: "From centres and spreads to tests, intervals and regression", hue: "var(--dv-viz-9)" },
];

export const MATHKIT_REGISTRY: MathKitEntry[] = [
  // ------------------------------------------------------------------ algebra
  { id: "linear", domain: "algebra", title: "Linear functions", blurb: "y = mx + b with a live slope triangle, both intercepts and the inclination angle.", topics: ["linear", "slope", "intercepts", "rise over run"], component: LinearExplorer as ComponentType<Record<string, unknown>> },
  { id: "quadratic", domain: "algebra", title: "Quadratic functions", blurb: "Vertex, roots, discriminant, axis of symmetry — and the focus & directrix.", topics: ["quadratic", "parabola", "roots", "discriminant", "vertex"], component: QuadraticExplorer as ComponentType<Record<string, unknown>> },
  { id: "polynomial", domain: "algebra", title: "Polynomial functions", blurb: "Cubics and quartics with numerically-found critical points and inflection.", topics: ["polynomial", "cubic", "quartic", "critical points", "end behaviour"], component: PolynomialExplorer as ComponentType<Record<string, unknown>> },
  { id: "exponential", domain: "algebra", title: "Exponential functions", blurb: "Growth factors, doubling times, asymptotes — and why b beats any line.", topics: ["exponential", "growth", "decay", "doubling time", "asymptote"], component: ExponentialExplorer as ComponentType<Record<string, unknown>> },
  { id: "logarithm", domain: "algebra", title: "Logarithmic functions", blurb: "log_b(x) mirrored against bˣ across y = x, with the anchor points marked.", topics: ["logarithm", "inverse", "asymptote", "base"], component: LogarithmExplorer as ComponentType<Record<string, unknown>> },
  { id: "transformations", domain: "algebra", title: "Function transformations", blurb: "a·f(x − h) + k on five parent curves, with the mapping arrow drawn.", topics: ["transformations", "shift", "stretch", "reflection"], component: TransformationStudio as ComponentType<Record<string, unknown>> },
  { id: "intersections", domain: "algebra", title: "Intersections", blurb: "A line meets a parabola: solutions found by bisection and marked exactly.", topics: ["intersections", "systems", "roots", "bisection"], component: IntersectionLab as ComponentType<Record<string, unknown>> },
  // ------------------------------------------------------------------ linalg
  { id: "vector2d", domain: "linalg", title: "2-D vectors", blurb: "Drag or type two vectors: sum, difference, projection, dot product and angle.", topics: ["vectors", "addition", "dot product", "angle", "projection"], component: Vector2DLab as ComponentType<Record<string, unknown>> },
  { id: "vector3d", domain: "linalg", title: "3-D vectors", blurb: "An isometric, rotatable view with component boxes and live magnitudes.", topics: ["3-D vectors", "magnitude", "components", "direction cosines"], component: Vector3DView as ComponentType<Record<string, unknown>> },
  { id: "scalar-mult", domain: "linalg", title: "Scalar multiplication", blurb: "Stretch and flip: k·v keeps the line, changes the length.", topics: ["scalar multiplication", "scaling", "direction"], component: ScalarMultiplicationLab as ComponentType<Record<string, unknown>> },
  { id: "matrix-transform", domain: "linalg", title: "Matrices as transformations", blurb: "An editable 2×2 moves the grid, basis vectors and unit square; det is the area factor.", topics: ["matrix", "linear transformation", "determinant", "basis"], component: MatrixVectorLab as ComponentType<Record<string, unknown>> },
  { id: "matrix-multiply", domain: "linalg", title: "Matrix multiplication", blurb: "Hover a cell of C = A·B to see its row of A and column of B light up.", topics: ["matrix multiplication", "dot product", "dimensions"], component: MatrixMultiplyLab as ComponentType<Record<string, unknown>> },
  { id: "geometry-composer", domain: "linalg", title: "Geometric transformations", blurb: "Rotate, scale, shear and translate — the composite affine matrix updates live.", topics: ["rotation", "scaling", "shear", "translation", "affine"], component: TransformationComposer as ComponentType<Record<string, unknown>> },
  { id: "eigen", domain: "linalg", title: "Eigenvectors & eigenvalues", blurb: "The characteristic polynomial solved in KaTeX; eigendirections drawn on the transformed plane.", topics: ["eigenvalues", "eigenvectors", "characteristic polynomial", "saddle"], component: EigenExplorer as ComponentType<Record<string, unknown>> },
  // ------------------------------------------------------------------ calculus
  { id: "limits", domain: "calculus", title: "Limits", blurb: "A removable hole, the two-sided approach table, and an ε–δ window that fits.", topics: ["limits", "hole", "epsilon-delta", "one-sided"], component: LimitExplorer as ComponentType<Record<string, unknown>> },
  { id: "continuity", domain: "calculus", title: "Continuity", blurb: "A piecewise seam with a jump you control — three conditions checked numerically.", topics: ["continuity", "jump", "piecewise"], component: ContinuityLab as ComponentType<Record<string, unknown>> },
  { id: "derivatives", domain: "calculus", title: "Derivative curves", blurb: "f and f′ together with sign bands, critical points and a dual-readout probe.", topics: ["derivative", "f prime", "critical points", "increasing"], component: DerivativeLab as ComponentType<Record<string, unknown>> },
  { id: "tangent", domain: "calculus", title: "Tangent lines", blurb: "The tangent at x₀ and its linear-approximation error, drawn as a bar.", topics: ["tangent", "linear approximation", "slope"], component: TangentLineLab as ComponentType<Record<string, unknown>> },
  { id: "secant", domain: "calculus", title: "Secant → tangent", blurb: "Animate h → 0 and watch the secant slope converge to f′(a) in the table.", topics: ["secant", "difference quotient", "h to zero"], component: SecantToTangentLab as ComponentType<Record<string, unknown>> },
  { id: "gradient", domain: "calculus", title: "Gradients", blurb: "Contours, a gradient quiver and a probe that always points steepest uphill.", topics: ["gradient", "level curves", "steepest ascent"], component: GradientFieldLab as ComponentType<Record<string, unknown>> },
  { id: "partials", domain: "calculus", title: "Partial derivatives", blurb: "Freeze y, then freeze x: two slices, two slopes, one surface.", topics: ["partial derivatives", "slices", "gradient"], component: PartialDerivativeLab as ComponentType<Record<string, unknown>> },
  { id: "integrals", domain: "calculus", title: "Integration areas", blurb: "Left/right/mid/trapezoid Riemann sums converging to the exact antiderivative value.", topics: ["integral", "riemann sum", "area", "antiderivative"], component: IntegralLab as ComponentType<Record<string, unknown>> },
  { id: "optimization", domain: "calculus", title: "Optimization surfaces", blurb: "A tilted elliptical bowl and a real gradient-descent run with momentum.", topics: ["optimization", "gradient descent", "learning rate", "contours"], wide: true, component: OptimizationLab as ComponentType<Record<string, unknown>> },
  // ------------------------------------------------------------------ statistics
  { id: "center", domain: "statistics", title: "Mean, median & mode", blurb: "Drag the dots: the mean chases outliers, the median doesn't, the mode counts.", topics: ["mean", "median", "mode", "centres"], component: CenterMeasuresLab as ComponentType<Record<string, unknown>> },
  { id: "spread", domain: "statistics", title: "Variance & standard deviation", blurb: "Deviations become literal squares; the variance is their average area.", topics: ["variance", "standard deviation", "deviations"], component: SpreadLab as ComponentType<Record<string, unknown>> },
  { id: "frequency", domain: "statistics", title: "Frequency distributions", blurb: "Class-width slider; the table, tallies, relative and cumulative columns recompute.", topics: ["frequency", "classes", "relative frequency", "cumulative"], component: FrequencyTableLab as ComponentType<Record<string, unknown>> },
  { id: "skewness", domain: "statistics", title: "Skewness", blurb: "A gamma-shaped sample you steer; g₁ computed, mean dragged toward the tail.", topics: ["skewness", "shape", "mean vs median"], component: SkewnessLab as ComponentType<Record<string, unknown>> },
  { id: "box", domain: "statistics", title: "Box plots, quartiles & outliers", blurb: "The five-number summary with dot strip, fences and the 1.5·IQR rule.", topics: ["box plot", "quartiles", "IQR", "outliers", "five-number"], component: BoxQuartileLab as ComponentType<Record<string, unknown>> },
  { id: "normal", domain: "statistics", title: "Normal distribution", blurb: "μ, σ, draggable bounds, z-scores, the 68–95–99.7 rule and live probability.", topics: ["normal", "z-score", "empirical rule", "probability"], component: NormalLab as ComponentType<Record<string, unknown>> },
  { id: "discrete", domain: "statistics", title: "Binomial & Poisson", blurb: "Both counting families with means, variances and the normal approximation.", topics: ["binomial", "poisson", "pmf", "normal approximation"], component: DiscreteFamilyLab as ComponentType<Record<string, unknown>> },
  { id: "clt", domain: "statistics", title: "Sampling & the CLT", blurb: "Four populations, one slider: the pile of means turns normal at σ/√n.", topics: ["sampling distribution", "CLT", "standard error"], wide: true, component: SamplingLab as ComponentType<Record<string, unknown>> },
  { id: "confidence", domain: "statistics", title: "Confidence intervals", blurb: "Level slider, t vs z critical values, and 50 simulated intervals with live coverage.", topics: ["confidence interval", "margin of error", "t", "coverage"], wide: true, component: ConfidenceLab as ComponentType<Record<string, unknown>> },
  { id: "hypothesis", domain: "statistics", title: "Hypothesis testing", blurb: "A full z-test: rejection regions, computed p-value, verdict and power.", topics: ["hypothesis test", "p-value", "significance", "power"], wide: true, component: HypothesisLab as ComponentType<Record<string, unknown>> },
  { id: "correlation", domain: "statistics", title: "Correlation & covariance", blurb: "Quadrant colours feed the covariance; r rescales it; r² counts shared variance.", topics: ["correlation", "covariance", "r squared", "scatter"], component: CorrelationCovLab as ComponentType<Record<string, unknown>> },
  { id: "regression", domain: "statistics", title: "Regression", blurb: "Fit the line yourself, then concede to OLS — squared errors drawn literally.", topics: ["regression", "OLS", "residuals", "R squared", "SSE"], wide: true, component: RegressionLab as ComponentType<Record<string, unknown>> },
];

export function findMathKit(id: string): MathKitEntry | undefined {
  return MATHKIT_REGISTRY.find((e) => e.id === id);
}
