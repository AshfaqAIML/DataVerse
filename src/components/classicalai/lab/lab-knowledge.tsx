"use client";

/**
 * LAB 6 — Knowledge Representation Lab: four instruments, four genuine
 * engines. Nothing here is a static diagram.
 *
 * 1. Semantic network: the classic animal taxonomy with labelled directed
 *    edges. Property inheritance is a REAL graph walk — every hop up the
 *    is-a chain is a step, local negations (the penguin that cannot fly)
 *    block inheritance, and exhausting the chain answers "no".
 * 2. Frames: a frame system with slots, defaults and ako (a-kind-of) links.
 *    Slot lookup walks the hierarchy with override semantics; the trace
 *    names exactly which frame answered.
 * 3. Ontology: a class tree with subsumption testing and property
 *    derivation — every inherited property carries its derivation chain.
 * 4. Knowledge graph: subject-predicate-object triples with a genuine
 *    query engine: predicate filtering, one-hop neighbourhood expansion,
 *    and degree counts, all computed live.
 */
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Canvas,
  Chip,
  ChipRow,
  ExecutionControls,
  Insights,
  LabFrame,
  Panel,
  Pseudocode,
  Stat,
  StepNarration,
  useStepper,
} from "./framework";

/* ============================================================ the engines */

/* ------------------------------------------------- 1. semantic network */

export interface SNNode {
  id: string;
  label: string;
  kind: "concept" | "property";
  x: number;
  y: number;
}

export interface SNEdge {
  from: string;
  to: string;
  rel: "is-a" | "has" | "can" | "lives";
  neg?: boolean;
}

export const SEMNET_NODES: SNNode[] = [
  { id: "Animal", label: "Animal", kind: "concept", x: 50, y: 14 },
  { id: "Bird", label: "Bird", kind: "concept", x: 26, y: 38 },
  { id: "Fish", label: "Fish", kind: "concept", x: 76, y: 40 },
  { id: "Canary", label: "Canary", kind: "concept", x: 8, y: 68 },
  { id: "Penguin", label: "Penguin", kind: "concept", x: 38, y: 70 },
  { id: "Shark", label: "Shark", kind: "concept", x: 76, y: 70 },
  { id: "Skin", label: "Skin", kind: "property", x: 38, y: 4 },
  { id: "Breathes", label: "Breathes", kind: "property", x: 63, y: 4 },
  { id: "Feathers", label: "Feathers", kind: "property", x: 6, y: 28 },
  { id: "Wings", label: "Wings", kind: "property", x: 17, y: 16 },
  { id: "Fly", label: "Fly", kind: "property", x: 5, y: 52 },
  { id: "Fins", label: "Fins", kind: "property", x: 92, y: 28 },
  { id: "Swim", label: "Swim", kind: "property", x: 92, y: 55 },
  { id: "Sing", label: "Sing", kind: "property", x: 3, y: 82 },
  { id: "Yellow", label: "Yellow", kind: "property", x: 20, y: 88 },
];

/** where each edge's label sits along its curve (0 = start, 1 = end) */
const LABEL_T = [0.32, 0.68, 0.5, 0.38, 0.62, 0.28, 0.72, 0.34, 0.66, 0.58, 0.3, 0.7, 0.26, 0.74, 0.42, 0.6];

export const SEMNET_EDGES: SNEdge[] = [
  { from: "Canary", to: "Bird", rel: "is-a" },
  { from: "Penguin", to: "Bird", rel: "is-a" },
  { from: "Bird", to: "Animal", rel: "is-a" },
  { from: "Shark", to: "Fish", rel: "is-a" },
  { from: "Fish", to: "Animal", rel: "is-a" },
  { from: "Animal", to: "Skin", rel: "has" },
  { from: "Animal", to: "Breathes", rel: "can" },
  { from: "Bird", to: "Feathers", rel: "has" },
  { from: "Bird", to: "Wings", rel: "has" },
  { from: "Bird", to: "Fly", rel: "can" },
  { from: "Fish", to: "Fins", rel: "has" },
  { from: "Fish", to: "Swim", rel: "can" },
  { from: "Canary", to: "Sing", rel: "can" },
  { from: "Canary", to: "Yellow", rel: "has" },
  { from: "Penguin", to: "Swim", rel: "can" },
  { from: "Penguin", to: "Fly", rel: "can", neg: true },
];

export interface SNQuery {
  id: string;
  label: string;
  concept: string;
  rel: "has" | "can";
  property: string;
}

export const SN_QUERIES: SNQuery[] = [
  { id: "q1", label: "Canary has Feathers?", concept: "Canary", rel: "has", property: "Feathers" },
  { id: "q2", label: "Canary has Skin?", concept: "Canary", rel: "has", property: "Skin" },
  { id: "q3", label: "Penguin can Fly?", concept: "Penguin", rel: "can", property: "Fly" },
  { id: "q4", label: "Shark has Skin?", concept: "Shark", rel: "has", property: "Skin" },
  { id: "q5", label: "Penguin can Swim?", concept: "Penguin", rel: "can", property: "Swim" },
  { id: "q6", label: "Shark can Sing?", concept: "Shark", rel: "can", property: "Sing" },
];

export interface SNStep {
  note: string;
  line: number;
  phase: string;
  visiting: string;
  visited: string[];
  /** the edge being traversed, when hopping up the is-a chain */
  hop?: [string, string];
  /** a matching (or negated) local edge, when one is found */
  match?: { edge: SNEdge; answered: boolean };
  answer?: boolean;
  done?: boolean;
}

/** The genuine inheritance walk: look for the property locally, follow the
 *  single is-a parent upward, stop at the first local statement (positive or
 *  negative), and answer "no" when the chain is exhausted. */
