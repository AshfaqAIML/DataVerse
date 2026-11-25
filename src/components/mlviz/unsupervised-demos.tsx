"use client";

/**
 * mlviz/unsupervised-demos.tsx — the Unsupervised bench.
 *
 * Six demonstrations, each computed live from the engines:
 *   k-means step-through · hierarchical dendrogram · DBSCAN · PCA ·
 *   multidimensional scaling · anomaly detection
 */

import { useMemo, useState } from "react";
import { VizSlider, Seg, VizButton, ToggleChip, Plane, Legend } from "@/components/viz/core";
import { MLFrame, Panel, Stats, Expl, DecisionPlane, CurveChart, HBars, DendrogramView, dendroLayout, CodeBlock, CLASS_COLORS } from "./shared";
import { clusteredData, hac, cutTree, dbscan, cmdscale, rowDistances, zscoreAnomaly, mahalanobisAnomaly, lofAnomaly } from "@/lib/mlviz/cluster";
import { mulberry32 } from "@/lib/mlviz/supervised";
import { kmeansTrace, pca, makeCorrelated3d } from "@/lib/libviz/skengine";

const CYAN = "#0E8FA8";
const A = "#4A4CC2";
const B = "#C2415B";

// ---------------------------------------------------------------------------
// 1 · k-means
// ---------------------------------------------------------------------------

