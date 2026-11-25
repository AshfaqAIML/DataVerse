"use client";

/**
 * libviz/registry.ts — the Library Studio catalogue.
 *
 * One entry per interactive demonstration: the demo's identity (id, title,
 * blurb, tags), the library section it belongs to, and the component
 * itself. The studio shell renders this catalogue; deep links
 * (#/libviz/<lib>/<id>) resolve through it.
 */

import type { ComponentType } from "react";
import type { LibId } from "./shared";
import {
  ArraysOneDimensionalDemo,
  ArraysTwoDimensionalDemo,
  ArraysThreeDimensionalDemo,
  ArrayShapesDemo,
  DimensionsDemo,
  IndexingDemo,
  SlicingDemo,
  ReshapingDemo,
  BroadcastingDemo,
  VectorizationDemo,
  MatrixMultiplicationDemo,
  ArrayOperationsDemo,
} from "./numpy-demos";
import {
  DataFrameAnatomyDemo,
  SeriesDemo,
  RowColumnSelectionDemo,
  FilteringDemo,
  SortingDemo,
  GroupByDemo,
  AggregationsDemo,
  MergingDemo,
  JoiningDemo,
  PivotTableDemo,
  MissingValuesDemo,
  DuplicatesDemo,
  DataCleaningDemo,
  ReshapingDemo as PandasReshapingDemo,
} from "./pandas-demos";
import {
  DistributionsDemo,
  RelationshipsDemo,
  ComparisonsDemo,
  CategoriesDemo,
  TrendsDemo,
  CorrelationsDemo,
  MultivariateDemo,
} from "./plotting-demos";
import {
  TrainTestSplitDemo,
  RegressionLineDemo,
  ClassificationBoundaryDemo,
  ClusteringDemo,
  PcaDemo,
  ConfusionMatrixDemo,
  FeatureImportanceDemo,
  LearningCurveDemo,
  ValidationCurveDemo,
} from "./sklearn-demos";

// ---------------------------------------------------------------------------
// library sections
// ---------------------------------------------------------------------------

export interface LibMeta {
  id: LibId;
  label: string;
  short: string;
  import: string;
  description: string;
  hue: string;
}

export const LIB_META: LibMeta[] = [
  {
    id: "numpy",
    label: "NumPy",
    short: "np",
    import: "import numpy as np",
    description:
      "The array engine underneath everything. Watch shapes, indexing, broadcasting, vectorization and matrix math happen cell by cell — then run the same code in real NumPy.",
    hue: "var(--dv-viz-5)",
  },
  {
    id: "pandas",
    label: "pandas",
    short: "pd",
    import: "import pandas as pd",
    description:
      "The dataset workbench. Select, filter, sort, group, merge, pivot and clean — every table you see is the real result of the operation, before and after.",
    hue: "var(--dv-viz-6)",
  },
  {
    id: "plotting",
    label: "Matplotlib · Seaborn · Plotly",
    short: "plt",
    import: "import matplotlib.pyplot as plt",
    description:
      "The chart gallery. Seven chart families, three library dialects, live parameters — and matplotlib code you can render for real inside the page.",
    hue: "var(--dv-viz-11)",
  },
  {
    id: "sklearn",
    label: "scikit-learn",
    short: "sk",
    import: "import sklearn",
    description:
      "The model bench. Split data, fit regressions and classifiers, cluster, reduce dimensions and read the diagnostics — every curve is a genuinely fitted model.",
    hue: "var(--dv-viz-4)",
  },
];

// ---------------------------------------------------------------------------
// demo entries
// ---------------------------------------------------------------------------

export interface LibDemo {
  id: string;
  lib: LibId;
  title: string;
  blurb: string;
  tags: string[];
  component: ComponentType;
}