export function runInheritance(query: SNQuery): { steps: SNStep[]; answer: boolean; chain: string[] } {
  const steps: SNStep[] = [];
  const chain: string[] = [];
  let current = query.concept;
  let answer = false;

  const snap = (note: string, line: number, phase: string, extra?: Partial<SNStep>) =>
    steps.push({ note, line, phase, visiting: current, visited: [...chain], ...extra });

  snap(
    `Ask: does ${query.concept} ${query.rel === "has" ? "have" : ""}${query.rel === "can" ? "" : ""} ${query.property}? The walk starts at ${query.concept} and will only ever follow is-a links upward — inheritance never goes down.`,
    0,
    "ask"
  );

  let guard = 0;
  while (guard++ < 10) {
    chain.push(current);
    const localEdges = SEMNET_EDGES.filter((e) => e.from === current && e.to === query.property);
    const positive = localEdges.find((e) => !e.neg);
    const negative = localEdges.find((e) => e.neg);
    if (positive) {
      answer = true;
      snap(
        `${current} states ${query.rel === "has" ? "has" : "can"} ${query.property} locally — the first frame on the chain that says anything wins. Answer: YES.`,
        1,
        "found",
        { match: { edge: positive, answered: true }, answer: true, done: true }
      );
      break;
    }
    if (negative) {
      answer = false;
      snap(
        `${current} states it CANNOT ${query.property} (a locally negated edge) — exceptions block inheritance, so the walk never reaches the class above. Answer: NO.`,
        2,
        "exception",
        { match: { edge: negative, answered: false }, answer: false, done: true }
      );
      break;
    }
    const parent = SEMNET_EDGES.find((e) => e.from === current && e.rel === "is-a")?.to;
    if (!parent) {
      answer = false;
      snap(
        `${current} has no is-a parent and says nothing about ${query.property} — the chain is exhausted. With no statement anywhere above, the closed-world answer is NO (unknown means no).`,
        3,
        "exhausted",
        { answer: false, done: true }
      );
      break;
    }
    snap(
      `${current} says nothing about ${query.property} — follow its is-a edge up to ${parent} and ask again there.`,
      4,
      "hop",
      { hop: [current, parent] }
    );
    current = parent;
  }

  return { steps, answer, chain };
}

/* ----------------------------------------------------------- 2. frames */

export interface FrameSlot {
  value: string;
  /** true when the value is inherited from an ancestor frame (computed) */
  inheritedFrom?: string;
}

export interface Frame {
  id: string;
  label: string;
  ako?: string;
  slots: Record<string, string>;
  /** slots whose value differs from what the ancestor chain would give */
  overridden?: string[];
  x: number;
  y: number;
}

export const FRAMES: Frame[] = [
  {
    id: "Vehicle",
    label: "Vehicle",
    x: 50,
    y: 10,
    slots: { wheels: "4", engine: "combustion", carries: "cargo/people" },
  },
  {
    id: "Car",
    label: "Car",
    ako: "Vehicle",
    x: 26,
    y: 40,
    slots: { doors: "4", fuel: "petrol" },
  },
  {
    id: "SportsCar",
    label: "SportsCar",
    ako: "Car",
    x: 8,
    y: 72,
    slots: { engine: "V8 turbo", topSpeed: "290 km/h", doors: "2" },
    overridden: ["engine", "doors"],
  },
  {
    id: "ElectricCar",
    label: "ElectricCar",
    ako: "Car",
    x: 38,
    y: 72,
    slots: { engine: "electric", fuel: "battery" },
    overridden: ["engine", "fuel"],
  },
  {
    id: "myTesla",
    label: "my-tesla",
    ako: "ElectricCar",
    x: 68,
    y: 72,
    slots: { topSpeed: "261 km/h", range: "560 km" },
  },
];

export interface FrameStep {
  note: string;
  line: number;
  phase: string;
  frame: string;
  path: string[];
  found?: { slot: string; value: string; frame: string };
  done?: boolean;
}

/** Frame slot lookup with override semantics: own slots first, then the ako
 *  chain. The trace names the frame that answered. */
export function runFrameLookup(frameId: string, slot: string): { steps: FrameStep[]; value: string | null; source: string | null; path: string[] } {
  const steps: FrameStep[] = [];
  const path: string[] = [];
  let current: string | undefined = frameId;
  let value: string | null = null;
  let source: string | null = null;

  const snap = (note: string, line: number, phase: string, extra?: Partial<FrameStep>) =>
    steps.push({ note, line, phase, frame: current ?? "", path: [...path], ...extra });

  snap(`Ask: what is the ${slot} of ${frameId}? Frame lookup checks the frame's own slots first, then walks the ako chain.`, 0, "ask");

  let guard = 0;
  while (current && guard++ < 10) {
    path.push(current);
    const frame = FRAMES.find((f) => f.id === current);
    if (!frame) break;
    if (frame.slots[slot] !== undefined) {
      value = frame.slots[slot];
      source = current;
      const overridden = frame.overridden?.includes(slot);
      snap(
        `${current} has its own ${slot} = "${value}"${overridden ? " — an OVERRIDE: an ancestor would have answered differently, and the closest frame always wins" : ""}. Answer found.`,
        1,
        "found",
        { found: { slot, value, frame: current }, done: true }
      );
      break;
    }
    if (!frame.ako) {
      snap(`${current} has no ako link and no ${slot} slot — the lookup fails; this frame system simply does not know.`, 2, "exhausted", { done: true });
      break;
    }
    snap(`${current} has no ${slot} of its own — follow its ako link to ${frame.ako} (a-kind-of) and look there.`, 3, "hop");
    current = frame.ako;
  }

  return { steps, value, source, path };
}

/* --------------------------------------------------------- 3. ontology */

export interface Cls {
  id: string;
  label: string;
  parent?: string;
  properties: string[];
  x: number;
  y: number;
}