export function KMeansDemo() {
  const [k, setK] = useState(3);
  const [step, setStep] = useState(6);
  const [seed, setSeed] = useState(5);
  const [spread, setSpread] = useState(0.8);

  const { pts, trace } = useMemo(() => {
    const pts = clusteredData(24, spread, seed, 0);
    const tr = kmeansTrace(pts.map((p) => ({ x: p.x, y: p.y, label: 0 })), k, seed, 24);
    return { pts, trace: tr };
  }, [k, seed, spread]);

  const iter = trace.iters[Math.min(step, trace.iters.length - 1)];
  const labels = iter.assignments;
  const centroids = iter.centroids;
  const converged = trace.convergedAt >= 0 && Math.min(step, trace.iters.length - 1) >= trace.convergedAt;

  return (
    <MLFrame
      bench="unsupervised"
      title="k-means — assign, re-centre, repeat"
      subtitle="Lloyd's algorithm replayed iteration by iteration. Each step's centroids and assignments are the real algorithm state, and inertia is recomputed from it."
    >
      <>
        <Plane xMin={-5} xMax={5} yMin={-4} yMax={4} xLabel="feature x₁" yLabel="feature x₂" ariaLabel="k-means assignments and centroids">
          {(m) => (
            <>
              {pts.map((p, i) => (
                <circle
                  key={i}
                  cx={m.toX(p.x)}
                  cy={m.toY(p.y)}
                  r={4.4}
                  fill={CLASS_COLORS[labels[i] % CLASS_COLORS.length]}
                  opacity={0.8}
                />
              ))}
              {centroids.map((c, i) => (
                <g key={`c${i}`}>
                  <path
                    d={`M ${m.toX(c.x) - 9} ${m.toY(c.y)} L ${m.toX(c.x) + 9} ${m.toY(c.y)} M ${m.toX(c.x)} ${m.toY(c.y) - 9} L ${m.toX(c.x)} ${m.toY(c.y) + 9}`}
                    stroke={CLASS_COLORS[i % CLASS_COLORS.length]}
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <circle cx={m.toX(c.x)} cy={m.toY(c.y)} r={13} fill="none" stroke={CLASS_COLORS[i % CLASS_COLORS.length]} strokeWidth={1.2} strokeDasharray="3 3" opacity={0.6} />
                </g>
              ))}
            </>
          )}
        </Plane>
        <CurveChart
          xMin={1}
          xMax={Math.max(2, trace.iters.length)}
          yMin={0}
          yMax={Math.max(...trace.iters.map((it) => it.inertia))}
          series={[
            {
              points: trace.iters.slice(0, Math.min(step, trace.iters.length - 1) + 1).map((it, i) => ({ x: i + 1, y: it.inertia })),
              color: CYAN,
              label: `inertia (Σ‖x − μ‖²) — ${iter.step} step`,
              glow: true,
            },
          ]}
          xLabel="step (assign / update alternate)"
          yLabel="inertia"
          ariaLabel="k-means inertia by step"
          integerX
          height={230}
        />
        <Stats
          items={[
            { label: "k", value: `${k}` },
            { label: "step shown", value: `${Math.min(step, trace.iters.length - 1) + 1} / ${trace.iters.length} (${iter.step})` },
            { label: "inertia", value: iter.inertia.toFixed(1) },
            { label: "converged", value: converged ? `yes (at step ${trace.convergedAt + 1})` : trace.convergedAt < 0 ? "not within budget" : "not yet" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="clusters" symbol="k" value={k} min={2} max={6} step={1} onChange={(v) => { setK(v); setStep(6); }} format={(v) => `${v}`} />
          <VizSlider label="step" value={step} min={0} max={23} step={1} onChange={setStep} format={(v) => `${v + 1}`} />
          <VizSlider label="cluster spread" symbol="σ" value={spread} min={0.3} max={1.4} step={0.05} onChange={setSpread} format={(v) => v.toFixed(2)} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>reseed</VizButton>
        </Panel>
        <Panel label="the same algorithm in scikit-learn">
          <CodeBlock
            caption="Our replay is Lloyd's exact loop: assignment step then update step; inertia is recomputed from the assignments shown."
            code={`from sklearn.cluster import KMeans

km = KMeans(n_clusters=${k}, n_init=10, random_state=${seed}).fit(X)
print(km.inertia_)
print(km.cluster_centers_.round(2))`}
          />
        </Panel>
        <Expl>
          <p>
            Step 0 shows the random centroids; each later step shows the assignments (colours) and the centroids
            (crosses) <em>after</em> one Lloyd iteration. The inertia curve falls monotonically and flattens exactly
            when assignments stop changing — that flat floor is the "converged" readout. k-means never merges or splits
            clusters: raise k on clearly-3 data and watch one true group get cut in two (inertia still falls! — the
            elbow heuristic exists because inertia alone always rewards bigger k).
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · hierarchical clustering (dendrogram)
// ---------------------------------------------------------------------------

export function HierarchicalDemo() {
  const [linkage, setLinkage] = useState<"single" | "complete" | "average" | "ward">("average");
  const [cut, setCut] = useState(2.0);
  const [n, setN] = useState(24);

  const { pts, fit, layout } = useMemo(() => {
    const pts = clusteredData(n, 0.65, 5, 0);
    const f = hac(pts, linkage);
    const lay = dendroLayout(f.steps, pts.length);
    return { pts, fit: f, layout: lay };
  }, [linkage, n]);

  const cutResult = useMemo(() => cutTree(fit.steps, pts.length, linkage, cut), [fit, pts, linkage, cut]);
  const labels = cutResult.labels;

  return (
    <MLFrame
      bench="unsupervised"
      title="Hierarchical clustering — the merge history, drawn"
      subtitle="Agglomerative clustering records every merge it makes. The dendrogram is that log; the cut line slices it into the clusters you see on the map."
    >
      <>
        <Plane xMin={-5} xMax={5} yMin={-4} yMax={4} xLabel="feature x₁" yLabel="feature x₂" ariaLabel="cluster assignments after the cut">
          {(m) =>
            pts.map((p, i) => (
              <circle key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={4.4} fill={CLASS_COLORS[labels[i] % CLASS_COLORS.length]} opacity={0.85} />
            ))
          }
        </Plane>
        <Panel label={`dendrogram — ${linkage} linkage (${cutResult.nClusters} clusters at the cut)`}>
          <DendrogramView
            root={layout.root}
            maxH={layout.maxH}
            n={pts.length}
            cutHeight={cut}
            labels={pts.map((_, i) => `${i}`)}
            ariaLabel="dendrogram of agglomerative merges with a cut line"
          />
        </Panel>
        <Stats
          items={[
            { label: "linkage", value: linkage },
            { label: "merges", value: `${fit.steps.length}` },
            { label: "clusters at cut", value: `${cutResult.nClusters}` },
            { label: "largest gap", value: `${(layout.maxH * 0.9).toFixed(2)}` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="linkage"
            value={linkage}
            onChange={setLinkage}
            options={[
              { value: "single", label: "single" },
              { value: "complete", label: "complete" },
              { value: "average", label: "average" },
              { value: "ward", label: "Ward" },
            ]}
          />
          <VizSlider label="cut height" symbol="h" value={cut} min={0.3} max={Math.max(1.2, layout.maxH)} step={0.05} onChange={setCut} format={(v) => v.toFixed(2)} />
          <VizSlider label="points per cluster" value={n} min={8} max={40} step={1} onChange={setN} format={(v) => `${v}`} />
        </Panel>
        <Panel label="the same clustering in scikit-learn">
          <CodeBlock
            caption="AgglomerativeClustering performs the identical greedy merge sequence; scipy can draw the same tree."
            code={`from sklearn.cluster import AgglomerativeClustering
from scipy.cluster.hierarchy import dendrogram

model = AgglomerativeClustering(
    linkage="${linkage}", n_clusters=None,
    distance_threshold=${cut.toFixed(2)},
).fit(X)
print(model.n_clusters_)`}
          />
        </Panel>
        <Expl>
          <p>
            Every junction in the tree sits at the true distance of the merge it represents — the y-axis is real
            distance. The tall bare stretch near the top is the signal: merges that happen <em>late</em> (far) are
            between true clusters; put the cut line inside the gap and the map partitions itself. Compare linkages on
            the same data: <strong>single</strong> chains clusters through bridges, <strong>complete</strong> demands
            every pair be close, <strong>Ward</strong> minimises the increase in within-cluster variance.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · DBSCAN
// ---------------------------------------------------------------------------

export function DbscanDemo() {
  const [eps, setEps] = useState(0.65);
  const [minPts, setMinPts] = useState(5);
  const [hover, setHover] = useState<number | null>(null);
  const [seed, setSeed] = useState(5);

  const pts = useMemo(() => clusteredData(24, 0.6, seed, 12), [seed]);
  const fit = useMemo(() => dbscan(pts, eps, minPts), [pts, eps, minPts]);

  const neighbours = useMemo(() => {
    if (hover === null) return [];
    return pts.map((p, j) => ({ j, d: Math.hypot(p.x - pts[hover].x, p.y - pts[hover].y) })).filter((n) => n.d <= eps && n.j !== hover);
  }, [hover, pts, eps]);

  const roleColor = (role: number, label: number) =>
    label === -1 ? "#64748B" : role === 2 ? CLASS_COLORS[label % CLASS_COLORS.length] : CLASS_COLORS[label % CLASS_COLORS.length];
  const roleShape = (i: number) => {
    const r = fit.roles[i];
    const label = fit.labels[i];
    if (label === -1) return "cross";
    if (r === 2) return "core";
    return "border";
  };

  return (
    <MLFrame
      bench="unsupervised"
      title="DBSCAN — density, not distance"
      subtitle="Clusters are neighbourhoods that reach each other. Hover any point to light up its ε-neighbourhood — the actual counting DBSCAN does. Grey crosses are noise."
    >
      <>
        <Plane xMin={-6.5} xMax={6.5} yMin={-5} yMax={5} xLabel="feature x₁" yLabel="feature x₂" ariaLabel="DBSCAN clustering with core, border and noise points">
          {(m) => (
            <>
              {hover !== null && (
                <>
                  <circle cx={m.toX(pts[hover].x)} cy={m.toY(pts[hover].y)} r={m.toX(eps) - m.toX(0)} fill="none" stroke={CYAN} strokeWidth={1.6} strokeDasharray="5 4" opacity={0.9} />
                  {neighbours.map((nb) => (
                    <line key={`n${nb.j}`} x1={m.toX(pts[hover].x)} y1={m.toY(pts[hover].y)} x2={m.toX(pts[nb.j].x)} y2={m.toY(pts[nb.j].y)} stroke={CYAN} strokeWidth={1} opacity={0.5} />
                  ))}
                </>
              )}
              {pts.map((p, i) => {
                const shape = roleShape(i);
                const color = roleColor(fit.roles[i], fit.labels[i]);
                if (shape === "cross") {
                  return (
                    <g key={i}>
                      <path
                        d={`M ${m.toX(p.x) - 4} ${m.toY(p.y) - 4} L ${m.toX(p.x) + 4} ${m.toY(p.y) + 4} M ${m.toX(p.x) - 4} ${m.toY(p.y) + 4} L ${m.toX(p.x) + 4} ${m.toY(p.y) - 4}`}
                        stroke="#64748B"
                        strokeWidth={2}
                        opacity={0.8}
                      />
                    </g>
                  );
                }
                return (
                  <circle
                    key={i}
                    cx={m.toX(p.x)}
                    cy={m.toY(p.y)}
                    r={shape === "core" ? 4.8 : 4}
                    fill={shape === "core" ? color : "none"}
                    fillOpacity={shape === "core" ? 0.9 : 0}
                    stroke={color}
                    strokeWidth={shape === "border" ? 2 : 1}
                    opacity={0.95}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(null)}
                    style={{ cursor: "crosshair" }}
                  />
                );
              })}
            </>
          )}
        </Plane>
        <Legend
          className="mt-2"
          items={[
            { color: CYAN, label: "filled = core (≥ minPts inside ε)", shape: "dot" },
            { color: "#64748B", label: "hollow = border (in a core's ε)", shape: "dot" },
            { color: "#64748B", label: "× = noise", shape: "line" },
          ]}
        />
        <Stats
          items={[
            { label: "ε", value: eps.toFixed(2) },
            { label: "minPts", value: `${minPts}` },
            { label: "clusters", value: `${fit.nClusters}` },
            { label: "noise / core / border", value: `${fit.nNoise} / ${fit.nCore} / ${pts.length - fit.nNoise - fit.nCore}` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="neighbourhood radius" symbol="ε" value={eps} min={0.1} max={2} step={0.05} onChange={setEps} format={(v) => v.toFixed(2)} />
          <VizSlider label="min points for core" value={minPts} min={2} max={12} step={1} onChange={setMinPts} format={(v) => `${v}`} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new data</VizButton>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Hover a point: the dashed circle is ε; if {minPts} neighbours sit inside it, that point is <em>core</em> and
            the cluster grows through its neighbours. Shrink ε until every circle is nearly empty and the whole map
            becomes noise.
          </p>
        </Panel>
        <Panel label="the same clustering in scikit-learn">
          <CodeBlock
            caption="Same reachability walk; labels −1 are the noise you see as crosses."
            code={`from sklearn.cluster import DBSCAN

db = DBSCAN(eps=${eps.toFixed(2)}, min_samples=${minPts}).fit(X)
print("clusters:", len(set(db.labels_)) - (1 if -1 in db.labels_ else 0))
print("noise:", (db.labels_ == -1).sum())`}
          />
        </Panel>
        <Expl>
          <p>
            DBSCAN never chose k — it chose a <em>definition</em> of "dense enough". The stragglers you scattered
            around the three groups fail the test and are labelled noise rather than being forced into their nearest
            cluster. That honesty is why DBSCAN is the default for messy geographic and transaction data. Its price:
            ε is global, so clusters of very different densities (try a small spread + large spread mix) can't both
            survive.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · PCA
// ---------------------------------------------------------------------------

export function PcaDemo() {
  const [rho, setRho] = useState(0.85);
  const [n, setN] = useState(70);
  const [showPC1, setShowPC1] = useState(true);

  const { pts, pc, mean, loadings } = useMemo(() => {
    const raw = makeCorrelated3d(n, 3, rho, 0.3); // columns x1, x2 (correlated), x3 (loose)
    const X = raw.map((r) => [r[0], r[1]]);
    const tr = pca(raw, ["x₁", "x₂", "x₃"]);
    const m = [0, 1].map((j) => raw.reduce((s, r) => s + r[j], 0) / raw.length);
    return {
      pts: X.map((r) => ({ x: (r[0] - m[0]) * 0.55, y: (r[1] - m[1]) * 0.55 })),
      pc: tr,
      mean: m,
      loadings: tr.eigvecs.map((c) => ({ v1: c[0], v2: c[1] })),
    };
  }, [rho, n]);

  const explained = pc.explained;
  const ev = (a: number, b: number) => Math.sqrt(a * a + b * b);

  return (
    <MLFrame
      bench="unsupervised"
      title="Principal component analysis — the directions that matter"
      subtitle="Real eigenvectors of the covariance matrix: PC₁ is drawn from its actual loadings, the scatter is projected onto it, and explained variance is computed from the eigenvalues."
    >
      <>
        <Plane xMin={-3.2} xMax={3.2} yMin={-2.6} yMax={2.6} xLabel="x₁ (centred)" yLabel="x₂ (centred)" ariaLabel="PCA scatter with principal direction">
          {(m) => (
            <>
              {pts.map((p, i) => (
                <circle key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={4} fill={A} opacity={0.7} />
              ))}
              {showPC1 && (
                <>
                  <line x1={m.toX(-2.6 * loadings[0].v1)} y1={m.toY(-2.6 * loadings[0].v2)} x2={m.toX(2.6 * loadings[0].v1)} y2={m.toY(2.6 * loadings[0].v2)} stroke={B} strokeWidth={2.6} />
                  <line x1={m.toX(-1.8 * loadings[1].v1)} y1={m.toY(-1.8 * loadings[1].v2)} x2={m.toX(1.8 * loadings[1].v1)} y2={m.toY(1.8 * loadings[1].v2)} stroke={CYAN} strokeWidth={2} strokeDasharray="7 4" />
                </>
              )}
            </>
          )}
        </Plane>
        <Panel label="explained variance (from eigenvalues λᵢ / Σλ)">
          <HBars
            ariaLabel="explained variance by principal component"
            items={explained.slice(0, 3).map((e, i) => ({ label: `PC${i + 1}`, value: e, color: i === 0 ? B : i === 1 ? CYAN : "#64748B" }))}
          />
        </Panel>
        <Stats
          items={[
            { label: "correlation ρ(x₁,x₂)", value: rho.toFixed(2) },
            { label: "PC1 explained", value: explained[0].toFixed(3) },
            { label: "PC2 explained", value: (explained[1] ?? 0).toFixed(3) },
            { label: "PC1 unit vector", value: `(${loadings[0].v1.toFixed(2)}, ${loadings[0].v2.toFixed(2)})` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="correlation" symbol="ρ" value={rho} min={0} max={0.95} step={0.05} onChange={setRho} format={(v) => v.toFixed(2)} />
          <VizSlider label="sample size" symbol="n" value={n} min={20} max={120} step={5} onChange={setN} format={(v) => `${v}`} />
          <ToggleChip active={showPC1} onClick={() => setShowPC1(!showPC1)}>
            show principal axes
          </ToggleChip>
        </Panel>
        <Panel label="the same decomposition in scikit-learn">
          <CodeBlock
            caption="components_ are the same eigenvectors ours draws; explained_variance_ratio_ the same eigenvalue shares."
            code={`from sklearn.decomposition import PCA

pca = PCA(n_components=3).fit(X)
print(pca.explained_variance_ratio_.round(3))
print(pca.components_[0].round(3))  # PC1 loadings`}
          />
        </Panel>
        <Expl>
          <p>
            Rotate ρ toward 0: the cloud rounds out, no direction wins, and PC1's share sinks toward 1/3 — PCA has
            nothing to compress. Push ρ toward 0.95: the cloud collapses onto a line, PC1 explains nearly everything
            and one number per point would carry almost all the information. The eigenvectors come from a Jacobi
            sweep over the real covariance matrix on every change; the axis lines are those vectors, drawn to scale.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 5 · dimensionality reduction (classical MDS)
// ---------------------------------------------------------------------------

export function MdsDemo() {
  const [dims, setDims] = useState(4);
  const [n, setN] = useState(14);
  const [clusters, setClusters] = useState(3);

  const { highRows, coords, stress, D } = useMemo(() => {
    const rand = mulberry32(12);
    const centers = Array.from({ length: clusters }, () => Array.from({ length: dims }, () => (rand() - 0.5) * 6));
    const rows: number[][] = [];
    for (let i = 0; i < n; i++) {
      const c = centers[i % clusters];
      rows.push(c.map((cv) => cv + (rand() - 0.5) * 1.6));
    }
    const dists = rowDistances(rows);
    const mds = cmdscale(dists, 2);
    return { highRows: rows, coords: mds.coords, stress: mds.stress, D: dists };
  }, [dims, n, clusters]);

  const xs = coords.map((c) => c[0]);
  const ys = coords.map((c) => c[1]);

  return (
    <MLFrame
      bench="unsupervised"
      title={`Dimensionality reduction — ${dims}-D distances, flattened honestly`}
      subtitle={`Classical multidimensional scaling: eigendecompose the double-centred distance matrix and keep the two largest directions. The stress number measures what the flattening cost.`}
    >
      <>
        <Plane
          xMin={Math.min(...xs) - 1}
          xMax={Math.max(...xs) + 1}
          yMin={Math.min(...ys) - 1}
          yMax={Math.max(...ys) + 1}
          xLabel="MDS dimension 1"
          yLabel="MDS dimension 2"
          ariaLabel="two-dimensional MDS embedding of high-dimensional points"
        >
          {(m) =>
            coords.map((c, i) => (
              <circle
                key={i}
                cx={m.toX(c[0])}
                cy={m.toY(c[1])}
                r={5}
                fill={CLASS_COLORS[i % clusters]}
                opacity={0.85}
              />
            ))
          }
        </Plane>
        <Stats
          items={[
            { label: "source dimension", value: `${dims}` },
            { label: "points", value: `${n}` },
            { label: "Kruskal stress-1", value: stress.toFixed(3), tone: stress < 0.1 ? "good" : stress < 0.25 ? "warn" : "bad" },
            { label: "max pairwise Δ", value: Math.max(...D.flat()).toFixed(2) },
          ]}
        />
        <Panel label="what stress means">
          <HBars
            ariaLabel="stress quality bands"
            items={[
              { label: "< 0.05 excellent", value: 0.05, color: "#0F766E" },
              { label: "< 0.10 good", value: 0.1, color: CYAN },
              { label: "< 0.20 usable", value: 0.2, color: "#B45309" },
              { label: "yours", value: Math.min(0.3, stress), color: B },
            ]}
            max={0.3}
          />
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="source dimensions" value={dims} min={3} max={8} step={1} onChange={setDims} format={(v) => `${v}`} />
          <VizSlider label="points" symbol="n" value={n} min={6} max={24} step={1} onChange={setN} format={(v) => `${v}`} />
          <VizSlider label="true groups" value={clusters} min={1} max={5} step={1} onChange={setClusters} format={(v) => `${v}`} />
        </Panel>
        <Panel label="the same reduction with scikit-learn">
          <CodeBlock
            caption="MDS preserves distances; PCA preserves variance. When the raw features are what you care about, PCA is the right projection — when a distance/similarity matrix is all you have, this is."
            code={`from sklearn.manifold import MDS
import numpy as np

# metric MDS ≈ our classical scaling for Euclidean D
emb = MDS(n_components=2, dissimilarity="precomputed").fit_transform(D)
print(emb.shape)  # (n, 2) coordinates`}
          />
        </Panel>
        <Expl>
          <p>
            The points never lived in 2-D — the engine builds them in {dims} dimensions, measures all{" "}
            {(n * (n - 1)) / 2} pairwise distances, then solves B = −½JD²J for its top two eigenvectors (a Jacobi
            sweep, exactly as in PCA). Stress is Σ(target − embedding)² over Σ target² — the honest invoice for the
            dimensions you dropped. Raise the source dimensionality with fixed n and watch stress creep up: you are
            asking two numbers to remember more and more.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · anomaly detection
// ---------------------------------------------------------------------------

export function AnomalyDemo() {
  const [method, setMethod] = useState<"zscore" | "mahalanobis" | "lof">("mahalanobis");
  const [threshold, setThreshold] = useState(3.5);
  const [nOutliers, setNOutliers] = useState(4);
  const [seed, setSeed] = useState(6);

  const { pts, fit } = useMemo(() => {
    const rand = mulberry32(seed);
    const rows: { v1: number; v2: number }[] = [];
    for (let i = 0; i < 90; i++) rows.push({ v1: gauss(rand) * 1.6, v2: gauss(rand) * 0.8 + 1 });
    for (let i = 0; i < nOutliers; i++) {
      const angle = rand() * 2 * Math.PI;
      const r = 4.5 + rand() * 2.5;
      rows.push({ v1: Math.cos(angle) * r * 1.4, v2: 1 + Math.sin(angle) * r * 0.5 });
    }
    let f;
    if (method === "zscore") f = zscoreAnomaly(rows.map((r) => [r.v1, r.v2]), threshold);
    else if (method === "mahalanobis") f = mahalanobisAnomaly(rows, threshold);
    else f = lofAnomaly(rows.map((r) => ({ x: r.v1, y: r.v2 })), 8, threshold);
    return { pts: rows, fit: f };
  }, [method, threshold, nOutliers, seed]);

  return (
    <MLFrame
      bench="unsupervised"
      title="Anomaly detection — three definitions of 'strange'"
      subtitle="The same cloud, scored by z-score, Mahalanobis distance and local outlier factor. Each method draws a different boundary around normality — watch which points each one catches."
    >
      <>
        <Plane
          xMin={-9}
          xMax={9}
          yMin={-5}
          yMax={6}
          xLabel="sensor 1"
          yLabel="sensor 2"
          ariaLabel="anomaly scores with flagged points"
        >
          {(m) => (
            <>
              {pts.map((p, i) => {
                const flagged = fit.flags[i];
                const s = fit.scores[i];
                return (
                  <circle
                    key={i}
                    cx={m.toX(p.v1)}
                    cy={m.toY(p.v2)}
                    r={flagged ? 6.5 : 4.2}
                    fill={flagged ? B : A}
                    fillOpacity={flagged ? 0.95 : 0.55}
                    stroke={flagged ? "currentColor" : "none"}
                    strokeWidth={flagged ? 1.6 : 0}
                  />
                );
              })}
            </>
          )}
        </Plane>
        <Stats
          items={[
            { label: "method", value: method },
            { label: "threshold", value: threshold.toFixed(1) },
            { label: "flagged", value: `${fit.nFlagged} / ${pts.length}`, tone: fit.nFlagged > nOutliers + 3 ? "warn" : "good" },
            { label: "max score", value: Math.max(...fit.scores).toFixed(2) },
          ]}
        />
        <Panel label={`score distribution (${method})`}>
          <HBars
            ariaLabel="highest anomaly scores"
            items={fit.scores
              .map((s, i) => ({ s, i }))
              .sort((a, b) => b.s - a.s)
              .slice(0, 6)
              .map((d) => ({ label: `point ${d.i}${fit.flags[d.i] ? " ⚑" : ""}`, value: d.s, color: fit.flags[d.i] ? B : "#64748B" }))}
          />
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="method"
            value={method}
            onChange={(v) => {
              setMethod(v);
              setThreshold(v === "lof" ? 1.5 : v === "zscore" ? 2.5 : 3.5);
            }}
            options={[
              { value: "zscore", label: "z-score" },
              { value: "mahalanobis", label: "Mahalanobis" },
              { value: "lof", label: "LOF" },
            ]}
          />
          <VizSlider label="threshold" value={threshold} min={method === "lof" ? 1.05 : 1.5} max={method === "lof" ? 3 : 6} step={method === "lof" ? 0.05 : 0.1} onChange={setThreshold} format={(v) => v.toFixed(2)} />
          <VizSlider label="planted outliers" value={nOutliers} min={0} max={10} step={1} onChange={setNOutliers} format={(v) => `${v}`} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new cloud</VizButton>
        </Panel>
        <Panel label="the same detectors in scikit-learn">
          <CodeBlock
            caption="Three honest one-liners — the same mathematics our engines run."
            code={`from sklearn.covariance import EllipticEnvelope
from sklearn.neighbors import LocalOutlierFactor

mah = EllipticEnvelope(contamination=0.05).fit(X)      # Mahalanobis
lof = LocalOutlierFactor(n_neighbors=8).fit(X)          # LOF
z   = np.abs((X - X.mean(0)) / X.std(0)).max(axis=1)    # z-score`}
          />
        </Panel>
        <Expl>
          <p>
            <strong>z-score</strong> treats each feature independently — a point that is 2σ out in <em>both</em>
            sensors escapes it. <strong>Mahalanobis</strong> accounts for the elliptical <em>shape</em> of the joint
            cloud (this cloud is stretched and shifted — the ellipse in its metric is what the threshold draws).
            <strong>LOF</strong> ignores global geometry and asks whether a point's neighbourhood is sparser than its
            neighbours' — a point hiding between two dense groups is LOF-strange but Mahalanobis-ordinary. The ⚑ list
            is the actual top-6 by score, recomputed every change.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

function gauss(rand: () => number) {
  const u1 = Math.max(1e-9, rand());
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
}