export const LIB_DEMOS: LibDemo[] = [
  // ---------------------------------------------------------------- numpy --
  { id: "numpy-arrays-1d", lib: "numpy", title: "One-dimensional arrays", blurb: "A strip of memory, one axis, one dtype — hover any element.", tags: ["array", "axis", "dtype"], component: ArraysOneDimensionalDemo },
  { id: "numpy-arrays-2d", lib: "numpy", title: "Two-dimensional arrays", blurb: "Rows and columns over one flat memory block; strides do the addressing.", tags: ["array", "rows", "strides"], component: ArraysTwoDimensionalDemo },
  { id: "numpy-arrays-3d", lib: "numpy", title: "Three-dimensional arrays", blurb: "A stack of 2-D slices — fix one index, lose one dimension.", tags: ["array", "layers"], component: ArraysThreeDimensionalDemo },
  { id: "numpy-shapes", lib: "numpy", title: "Array shapes", blurb: "The same 24 values in eight legal shapes; only the folding changes.", tags: ["shape", "size", "reshape"], component: ArrayShapesDemo },
  { id: "numpy-dims", lib: "numpy", title: "Dimensions & axes", blurb: "Which dimension an index belongs to, and what collapses when you fix it.", tags: ["axis", "ndim"], component: DimensionsDemo },
  { id: "numpy-indexing", lib: "numpy", title: "Indexing", blurb: "Basic, negative, fancy and boolean — four ways to point at elements.", tags: ["index", "mask", "fancy"], component: IndexingDemo },
  { id: "numpy-slicing", lib: "numpy", title: "Slicing", blurb: "start : stop : step with the cells it selects and the view it returns.", tags: ["slice", "view"], component: SlicingDemo },
  { id: "numpy-reshape", lib: "numpy", title: "Reshaping", blurb: "Row-major refolding — every cell keeps its flat position.", tags: ["reshape", "ravel", "order"], component: ReshapingDemo },
  { id: "numpy-broadcast", lib: "numpy", title: "Broadcasting", blurb: "Two shapes agree dimension by dimension — or NumPy refuses.", tags: ["broadcast", "rules"], component: BroadcastingDemo },
  { id: "numpy-vectorize", lib: "numpy", title: "Vectorization", blurb: "One expression replaces the loop; measure the real speed-up.", tags: ["vectorize", "ufunc", "performance"], component: VectorizationDemo },
  { id: "numpy-matmul", lib: "numpy", title: "Matrix multiplication", blurb: "Step through every row · column dot product of A @ B.", tags: ["matmul", "dot"], component: MatrixMultiplicationDemo },
  { id: "numpy-ops", lib: "numpy", title: "Array operations", blurb: "Elementwise, ufuncs, axis reductions and boolean masks.", tags: ["operations", "reduce", "compare"], component: ArrayOperationsDemo },

  // --------------------------------------------------------------- pandas --
  { id: "pandas-dataframe", lib: "pandas", title: "DataFrames", blurb: "Anatomy of the table: index, columns, dtypes, shape.", tags: ["dataframe", "index", "dtypes"], component: DataFrameAnatomyDemo },
  { id: "pandas-series", lib: "pandas", title: "Series", blurb: "One labelled column — and vectorized math on it.", tags: ["series", "vectorized"], component: SeriesDemo },
  { id: "pandas-selection", lib: "pandas", title: "Row & column selection", blurb: "loc vs iloc, and the slice endpoint that differs between them.", tags: ["loc", "iloc", "selection"], component: RowColumnSelectionDemo },
  { id: "pandas-filtering", lib: "pandas", title: "Filtering", blurb: "Boolean masks built from conditions, combined with & and |.", tags: ["filter", "mask", "boolean"], component: FilteringDemo },
  { id: "pandas-sorting", lib: "pandas", title: "Sorting", blurb: "sort_values with primary and secondary keys; stability included.", tags: ["sort", "stability"], component: SortingDemo },
  { id: "pandas-groupby", lib: "pandas", title: "GroupBy", blurb: "Split, apply, combine — the whole pipeline on screen.", tags: ["groupby", "split-apply-combine"], component: GroupByDemo },
  { id: "pandas-aggregations", lib: "pandas", title: "Aggregations", blurb: "mean, median and std broken into their real steps.", tags: ["agg", "mean", "median"], component: AggregationsDemo },
  { id: "pandas-merging", lib: "pandas", title: "Merging", blurb: "inner / left / right / outer with the key matches that drive them.", tags: ["merge", "join keys"], component: MergingDemo },
  { id: "pandas-joining", lib: "pandas", title: "Joining", blurb: "join() is merge on the index — see both sides line up.", tags: ["join", "index"], component: JoiningDemo },
  { id: "pandas-pivot", lib: "pandas", title: "Pivot tables", blurb: "Long to wide, with cell provenance back to the source rows.", tags: ["pivot", "reshape"], component: PivotTableDemo },
  { id: "pandas-missing", lib: "pandas", title: "Missing values", blurb: "Detect NaN, then drop, fill or forward-fill — before and after.", tags: ["nan", "fillna", "dropna"], component: MissingValuesDemo },
  { id: "pandas-duplicates", lib: "pandas", title: "Duplicates", blurb: "duplicated() and drop_duplicates() with keep= and subset.", tags: ["duplicates", "dedupe"], component: DuplicatesDemo },
  { id: "pandas-cleaning", lib: "pandas", title: "Data cleaning", blurb: "A dirty table and the pipeline that fixes it, step by step.", tags: ["cleaning", "pipeline", "casting"], component: DataCleaningDemo },
  { id: "pandas-reshaping", lib: "pandas", title: "Reshaping", blurb: "melt to long, pivot back to wide, transpose — and back again.", tags: ["melt", "pivot", "transpose"], component: PandasReshapingDemo },

  // -------------------------------------------------------------- plotting --
  { id: "plotting-distributions", lib: "plotting", title: "Statistical distributions", blurb: "Histograms and box plots that show a distribution's shape.", tags: ["histogram", "boxplot", "bins"], component: DistributionsDemo },
  { id: "plotting-relationships", lib: "plotting", title: "Relationships", blurb: "Scatter plots with fitted lines for two numeric variables.", tags: ["scatter", "regression"], component: RelationshipsDemo },
  { id: "plotting-comparisons", lib: "plotting", title: "Comparisons", blurb: "Grouped and stacked bars across categories.", tags: ["bar", "grouped", "stacked"], component: ComparisonsDemo },
  { id: "plotting-categories", lib: "plotting", title: "Categories", blurb: "Bars versus Cleveland dots for ranked category data.", tags: ["barh", "dot plot"], component: CategoriesDemo },
  { id: "plotting-trends", lib: "plotting", title: "Trends", blurb: "Time series with rolling means and uncertainty bands.", tags: ["time series", "rolling"], component: TrendsDemo },
  { id: "plotting-correlations", lib: "plotting", title: "Correlations", blurb: "Heatmaps of real Pearson and Spearman matrices.", tags: ["heatmap", "correlation"], component: CorrelationsDemo },
  { id: "plotting-multivariate", lib: "plotting", title: "Multivariate data", blurb: "Pairs plots — every feature against every other.", tags: ["pairs", "scatter matrix"], component: MultivariateDemo },

  // -------------------------------------------------------------- sklearn --
  { id: "sklearn-split", lib: "sklearn", title: "Training & testing datasets", blurb: "train_test_split with shuffle, seed and stratification.", tags: ["split", "stratify"], component: TrainTestSplitDemo },
  { id: "sklearn-regression", lib: "sklearn", title: "Regression lines", blurb: "A fitted line, its residuals and its R².", tags: ["regression", "residuals", "r2"], component: RegressionLineDemo },
  { id: "sklearn-boundary", lib: "sklearn", title: "Classification boundaries", blurb: "Logistic versus kNN decision surfaces, live.", tags: ["classification", "knn", "boundary"], component: ClassificationBoundaryDemo },
  { id: "sklearn-clustering", lib: "sklearn", title: "Clustering", blurb: "k-means Lloyd iterations, replayed step by step.", tags: ["kmeans", "clustering"], component: ClusteringDemo },
  { id: "sklearn-pca", lib: "sklearn", title: "PCA", blurb: "Eigenvectors, projections and explained variance.", tags: ["pca", "eigenvector", "variance"], component: PcaDemo },
  { id: "sklearn-confusion", lib: "sklearn", title: "Confusion matrices", blurb: "A held-out test set, predicted and scored per class.", tags: ["confusion", "precision", "recall"], component: ConfusionMatrixDemo },
  { id: "sklearn-importance", lib: "sklearn", title: "Feature importance", blurb: "What a decision tree actually used — and what it ignored.", tags: ["tree", "importance"], component: FeatureImportanceDemo },
  { id: "sklearn-learning-curve", lib: "sklearn", title: "Learning curves", blurb: "Train and validation scores as data grows, ± 1 std.", tags: ["learning curve", "bias", "variance"], component: LearningCurveDemo },
  { id: "sklearn-validation-curve", lib: "sklearn", title: "Validation curves", blurb: "kNN accuracy across k, with real 5-fold cross-validation.", tags: ["validation", "cv", "overfitting"], component: ValidationCurveDemo },
];

export function findDemo(lib: string | undefined, id: string | undefined): LibDemo | undefined {
  if (!id) return undefined;
  return LIB_DEMOS.find((d) => d.id === id && (lib ? d.lib === lib : true));
}

export function demosOfLib(lib: LibId): LibDemo[] {
  return LIB_DEMOS.filter((d) => d.lib === lib);
}
