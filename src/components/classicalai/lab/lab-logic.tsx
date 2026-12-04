"use client";

/**
 * LAB 5 — Logic Laboratory: five instruments on one genuine core.
 *
 * 1. Truth tables: a real recursive-descent parser (¬ ∧ ∨ → ↔ ⊕ with the
 *    standard precedence) builds an AST; every row of the table is the AST
 *    evaluated on that assignment, stepped. Subformula columns come from the
 *    AST itself, and the verdict (tautology / contradiction / contingent) is
 *    computed, never asserted.
 * 2. Entailment: premises and a conclusion share one joint table; validity is
 *    decided by hunting for a row with all premises true and the conclusion
 *    false — a real counterexample search.
 * 3. Predicate logic: a six-block world with editable colours and shapes;
 *    quantified formulas are evaluated with per-object steps and witnesses.
 * 4. Resolution: premises and the negated conclusion are converted to CNF by
 *    a genuine elimination/NNF/distribution pipeline; PL-resolution then
 *    derives clauses pair by pair until the empty clause proves the argument
 *    valid — or the set saturates and proves it is not. The derivation graph
 *    grows as you step.
 * 5. Unification: the textbook algorithm with substitution composition and
 *    the occurs check, over first-order terms rendered as two live term trees;
 *    every binding, walk and failure is a step, and the MGU (when it exists)
 *    is applied to show the two literals becoming identical.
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

/* -------------------------------------------------------- the parser */

type FNode =
  | { t: "var"; name: string }
  | { t: "not"; a: FNode }
  | { t: "and"; a: FNode; b: FNode }
  | { t: "or"; a: FNode; b: FNode }
  | { t: "imp"; a: FNode; b: FNode }
  | { t: "iff"; a: FNode; b: FNode }
  | { t: "xor"; a: FNode; b: FNode };

const PRETTY: Record<string, string> = { not: "¬", and: "∧", or: "∨", imp: "→", iff: "↔", xor: "⊕" };