export const ONTOLOGY: Cls[] = [
  { id: "Thing", label: "Thing", x: 50, y: 8, properties: ["has identity"] },
  { id: "Living", label: "Living", parent: "Thing", x: 28, y: 26, properties: ["made of cells"] },
  { id: "Artifact", label: "Artifact", parent: "Thing", x: 72, y: 26, properties: ["made by humans"] },
  { id: "Animal", label: "Animal", parent: "Living", x: 14, y: 44, properties: ["eats", "moves"] },
  { id: "Plant", label: "Plant", parent: "Living", x: 40, y: 44, properties: ["photosynthesises"] },
  { id: "Bird", label: "Bird", parent: "Animal", x: 7, y: 64, properties: ["lays eggs", "has feathers"] },
  { id: "Mammal", label: "Mammal", parent: "Animal", x: 27, y: 64, properties: ["has fur", "warm-blooded"] },
  { id: "Bat", label: "Bat", parent: "Mammal", x: 18, y: 86, properties: ["flies", "echolocates"] },
  { id: "Whale", label: "Whale", parent: "Mammal", x: 34, y: 86, properties: ["swims", "aquatic"] },
  { id: "Canary", label: "Canary", parent: "Bird", x: 3, y: 86, properties: ["sings"] },
  { id: "Penguin", label: "Penguin", parent: "Bird", x: 11, y: 86, properties: ["swims", "cannot fly"] },
  { id: "Machine", label: "Machine", parent: "Artifact", x: 62, y: 48, properties: ["has moving parts"] },
  { id: "Robot", label: "Robot", parent: "Machine", x: 58, y: 68, properties: ["senses", "acts autonomously"] },
  { id: "Car", label: "Car", parent: "Machine", x: 76, y: 68, properties: ["rolls", "carries passengers"] },
];

export function ancestorsOf(cls: string): string[] {
  const out: string[] = [];
  let cur = ONTOLOGY.find((c) => c.id === cls);
  while (cur?.parent) {
    out.push(cur.parent);
    cur = ONTOLOGY.find((c) => c.id === cur!.parent);
  }
  return out;
}

export function isSubsumed(sub: string, sup: string): boolean {
  return sub === sup || ancestorsOf(sub).includes(sup);
}

export function propertiesOf(cls: string): Array<{ prop: string; from: string; own: boolean }> {
  const chain = [cls, ...ancestorsOf(cls)];
  const out: Array<{ prop: string; from: string; own: boolean }> = [];
  for (const c of chain) {
    const node = ONTOLOGY.find((x) => x.id === c);
    if (!node) continue;
    for (const p of node.properties) {
      if (!out.some((o) => o.prop === p)) out.push({ prop: p, from: c, own: c === cls });
    }
  }
  return out;
}

/* --------------------------------------------------- 4. knowledge graph */

export interface Triple {
  s: string;
  p: string;
  o: string;
}

export interface KGEntity {
  id: string;
  label: string;
  kind: "person" | "film" | "studio" | "year";
  x: number;
  y: number;
}

export const KG_ENTITIES: KGEntity[] = [
  { id: "ridley", label: "Ridley Scott", kind: "person", x: 15, y: 30 },
  { id: "sigourney", label: "Sigourney Weaver", kind: "person", x: 30, y: 12 },
  { id: "james", label: "James Cameron", kind: "person", x: 50, y: 12 },
  { id: "alien", label: "Alien", kind: "film", x: 25, y: 48 },
  { id: "aliens", label: "Aliens", kind: "film", x: 47, y: 48 },
  { id: "avatar", label: "Avatar", kind: "film", x: 70, y: 48 },
  { id: "fox", label: "20th Century Fox", kind: "studio", x: 68, y: 14 },
  { id: "y1979", label: "1979", kind: "year", x: 12, y: 68 },
  { id: "y1986", label: "1986", kind: "year", x: 40, y: 80 },
  { id: "y2009", label: "2009", kind: "year", x: 72, y: 78 },
  { id: "sci-fi", label: "Science Fiction", kind: "year", x: 92, y: 30 },
];

export const KG_TRIPLES: Triple[] = [
  { s: "ridley", p: "directed", o: "alien" },
  { s: "sigourney", p: "starred in", o: "alien" },
  { s: "james", p: "starred in", o: "alien" },
  { s: "fox", p: "produced", o: "alien" },
  { s: "alien", p: "released", o: "y1979" },
  { s: "james", p: "directed", o: "aliens" },
  { s: "sigourney", p: "starred in", o: "aliens" },
  { s: "fox", p: "produced", o: "aliens" },
  { s: "aliens", p: "released", o: "y1986" },
  { s: "james", p: "directed", o: "avatar" },
  { s: "sigourney", p: "starred in", o: "avatar" },
  { s: "fox", p: "produced", o: "avatar" },
  { s: "avatar", p: "released", o: "y2009" },
  { s: "alien", p: "genre", o: "sci-fi" },
  { s: "aliens", p: "genre", o: "sci-fi" },
  { s: "avatar", p: "genre", o: "sci-fi" },
];

/* ============================================================== the lab */

type Mode = "semantic" | "frames" | "ontology" | "graph";

