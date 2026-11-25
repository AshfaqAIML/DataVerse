"use client";

/**
 * mlviz/registry.tsx — the ML Laboratory catalogue.
 *
 * One entry per interactive demonstration across four benches
 * (supervised / unsupervised / evaluation / deep). Deep links
 * (#/mllab/<bench>/<id>) resolve through this registry, and subject pages
 * pull their "interactive models" section from `demosOfSubjects`.
 */

import type { ComponentType } from "react";
import type { BenchId } from "./shared";
import {
  LinearRegressionDemo,
  MultipleRegressionDemo,
  PolynomialRegressionDemo,
  LogisticRegressionDemo,
  KnnDemo,
  DecisionTreeDemo,
  RandomForestDemo,
  SvmDemo,
  BoundaryComparisonDemo,
} from "./supervised-demos";
import {
  KMeansDemo,
  HierarchicalDemo,
  DbscanDemo,
  PcaDemo,
  MdsDemo,
  AnomalyDemo,
} from "./unsupervised-demos";
import {
  ConfusionDemo,
  AccuracyDemo,
  PrecisionRecallDemo,
  F1Demo,
  RocDemo,
  AucDemo,
  LearningCurveDemo,
  ValidationCurveDemo,
  ResidualDemo,
  FeatureImportanceDemo,
} from "./evaluation-demos";
import {
  ArchitectureDemo,
  NeuronDemo,
  ForwardDemo,
  BackpropDemo,
  ActivationDemo,
  LossDemo,
  GradientDescentDemo,
  EpochsDemo,
  LossCurvesDemo,
  AccuracyCurvesDemo,
  AttentionDemo,
} from "./deep-demos";

export interface MLDemo {
  id: string;
  bench: BenchId;
  title: string;
  blurb: string;
  tags: string[];
  component: ComponentType;
  /** subject slugs where this demo is offered on the subject page */
  subjects: string[];
}

