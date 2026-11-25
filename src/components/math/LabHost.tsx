"use client";

/**
 * LabHost — maps a lesson's lab declaration to its interactive component.
 * One place to keep the dispatch, so content files stay pure data.
 *
 * MathKit upgrades: the labs whose topics map 1:1 to the Mathematics
 * Studio (vectors, matrices, systems, eigen, secant→tangent, Riemann
 * sums, gradient descent) now render their MathKit counterparts —
 * KaTeX formula bars, slider + typed-number controls and computed
 * readouts — on a paper surface so the lesson reading flow stays
 * theme-following. Foundations and geometry labs keep their tuned
 * implementations.
 */
import type { ReactNode } from "react";
import { GkSurfaceProvider } from "@/components/graphkit/frame";
import type { LabKind } from "@/lib/mathcourse/types";
import { NumberLineLab, FractionStudio, RatioBars, LogScaleLab, SequenceLab } from "./labs-foundations";
import { Vector2DLab, MatrixVectorLab, EigenExplorer as EigenKit, TransformationComposer } from "@/components/mathkit/linalg";
import { IntersectionLab } from "@/components/mathkit/algebra";
import { SecantToTangentLab, IntegralLab, OptimizationLab } from "@/components/mathkit/calculus";
import { NewtonLab } from "./labs-calculus";
import { UnitCircleLab } from "./labs-geometry";

/** Lesson labs render on the paper surface to match the reader. */
function Mk({ children }: { children: ReactNode }) {
  return <GkSurfaceProvider mode="paper">{children}</GkSurfaceProvider>;
}
void TransformationComposer;

export function LabHost({ lab, title }: { lab: LabKind; title?: string }) {
  switch (lab) {
    case "number-line":
      return <NumberLineLab />;
    case "fraction-studio":
      return <FractionStudio />;
    case "ratio-bars":
      return <RatioBars />;
    case "log-scale":
      return <LogScaleLab />;
    case "sequence-terms":
      return <SequenceLab />;
    case "vector-board":
      return (
        <Mk>
          <Vector2DLab title="Vector board" subtitle="Drag the arrowheads or type exact coordinates — the lesson's vectors, live." />
        </Mk>
      );
    case "matrix-lab":
      return (
        <Mk>
          <MatrixVectorLab title="Matrix lab" subtitle="Edit the matrix and watch the plane, the basis vectors and the determinant respond." />
        </Mk>
      );
    case "linear-system":
      return (
        <Mk>
          <IntersectionLab title="Linear systems" subtitle="Where the two graphs meet, the system has its solution — solved by bisection." />
        </Mk>
      );
    case "eigen":
      return (
        <Mk>
          <EigenKit title="Eigenvalues" subtitle="The directions this matrix refuses to turn — computed from the characteristic polynomial." />
        </Mk>
      );
    case "tangent":
      return (
        <Mk>
          <SecantToTangentLab title="Secant → tangent" subtitle="Shrink h and watch the secant slope become the derivative." />
        </Mk>
      );
    case "riemann":
      return (
        <Mk>
          <IntegralLab title="Riemann sums" subtitle="Rectangles under the curve closing in on the exact area." />
        </Mk>
      );
    case "newton-step":
      return <NewtonLab />;
    case "gradient-descent":
      return (
        <Mk>
          <OptimizationLab title="Gradient descent" subtitle="A real descent run — set the learning rate and watch the bowl." />
        </Mk>
      );
    case "unit-circle":
      return <UnitCircleLab />;
    default:
      return (
        <div className="rounded-xl border border-warning-border bg-warning-bg p-4 text-sm text-warning-text">
          Unknown lab: {lab}
        </div>
      );
  }
}