export function KnowledgeLab() {
  const [mode, setMode] = useState<Mode>("semantic");

  return (
    <LabFrame
      kicker="Laboratory 06 · knowledge representation"
      title="Knowledge Representation Lab"
      description="Four ways to make knowledge computable, each with its own engine: a semantic network whose property inheritance is a genuine graph walk (exceptions included), a frame system with slots, defaults and overrides, an ontology with subsumption testing and property derivation, and a knowledge graph queried over subject-predicate-object triples."
      aside={
        <>
          <Panel title="Representation">
            <ChipRow>
              <Chip active={mode === "semantic"} onClick={() => setMode("semantic")} hue="var(--dv-viz-3)">Semantic network</Chip>
              <Chip active={mode === "frames"} onClick={() => setMode("frames")} hue="var(--dv-viz-3)">Frames</Chip>
              <Chip active={mode === "ontology"} onClick={() => setMode("ontology")} hue="var(--dv-viz-3)">Ontology</Chip>
              <Chip active={mode === "graph"} onClick={() => setMode("graph")} hue="var(--dv-viz-3)">Knowledge graph</Chip>
            </ChipRow>
            <p className="t-caption mt-2">
              {mode === "semantic" && "Nodes are concepts and properties; labelled directed edges are the facts. Queries walk the is-a chain — the classic pre-ontology representation."}
              {mode === "frames" && "A frame is a record with slots. Frames link upward by ako (a-kind-of); slot values default to the ancestor's answer unless overridden."}
              {mode === "ontology" && "Classes in a strict is-a tree. Subsumption (⊑) and property inheritance are computed by walking ancestors — the logic under description logics and the Semantic Web."}
              {mode === "graph" && "Every fact is a triple: subject → predicate → object. The query engine filters predicates and expands one-hop neighbourhoods, live."}
            </p>
          </Panel>
        </>
      }
    >
      {mode === "semantic" && <SemanticNetwork />}
      {mode === "frames" && <FrameSystem />}
      {mode === "ontology" && <OntologyView />}
      {mode === "graph" && <KnowledgeGraph />}
    </LabFrame>
  );
}

/* ------------------------------------------------- semantic network mode */