export const ML_DEMOS: MLDemo[] = [
  // ---------------------------------------------------------- supervised --
  { id: "linear-regression", bench: "supervised", title: "Linear regression", blurb: "The least-squares line, its residuals and the exact normal-equation solve.", tags: ["regression", "ols", "residuals"], component: LinearRegressionDemo, subjects: ["ml-regression", "supervised-learning", "model-evaluation"] },
  { id: "multiple-regression", bench: "supervised", title: "Multiple regression", blurb: "Three features, one fit — switch features off and watch coefficients re-balance.", tags: ["regression", "multivariate", "collinearity"], component: MultipleRegressionDemo, subjects: ["ml-regression", "supervised-learning"] },
  { id: "polynomial-regression", bench: "supervised", title: "Polynomial regression", blurb: "Degree 1 to 14 with train/test RMSE — overfitting, measured.", tags: ["regression", "overfitting", "degree"], component: PolynomialRegressionDemo, subjects: ["ml-regression", "supervised-learning", "hyperparameter-tuning"] },
  { id: "logistic-regression", bench: "supervised", title: "Logistic regression", blurb: "A line squashed through a sigmoid, trained epoch by epoch before your eyes.", tags: ["classification", "sigmoid", "bce"], component: LogisticRegressionDemo, subjects: ["classification", "supervised-learning"] },
  { id: "knn", bench: "supervised", title: "k-nearest neighbours", blurb: "Local voting, no training — and a variance gauge that moves with k.", tags: ["classification", "knn", "bias-variance"], component: KnnDemo, subjects: ["classification", "supervised-learning", "hyperparameter-tuning"] },
  { id: "decision-tree", bench: "supervised", title: "Decision trees", blurb: "Real CART splits, drawn as a tree and as a staircase boundary.", tags: ["tree", "gini", "cart"], component: DecisionTreeDemo, subjects: ["classification", "ensemble-learning", "model-interpretation"] },
  { id: "random-forest", bench: "supervised", title: "Random forests", blurb: "Bootstrap, vote, average — with honest out-of-bag scoring and importances.", tags: ["forest", "bagging", "oob"], component: RandomForestDemo, subjects: ["ensemble-learning", "model-interpretation", "feature-engineering"] },
  { id: "svm", bench: "supervised", title: "Support vector machines", blurb: "Margins, support vectors and the kernel trick on rings a line cannot cut.", tags: ["svm", "margin", "kernel"], component: SvmDemo, subjects: ["classification", "supervised-learning"] },
  { id: "boundaries", bench: "supervised", title: "Classification boundaries", blurb: "Logistic, kNN, tree and SVM on the same data — four geographies.", tags: ["comparison", "boundary", "bias-variance"], component: BoundaryComparisonDemo, subjects: ["classification", "supervised-learning", "model-selection"] },

  // -------------------------------------------------------- unsupervised --
  { id: "kmeans", bench: "unsupervised", title: "K-means clustering", blurb: "Lloyd's algorithm replayed step by step, inertia recomputed each frame.", tags: ["clustering", "kmeans", "inertia"], component: KMeansDemo, subjects: ["clustering", "unsupervised-learning"] },
  { id: "hierarchical", bench: "unsupervised", title: "Hierarchical clustering", blurb: "The merge log as a dendrogram; cut it wherever the data says so.", tags: ["clustering", "dendrogram", "linkage"], component: HierarchicalDemo, subjects: ["clustering", "unsupervised-learning"] },
  { id: "dbscan", bench: "unsupervised", title: "DBSCAN", blurb: "Density reachability — hover any point to light up its ε-neighbourhood.", tags: ["clustering", "density", "noise"], component: DbscanDemo, subjects: ["clustering", "unsupervised-learning"] },
  { id: "pca", bench: "unsupervised", title: "Principal Component Analysis", blurb: "Eigenvectors of the real covariance matrix, drawn to scale.", tags: ["pca", "eigen", "variance"], component: PcaDemo, subjects: ["unsupervised-learning", "feature-engineering", "model-interpretation"] },
  { id: "mds", bench: "unsupervised", title: "Dimensionality reduction", blurb: "Classical MDS: flatten high-D distances to 2-D and pay the stress bill.", tags: ["mds", "embedding", "stress"], component: MdsDemo, subjects: ["unsupervised-learning", "feature-engineering"] },
  { id: "anomaly", bench: "unsupervised", title: "Anomaly detection", blurb: "z-score, Mahalanobis and LOF — three definitions of 'strange'.", tags: ["outliers", "lof", "mahalanobis"], component: AnomalyDemo, subjects: ["unsupervised-learning", "feature-engineering"] },

  // --------------------------------------------------------- evaluation --
  { id: "confusion", bench: "evaluation", title: "Confusion matrices", blurb: "Four cells, threshold-linked; every rate is arithmetic on them.", tags: ["confusion", "threshold"], component: ConfusionDemo, subjects: ["model-evaluation"] },
  { id: "accuracy", bench: "evaluation", title: "Accuracy", blurb: "And the imbalance paradox that eats it for breakfast.", tags: ["accuracy", "imbalance", "baseline"], component: AccuracyDemo, subjects: ["model-evaluation"] },
  { id: "precision-recall", bench: "evaluation", title: "Precision & recall", blurb: "The seesaw, with your threshold as the marker on the curve.", tags: ["precision", "recall", "tradeoff"], component: PrecisionRecallDemo, subjects: ["model-evaluation"] },
  { id: "f1", bench: "evaluation", title: "F1 scores", blurb: "The harmonic mean that refuses to be flattered by one good number.", tags: ["f1", "harmonic", "imbalanced"], component: F1Demo, subjects: ["model-evaluation"] },
  { id: "roc", bench: "evaluation", title: "ROC curves", blurb: "Every threshold, one line; your deployment point rides it.", tags: ["roc", "tpr", "fpr"], component: RocDemo, subjects: ["model-evaluation"] },
  { id: "auc", bench: "evaluation", title: "AUC", blurb: "The shaded area, cross-checked by the Mann–Whitney rank statistic.", tags: ["auc", "ranking", "mann-whitney"], component: AucDemo, subjects: ["model-evaluation", "model-selection"] },
  { id: "learning-curve", bench: "evaluation", title: "Learning curves", blurb: "Train vs validation as data grows — the bias/variance diagnosis.", tags: ["learning curve", "bias", "variance"], component: LearningCurveDemo, subjects: ["model-evaluation", "model-selection", "ml-fundamentals"] },
  { id: "validation-curve", bench: "evaluation", title: "Validation curves", blurb: "Tuning k honestly: the whole sweep, the peak, and its jitter.", tags: ["validation", "tuning", "cv"], component: ValidationCurveDemo, subjects: ["model-evaluation", "hyperparameter-tuning", "model-selection"] },
  { id: "residuals", bench: "evaluation", title: "Residual plots", blurb: "The regression's confession: curvature, funnels and outliers.", tags: ["residuals", "diagnostics"], component: ResidualDemo, subjects: ["model-evaluation", "ml-regression"] },
  { id: "importance", bench: "evaluation", title: "Feature importance", blurb: "Impurity vs permutation importance — and why they disagree.", tags: ["importance", "permutation"], component: FeatureImportanceDemo, subjects: ["model-interpretation", "model-evaluation", "feature-engineering"] },

  // -------------------------------------------------------------- deep --
  { id: "architecture", bench: "deep", title: "Neural network architectures", blurb: "Layers, widths, weights and the honest parameter count.", tags: ["mlp", "layers", "parameters"], component: ArchitectureDemo, subjects: ["neural-networks"] },
  { id: "neuron", bench: "deep", title: "Neuron connections", blurb: "One neuron opened: inputs, weights, bias, squash — the arithmetic live.", tags: ["neuron", "weights"], component: NeuronDemo, subjects: ["neural-networks"] },
  { id: "forward", bench: "deep", title: "Forward propagation", blurb: "Numbers flowing left to right through a real 2→5→4→1 pass.", tags: ["forward", "activations"], component: ForwardDemo, subjects: ["neural-networks"] },
  { id: "backprop", bench: "deep", title: "Backpropagation", blurb: "The chain rule walked backward, gradients verified by finite differences.", tags: ["backprop", "chain rule", "gradients"], component: BackpropDemo, subjects: ["backpropagation", "neural-networks"] },
  { id: "activations", bench: "deep", title: "Activation functions", blurb: "f(z), f′(z) and the dead-unit fraction of a real batch.", tags: ["relu", "sigmoid", "gelu"], component: ActivationDemo, subjects: ["neural-networks", "deep-learning-optimization"] },
  { id: "losses", bench: "deep", title: "Loss functions", blurb: "MSE, MAE, BCE, hinge — the terrain and its slope.", tags: ["loss", "bce", "hinge"], component: LossDemo, subjects: ["deep-learning-optimization", "neural-networks"] },
  { id: "gradient-descent", bench: "deep", title: "Gradient descent", blurb: "η, momentum, valleys and divergence — a trajectory you can break.", tags: ["gd", "momentum", "lr"], component: GradientDescentDemo, subjects: ["deep-learning-optimization", "neural-networks"] },
  { id: "epochs", bench: "deep", title: "Training epochs", blurb: "The boundary learning epoch by epoch (same seed, honest retrain).", tags: ["epochs", "training", "boundary"], component: EpochsDemo, subjects: ["neural-networks", "backpropagation"] },
  { id: "loss-curves", bench: "deep", title: "Loss curves", blurb: "Train vs validation loss: where they part is where memorising begins.", tags: ["loss", "overfitting"], component: LossCurvesDemo, subjects: ["deep-learning-optimization", "model-evaluation"] },
  { id: "accuracy-curves", bench: "deep", title: "Accuracy curves", blurb: "Accuracy plateaus while loss keeps falling — the confidence story.", tags: ["accuracy", "early stopping"], component: AccuracyCurvesDemo, subjects: ["deep-learning-optimization", "model-evaluation"] },
  { id: "attention", bench: "deep", title: "Transformer attention", blurb: "softmax(QKᵀ/√d)V on a real sentence — hover the arithmetic.", tags: ["attention", "transformer", "softmax"], component: AttentionDemo, subjects: ["transformers", "nlp"] },
];

export function findMLDemo(bench: string | undefined, id: string | undefined): MLDemo | undefined {
  if (!id) return undefined;
  return ML_DEMOS.find((d) => d.id === id && (bench ? d.bench === bench : true));
}

export function demosOfBench(bench: BenchId): MLDemo[] {
  return ML_DEMOS.filter((d) => d.bench === bench);
}

/** demos offered on a subject page (used by SubjectView) */
export function demosOfSubject(slug: string): MLDemo[] {
  return ML_DEMOS.filter((d) => d.subjects.includes(slug));
}