export function parseFormula(src: string): { ok: true; ast: FNode } | { ok: false; error: string } {
  const s = src.replace(/\s+/g, "")
    .replace(/!|¬|~/g, "¬").replace(/&{1,2}|∧/g, "∧").replace(/\|{1,2}|∨/g, "∨")
    .replace(/->|→/g, "→").replace(/<->|↔/g, "↔").replace(/\^|⊕/g, "⊕")
    .replace(/true|T/g, "T").replace(/false|F/g, "F");
  let i = 0;
  const peek = () => s[i];
  const eat = (c: string) => {
    if (s[i] === c) {
      i += 1;
      return true;
    }
    return false;
  };
  function parseIff(): FNode {
    let a = parseImp();
    while (peek() === "↔") {
      i += 1;
      a = { t: "iff", a, b: parseImp() };
    }
    return a;
  }
  function parseImp(): FNode {
    const a = parseOr();
    if (peek() === "→") {
      i += 1;
      return { t: "imp", a, b: parseImp() }; // right associative
    }
    return a;
  }
  function parseOr(): FNode {
    // ∨ and ⊕ share a precedence level, left-associative
    let a = parseAnd();
    while (peek() === "∨" || peek() === "⊕") {
      const op = peek();
      i += 1;
      a = op === "∨" ? { t: "or", a, b: parseAnd() } : { t: "xor", a, b: parseAnd() };
    }
    return a;
  }
  function parseAnd(): FNode {
    let a = parseNot();
    while (peek() === "∧") {
      i += 1;
      a = { t: "and", a, b: parseNot() };
    }
    return a;
  }
  function parseNot(): FNode {
    if (eat("¬")) return { t: "not", a: parseNot() };
    return parseAtom();
  }
  function parseAtom(): FNode {
    const c = peek();
    if (c === "(") {
      i += 1;
      const e = parseIff();
      if (!eat(")")) throw new Error("missing )");
      return e;
    }
    if (c === "T") {
      i += 1;
      return { t: "var", name: "T" };
    }
    if (c === "F") {
      i += 1;
      return { t: "var", name: "F" };
    }
    if (c && /[p-zA-Z]/.test(c)) {
      i += 1;
      return { t: "var", name: c };
    }
    throw new Error(c ? `unexpected "${c}"` : "unexpected end of formula");
  }
  try {
    const ast = parseIff();
    if (i !== s.length) throw new Error(`unexpected "${s[i]}"`);
    return { ok: true, ast };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

function show(n: FNode): string {
  switch (n.t) {
    case "var": return n.name;
    case "not": return "¬" + show(n.a);
    case "and": return `(${show(n.a)} ∧ ${show(n.b)})`;
    case "or": return `(${show(n.a)} ∨ ${show(n.b)})`;
    case "imp": return `(${show(n.a)} → ${show(n.b)})`;
    case "iff": return `(${show(n.a)} ↔ ${show(n.b)})`;
    case "xor": return `(${show(n.a)} ⊕ ${show(n.b)})`;
  }
}

function varsOf(n: FNode, into = new Set<string>()): Set<string> {
  if (n.t === "var") {
    if (n.name !== "T" && n.name !== "F") into.add(n.name);
  } else if (n.t === "not") varsOf(n.a, into);
  else {
    varsOf(n.a, into);
    varsOf(n.b, into);
  }
  return into;
}

function subformulas(n: FNode, into: FNode[] = []): FNode[] {
  if (n.t !== "var") into.push(n);
  if (n.t === "not") subformulas(n.a, into);
  else if (n.t !== "var") {
    subformulas(n.a, into);
    subformulas(n.b, into);
  }
  return into;
}

function evalF(n: FNode, env: Record<string, boolean>): boolean {
  switch (n.t) {
    case "var": return n.name === "T" ? true : n.name === "F" ? false : env[n.name];
    case "not": return !evalF(n.a, env);
    case "and": return evalF(n.a, env) && evalF(n.b, env);
    case "or": return evalF(n.a, env) || evalF(n.b, env);
    case "imp": return !evalF(n.a, env) || evalF(n.b, env);
    case "iff": return evalF(n.a, env) === evalF(n.b, env);
    case "xor": return evalF(n.a, env) !== evalF(n.b, env);
  }
}

/* ------------------------------------------------------- the predicate world */

interface Block {
  id: string;
  red: boolean;
  cube: boolean;
}

const PRED_PRESETS = [
  { f: "∀x (Cube(x) → Red(x))", reading: "Every cube is red." },
  { f: "∀x ∃y LeftOf(x, y)", reading: "Every block has some block to its right." },
  { f: "∃x (Cube(x) ∧ ¬Red(x))", reading: "Some cube is not red." },
  { f: "∀x (Red(x) ∨ ¬Red(x))", reading: "Every block is red or not red — a logic law instantiated." },
  { f: "∃x ∀y (LeftOf(x, y) → Cube(y))", reading: "There is a block such that everything to its right is a cube." },
  { f: "¬∃x (Cube(x) ∧ ¬Cube(x))", reading: "No block is both a cube and not a cube." },
];

/* a tiny evaluator for the preset quantified forms (fixed grammar):
   ∀x BODY | ∃x BODY ; BODY over Cube(x), Red(x), LeftOf(x, y) with ¬ ∧ ∨ → */
type PNode =
  | { t: "forall"; body: PNode }
  | { t: "exists"; body: PNode }
  | { t: "not"; a: PNode }
  | { t: "and"; a: PNode; b: PNode }
  | { t: "or"; a: PNode; b: PNode }
  | { t: "imp"; a: PNode; b: PNode }
  | { t: "pred"; name: string; args: string[] };

function parsePred(src: string): PNode {
  const s = src.replace(/\s+/g, " ");
  let i = 0;
  const ws = () => {
    while (s[i] === " ") i += 1;
  };
  const ident = () => {
    ws();
    const m = /^[A-Za-z]+/.exec(s.slice(i));
    if (!m) throw new Error("expected identifier");
    i += m[0].length;
    return m[0];
  };
  function parseQ(): PNode {
    ws();
    if (s.startsWith("∀", i)) {
      i += 1;
      const v = ident();
      return { t: "forall", body: parseQ() };
    }
    if (s.startsWith("∃", i)) {
      i += 1;
      const v = ident();
      return { t: "exists", body: parseQ() };
    }
    return parseImp();
  }
  function parseImp(): PNode {
    const a = parseOr();
    ws();
    if (s[i] === "→") {
      i += 1;
      return { t: "imp", a, b: parseImp() };
    }
    return a;
  }
  function parseOr(): PNode {
    let a = parseAnd();
    while (true) {
      ws();
      if (s[i] === "∨") {
        i += 1;
        a = { t: "or", a, b: parseAnd() };
      } else break;
    }
    return a;
  }
  function parseAnd(): PNode {
    let a = parseNot();
    while (true) {
      ws();
      if (s[i] === "∧") {
        i += 1;
        a = { t: "and", a, b: parseNot() };
      } else break;
    }
    return a;
  }
  function parseNot(): PNode {
    ws();
    if (s[i] === "¬") {
      i += 1;
      return { t: "not", a: parseNot() };
    }
    return parseAtom();
  }
  function parseAtom(): PNode {
    ws();
    if (s[i] === "(") {
      i += 1;
      const e = parseQ();
      ws();
      if (s[i] !== ")") throw new Error("missing )");
      i += 1;
      return e;
    }
    const name = ident();
    ws();
    if (s[i] === "(") {
      i += 1;
      const args: string[] = [];
      for (;;) {
        ws();
        if (s[i] === ")") {
          i += 1;
          break;
        }
        args.push(ident());
        ws();
        if (s[i] === ",") i += 1;
      }
      return { t: "pred", name, args };
    }
    throw new Error(`predicate expected after ${name}`);
  }
  const node = parseQ();
  ws();
  if (i !== s.length) throw new Error(`trailing input at ${i}`);
  return node;
}

interface PredStep {
  note: string;
  phase: string;
  witness?: string;
  truth?: boolean;
  done?: boolean;
}

function evalPredSteps(
  node: PNode,
  blocks: Block[],
  env: Record<string, string> = {},
  steps: PredStep[] = [],
  binder?: string
): boolean {
  const push = (note: string, phase: string, extra?: Partial<PredStep>) => steps.push({ note, phase, ...extra });
  if (node.t === "forall") {
    const varName = "x";
    let all = true;
    for (const b of blocks) {
      const v = evalPredSteps(node.body, blocks, { ...env, [varName]: b.id }, steps, varName);
      push(
        `∀${varName}: with ${varName} = ${b.id} (${describe(b)}), the body is ${v ? "TRUE" : "FALSE"}.`,
        "instantiate",
        { witness: b.id }
      );
      if (!v) {
        all = false;
        break;
      }
    }
    push(
      all
        ? `Every object satisfied the body — the ∀ statement is TRUE in this world.`
        : `A falsifying object was found — the ∀ statement is FALSE in this world.`,
      "quantify",
      { truth: all, done: true }
    );
    return all;
  }
  if (node.t === "exists") {
    const varName = "x";
    let found: Block | null = null;
    for (const b of blocks) {
      const v = evalPredSteps(node.body, blocks, { ...env, [varName]: b.id }, steps, varName);
      push(
        `∃${varName}: trying ${varName} = ${b.id} (${describe(b)}) — the body is ${v ? "TRUE" : "FALSE"}.`,
        "witness",
        { witness: b.id }
      );
      if (v) {
        found = b;
        break;
      }
    }
    const res = found !== null;
    const fid = found?.id;
    push(
      res
        ? `Witness found: ${fid} satisfies the body — the ∃ statement is TRUE in this world.`
        : `No object satisfies the body — the ∃ statement is FALSE in this world.`,
      "quantify",
      { truth: res, witness: fid, done: true }
    );
    return res;
  }
  const ev = (n: PNode): boolean => evalPredSteps(n, blocks, env, steps);
  switch (node.t) {
    case "not": {
      const a = ev(node.a);
      return !a;
    }
    case "and": {
      const a = ev(node.a);
      const b = ev(node.b);
      return a && b;
    }
    case "or": {
      const a = ev(node.a);
      const b = ev(node.b);
      return a || b;
    }
    case "imp": {
      const a = ev(node.a);
      const b = ev(node.b);
      return !a || b;
    }
    case "pred": {
      const [x, y] = node.args.map((a) => env[a]);
      const b = blocks.find((z) => z.id === x);
      const by = blocks.find((z) => z.id === y);
      switch (node.name) {
        case "Red": return !!b?.red;
        case "Cube": return !!b?.cube;
        case "LeftOf": {
          const ix = blocks.findIndex((z) => z.id === x);
          const iy = blocks.findIndex((z) => z.id === y);
          return ix >= 0 && iy >= 0 && ix < iy;
        }
        case "SameColor": return !!b?.red === !!by?.red;
        default: return false;
      }
    }
  }
}

function describe(b: Block): string {
  return `${b.red ? "red" : "blue"} ${b.cube ? "cube" : "ball"}`;
}

/* --------------------------------------------------------------- the lab */

type Mode = "truth" | "entail" | "predicate" | "resolution" | "unify";

const FORMULA_PRESETS = [
  "¬(P ∧ Q) ↔ (¬P ∨ ¬Q)",
  "(P → Q) ↔ (¬P ∨ Q)",
  "(P ∨ Q) ∧ ¬(P ∧ Q)",
  "P ∨ ¬P",
  "P ∧ ¬P",
  "(P → Q) ∧ P → Q",
];

export const ARGUMENTS = [
  { name: "Modus ponens", premises: ["P → Q", "P"], conclusion: "Q" },
  { name: "Affirming the consequent (fallacy)", premises: ["P → Q", "Q"], conclusion: "P" },
  { name: "Disjunctive syllogism", premises: ["P ∨ Q", "¬P"], conclusion: "Q" },
  { name: "Hypothetical syllogism", premises: ["P → Q", "Q → R"], conclusion: "P → R" },
];

export function LogicLab() {
  const [mode, setMode] = useState<Mode>("truth");
  const [argIdx, setArgIdx] = useState(0);
  const [uniIdx, setUniIdx] = useState(0);
  const arg = ARGUMENTS[argIdx];

  return (
    <LabFrame
      kicker="Laboratory 05 · logic"
      title="Logic Laboratory"
      description="Five instruments on one genuine core: a truth-table builder driven by a real parser, an entailment checker that hunts counterexamples row by row, a predicate playground over a world of blocks, a resolution refutation prover that derives the empty clause (or saturates), and a unifier with substitution composition and the occurs check."
      aside={
        <>
          <Panel title="Instrument">
            <ChipRow>
              <Chip active={mode === "truth"} onClick={() => setMode("truth")} hue="var(--dv-viz-3)">Truth tables</Chip>
              <Chip active={mode === "entail"} onClick={() => setMode("entail")} hue="var(--dv-viz-3)">Entailment</Chip>
              <Chip active={mode === "predicate"} onClick={() => setMode("predicate")} hue="var(--dv-viz-3)">Predicates & quantifiers</Chip>
              <Chip active={mode === "resolution"} onClick={() => setMode("resolution")} hue="var(--dv-viz-3)">Resolution</Chip>
              <Chip active={mode === "unify"} onClick={() => setMode("unify")} hue="var(--dv-viz-3)">Unification</Chip>
            </ChipRow>
          </Panel>
          {mode === "truth" && (
            <Panel title="Notation">
              <p className="t-caption">
                Use ¬ ∧ ∨ → ↔ ⊕ (or ! &amp; | -&gt; &lt;-&gt; ^) and variables P, Q, R… Precedence: ¬, then ∧, ∨, ⊕, then →, then ↔.
              </p>
            </Panel>
          )}
          {(mode === "entail" || mode === "resolution") && (
            <Panel title="Argument">
              <ChipRow>
                {ARGUMENTS.map((a, i) => (
                  <Chip key={a.name} active={argIdx === i} onClick={() => setArgIdx(i)} hue="var(--dv-primary)">
                    {a.name}
                  </Chip>
                ))}
              </ChipRow>
              <div className="mt-3 space-y-1 rounded-lg border border-border-subtle bg-surface-subtle p-3 font-mono text-[13px]">
                {arg.premises.map((p) => (
                  <p key={p} className="text-ink-2">{p}</p>
                ))}
                <div className="my-1 border-t border-border-subtle" />
                <p className="font-semibold text-ink">∴ {arg.conclusion}</p>
              </div>
              {mode === "resolution" && (
                <p className="t-caption mt-2">
                  Refutation: the clauses of the premises join the CNF of the negated conclusion; resolution hunts the empty clause.
                </p>
              )}
            </Panel>
          )}
          {mode === "unify" && (
            <Panel title="Literal pair">
              <ChipRow>
                {UNIFY_PAIRS.map((u, i) => (
                  <Chip key={u.name} active={uniIdx === i} onClick={() => setUniIdx(i)} hue="var(--dv-primary)">
                    {u.name}
                  </Chip>
                ))}
              </ChipRow>
              <p className="t-caption mt-2">{UNIFY_PAIRS[uniIdx].blurb}</p>
            </Panel>
          )}
        </>
      }
    >
      <>{mode === "truth" && <TruthTable />}</>
      <>{mode === "entail" && <EntailTable key={argIdx} arg={arg} />}</>
      <>{mode === "predicate" && <PredWorld />}</>
      <>{mode === "resolution" && <ResolutionProver key={argIdx} arg={arg} />}</>
      <>{mode === "unify" && <UnificationLab key={uniIdx} pair={UNIFY_PAIRS[uniIdx]} />}</>
    </LabFrame>
  );
}

/* ---------------------------------------------------------- truth tables */

interface TTStep {
  note: string;
  line: number;
  phase: string;
  env: Record<string, boolean>;
  rowIdx: number;
  final?: boolean;
  done?: boolean;
}

const TT_FALLBACK: TTStep[] = [{ note: "Enter a formula to build its table.", line: 0, phase: "…", env: {}, rowIdx: -1 }];

function TruthTable() {
  const [src, setSrc] = useState("¬(P ∧ Q) ↔ (¬P ∨ ¬Q)");
  const parsed = useMemo(() => parseFormula(src), [src]);

  const model = useMemo(() => {
    if (!parsed.ok) return null;
    const vars = [...varsOf(parsed.ast)].sort();
    const subs = subformulas(parsed.ast);
    const rows = Array.from({ length: Math.pow(2, vars.length) }, (_, i) => {
      const env: Record<string, boolean> = {};
      vars.forEach((v, k) => {
        env[v] = Boolean((i >> (vars.length - 1 - k)) & 1);
      });
      return env;
    });
    const steps: TTStep[] = rows.map((env, idx) => {
      const parts = subs.map((sf) => `${show(sf)} = ${evalF(sf, env) ? "T" : "F"}`);
      return {
        note: `Row ${idx + 1}: ${vars.map((v) => `${v}=${env[v] ? "T" : "F"}`).join(", ")} — ${parts.slice(-3).join(", ")}${parts.length > 3 ? " …" : ""}.`,
        line: 0,
        phase: "evaluate",
        env,
        rowIdx: idx,
        final: evalF(parsed.ast, env),
      };
    });
    const trues = steps.filter((s) => s.final).length;
    const verdict = trues === steps.length ? "tautology" : trues === 0 ? "contradiction" : "contingent";
    steps.push({
      note:
        verdict === "tautology"
          ? `All ${steps.length} rows are TRUE — the formula is a TAUTOLOGY: true under every interpretation.`
          : verdict === "contradiction"
            ? `All rows are FALSE — the formula is a CONTRADICTION.`
            : `True on ${trues} of ${steps.length} rows — the formula is CONTINGENT: its truth depends on the variables.`,
      line: 0,
      phase: "verdict",
      env: {},
      rowIdx: -1,
      done: true,
    });
    return { vars, subs: subs.map(show), subNodes: subs, rows, steps, verdict, trues };
  }, [parsed]);

  const stepper = useStepper(model?.steps ?? TT_FALLBACK);
  const step = stepper.step;

  return (
    <>
      <Panel title="Formula editor">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            spellCheck={false}
            className={cn(
              "min-w-0 flex-1 rounded-lg border bg-surface px-3 py-2 font-mono text-[13.5px] text-ink shadow-e1 outline-none",
              parsed.ok ? "border-border-subtle" : "border-danger-border"
            )}
            placeholder="e.g. (P → Q) ∧ ¬Q → ¬P"
          />
          {(["¬", "∧", "∨", "→", "↔", "⊕", "(", ")"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSrc((s) => s + t)}
              className="h-8 w-8 rounded-md border border-border-subtle bg-surface font-mono text-[13px] text-ink-2 transition-colors hover:bg-surface-subtle"
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {FORMULA_PRESETS.map((p) => (
            <Chip key={p} active={src === p} onClick={() => setSrc(p)} hue="var(--dv-primary)">
              {p}
            </Chip>
          ))}
        </div>
        {!parsed.ok && <p className="mt-2 font-mono text-[12px] text-danger-text">parse error: {parsed.error}</p>}
        {parsed.ok && (
          <p className="mt-2 font-mono text-[12.5px] text-ink-2">
            parsed: <span className="text-viz-3">{show(parsed.ast)}</span>
          </p>
        )}
      </Panel>

      {model && (
        <>
          <StepNarration step={step} />
          <Panel title="Execution">
            <ExecutionControls stepper={stepper} countLabel="row" />
          </Panel>
          <Panel
            title="Truth table — built row by row"
            right={
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider",
                  model.verdict === "tautology" && "bg-success-bg text-success-text",
                  model.verdict === "contradiction" && "bg-danger-bg text-danger-text",
                  model.verdict === "contingent" && "bg-info-bg text-info-text"
                )}
              >
                {model.verdict}
              </span>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-[12.5px]">
                <thead>
                  <tr className="border-b border-border-subtle">
                    {model.vars.map((v) => (
                      <th key={v} className="py-1.5 pr-3 text-left font-mono text-[12px] font-bold text-ink">{v}</th>
                    ))}
                    {model.subs.map((sf, i) => (
                      <th
                        key={i}
                        className={cn(
                          "py-1.5 pr-3 text-left font-mono text-[12px]",
                          i === model.subs.length - 1 ? "font-bold text-viz-3" : "text-ink-2"
                        )}
                      >
                        {sf}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {model.rows.map((env, r) => {
                    const revealed = step.rowIdx >= r || step.rowIdx === -1;
                    const isCurrent = step.rowIdx === r;
                    const final = evalF(parsed.ok ? parsed.ast : { t: "var", name: "T" }, env);
                    return (
                      <tr
                        key={r}
                        className={cn(
                          "border-b border-border-subtle/50",
                          isCurrent && "bg-[color-mix(in_srgb,var(--dv-viz-3)_12%,transparent)]",
                          step.rowIdx === -1 && final && "bg-success-bg/30"
                        )}
                      >
                        {model.vars.map((v) => (
                          <td key={v} className="py-1.5 pr-3 font-mono text-ink-2">{env[v] ? "T" : "F"}</td>
                        ))}
                        {model.subNodes.map((subNode, i) => {
                          const val = evalF(subNode, env);
                          return (
                            <td
                              key={i}
                              className={cn(
                                "py-1.5 pr-3 font-mono transition-opacity duration-200",
                                i === model.subs.length - 1 && "font-bold",
                                revealed ? (val ? "text-success-text" : "text-danger-text") : "text-ink-3 opacity-30"
                              )}
                            >
                              {revealed ? (val ? "T" : "F") : "·"}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
          <Insights
            items={[
              `The columns are the formula's own subformulas — the parser found them, and each cell is that subformula evaluated on the row's assignment.`,
              model.verdict === "tautology"
                ? "A tautology is true purely by its logical form — no fact about the world can change it. Equivalence laws like de Morgan's are exactly such formulas."
                : model.verdict === "contradiction"
                  ? "A contradiction is false under every interpretation — P ∧ ¬P is the simplest one. No premises can ever entail it unless they are inconsistent."
                  : `Contingent formulas are true on ${model.trues} of ${model.rows.length} rows — their truth is a fact about the situation, not logic alone.`,
              `Rows are enumerated in the standard order: the variables count in binary, so the leftmost column changes slowest.`,
            ]}
          />
        </>
      )}
    </>
  );
}

function EntailTable({ arg }: { arg: { premises: string[]; conclusion: string } }) {
  const model = useMemo(() => {
    const parsedPremises = arg.premises.map((p) => parseFormula(p));
    const parsedConclusion = parseFormula(arg.conclusion);
    if (!parsedConclusion.ok || parsedPremises.some((p) => !p.ok)) return null;
    const asts = parsedPremises.map((p) => (p.ok ? p.ast : null));
    const concl = parsedConclusion.ast;
    const vars = [...new Set([...asts, concl].flatMap((a) => (a ? [...varsOf(a)] : [])))].sort();
    const rows = Array.from({ length: Math.pow(2, vars.length) }, (_, i) => {
      const env: Record<string, boolean> = {};
      vars.forEach((v, k) => {
        env[v] = Boolean((i >> (vars.length - 1 - k)) & 1);
      });
      return env;
    });
    let counterexample: number | null = null;
    const steps = rows.map((env, idx) => {
      const premiseVals = asts.map((a) => (a ? evalF(a, env) : false));
      const conclVal = evalF(concl, env);
      const allTrue = premiseVals.every(Boolean);
      if (allTrue && !conclVal && counterexample === null) counterexample = idx;
      return {
        note: allTrue
          ? `Row ${idx + 1}: all premises TRUE ${conclVal ? "and the conclusion TRUE — this row supports the argument." : "but the conclusion FALSE — a COUNTEREXAMPLE! The argument is invalid."}`
          : `Row ${idx + 1}: premises are not all true (${premiseVals.map((v) => (v ? "T" : "F")).join(", ")}) — this row demands nothing; anything follows from a row where the premises don't hold.`,
        line: 0,
        phase: counterexample === idx ? "counterexample" : "check",
        env,
        rowIdx: idx,
        premiseVals,
        conclVal,
        done: idx === rows.length - 1,
      };
    });
    const valid = counterexample === null;
    steps.push({
      note: valid
        ? `Every row with all premises true also has the conclusion true — the premises ENTAIL the conclusion. The argument is VALID.`
        : `Row ${counterexample! + 1} makes every premise true and the conclusion false — the premises do NOT entail the conclusion. The argument is INVALID, with a concrete counterexample.`,
      line: 0,
      phase: "verdict",
      env: {},
      rowIdx: -1,
      premiseVals: [],
      conclVal: false,
      done: true,
    });
    return { vars, rows, steps, valid, counterexample };
  }, [arg]);

  const stepper = useStepper(model?.steps ?? ([{ note: "…", line: 0, phase: "…", env: {}, rowIdx: -1, premiseVals: [], conclVal: false, done: true }] as Array<{ note: string; line: number; phase: string; env: Record<string, boolean>; rowIdx: number; premiseVals: boolean[]; conclVal: boolean; done?: boolean }>));
  const step = stepper.step;
  if (!model) return null;

  return (
    <>
      <StepNarration step={step} />
      <Panel title="Execution">
        <ExecutionControls stepper={stepper} countLabel="row" />
      </Panel>
      <Panel
        title="The joint truth table — premises and conclusion side by side"
        right={
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider",
              model.valid ? "bg-success-bg text-success-text" : "bg-danger-bg text-danger-text"
            )}
          >
            {model.valid ? "valid" : "invalid"}
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-[12.5px]">
            <thead>
              <tr className="border-b border-border-subtle">
                {model.vars.map((v) => (
                  <th key={v} className="py-1.5 pr-3 text-left font-mono text-[12px] font-bold text-ink">{v}</th>
                ))}
                {arg.premises.map((p) => (
                  <th key={p} className="py-1.5 pr-3 text-left font-mono text-[12px] text-ink-2">{p}</th>
                ))}
                <th className="py-1.5 pr-3 text-left font-mono text-[12px] font-bold text-viz-3">∴ {arg.conclusion}</th>
              </tr>
            </thead>
            <tbody>
              {model.rows.map((env, r) => {
                const revealed = step.rowIdx >= r || step.rowIdx === -1;
                const isCounter = model.counterexample === r;
                return (
                  <tr
                    key={r}
                    className={cn(
                      "border-b border-border-subtle/50",
                      revealed && isCounter && "bg-danger-bg/40",
                      step.rowIdx === r && "bg-[color-mix(in_srgb,var(--dv-viz-3)_12%,transparent)]"
                    )}
                  >
                    {model.vars.map((v) => (
                      <td key={v} className="py-1.5 pr-3 font-mono text-ink-2">{env[v] ? "T" : "F"}</td>
                    ))}
                    {arg.premises.map((p) => {
                      const parsed = parseFormula(p);
                      const val = parsed.ok ? evalF(parsed.ast, env) : false;
                      return (
                        <td key={p} className={cn("py-1.5 pr-3 font-mono", revealed ? (val ? "text-success-text" : "text-danger-text") : "text-ink-3 opacity-30")}>
                          {revealed ? (val ? "T" : "F") : "·"}
                        </td>
                      );
                    })}
                    {(() => {
                      const parsed = parseFormula(arg.conclusion);
                      const val = parsed.ok ? evalF(parsed.ast, env) : false;
                      return (
                        <td className={cn("py-1.5 pr-3 font-mono font-bold", revealed ? (val ? "text-success-text" : "text-danger-text") : "text-ink-3 opacity-30")}>
                          {revealed ? (val ? "T" : "F") : "·"}
                        </td>
                      );
                    })()}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>
      <Insights
        items={[
          "Validity is not truth: the checker asks only whether TRUE premises could ever coexist with a FALSE conclusion — a question about FORM, answered by exhaustion over every interpretation.",
          model.valid
            ? "No counterexample exists among all interpretations — the conclusion is true in every world the premises describe. That is what an entailment is."
            : "The highlighted row is the argument's autopsy: read it as a story in which the premises hold and the conclusion fails anyway.",
          "This brute-force check is exponential in the number of variables — fine for three, hopeless for three hundred. Resolution (Part D) replaces enumeration with proof.",
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- predicate world */

function PredWorld() {
  const [blocks, setBlocks] = useState<Block[]>([
    { id: "a", red: true, cube: true },
    { id: "b", red: false, cube: false },
    { id: "c", red: false, cube: true },
    { id: "d", red: true, cube: false },
    { id: "e", red: false, cube: true },
    { id: "f", red: true, cube: true },
  ]);
  const [formula, setFormula] = useState(PRED_PRESETS[0].f);

  const steps = useMemo<PredStep[]>(() => {
    try {
      const node = parsePred(formula);
      const out: PredStep[] = [];
      evalPredSteps(node, blocks, {}, out);
      out.unshift({
        note: `Evaluating ${formula} — "${PRED_PRESETS.find((p) => p.f === formula)?.reading ?? ""}" — over a world of ${blocks.length} blocks.`,
        phase: "start",
      });
      return out;
    } catch (e) {
      return [{ note: `Cannot parse this formula: ${(e as Error).message}`, phase: "error" }];
    }
  }, [formula, blocks]);

  const stepper = useStepper(steps);
  const step = stepper.step;
  const truth = [...steps].reverse().find((s) => s.done)?.truth;

  return (
    <>
      <Panel title="Formula">
        <ChipRow>
          {PRED_PRESETS.map((p) => (
            <Chip key={p.f} active={formula === p.f} onClick={() => setFormula(p.f)} hue="var(--dv-primary)">
              {p.f}
            </Chip>
          ))}
        </ChipRow>
        <p className="t-caption mt-2">{PRED_PRESETS.find((p) => p.f === formula)?.reading}</p>
      </Panel>
      <Panel title="The world — click to edit">
        <div className="grid grid-cols-2 gap-2">
          {blocks.map((b) => (
            <div key={b.id} className="rounded-lg border border-border-subtle bg-surface-subtle p-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] font-bold text-ink">{b.id}</span>
                <span className="t-caption">{describe(b)}</span>
              </div>
              <div className="mt-1.5 flex gap-1">
                <Chip active={b.red} onClick={() => setBlocks((bs) => bs.map((x) => (x.id === b.id ? { ...x, red: !x.red } : x)))} hue="#B3362B">
                  {b.red ? "red" : "blue"}
                </Chip>
                <Chip active={b.cube} onClick={() => setBlocks((bs) => bs.map((x) => (x.id === b.id ? { ...x, cube: !x.cube } : x)))} hue="#2D62C8">
                  {b.cube ? "cube" : "ball"}
                </Chip>
              </div>
            </div>
          ))}
        </div>
        <p className="t-caption mt-2">LeftOf(x, y) means x stands somewhere left of y on the shelf; SameColor compares colours.</p>
      </Panel>

      <Canvas>
        <svg viewBox="0 0 720 190" className="h-auto w-full" role="img" aria-label="Blocks world">
          <rect x="20" y="150" width="680" height="8" rx="3" fill="var(--dv-surface-inset)" stroke="var(--dv-border)" />
          {blocks.map((b, i) => {
            const x = 45 + i * 108;
            const highlight = step.witness === b.id;
            return (
              <g key={b.id} style={{ transition: "all 200ms" }}>
                {highlight && <rect x={x - 12} y={64} width="94" height="94" rx="8" fill="none" stroke="var(--dv-primary)" strokeWidth="2" className="dv-pulse" />}
                {b.cube ? (
                  <rect
                    x={x} y={92} width={70} height={58} rx={4}
                    fill={b.red ? "#B3362B" : "#2D62C8"}
                    stroke="var(--dv-border-strong)"
                    style={{ filter: highlight ? "brightness(1.1)" : undefined }}
                  />
                ) : (
                  <circle
                    cx={x + 35} cy={121} r={29}
                    fill={b.red ? "#B3362B" : "#2D62C8"}
                    stroke="var(--dv-border-strong)"
                  />
                )}
                <text x={x + 35} y={b.cube ? 124 : 125} textAnchor="middle" dominantBaseline="middle" fontSize="15" className="font-mono font-bold" fill="#fff" pointerEvents="none">
                  {b.id}
                </text>
                <text x={x + 35} y={86} textAnchor="middle" fontSize="9.5" className="font-mono" fill="var(--dv-ink-3)" pointerEvents="none">
                  {describe(b)}
                </text>
              </g>
            );
          })}
          <text x={360} y={182} textAnchor="middle" fontSize="11" className="fill-[var(--dv-ink-3)] font-mono">
            {formula} — {truth === undefined ? "evaluating…" : truth ? "TRUE in this world" : "FALSE in this world"}
          </text>
        </svg>
      </Canvas>

      <StepNarration step={step} />
      <Panel title="Execution">
        <ExecutionControls stepper={stepper} countLabel="step" />
        {truth !== undefined && (
          <div className="mt-3 flex gap-2">
            <Stat label="verdict" value={truth ? "TRUE" : "FALSE"} tone={truth ? "var(--dv-success-text)" : "var(--dv-danger-text)"} />
            <Stat label="world objects" value={blocks.length} />
          </div>
        )}
      </Panel>
      <Insights
        items={[
          "∀x is checked by trying every object; ∃x stops at the first success. On six blocks this is trivial — on six million it is a database query, which is exactly what your browser just ran.",
          "Edit the world and the same formula flips truth: a quantified statement is a claim about a WORLD, and the world is the experiment.",
          "Note the difference in kind from the truth-table lab: propositional logic enumerates interpretations of atoms; predicate logic checks objects against a fixed interpretation. Model checking versus truth tables.",
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------- resolution prover */

interface Lit {
  sign: boolean;
  atom: string;
}
type Clause = Lit[];

interface ResClause {
  id: number;
  lits: Clause;
  from?: [number, number];
  pivot?: string;
  level: number;
}

export function clauseStr(c: Clause): string {
  if (c.length === 0) return "□";
  return c.map((l) => (l.sign ? "" : "¬") + l.atom).join(" ∨ ");
}

/** eliminate ↔, ⊕, → (structural, bottom-up) */
function eliminate(n: FNode): FNode {
  switch (n.t) {
    case "var":
      return n;
    case "not":
      return { t: "not", a: eliminate(n.a) };
    case "and":
    case "or":
      return { t: n.t, a: eliminate(n.a), b: eliminate(n.b) };
    case "imp":
      return { t: "or", a: { t: "not", a: eliminate(n.a) }, b: eliminate(n.b) };
    case "iff":
      return {
        t: "and",
        a: { t: "or", a: { t: "not", a: eliminate(n.a) }, b: eliminate(n.b) },
        b: { t: "or", a: { t: "not", a: eliminate(n.b) }, b: eliminate(n.a) },
      };
    case "xor":
      return {
        t: "and",
        a: { t: "or", a: eliminate(n.a), b: eliminate(n.b) },
        b: { t: "or", a: { t: "not", a: eliminate(n.a) }, b: { t: "not", a: eliminate(n.b) } },
      };
  }
}

/** negation normal form: push ¬ down to the atoms */
function nnf(n: FNode, pos: boolean): FNode {
  switch (n.t) {
    case "var":
      return pos ? n : { t: "not", a: n };
    case "not":
      return nnf(n.a, !pos);
    case "and":
      return pos ? { t: "and", a: nnf(n.a, true), b: nnf(n.b, true) } : { t: "or", a: nnf(n.a, false), b: nnf(n.b, false) };
    case "or":
      return pos ? { t: "or", a: nnf(n.a, true), b: nnf(n.b, true) } : { t: "and", a: nnf(n.a, false), b: nnf(n.b, false) };
    default:
      throw new Error("NNF expects an eliminated formula");
  }
}

function distribute(n: FNode): FNode {
  if (n.t === "or") {
    const a = distribute(n.a);
    const b = distribute(n.b);
    // a ∨ (c ∧ d) → (a ∨ c) ∧ (a ∨ d); symmetric case too
    if (a.t === "and") {
      return { t: "and", a: distribute({ t: "or", a: a.a, b }), b: distribute({ t: "or", a: a.b, b }) };
    }
    if (b.t === "and") {
      return { t: "and", a: distribute({ t: "or", a, b: b.a }), b: distribute({ t: "or", a, b: b.b }) };
    }
    return { t: "or", a, b };
  }
  if (n.t === "and") return { t: "and", a: distribute(n.a), b: distribute(n.b) };
  return n;
}

function collectClauses(n: FNode, into: Clause[] = []): Clause[] {
  if (n.t === "and") {
    collectClauses(n.a, into);
    collectClauses(n.b, into);
    return into;
  }
  const lits: Clause = [];
  const walk = (m: FNode) => {
    if (m.t === "or") {
      walk(m.a);
      walk(m.b);
    } else if (m.t === "var") lits.push({ sign: true, atom: m.name });
    else if (m.t === "not" && m.a.t === "var") lits.push({ sign: false, atom: m.a.name });
    else throw new Error("unexpected node in CNF");
  };
  walk(n);
  into.push(lits);
  return into;
}

/** Full propositional CNF pipeline: eliminate → NNF → distribute → clauses.
 *  Duplicate literals merge; tautological clauses drop out. */
export function toCnf(src: string): Clause[] {
  const parsed = parseFormula(src);
  if (!parsed.ok) throw new Error(parsed.error);
  const cnf = distribute(nnf(eliminate(parsed.ast), true));
  const raw = collectClauses(cnf);
  const out: Clause[] = [];
  for (const c of raw) {
    const seen = new Set<string>();
    const dedup: Clause = [];
    let taut = false;
    for (const l of c) {
      const key = (l.sign ? "" : "¬") + l.atom;
      if (seen.has(key)) continue;
      if (seen.has((l.sign ? "¬" : "") + l.atom)) taut = true;
      seen.add(key);
      dedup.push(l);
    }
    if (!taut) out.push(dedup);
  }
  return out;
}

const sameClause = (a: Clause, b: Clause) =>
  a.length === b.length && a.every((l) => b.some((m) => m.sign === l.sign && m.atom === l.atom));

interface ResStep {
  note: string;
  line: number;
  phase: string;
  clauses: ResClause[];
  derived?: ResClause;
  parents?: [ResClause, ResClause];
  done?: boolean;
  valid?: boolean;
}

/** PL-RESOLUTION (AIMA): resolve every pair with a complementary literal,
 *  keep genuinely new clauses, stop at the empty clause (valid) or
 *  saturation (not valid). Fully deterministic pair order. */
export function runResolution(premises: string[], conclusion: string): { valid: boolean; steps: ResStep[]; clauses: ResClause[] } {
  const steps: ResStep[] = [];
  const clauses: ResClause[] = [];
  let nextId = 0;
  for (const p of premises) {
    for (const c of toCnf(p)) {
      clauses.push({ id: nextId++, lits: c, level: 0 });
    }
  }
  for (const c of toCnf(`¬(${conclusion})`)) {
    clauses.push({ id: nextId++, lits: c, level: 0, from: undefined });
  }

  const snapshot = (note: string, line: number, phase: string, extra?: Partial<ResStep>) => {
    steps.push({ note, line, phase, clauses: clauses.map((c) => ({ ...c, lits: [...c.lits] })), ...extra });
  };

  const cnfList = (xs: string[]) => xs.flatMap((x) => toCnf(x).map(clauseStr));
  snapshot(
    `Convert to CNF. ${premises.length > 1 ? "Premises" : "The premise"} ${cnfList(premises).join(" ; ")} and the NEGATED conclusion ¬(${conclusion}) → ${toCnf(`¬(${conclusion})`)
      .map(clauseStr)
      .join(" ; ")}. The refutation search begins with ${clauses.length} clauses.`,
    0,
    "cnf"
  );

  let valid = false;
  let guard = 0;
  while (guard++ < 300) {
    let added = false;
    for (let i = 0; i < clauses.length && !added; i++) {
      for (let j = i + 1; j < clauses.length && !added; j++) {
        const A = clauses[i];
        const B = clauses[j];
        // find a complementary pair of literals (A positive, B negative — or vice versa)
        for (const la of A.lits) {
          const lb = B.lits.find((x) => x.atom === la.atom && x.sign !== la.sign);
          if (!lb) continue;
          const resolvent: Clause = [...A.lits.filter((x) => x !== la), ...B.lits.filter((x) => x !== lb)]
            .filter((x, idx, arr) => arr.findIndex((y) => y.sign === x.sign && y.atom === x.atom) === idx);
          // tautological resolvents are useless
          const taut = resolvent.some((x) => resolvent.some((y) => y.atom === x.atom && y.sign !== x.sign));
          if (taut) continue;
          if (clauses.some((c) => sameClause(c.lits, resolvent))) continue;
          const child: ResClause = {
            id: nextId++,
            lits: resolvent,
            from: [A.id, B.id],
            pivot: la.atom,
            level: Math.max(A.level, B.level) + 1,
          };
          clauses.push(child);
          added = true;
          if (resolvent.length === 0) {
            valid = true;
            snapshot(
              `Resolve ${clauseStr(A.lits)} with ${clauseStr(B.lits)} on the pivot ${la.atom}: both literals cancel and NOTHING remains — the empty clause □. The premises together with ¬(${conclusion}) are unsatisfiable, so the argument is VALID.`,
              2,
              "derive",
              { derived: child, done: true, valid: true }
            );
          } else {
            snapshot(
              `Resolve ${clauseStr(A.lits)} with ${clauseStr(B.lits)} on the pivot ${la.atom}: the two ${la.atom}-literals cancel, the rest merge — new clause ${clauseStr(resolvent)} joins the set.`,
              2,
              "derive",
              { derived: child, parents: [A, B] }
            );
          }
          break;
        }
      }
    }
    if (!added || valid) break;
  }

  if (!valid) {
    snapshot(
      `Every resolvent of every pair is already in the set — resolution has saturated without deriving □. The premises do NOT entail the conclusion: a satisfying assignment (a counterexample) exists.`,
      3,
      "saturate",
      { done: true, valid: false }
    );
  }
  return { valid, steps, clauses };
}

function ResolutionProver({ arg }: { arg: { name: string; premises: string[]; conclusion: string } }) {
  const run = useMemo(() => {
    try {
      return { ok: true as const, ...runResolution(arg.premises, arg.conclusion) };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [arg]);
  /* Hooks before any early return (UX-07, D5): useStepper must run on
     every render — a conditional call changes the hook order between the
     parse-error and success paths. Empty steps are inert (index clamps to
     -1, playback never arms); the error path below never reads .step. */
  const stepper = useStepper(run.ok ? run.steps : []);
  if (!run.ok) {
    return (
      <Canvas>
        <p className="p-6 text-center font-mono text-[13px] text-danger-text">parse error: {run.error}</p>
      </Canvas>
    );
  }
  const step = stepper.step;
  const stepClauses = step.clauses;

  const W = 640;
  const ROW_H = 58;
  const maxLevel = Math.max(...stepClauses.map((c) => c.level), 0);
  const byLevel: ResClause[][] = Array.from({ length: maxLevel + 1 }, () => []);
  for (const c of stepClauses) byLevel[c.level].push(c);
  const H = 60 + (maxLevel + 1) * ROW_H + 24;
  const boxW = (c: Clause) => Math.max(64, 14 + clauseStr(c).length * 7.2);

  const posOf = new Map<number, { x: number; y: number; w: number }>();
  for (let lvl = 0; lvl <= maxLevel; lvl++) {
    const row = byLevel[lvl];
    const widths = row.map((c) => boxW(c.lits));
    const total = widths.reduce((a, b) => a + b, 0) + Math.max(0, row.length - 1) * 16;
    let x = (W - total) / 2;
    for (let k = 0; k < row.length; k++) {
      posOf.set(row[k].id, { x, y: 60 + lvl * ROW_H, w: widths[k] });
      x += widths[k] + 16;
    }
  }

  const lastStep = run.steps[run.steps.length - 1];
  const stats = { derived: stepClauses.filter((c) => c.from).length, initial: stepClauses.filter((c) => !c.from).length };

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Resolution derivation graph">
          <defs>
            <marker id="res-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-border-strong)" />
            </marker>
            <marker id="res-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto-start-reverse">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
            </marker>
          </defs>
          <text x={16} y={26} className="fill-[var(--dv-ink-3)] font-mono" fontSize="10.5">
            level 0 — the clause set (premises + ¬conclusion) · each derivation level below
          </text>
          {stepClauses
            .filter((c) => c.from)
            .map((c) => {
              const p = posOf.get(c.id)!;
              const pa = stepClauses.find((x) => x.id === c.from![0]);
              const pb = stepClauses.find((x) => x.id === c.from![1]);
              const paPos = pa ? posOf.get(pa.id) : undefined;
              const pbPos = pb ? posOf.get(pb.id) : undefined;
              const hot = step.derived?.id === c.id;
              return (
                <g key={`e${c.id}`}>
                  {paPos && (
                    <path
                      d={`M ${paPos.x + paPos.w / 2} ${paPos.y + 20} C ${paPos.x + paPos.w / 2} ${paPos.y + 42}, ${p.x + p.w / 2} ${p.y - 22}, ${p.x + p.w / 2} ${p.y - 5}`}
                      fill="none"
                      stroke={hot ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                      strokeWidth={hot ? 1.9 : 1.2}
                      opacity={hot ? 1 : 0.7}
                      markerEnd={hot ? "url(#res-arrow-hot)" : "url(#res-arrow)"}
                    />
                  )}
                  {pbPos && (
                    <path
                      d={`M ${pbPos.x + pbPos.w / 2} ${pbPos.y + 20} C ${pbPos.x + pbPos.w / 2} ${pbPos.y + 42}, ${p.x + p.w / 2} ${p.y - 22}, ${p.x + p.w / 2} ${p.y - 5}`}
                      fill="none"
                      stroke={hot ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                      strokeWidth={hot ? 1.9 : 1.2}
                      opacity={hot ? 1 : 0.7}
                      markerEnd={hot ? "url(#res-arrow-hot)" : "url(#res-arrow)"}
                    />
                  )}
                  {hot && (
                    <text
                      x={(p.x + p.w / 2)}
                      y={p.y - 11}
                      textAnchor="middle"
                      fontSize="10"
                      className="fill-[var(--dv-gold-400)] font-mono font-semibold"
                      pointerEvents="none"
                    >
                      pivot {c.pivot}
                    </text>
                  )}
                </g>
              );
            })}
          {stepClauses.map((c) => {
            const p = posOf.get(c.id)!;
            const hot = step.derived?.id === c.id;
            const empty = c.lits.length === 0;
            return (
              <g key={c.id} style={{ transition: "opacity 200ms" }}>
                <rect
                  x={p.x}
                  y={p.y}
                  width={p.w}
                  height={24}
                  rx={empty ? 12 : 5}
                  fill={empty ? "var(--dv-danger-bg)" : hot ? "color-mix(in srgb, var(--dv-gold-400) 22%, var(--dv-surface))" : c.from ? "var(--dv-surface)" : "var(--dv-surface-inset)"}
                  stroke={empty ? "var(--dv-danger-text)" : hot ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                  strokeWidth={hot || empty ? 2 : 1.2}
                />
                <text
                  x={p.x + p.w / 2}
                  y={p.y + 16}
                  textAnchor="middle"
                  fontSize="11.5"
                  className={cn("font-mono", empty ? "font-bold" : "")}
                  fill={empty ? "var(--dv-danger-text)" : "var(--dv-ink)"}
                  pointerEvents="none"
                >
                  {clauseStr(c.lits)}
                </text>
              </g>
            );
          })}
        </svg>
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <ExecutionControls stepper={stepper} countLabel="step" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="initial clauses" value={stats.initial} />
            <Stat label="derived" value={stats.derived} />
            <Stat
              label="verdict"
              value={lastStep.done ? (lastStep.valid ? "valid ✓" : "not valid") : "…"}
              tone={lastStep.valid ? "var(--dv-success-text)" : "var(--dv-danger-text)"}
            />
          </div>
        </Panel>
        <Panel title="PL-Resolution, line by line">
          <Pseudocode
            lines={[
              { text: "clauses ← CNF(premises) ∪ CNF(¬ conclusion)", indent: 0, tone: "key" },
              { text: "loop:", indent: 0 },
              { text: "for each pair (A, B) with complementary literals:", indent: 1 },
              { text: "resolvent ← (A − pivot) ∪ (B − opposite)", indent: 2, tone: "key" },
              { text: "if resolvent = □: return VALID   // contradiction", indent: 2 },
              { text: "add resolvent if it is new and not tautological", indent: 2 },
              { text: "if nothing new was added: return NOT VALID", indent: 1, tone: "key" },
            ]}
            active={step.line}
          />
        </Panel>
      </div>

      <Insights
        items={[
          `The proof works by contradiction: assume ¬(${arg.conclusion}) alongside the premises, and hunt for the empty clause. □ is false under every interpretation — deriving it means the assumption was impossible.`,
          run.valid
            ? `Resolution derived □ after ${run.clauses.filter((c) => c.from).length} inference${run.clauses.filter((c) => c.from).length === 1 ? "" : "s"} — the derivation graph above is the entire proof, and every box in it is a clause the search really built.`
            : `The clause set saturated without □ — that is a proof of NON-entailment: some assignment makes the premises true and ¬(${arg.conclusion}) true too. Try the entailment instrument to see that counterexample in the joint truth table.`,
          `Each derivation cancels exactly one complementary pair (the pivot, in gold) and merges the rest. Only new, non-tautological clauses are kept — that is what makes the loop terminate.`,
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------- unification */

type UTerm =
  | { t: "const"; name: string }
  | { t: "var"; name: string }
  | { t: "fn"; name: string; args: UTerm[] };

type Subst = Record<string, UTerm>;

interface UniPair {
  name: string;
  blurb: string;
  pred: string;
  left: UTerm;
  right: UTerm;
}

const u = (name: string): UTerm => ({ t: "var", name });
const c = (name: string): UTerm => ({ t: "const", name });
const f = (name: string, ...args: UTerm[]): UTerm => ({ t: "fn", name, args });

export const UNIFY_PAIRS: UniPair[] = [
  {
    name: "Basic",
    blurb: "A variable meets a function term, then another variable meets a constant — two bindings, one MGU.",
    pred: "P",
    left: f("P", f("f", u("x")), u("y")),
    right: f("P", u("z"), f("g", c("b"))),
  },
  {
    name: "Swapped",
    blurb: "The AIMA example: knows(John, x) unifies with knows(y, Elizabeth) by binding both variables.",
    pred: "knows",
    left: f("knows", c("John"), u("x")),
    right: f("knows", u("y"), c("Elizabeth")),
  },
  {
    name: "Same variable twice",
    blurb: "knows(John, x) against knows(x, Elizabeth): x would have to be John AND Elizabeth — unification fails.",
    pred: "knows",
    left: f("knows", c("John"), u("x")),
    right: f("knows", u("x"), c("Elizabeth")),
  },
  {
    name: "Occurs check",
    blurb: "P(x, f(x)) against P(y, f(g(y))): binding y → g(y) would make y contain itself — the occurs check refuses.",
    pred: "P",
    left: f("P", u("x"), f("f", u("x"))),
    right: f("P", u("y"), f("f", f("g", u("y")))),
  },
  {
    name: "Nested functions",
    blurb: "Two function terms with the same symbol unify argument by argument — constants meet constants, variables bind.",
    pred: "P",
    left: f("P", f("f", c("a")), f("g", u("x"))),
    right: f("P", u("y"), f("g", c("b"))),
  },
];

function termStr(t: UTerm): string {
  if (t.t === "fn") return `${t.name}(${t.args.map(termStr).join(", ")})`;
  return t.name;
}

function substStr(s: Subst): string {
  const keys = Object.keys(s);
  if (keys.length === 0) return "{ }";
  return `{ ${keys.sort().map((k) => `${k} → ${termStr(s[k])}`).join(", ")} }`;
}

function walk(t: UTerm, s: Subst): UTerm {
  if (t.t === "var" && s[t.name]) return walk(s[t.name], s);
  if (t.t === "fn") return { t: "fn", name: t.name, args: t.args.map((a) => walk(a, s)) };
  return t;
}

function occurs(v: string, t: UTerm, s: Subst): boolean {
  const w = walk(t, s);
  if (w.t === "var") return w.name === v;
  if (w.t === "fn") return w.args.some((a) => occurs(v, a, s));
  return false;
}

interface UniStep {
  note: string;
  line: number;
  phase: string;
  subst: Subst;
  focusA?: number[];
  focusB?: number[];
  done?: boolean;
  failed?: boolean;
}

export function unifyAll(l: UTerm, r: UTerm): { subst: Subst | null; steps: UniStep[]; applied: [UTerm, UTerm] | null } {
  const subst: Subst = {};
  const steps: UniStep[] = [];
  const snap = (note: string, line: number, phase: string, focusA?: number[], focusB?: number[], extra?: Partial<UniStep>) => {
    steps.push({ note, line, phase, subst: { ...subst }, focusA, focusB, ...extra });
  };

  const unifyVar = (vname: string, t: UTerm, pathA: number[], pathB: number[], leftFirst: boolean): boolean => {
    const binding = subst[vname];
    if (binding) {
      snap(
        `Variable ${vname} is already bound to ${termStr(binding)} — follow the binding and unify ${termStr(binding)} with ${termStr(t)} instead.`,
        3,
        "walk",
        pathA,
        pathB
      );
      return unifyTerms(binding, t, pathA, pathB);
    }
    if (t.t === "var" && subst[t.name] && !leftFirst) {
      // handled symmetric below
    }
    if (t.t === "var") {
      const tb = subst[t.name];
      if (tb) {
        snap(
          `${leftFirst ? "Right" : "Left"} side's variable ${t.name} is already bound to ${termStr(tb)} — follow it.`,
          3,
          "walk",
          pathA,
          pathB
        );
        return unifyTerms(leftFirst ? { t: "var", name: vname } : tb, tb, pathA, pathB);
      }
      if (t.name === vname) {
        snap(`${vname} meets ${t.name} — the same variable on both sides: nothing to bind, they already agree.`, 5, "agree", pathA, pathB);
        return true;
      }
    }
    if (occurs(vname, t, subst)) {
      snap(
        `Occurs check: ${vname} already occurs inside ${termStr(t)} — binding ${vname} → ${termStr(t)} would build an infinite term. Unification FAILS here.`,
        4,
        "occurs",
        pathA,
        pathB,
        { failed: true, done: true }
      );
      return false;
    }
    subst[vname] = t;
    snap(
      `Bind ${vname} → ${termStr(t)} (it does not occur inside its own binding). θ is now ${substStr(subst)}.`,
      6,
      "bind",
      pathA,
      pathB
    );
    return true;
  };

  function unifyTerms(a: UTerm, b: UTerm, pathA: number[], pathB: number[]): boolean {
    if (steps.length > 40) {
      snap("Unification has wandered too deep — stopping for display.", 3, "halt", pathA, pathB, { failed: true, done: true });
      return false;
    }
    if (a.t === "var") return unifyVar(a.name, b, pathA, pathB, true);
    if (b.t === "var") return unifyVar(b.name, a, pathB, pathA, false);
    if (a.t === "const" && b.t === "const") {
      if (a.name === b.name) {
        snap(`${a.name} meets ${b.name} — the same constant: they agree.`, 5, "agree", pathA, pathB);
        return true;
      }
      snap(`Constant ${a.name} meets constant ${b.name} — two distinct constants can never be made equal. Unification FAILS.`, 7, "clash", pathA, pathB, { failed: true, done: true });
      return false;
    }
    if (a.t === "fn" && b.t === "fn") {
      if (a.name !== b.name || a.args.length !== b.args.length) {
        snap(
          `${termStr(a)} meets ${termStr(b)} — different function symbols (or arities) can never be made equal. Unification FAILS.`,
          7,
          "clash",
          pathA,
          pathB,
          { failed: true, done: true }
        );
        return false;
      }
      snap(`${a.name} meets ${b.name} — same symbol, same arity: unify the arguments one by one, left to right.`, 2, "descend", pathA, pathB);
      for (let k = 0; k < a.args.length; k++) {
        if (!unifyTerms(a.args[k], b.args[k], [...pathA, k], [...pathB, k])) return false;
      }
      return true;
    }
    snap(`A constant meets a function term — they can never be equal. Unification FAILS.`, 7, "clash", pathA, pathB, { failed: true, done: true });
    return false;
  }

  const okU = unifyTerms(l, r, [], []);
  if (okU) {
    snap(
      `θ = ${substStr(subst)} is a MOST GENERAL UNIFIER: applying it makes both literals identical — ${termStr(walk(l, subst))}. Every more specific unifier is a specialization of this one.`,
      0,
      "mgu",
      undefined,
      undefined,
      { done: true }
    );
    return { subst, steps, applied: [walk(l, subst), walk(r, subst)] };
  }
  return { subst: null, steps, applied: null };
}

function UnificationLab({ pair }: { pair: UniPair }) {
  const run = useMemo(() => unifyAll(pair.left, pair.right), [pair]);
  const stepper = useStepper(run.steps);
  const step = stepper.step;

  // term tree layout: each node is a box; children below, horizontally spread
  interface Box {
    x: number;
    y: number;
    w: number;
    label: string;
    kind: "const" | "var" | "fn";
    path: number[];
    children: Box[];
  }
  function layout(t: UTerm, path: number[], x0: number, y: number): Box {
    const label = t.t === "fn" ? `${t.name}/${t.args.length}` : t.name;
    const w = 30 + label.length * 7.5;
    if (t.t !== "fn" || t.args.length === 0) {
      return { x: x0, y, w, label, kind: t.t === "var" ? "var" : t.t === "const" ? "const" : "fn", path, children: [] };
    }
    const childY = y + 52;
    let cursor = x0;
    const children: Box[] = [];
    const childLayouts: Box[] = [];
    for (let k = 0; k < t.args.length; k++) {
      const b = layout(t.args[k], [...path, k], cursor, childY);
      childLayouts.push(b);
      cursor = b.x + b.w + 18;
      children.push(b);
    }
    const totalW = Math.max(w, cursor - x0 - 18);
    return { x: x0, y, w: totalW, label, kind: "fn", path, children: childLayouts };
  }

  const TREE_Y = 64;
  const leftBox = layout(pair.left, [], 26, TREE_Y);
  const rightBox = layout(pair.right, [], 340, TREE_Y);
  const W = 640;
  const treeH = (b: Box): number => (b.children.length === 0 ? b.y + 34 : Math.max(...b.children.map(treeH)));
  const H = Math.max(treeH(leftBox), treeH(rightBox)) + 58;

  const drawTree = (b: Box, side: "A" | "B"): React.ReactNode => {
    const focus = side === "A" ? step.focusA : step.focusB;
    const hit = focus ? focus.length === b.path.length && focus.every((v, i) => v === b.path[i]) : false;
    return (
      <g key={`${b.x}-${b.y}-${b.label}-${b.path.join(".")}`}>
        {b.children.map((ch) => (
          <g key={`l-${ch.path.join(".")}`}>
            <path
              d={`M ${b.x + (b.children.length > 0 ? 34 : b.w / 2)} ${b.y + 26} C ${b.x + 34} ${b.y + 40}, ${ch.x + ch.w / 2} ${ch.y - 16}, ${ch.x + ch.w / 2} ${ch.y}`}
              fill="none"
              stroke="var(--dv-border-strong)"
              strokeWidth="1.2"
            />
          </g>
        ))}
        <rect
          x={b.x}
          y={b.y}
          width={Math.min(b.w, 34 + b.label.length * 7.5)}
          height={26}
          rx={b.kind === "fn" ? 6 : 13}
          fill={hit ? "color-mix(in srgb, var(--dv-gold-400) 25%, var(--dv-surface))" : b.kind === "var" ? "color-mix(in srgb, var(--dv-viz-3) 16%, var(--dv-surface))" : "var(--dv-surface)"}
          stroke={hit ? "var(--dv-gold-400)" : b.kind === "var" ? "var(--dv-viz-3)" : "var(--dv-border-strong)"}
          strokeWidth={hit ? 2 : 1.4}
          style={{ transition: "fill 160ms, stroke 160ms" }}
        />
        <text
          x={b.x + Math.min(b.w, 34 + b.label.length * 7.5) / 2}
          y={b.y + 17}
          textAnchor="middle"
          fontSize="11.5"
          className={cn("font-mono", b.kind === "var" ? "font-bold" : "")}
          fill={b.kind === "var" ? "var(--dv-viz-3)" : "var(--dv-ink)"}
          pointerEvents="none"
        >
          {b.label}
        </text>
        {b.children.map((ch) => drawTree(ch, side))}
      </g>
    );
  };

  const lastStep = run.steps[run.steps.length - 1];

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Two term trees being unified">
          <text x={26} y={22} className="fill-[var(--dv-ink-3)] font-mono" fontSize="10.5">
            left term
          </text>
          <text x={340} y={22} className="fill-[var(--dv-ink-3)] font-mono" fontSize="10.5">
            right term
          </text>
          {drawTree(leftBox, "A")}
          {drawTree(rightBox, "B")}
          <text x={W / 2} y={H - 10} textAnchor="middle" fontSize="11" className="fill-[var(--dv-ink-3)] font-mono">
            {termStr(pair.left)} ⊔ {termStr(pair.right)}
          </text>
        </svg>
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <ExecutionControls stepper={stepper} countLabel="step" />
          <div className="mt-3 rounded-lg border border-border-subtle bg-surface-subtle px-3 py-2.5">
            <p className="dv-kicker">substitution θ</p>
            <p className="mt-1 font-mono text-[13px] font-semibold text-ink">{substStr(step.subst)}</p>
          </div>
          {lastStep.done && run.applied && (
            <div className="mt-3 rounded-lg border border-success-border bg-success-bg px-3 py-2.5">
              <p className="dv-kicker text-success-text">MGU applied</p>
              <p className="mt-1 font-mono text-[12.5px] text-ink-2">
                {termStr(run.applied[0])} = {termStr(run.applied[1])}
              </p>
            </div>
          )}
          {lastStep.done && !run.applied && (
            <div className="mt-3 rounded-lg border border-danger-border bg-danger-bg px-3 py-2.5">
              <p className="dv-kicker text-danger-text">no unifier</p>
              <p className="mt-1 text-[12.5px] text-ink-2">{lastStep.failed ? "The walk failed — see the failing step in the trace." : "…"}</p>
            </div>
          )}
        </Panel>
        <Panel title="UNIFY, line by line">
          <Pseudocode
            lines={[
              { text: "function UNIFY(x, y, θ):", indent: 0 },
              { text: "if θ = fail: return fail", indent: 1 },
              { text: "if x = y: return θ   // they already agree", indent: 1 },
              { text: "if x is a variable: return UNIFY-VAR(x, y, θ)", indent: 1, tone: "key" },
              { text: "if y is a variable: return UNIFY-VAR(y, x, θ)", indent: 1, tone: "key" },
              { text: "if x, y same constant: return θ", indent: 1 },
              { text: "if x, y same function symbol:", indent: 1 },
              { text: "return UNIFY(args(x), args(y), θ)   // pairwise", indent: 2 },
              { text: "return fail", indent: 1 },
              { text: "UNIFY-VAR(v, t, θ):", indent: 0 },
              { text: "if v is bound: follow the binding (walk)", indent: 1, tone: "key" },
              { text: "if v occurs in t: return fail   // occurs check", indent: 1 },
              { text: "return θ ∪ { v → t }", indent: 1 },
            ]}
            active={step.line}
          />
        </Panel>
      </div>

      <Insights
        items={[
          run.subst
            ? `A most general unifier exists: ${substStr(run.subst)}. It is “most general” because it binds only what it must — every other unifier is this one with extra substitutions.`
            : `These two literals cannot be unified: the walk hit a hard failure. Unification is all-or-nothing — one clash and no unifier exists at all.`,
          `Watch the gold highlight jump between the two trees: it marks the sub-terms the algorithm is comparing at this instant. Bindings accumulate in θ on the left panel and are consulted (walked) before any new comparison.`,
          `The occurs check is what keeps terms finite: binding y → g(y) would ask the term to contain itself. Most Prolog systems skip it for speed and pay for it with unsound inference — here it is always on.`,
        ]}
      />
    </>
  );
}