function SemanticNetwork() {
  const [queryId, setQueryId] = useState("q1");
  const query = SN_QUERIES.find((q) => q.id === queryId)!;
  const run = useMemo(() => runInheritance(query), [query]);
  const stepper = useStepper(run.steps);
  const step = stepper.step;

  const W = 640;
  const H = 420;
  const px = (x: number) => 40 + (x / 100) * (W - 80);
  const py = (y: number) => 46 + (y / 100) * (H - 92);

  const nodeById = useMemo(() => Object.fromEntries(SEMNET_NODES.map((n) => [n.id, n])), []);
  const hotEdge = (e: SNEdge) => {
    if (step.hop) return e.from === step.hop[0] && e.to === step.hop[1];
    if (step.match) return e.from === step.match.edge.from && e.to === step.match.edge.to;
    return false;
  };
  const inPath = (id: string) => step.visited.includes(id) || step.visiting === id;

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Semantic network with is-a, has and can edges">
          <defs>
            <marker id="sn-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-border-strong)" />
            </marker>
            <marker id="sn-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
            </marker>
            <marker id="sn-arrow-danger" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-danger-text)" />
            </marker>
          </defs>
          {SEMNET_EDGES.map((e, i) => {
            const a = nodeById[e.from];
            const b = nodeById[e.to];
            if (!a || !b) return null;
            const x1 = px(a.x);
            const y1 = py(a.y);
            const x2 = px(b.x);
            const y2 = py(b.y);
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            // alternate the curve side edge-by-edge so converging edges part ways
            const side = i % 2 === 0 ? 1 : -1;
            const bend = 15 + (i % 4) * 11;
            const ox = (-dy / len) * bend * side;
            const oy = (dx / len) * bend * side;
            // label position: a point ON the curve at a per-edge parameter t,
            // so converging edges carry their labels to different spots
            const t = LABEL_T[i % LABEL_T.length];
            const lx = (1 - t) * (1 - t) * x1 + 2 * t * (1 - t) * (mx + ox) + t * t * x2;
            const ly = (1 - t) * (1 - t) * y1 + 2 * t * (1 - t) * (my + oy) + t * t * y2;
            const hot = hotEdge(e);
            const neg = e.neg === true;
            return (
              <g key={i}>
                <path
                  d={`M ${x1} ${y1} Q ${mx + ox} ${my + oy} ${x2} ${y2}`}
                  fill="none"
                  stroke={hot ? "var(--dv-gold-400)" : neg ? "var(--dv-danger-text)" : e.rel === "is-a" ? "var(--dv-primary)" : "var(--dv-border-strong)"}
                  strokeWidth={hot ? 2.8 : e.rel === "is-a" ? 1.8 : 1.3}
                  strokeDasharray={neg ? "4 3" : undefined}
                  markerEnd={hot ? "url(#sn-arrow-hot)" : neg ? "url(#sn-arrow-danger)" : "url(#sn-arrow)"}
                  opacity={hot ? 1 : 0.8}
                  style={{ transition: "stroke 160ms, stroke-width 160ms" }}
                />
                <text
                  x={lx + (i % 2 === 0 ? -5 : 5)}
                  y={ly + (i % 3 === 0 ? 4 : -4)}
                  textAnchor="middle"
                  fontSize="9"
                  className={cn("font-mono", hot ? "fill-[var(--dv-gold-400)] font-semibold" : neg ? "fill-[var(--dv-danger-text)] font-semibold" : "fill-[var(--dv-ink-3)]")}
                  pointerEvents="none"
                >
                  {e.neg ? "cannot" : e.rel}
                </text>
              </g>
            );
          })}
          {SEMNET_NODES.map((n) => {
            const on = inPath(n.id);
            const isVisiting = step.visiting === n.id;
            const isQuery = n.id === query.concept;
            return (
              <g key={n.id}>
                {isVisiting && <circle cx={px(n.x)} cy={py(n.y)} r={30} fill="none" stroke="var(--dv-gold-400)" strokeWidth="2" className="dv-pulse" />}
                <ellipse
                  cx={px(n.x)}
                  cy={py(n.y)}
                  rx={n.kind === "concept" ? 34 : 26}
                  ry={16}
                  fill={n.kind === "concept" ? (on ? "color-mix(in srgb, var(--dv-viz-3) 18%, var(--dv-surface))" : "var(--dv-surface)") : on ? "color-mix(in srgb, var(--dv-gold-400) 15%, var(--dv-surface))" : "var(--dv-surface-inset)"}
                  stroke={isQuery ? "var(--dv-primary)" : on ? "var(--dv-gold-400)" : n.kind === "concept" ? "var(--dv-border-strong)" : "var(--dv-border)"}
                  strokeWidth={isQuery || on ? 2 : 1.3}
                  style={{ transition: "fill 200ms, stroke 200ms" }}
                />
                <text
                  x={px(n.x)}
                  y={py(n.y) + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  className="font-mono"
                  fill="var(--dv-ink)"
                  pointerEvents="none"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <div className="mb-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {SN_QUERIES.map((q) => (
                <Chip key={q.id} active={q.id === queryId} onClick={() => setQueryId(q.id)} hue="var(--dv-primary)">
                  {q.label}
                </Chip>
              ))}
            </div>
          </div>
          <ExecutionControls stepper={stepper} countLabel="step" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="hops so far" value={Math.max(0, step.visited.length - 1)} />
            <Stat label="visiting" value={step.visiting} />
            <Stat
              label="answer"
              value={step.answer === undefined ? "…" : step.answer ? "YES" : "NO"}
              tone={step.answer === undefined ? undefined : step.answer ? "var(--dv-success-text)" : "var(--dv-danger-text)"}
            />
          </div>
        </Panel>
        <Panel title="Inheritance, line by line">
          <Pseudocode
            lines={[
              { text: "function INHERIT(concept, property)", indent: 0 },
              { text: "current ← concept", indent: 1 },
              { text: "loop:", indent: 1 },
              { text: "if current states property locally: return it", indent: 2, tone: "key" },
              { text: "if current NEGATES property locally: return NO", indent: 2, tone: "key" },
              { text: "if current has no is-a parent: return NO   // exhausted", indent: 2 },
              { text: "current ← the is-a parent   // one hop up", indent: 2, tone: "key" },
            ]}
            active={step.line}
          />
        </Panel>
      </div>

      <Insights
        items={[
          `The answer came after ${run.chain.length} frame${run.chain.length === 1 ? "" : "s"}: ${run.chain.join(" → ")}. Inheritance is exactly this walk — the network stores facts once at the most general class that always has them, and every descendant reads them by climbing.`,
          `The penguin is the classic exception: it locally negates can Fly, so the walk never even reaches Bird. Without negation edges, semantic networks cannot express exceptions — one of the reasons frames and logic superseded them.`,
          `Ask “Shark can Sing?” to see the closed-world assumption at work: nothing anywhere states it, so the system answers NO — absence of a fact is treated as falsity, which is a choice, not a truth of the world.`,
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- frames mode */

const FRAME_SLOT_OPTIONS = ["wheels", "engine", "doors", "fuel", "topSpeed", "range", "carries"];

function FrameSystem() {
  const [frameId, setFrameId] = useState("myTesla");
  const [slot, setSlot] = useState("wheels");
  const run = useMemo(() => runFrameLookup(frameId, slot), [frameId, slot]);
  const stepper = useStepper(run.steps);
  const step = stepper.step;

  const W = 640;
  const H = 430;
  const px = (x: number) => 70 + (x / 100) * (W - 150);
  const py = (y: number) => 54 + (y / 100) * (H - 110);
  const frameById = useMemo(() => Object.fromEntries(FRAMES.map((f) => [f.id, f])), []);

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Frame system with ako links and slot tables">
          <defs>
            <marker id="fr-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-primary)" />
            </marker>
            <marker id="fr-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
            </marker>
          </defs>
          {FRAMES.filter((f) => f.ako).map((f) => {
            const parent = frameById[f.ako!];
            const hot = step.path.includes(f.id) && step.path.includes(parent.id);
            const x1 = px(f.x);
            const y1 = py(f.y) - 24;
            const x2 = px(parent.x);
            const y2 = py(parent.y) + 34;
            const mx = (x1 + x2) / 2;
            return (
              <g key={`${f.id}-ako`}>
                <path
                  d={`M ${x1} ${y1} C ${x1} ${y1 - 40}, ${x2} ${y2 + 40}, ${x2} ${y2}`}
                  fill="none"
                  stroke={hot ? "var(--dv-gold-400)" : "var(--dv-primary)"}
                  strokeWidth={hot ? 2.4 : 1.5}
                  markerEnd={hot ? "url(#fr-arrow-hot)" : "url(#fr-arrow)"}
                  opacity={hot ? 1 : 0.65}
                  style={{ transition: "stroke 160ms, stroke-width 160ms" }}
                />
                <text x={mx + 4} y={(y1 + y2) / 2} fontSize="9.5" className={cn("font-mono", hot ? "fill-[var(--dv-gold-400)] font-semibold" : "fill-[var(--dv-ink-3)]")} pointerEvents="none">
                  ako
                </text>
              </g>
            );
          })}
          {FRAMES.map((f) => {
            const on = step.path.includes(f.id);
            const isVisiting = step.frame === f.id && !step.done;
            const isFound = step.found?.frame === f.id;
            const slots = Object.entries(f.slots);
            const boxW = 132;
            const boxH = 32 + slots.length * 17 + 10;
            const x = px(f.x) - boxW / 2;
            const y = py(f.y) - boxH / 2;
            return (
              <g key={f.id}>
                {isVisiting && <rect x={x - 5} y={y - 5} width={boxW + 10} height={boxH + 10} rx={10} fill="none" stroke="var(--dv-gold-400)" strokeWidth="2" className="dv-pulse" />}
                <rect
                  x={x}
                  y={y}
                  width={boxW}
                  height={boxH}
                  rx={8}
                  fill={isFound ? "color-mix(in srgb, var(--dv-success-text) 12%, var(--dv-surface))" : on ? "color-mix(in srgb, var(--dv-gold-400) 12%, var(--dv-surface))" : "var(--dv-surface)"}
                  stroke={isFound ? "var(--dv-success-text)" : on ? "var(--dv-gold-400)" : f.id === frameId ? "var(--dv-primary)" : "var(--dv-border-strong)"}
                  strokeWidth={isFound || on || f.id === frameId ? 2 : 1.3}
                  style={{ transition: "fill 200ms, stroke 200ms" }}
                />
                <text x={x + boxW / 2} y={y + 15} textAnchor="middle" fontSize="9.5" className="font-mono font-bold" fill="var(--dv-ink)" pointerEvents="none">
                  {f.label}
                </text>
                <line x1={x + 8} y1={y + 24} x2={x + boxW - 8} y2={y + 24} stroke="var(--dv-border)" />
                {slots.map(([k, v], i) => {
                  const isSlot = k === slot;
                  const overridden = f.overridden?.includes(k);
                  return (
                    <g key={k}>
                      <text x={x + 9} y={y + 40 + i * 17} fontSize="8.5" className="font-mono" fill="var(--dv-ink-3)" pointerEvents="none">
                        {k}
                      </text>
                      <text
                        x={x + boxW - 9}
                        y={y + 40 + i * 17}
                        textAnchor="end"
                        fontSize="8.5"
                        className={cn("font-mono", overridden ? "font-bold" : "")}
                        fill={isSlot ? "var(--dv-gold-400)" : overridden ? "var(--dv-warning-text)" : "var(--dv-ink-2)"}
                        pointerEvents="none"
                      >
                        {v}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <p className="dv-kicker mb-1.5">query · frame + slot</p>
          <div className="flex flex-wrap gap-1.5">
            {FRAMES.map((f) => (
              <Chip key={f.id} active={frameId === f.id} onClick={() => setFrameId(f.id)} hue="var(--dv-primary)">
                {f.id}
              </Chip>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {FRAME_SLOT_OPTIONS.map((s) => (
              <Chip key={s} active={slot === s} onClick={() => setSlot(s)} hue="var(--dv-viz-3)">
                {s}
              </Chip>
            ))}
          </div>
          <div className="mt-3">
            <ExecutionControls stepper={stepper} countLabel="step" />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="frames visited" value={step.path.length} />
            <Stat label="visiting" value={step.frame} />
            <Stat
              label={`${slot} =`}
              value={step.found ? step.found.value : run.value ?? "unknown"}
              tone={step.found ? "var(--dv-success-text)" : run.value ? undefined : "var(--dv-danger-text)"}
            />
          </div>
        </Panel>
        <Panel title="Frame lookup, line by line">
          <Pseudocode
            lines={[
              { text: "function LOOKUP(frame, slot)", indent: 0 },
              { text: "if frame.slots has slot: return it   // own wins", indent: 1, tone: "key" },
              { text: "if frame has no ako: return UNKNOWN", indent: 1 },
              { text: "return LOOKUP(frame.ako, slot)   // recurse up", indent: 1, tone: "key" },
            ]}
            active={step.line}
          />
          <p className="t-caption mt-2">The closest frame that defines a slot wins — that single rule gives frames defaults, inheritance and overrides at once.</p>
        </Panel>
      </div>

      <Insights
        items={[
          run.source
            ? `The ${slot} of ${frameId} is "${run.value}" — answered by ${run.source}${run.source !== frameId ? " via the ako chain" : " itself"}.`
            : `No frame on the chain defines ${slot} — the honest answer is UNKNOWN, not a made-up default.`,
          `Look up the engine of my-tesla: ElectricCar overrides it with "electric motor", and that is the answer — even though Car and Vehicle would happily have said combustion. Override semantics: the nearest definition shadows the rest (shown in amber in the tables).`,
          `Defaults are defaults, not truths: the Vehicle frame says wheels 4 because MOST vehicles have four — a motorbike frame would override it. Frame systems traded logical precision for exactly this cheap, editable, mostly-right knowledge.`,
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------- ontology mode */

function OntologyView() {
  const [cls, setCls] = useState("Penguin");
  const [sub, setSub] = useState("Penguin");
  const [sup, setSup] = useState("Bird");

  const node = ONTOLOGY.find((c) => c.id === cls)!;
  const props = useMemo(() => propertiesOf(cls), [cls]);
  const anc = useMemo(() => ancestorsOf(cls), [cls]);
  const subsumed = useMemo(() => isSubsumed(sub, sup), [sub, sup]);

  const W = 640;
  const H = 430;
  const px = (x: number) => 30 + (x / 100) * (W - 70);
  const py = (y: number) => 34 + (y / 100) * (H - 70);
  const byId = useMemo(() => Object.fromEntries(ONTOLOGY.map((c) => [c.id, c])), []);

  const childCount = (id: string) => ONTOLOGY.filter((c) => c.parent === id).length;

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Ontology class hierarchy">
          <defs>
            <marker id="ont-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-border-strong)" />
            </marker>
            <marker id="ont-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
            </marker>
          </defs>
          {ONTOLOGY.filter((c) => c.parent).map((c) => {
            const parent = byId[c.parent!];
            const onPath = anc.includes(c.id) || cls === c.id;
            const hot = (cls === c.id && anc.includes(parent.id)) || (anc.includes(c.id) && anc.includes(parent.id));
            const x1 = px(c.x);
            const y1 = py(c.y) - 11;
            const x2 = px(parent.x);
            const y2 = py(parent.y) + 11;
            return (
              <g key={`${c.id}-isA`}>
                <path
                  d={`M ${x1} ${y1} C ${x1} ${y1 - 22}, ${x2} ${y2 + 22}, ${x2} ${y2}`}
                  fill="none"
                  stroke={hot ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                  strokeWidth={hot ? 2.4 : 1.4}
                  markerEnd={hot ? "url(#ont-arrow-hot)" : "url(#ont-arrow)"}
                  opacity={hot ? 1 : onPath ? 0.85 : 0.55}
                  style={{ transition: "stroke 160ms, stroke-width 160ms" }}
                />
              </g>
            );
          })}
          {ONTOLOGY.map((c) => {
            const on = c.id === cls;
            const inAnc = anc.includes(c.id);
            return (
              <g key={c.id}>
                {on && <circle cx={px(c.x)} cy={py(c.y)} r={25} fill="none" stroke="var(--dv-gold-400)" strokeWidth="2" className="dv-pulse" />}
                <circle
                  cx={px(c.x)}
                  cy={py(c.y)}
                  r={17}
                  fill={on ? "var(--dv-gold-400)" : inAnc ? "color-mix(in srgb, var(--dv-gold-400) 25%, var(--dv-surface))" : "var(--dv-surface)"}
                  stroke={on ? "var(--dv-gold-400)" : inAnc ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                  strokeWidth={on || inAnc ? 2 : 1.4}
                  style={{ transition: "fill 200ms, stroke 200ms" }}
                />
                <text
                  x={px(c.x)}
                  y={py(c.y) + 3.5}
                  textAnchor="middle"
                  fontSize="9"
                  className="font-mono"
                  fill={on ? "#fff" : "var(--dv-ink)"}
                  pointerEvents="none"
                >
                  {c.label}
                </text>
                <text
                  x={px(c.x)}
                  y={py(c.y) + 30}
                  textAnchor="middle"
                  fontSize="8"
                  className="font-mono"
                  fill="var(--dv-ink-3)"
                  pointerEvents="none"
                >
                  {c.properties.length}p · {childCount(c.id)} sub
                </text>
              </g>
            );
          })}
        </svg>
      </Canvas>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Class — click to inspect">
          <div className="flex flex-wrap gap-1.5">
            {ONTOLOGY.map((c) => (
              <Chip key={c.id} active={cls === c.id} onClick={() => setCls(c.id)} hue="var(--dv-primary)">
                {c.label}
              </Chip>
            ))}
          </div>
          <p className="t-caption mt-2">
            {node.label} ⊑ {anc.length > 0 ? anc.join(" ⊑ ") : "— (root)"} · {props.length} properties (own + inherited)
          </p>
          <div className="mt-3 space-y-1.5">
            <p className="dv-kicker">properties, with derivation</p>
            <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
              {props.map((p) => (
                <div
                  key={p.prop}
                  className={cn(
                    "flex items-center justify-between rounded-md px-2 py-1 font-mono text-[11px]",
                    p.own ? "bg-[color-mix(in_srgb,var(--dv-viz-3)_12%,transparent)] text-viz-3" : "bg-surface-subtle text-ink-2"
                  )}
                >
                  <span>{p.prop}</span>
                  <span className="text-[10px] text-ink-3">{p.own ? "own" : `from ${p.from}`}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
        <Panel title="Subsumption test">
          <p className="t-caption">Is every instance of the first class also an instance of the second? (⊑)</p>
          <div className="mt-2 space-y-2">
            <div className="flex flex-wrap gap-1">
              {ONTOLOGY.map((c) => (
                <Chip key={`s-${c.id}`} active={sub === c.id} onClick={() => setSub(c.id)} hue="var(--dv-viz-3)">
                  {c.label}
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap gap-1">
              {ONTOLOGY.map((c) => (
                <Chip key={`u-${c.id}`} active={sup === c.id} onClick={() => setSup(c.id)} hue="var(--dv-viz-3)">
                  {c.label}
                </Chip>
              ))}
            </div>
          </div>
          <div
            className={cn(
              "mt-3 rounded-lg border px-3 py-2.5 font-mono text-[13px]",
              subsumed ? "border-success-border bg-success-bg text-success-text" : "border-danger-border bg-danger-bg text-danger-text"
            )}
          >
            {sub} ⊑ {sup} : {subsumed ? "TRUE" : "FALSE"}
          </div>
          <p className="t-caption mt-2">
            {subsumed
              ? `${sub} ⊑ ${[sub, ...ancestorsOf(sub)].join(" ⊑ ")} — the chain passes through ${sup}, so every ${sub} IS a ${sup}.`
              : `No path up from ${sub} ever reaches ${sup}. Try Bat ⊑ Bird — a bat flies, but flying is not what makes a bird: subsumption follows the TREE, not the properties.`}
          </p>
        </Panel>
      </div>

      <Insights
        items={[
          `Subsumption is computed by walking the is-a chain: ${sub} ⊑ ${sup} iff ${sup} appears among {${[sub, ...ancestorsOf(sub)].join(", ")}. That walk is the TBox reasoning a description logic (like OWL's ancestors) does with much richer constructs.`,
          `The Bat is the lesson of this tree: it flies, but Bat ⊑ Mammal, so it is NOT a Bird — class membership follows the hierarchy, never the properties. Properties are inherited downward; classification goes upward.`,
          `Every property card carries its derivation: Penguin's “sings” would be false, but its “lays eggs” comes from Bird, “eats” from Animal, “made of cells” from Living — the panel shows exactly which class each fact descends from.`,
        ]}
      />
    </>
  );
}

/* ------------------------------------------------ knowledge graph mode */

function KnowledgeGraph() {
  const [pred, setPred] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);

  const predicates = useMemo(() => [...new Set(KG_TRIPLES.map((t) => t.p))], []);
  const matches = useMemo(
    () => KG_TRIPLES.filter((t) => (pred === null || t.p === pred) && (focus === null || t.s === focus || t.o === focus)),
    [pred, focus]
  );
  const degrees = useMemo(() => {
    const d: Record<string, number> = {};
    for (const t of matches) {
      d[t.s] = (d[t.s] ?? 0) + 1;
      d[t.o] = (d[t.o] ?? 0) + 1;
    }
    return d;
  }, [matches]);

  const W = 640;
  const H = 420;
  const px = (x: number) => 60 + (x / 100) * (W - 130);
  const py = (y: number) => 44 + (y / 100) * (H - 90);
  const byId = useMemo(() => Object.fromEntries(KG_ENTITIES.map((e) => [e.id, e])), []);

  const entityColor = (k: KGEntity["kind"]) =>
    k === "person" ? "var(--dv-viz-3)" : k === "film" ? "var(--dv-gold-400)" : k === "studio" ? "var(--dv-violet-500)" : "var(--dv-primary)";

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Knowledge graph of films and people">
          <defs>
            <marker id="kg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-border-strong)" />
            </marker>
            <marker id="kg-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
            </marker>
          </defs>
          {KG_TRIPLES.map((t, i) => {
            const a = byId[t.s];
            const b = byId[t.o];
            if (!a || !b) return null;
            const hot = matches.includes(t);
            const x1 = px(a.x);
            const y1 = py(a.y);
            const x2 = px(b.x);
            const y2 = py(b.y);
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const len = Math.hypot(dx, dy) || 1;
            const ox = (-dy / len) * 14;
            const oy = (dx / len) * 14;
            return (
              <g key={i}>
                <path
                  d={`M ${x1} ${y1} Q ${mx + ox} ${my + oy} ${x2} ${y2}`}
                  fill="none"
                  stroke={hot ? "var(--dv-gold-400)" : "var(--dv-border)"}
                  strokeWidth={hot ? 2 : 1}
                  markerEnd={hot ? "url(#kg-arrow-hot)" : "url(#kg-arrow)"}
                  opacity={hot ? 1 : 0.35}
                  style={{ transition: "stroke 160ms, opacity 160ms" }}
                />
                {hot && (
                  <text x={mx + ox * 1.35} y={my + oy * 1.35} textAnchor="middle" fontSize="9" className="fill-[var(--dv-gold-400)] font-mono font-semibold" pointerEvents="none">
                    {t.p}
                  </text>
                )}
              </g>
            );
          })}
          {KG_ENTITIES.map((e) => {
            const deg = degrees[e.id] ?? 0;
            const on = deg > 0;
            return (
              <g key={e.id}>
                <circle
                  cx={px(e.x)}
                  cy={py(e.y)}
                  r={12 + Math.min(6, deg * 1.5)}
                  fill={on ? `color-mix(in srgb, ${entityColor(e.kind)} 22%, var(--dv-surface))` : "var(--dv-surface-inset)"}
                  stroke={focus === e.id ? "var(--dv-primary)" : on ? entityColor(e.kind) : "var(--dv-border)"}
                  strokeWidth={focus === e.id ? 2.5 : on ? 1.8 : 1}
                  style={{ transition: "fill 200ms, r 200ms" }}
                />
                <text x={px(e.x)} y={py(e.y) + 3} textAnchor="middle" fontSize="9" className="font-mono font-semibold" fill="var(--dv-ink)" pointerEvents="none">
                  {e.label.length > 13 ? e.label.slice(0, 12) + "…" : e.label}
                </text>
              </g>
            );
          })}
        </svg>
      </Canvas>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Query — predicate filter">
          <div className="flex flex-wrap gap-1.5">
            <Chip active={pred === null} onClick={() => setPred(null)} hue="var(--dv-viz-3)">
              all
            </Chip>
            {predicates.map((p) => (
              <Chip key={p} active={pred === p} onClick={() => setPred(p)} hue="var(--dv-viz-3)">
                {p}
              </Chip>
            ))}
          </div>
          <p className="t-caption mt-2">The graph shows only triples matching the predicate — the rest fade. This IS a query engine: filter, then aggregate.</p>
        </Panel>
        <Panel title="Query — focus entity (one hop)">
          <div className="flex flex-wrap gap-1.5">
            <Chip active={focus === null} onClick={() => setFocus(null)} hue="var(--dv-primary)">
              none
            </Chip>
            {KG_ENTITIES.map((e) => (
              <Chip key={e.id} active={focus === e.id} onClick={() => setFocus(e.id)} hue="var(--dv-primary)">
                {e.label.split(" ")[0]}
              </Chip>
            ))}
          </div>
          <p className="t-caption mt-2">Focus keeps only the entity's one-hop neighbourhood — subjects pointing at it and objects it points at.</p>
        </Panel>
      </div>

      <Panel title="Matching triples">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] text-[12.5px]">
            <thead>
              <tr className="border-b border-border-subtle text-left font-mono text-[11px] uppercase tracking-wider text-ink-3">
                <th className="py-2 pr-3">subject</th>
                <th className="py-2 pr-3">predicate</th>
                <th className="py-2">object</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((t, i) => (
                <tr key={i} className="border-b border-border-subtle/60">
                  <td className="py-1.5 pr-3 font-mono text-ink">{byId[t.s]?.label ?? t.s}</td>
                  <td className="py-1.5 pr-3 font-mono text-viz-3">{t.p}</td>
                  <td className="py-1.5 font-mono text-ink-2">{byId[t.o]?.label ?? t.o}</td>
                </tr>
              ))}
              {matches.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-3 text-center text-[12px] text-ink-3">
                    no triples match this filter combination
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat label="matching triples" value={matches.length} />
          <Stat label="entities in result" value={Object.keys(degrees).length} />
          <Stat label="predicates total" value={predicates.length} />
        </div>
      </Panel>

      <Insights
        items={[
          `${matches.length} of ${KG_TRIPLES.length} triples match the current filter. Knowledge graphs store nothing but triples like these — the entire “graph” is derived: nodes are entities, edges are predicates.`,
          `Node size encodes the degree (number of matching triples touching it): James Cameron lights up under “directed”, Sigourney Weaver under “starred in”, and the Fox studio connects to every film — hubs are visible, not asserted.`,
          `A real query language (SPARQL) does exactly what these chips do, plus joins: “films directed by someone who also starred in Alien” would match Aliens and Avatar — James — via two triple patterns sharing a variable.`,
        ]}
      />
    </>
  );
}
