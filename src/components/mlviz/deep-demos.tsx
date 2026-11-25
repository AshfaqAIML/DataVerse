"use client";

/**
 * mlviz/deep-demos.tsx — the Deep Learning bench.
 *
 * Eleven demonstrations on a real MLP: the network's forward pass,
 * hand-written backpropagation, activations, losses, gradient descent,
 * epoch-by-epoch training and attention — all computed by the engines in
 * src/lib/mlviz/deep.ts (gradients unit-checked against numerical
 * differentiation).
 */

import { useMemo, useState, useEffect, useRef } from "react";
import { VizSlider, Seg, VizButton, ToggleChip, Plane } from "@/components/viz/core";
import { MLFrame, Panel, Stats, Expl, DecisionPlane, CurveChart, HBars, NetDiagram, AttentionMatrix, CodeBlock, CLASS_COLORS } from "./shared";
import {
  ACTIVATIONS,
  LOSSES,
  createMlp,
  forward,
  backward,
  trainMlp,
  mlpPredict,
  spiralData,
  xorData,
  gdTrajectory,
  SURFACES,
  toyAttention,
  type ActName,
} from "@/lib/mlviz/deep";
import { mulberry32 } from "@/lib/mlviz/supervised";

const A = "#4A4CC2";
const B = "#C2415B";
const CYAN = "#0E8FA8";
const GOLD = "#A16207";
const GREEN = "#0F766E";

// ---------------------------------------------------------------------------
// 1 · neural network architectures
// ---------------------------------------------------------------------------

export function ArchitectureDemo() {
  const [hidden, setHidden] = useState<number[]>([6, 5]);
  const [act, setAct] = useState<ActName>("tanh");

  const net = useMemo(
    () => createMlp({ hidden, hiddenAct: act, mode: "classify", lr: 0.3, momentum: 0.9, seed: 5 }),
    [hidden, act],
  );
  const layerSizes = [2, ...hidden, 1];
  const paramCount = net.weights.W.reduce((s, wl) => s + wl.reduce((s2, row) => s2 + row.length, 0), 0) + net.weights.b.reduce((s, bl) => s + bl.length, 0);

  const setWidth = (i: number, w: number) => setHidden((h) => h.map((v, j) => (j === i ? w : v)));

  return (
    <MLFrame
      bench="deep"
      title="Neural network architecture — the shape of the machine"
      subtitle="A real MLP with Xavier-initialised weights: every circle is a neuron, every line a weight you could print. The parameter count is the honest size of this machine."
    >
      <>
        <NetDiagram
          layerSizes={layerSizes}
          weights={net.weights.W}
          ariaLabel="network architecture diagram with weighted connections"
          weightScale={0.6}
        />
        <Stats
          items={[
            { label: "layers", value: `${layerSizes.length}` },
            { label: "neurons", value: `${layerSizes.reduce((s, v) => s + v, 0)}` },
            { label: "parameters (weights + biases)", value: paramCount.toLocaleString() },
            { label: "activation", value: ACTIVATIONS[act].name },
          ]}
        />
        <Panel label="blue vs rose connections">
          <p className="text-[12px] leading-relaxed text-ink-2">
            <span className="font-semibold text-[#4A4CC2]">Indigo</span> lines carry positive weights,{" "}
            <span className="font-semibold text-[#C2415B]">rose</span> negative; thickness is |w|. These are the
            actual initialised values — the same tensors a training loop would update.
          </p>
        </Panel>
      </>
      <>
        <Panel label="layer editor">
          {hidden.map((w, i) => (
            <VizSlider
              key={i}
              label={`hidden ${i + 1} width`}
              value={w}
              min={1}
              max={10}
              step={1}
              onChange={(v) => setWidth(i, v)}
              format={(v) => `${v}`}
            />
          ))}
          <Seg
            segLabel="hidden activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "relu", label: "ReLU" },
              { value: "tanh", label: "tanh" },
              { value: "sigmoid", label: "sigmoid" },
              { value: "gelu", label: "GELU" },
            ]}
          />
          <div className="flex gap-2">
            <VizButton onClick={() => setHidden((h) => (h.length < 4 ? [...h, 5] : h))} variant="primary">
              + layer
            </VizButton>
            <VizButton onClick={() => setHidden((h) => (h.length > 1 ? h.slice(0, -1) : h))}>− layer</VizButton>
          </div>
        </Panel>
        <Panel label="the same architecture in PyTorch">
          <CodeBlock
            caption="The parameter count matches torch's count_parameters exactly for this shape."
            code={`import torch.nn as nn

net = nn.Sequential(
    nn.Linear(2, ${hidden[0]}), nn.${act === "gelu" ? "GELU" : act === "relu" ? "ReLU" : act === "tanh" ? "Tanh" : "Sigmoid"}(),
${hidden
  .slice(1)
  .map((w) => `    nn.Linear(${hidden[hidden.indexOf(w) - 1] ?? hidden[0]}, ${w}), nn.${act === "gelu" ? "GELU" : act === "relu" ? "ReLU" : act === "tanh" ? "Tanh" : "Sigmoid"}(),`)
  .join("\n")}
    nn.Linear(${hidden[hidden.length - 1]}, 1),
)
print(sum(p.numel() for p in net.parameters()))`}
          />
        </Panel>
        <Expl>
          <p>
            Width adds capacity within a layer (each new neuron = one more template to combine); depth adds{" "}
            <em>composition</em> — later layers re-use features built by earlier ones. Watch the parameter count:
            adding a 6-wide hidden layer to [6, 5] costs 6×6 + 6 = 42 parameters, but widening layer 1 by one costs
            2 + 6 + 6 = 14. Capacity is cheap in width, expressive in depth — which is exactly why "deep" won.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · neuron connections (single neuron close-up)
// ---------------------------------------------------------------------------

export function NeuronDemo() {
  const [w1, setW1] = useState(0.8);
  const [w2, setW2] = useState(-1.3);
  const [bias, setBias] = useState(0.2);
  const [act, setAct] = useState<ActName>("tanh");
  const [x1, setX1] = useState(0.7);
  const [x2, setX2] = useState(0.5);

  const z = w1 * x1 + w2 * x2 + bias;
  const a = ACTIVATIONS[act].f(z);
  const contrib1 = w1 * x1;
  const contrib2 = w2 * x2;

  return (
    <MLFrame
      bench="deep"
      title="One neuron, opened — weighted sum, then squash"
      subtitle="Inputs, weights, bias, activation: the entire atom of deep learning, with the arithmetic shown and the output path drawn live."
    >
      <>
        <Plane xMin={0} xMax={10} yMin={-0.8} yMax={4.6} xLabel="" yLabel="" ticks={false} ariaLabel="single neuron signal flow diagram">
          {(m) => (
            <>
              {/* input nodes */}
              {[
                { y: 3.2, label: `x₁ = ${x1.toFixed(2)}`, v: x1 },
                { y: 1.2, label: `x₂ = ${x2.toFixed(2)}`, v: x2 },
              ].map((inp, i) => (
                <g key={i}>
                  <circle cx={m.toX(1)} cy={m.toY(inp.y)} r={16} fill={CLASS_COLORS[0]} fillOpacity={0.2} stroke={CLASS_COLORS[0]} strokeWidth={1.5} />
                  <text x={m.toX(1)} y={m.toY(inp.y) + 3.5} textAnchor="middle" className="fill-current text-[10px] font-mono">
                    x{i + 1}
                  </text>
                  <text x={m.toX(0.4)} y={m.toY(inp.y) + 3.5} textAnchor="end" className="fill-current text-[10px] font-mono opacity-70">
                    {inp.v.toFixed(2)}
                  </text>
                  {/* weighted edge */}
                  <line
                    x1={m.toX(1.2)}
                    y1={m.toY(inp.y)}
                    x2={m.toX(4.0)}
                    y2={m.toY(2.2)}
                    stroke={i === 0 ? A : B}
                    strokeWidth={0.5 + 2.2 * Math.min(1, Math.abs(i === 0 ? w1 : w2) / 2)}
                    opacity={0.7}
                  />
                  <text x={m.toX(2.5)} y={m.toY((inp.y + 2.2) / 2 + (i === 0 ? 0.35 : -0.3))} textAnchor="middle" className="fill-current text-[9.5px] font-mono opacity-80">
                    w{i + 1} = {(i === 0 ? w1 : w2).toFixed(2)}
                  </text>
                  <text x={m.toX(3.3)} y={m.toY(inp.y - 0.02) + (i === 0 ? -14 : 24)} textAnchor="middle" className="fill-current text-[9px] font-mono opacity-55">
                    {(i === 0 ? contrib1 : contrib2).toFixed(2)}
                  </text>
                </g>
              ))}
              {/* bias edge */}
              <line x1={m.toX(2.6)} y1={m.toY(4.3)} x2={m.toX(4.0)} y2={m.toY(2.35)} stroke={GOLD} strokeWidth={1.6} strokeDasharray="4 3" opacity={0.8} />
              <text x={m.toX(2.2)} y={m.toY(4.3) - 6} textAnchor="middle" className="fill-current text-[9.5px] font-mono opacity-75">
                b = {bias.toFixed(2)}
              </text>
              {/* neuron body */}
              <circle cx={m.toX(4.3)} cy={m.toY(2.2)} r={24} fill={CLASS_COLORS[5]} fillOpacity={0.18} stroke={CLASS_COLORS[5]} strokeWidth={2} />
              <text x={m.toX(4.3)} y={m.toY(2.2) - 4} textAnchor="middle" className="fill-current text-[10px] font-semibold">
                Σ + act
              </text>
              <text x={m.toX(4.3)} y={m.toY(2.2) + 8} textAnchor="middle" className="fill-current text-[9px] font-mono opacity-70">
                z = {z.toFixed(2)}
              </text>
              {/* output */}
              <line x1={m.toX(4.6)} y1={m.toY(2.2)} x2={m.toX(7.2)} y2={m.toY(2.2)} stroke={GREEN} strokeWidth={2.6} />
              <circle cx={m.toX(7.5)} cy={m.toY(2.2)} r={17} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={1.5} />
              <text x={m.toX(7.5)} y={m.toY(2.2) + 3.5} textAnchor="middle" className="fill-current text-[10px] font-mono">
                a
              </text>
              <text x={m.toX(6.0)} y={m.toY(2.2) - 10} textAnchor="middle" className="fill-current text-[9.5px] font-mono" fill={GREEN}>
                a = {a.toFixed(3)}
              </text>
              <text x={m.toX(9.3)} y={m.toY(4.0)} textAnchor="end" className="fill-current text-[10px] font-mono opacity-75">
                z = w₁x₁ + w₂x₂ + b = {z.toFixed(3)}
              </text>
              <text x={m.toX(9.3)} y={m.toY(4.4)} textAnchor="end" className="fill-current text-[10px] font-mono opacity-75">
                a = {ACTIVATIONS[act].formula.replace("f(z)", "act(z)")} = {a.toFixed(3)}
              </text>
            </>
          )}
        </Plane>
        <Stats
          items={[
            { label: "weighted sum z", value: z.toFixed(3) },
            { label: "contribution x₁·w₁", value: contrib1.toFixed(3) },
            { label: "contribution x₂·w₂", value: contrib2.toFixed(3) },
            { label: "output a", value: a.toFixed(3), tone: "accent" },
          ]}
        />
      </>
      <>
        <Panel label="parameters — feel each one">
          <VizSlider label="input x₁" value={x1} min={-1.5} max={1.5} step={0.05} onChange={setX1} format={(v) => v.toFixed(2)} />
          <VizSlider label="input x₂" value={x2} min={-1.5} max={1.5} step={0.05} onChange={setX2} format={(v) => v.toFixed(2)} />
          <VizSlider label="weight w₁" value={w1} min={-2} max={2} step={0.05} onChange={setW1} format={(v) => v.toFixed(2)} />
          <VizSlider label="weight w₂" value={w2} min={-2} max={2} step={0.05} onChange={setW2} format={(v) => v.toFixed(2)} />
          <VizSlider label="bias b" value={bias} min={-1.5} max={1.5} step={0.05} onChange={setBias} format={(v) => v.toFixed(2)} />
          <Seg
            segLabel="activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "tanh", label: "tanh" },
              { value: "relu", label: "ReLU" },
              { value: "sigmoid", label: "sigmoid" },
              { value: "leaky", label: "leaky" },
            ]}
          />
        </Panel>
        <Panel label="the same neuron in PyTorch">
          <CodeBlock
            code={`import torch

z = torch.tensor([${w1.toFixed(2)}]) * torch.tensor([${x1.toFixed(2)}]) \\
  + torch.tensor([${w2.toFixed(2)}]) * torch.tensor([${x2.toFixed(2)}]) \\
  + torch.tensor([${bias.toFixed(2)}])          # ${z.toFixed(3)}

a = torch.${act === "leaky" ? "nn.functional.leaky_relu" : act === "gelu" ? "nn.functional.gelu" : act === "relu" ? "relu" : act === "tanh" ? "tanh" : "sigmoid"}(z)
print(a.item())                                  # ${a.toFixed(4)}`}
          />
        </Panel>
        <Expl>
          <p>
            A neuron is one dot product and one squash. The negative weight on x₂ means that input{" "}
            <em>suppresses</em> the output — flip its sign and watch the contribution line flip color and the sum swing.
            The bias shifts the whole sum regardless of inputs: it is the neuron's prior. Every layer of every network
            you will ever train is this diagram, tiled.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · forward propagation
// ---------------------------------------------------------------------------

export function ForwardDemo() {
  const [act, setAct] = useState<ActName>("tanh");
  const [x1, setX1] = useState(0.6);
  const [x2, setX2] = useState(-0.4);

  const net = useMemo(() => createMlp({ hidden: [5, 4], hiddenAct: act, mode: "classify", lr: 0.3, momentum: 0.9, seed: 9 }), [act]);
  const { a } = useMemo(() => forward(net, [x1, x2]), [net, x1, x2]);

  const maxAbs = Math.max(1e-9, ...a.flat().map(Math.abs));

  return (
    <MLFrame
      bench="deep"
      title="Forward propagation — numbers flowing left to right"
      subtitle="A real 2 → 5 → 4 → 1 pass. The neuron fills are the actual activations; every value shown is computed by the same forward() the trainer uses."
    >
      <>
        <NetDiagram
          layerSizes={[2, 5, 4, 1]}
          weights={net.weights.W}
          activations={a}
          weightScale={0.8}
          ariaLabel="forward pass activations through the network"
        />
        <Panel label="the numbers, layer by layer">
          <div className="space-y-2 font-mono text-[11.5px] leading-relaxed text-ink-2">
            <p>
              input: [{x1.toFixed(2)}, {x2.toFixed(2)}]
            </p>
            <p>hidden 1: [{a[1].map((v) => v.toFixed(2)).join(", ")}]</p>
            <p>hidden 2: [{a[2].map((v) => v.toFixed(2)).join(", ")}]</p>
            <p className="font-semibold text-ink">
              output (sigmoid): {a[3][0].toFixed(4)}
              <span className="ml-2 font-normal text-ink-3">
                → class {a[3][0] >= 0.5 ? 1 : 0} ({a[3][0] >= 0.5 ? "positive" : "negative"})
              </span>
            </p>
          </div>
        </Panel>
        <Stats
          items={[
            { label: "hidden 1 range", value: `${Math.min(...a[1]).toFixed(2)} … ${Math.max(...a[1]).toFixed(2)}` },
            { label: "hidden 2 range", value: `${Math.min(...a[2]).toFixed(2)} … ${Math.max(...a[2]).toFixed(2)}` },
            { label: "output", value: a[3][0].toFixed(4) },
            { label: "max |activation|", value: maxAbs.toFixed(2) },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="input x₁" value={x1} min={-2} max={2} step={0.05} onChange={setX1} format={(v) => v.toFixed(2)} />
          <VizSlider label="input x₂" value={x2} min={-2} max={2} step={0.05} onChange={setX2} format={(v) => v.toFixed(2)} />
          <Seg
            segLabel="activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "tanh", label: "tanh" },
              { value: "relu", label: "ReLU" },
              { value: "sigmoid", label: "sigmoid" },
            ]}
          />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            With sigmoid, note how hidden activations cluster in the squashed middle (±0.8) — the vanishing-gradient
            trap. Switch to tanh (±1) or ReLU (unbounded above) and the ranges stretch.
          </p>
        </Panel>
        <Panel label="the same pass in PyTorch">
          <CodeBlock
            code={`x = torch.tensor([[${x1.toFixed(2)}, ${x2.toFixed(2)}]])

h1 = torch.tanh(x @ W1.T + b1)   # (1, 5)
h2 = torch.tanh(h1 @ W2.T + b2)  # (1, 4)
out = torch.sigmoid(h2 @ W3.T + b3)
print(out.item())                # ${a[3][0].toFixed(4)}`}
          />
        </Panel>
        <Expl>
          <p>
            Each layer is a matrix multiply plus an elementwise squash:{" "}
            <span className="font-mono">aˡ = act(Wˡ·aˡ⁻¹ + bˡ)</span>. The diagram's line thicknesses are the actual
            weights; the neuron fills are the actual activations for your inputs. Nothing is animated by hand — change
            x₁ and every number and colour recomputes from the real tensors.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · backpropagation
// ---------------------------------------------------------------------------

// fixed probe input for the backprop demo (constant reference for memoization)
const BP_INPUT = [0.5, -0.3];

export function BackpropDemo() {
  const [act, setAct] = useState<ActName>("tanh");
  const [target, setTarget] = useState<number>(1);

  const net = useMemo(() => createMlp({ hidden: [3, 2], hiddenAct: act, mode: "classify", lr: 0.3, momentum: 0.9, seed: 3 }), [act]);
  const input = BP_INPUT;
  const { dW, db, loss } = useMemo(() => backward(net, input, target), [net, target]);
  const { a } = useMemo(() => forward(net, input), [net]);

  // deltas for display: recompute output delta and propagate manually for the
  // gradient-magnitude bars (magnitudes come straight from dW/db)
  const gradMag = net.weights.W.map((wl, l) => wl.map((row, i) => Math.hypot(...row.map((_, j) => dW[l][i][j]))));

  return (
    <MLFrame
      bench="deep"
      title="Backpropagation — the chain rule, walked backward"
      subtitle="One sample, one loss, and the analytic gradients of every parameter (verified against numerical differentiation in our unit tests). Red bars show where the error wants change."
    >
      <>
        <NetDiagram
          layerSizes={[2, 3, 2, 1]}
          weights={net.weights.W}
          activations={a}
          weightScale={1.2}
          ariaLabel="network with backpropagation gradients"
        />
        <Panel label="gradient magnitude per neuron (‖∂L/∂w‖ — how loudly the loss blames it)">
          <HBars
            ariaLabel="gradient magnitudes per layer"
            items={[
              { label: "layer 1 (2→3)", value: Math.hypot(...gradMag[0].flat()), color: B },
              { label: "layer 2 (3→2)", value: Math.hypot(...gradMag[1].flat()), color: B },
              { label: "layer 3 (2→1)", value: Math.hypot(...gradMag[2].flat()), color: B },
            ]}
          />
          <p className="text-[11px] leading-relaxed text-ink-3">
            Gradients shrink as they travel backward through sigmoids (σ′ ≤ 0.25) — switch the activation and watch the
            early layers get more voice.
          </p>
        </Panel>
        <Stats
          items={[
            { label: "prediction", value: a[a.length - 1][0].toFixed(4) },
            { label: "target", value: `${target}` },
            { label: "loss (BCE)", value: loss.toFixed(4), tone: "bad" },
            { label: "∂L/∂b (output)", value: db[db.length - 1][0].toFixed(4), tone: "accent" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "tanh", label: "tanh" },
              { value: "sigmoid", label: "sigmoid" },
              { value: "relu", label: "ReLU" },
            ]}
          />
          <Seg
            segLabel="target"
            value={String(target)}
            onChange={(v) => setTarget(Number(v))}
            options={[
              { value: "1", label: "class 1" },
              { value: "0", label: "class 0" },
            ]}
          />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            For a sigmoid + BCE head, the output delta simplifies beautifully to{" "}
            <span className="font-mono">δ = ŷ − y</span> = {(a[a.length - 1][0] - target).toFixed(4)} — the exact value
            our ∂L/∂b readout shows.
          </p>
        </Panel>
        <Panel label="the same gradients in PyTorch">
          <CodeBlock
            caption="autograd runs the identical chain rule; our engine writes it out by hand."
            code={`loss = torch.nn.functional.binary_cross_entropy(out, y)
loss.backward()
print(net[0].weight.grad.norm())   # the same ‖∂L/∂w‖ bars`}
          />
        </Panel>
        <Expl>
          <p>
            Backprop is two passes: forward (store the activations), then backward — the output's delta is the loss
            derivative, and each earlier layer's delta is the next layer's delta multiplied through the weights and the
            activation derivative: <span className="font-mono">δˡ = (Wˡ⁺¹ᵀ δˡ⁺¹) ⊙ act′(zˡ)</span>. The gradient of every
            weight is just <span className="font-mono">δ × input</span>. Our unit tests verify these against finite
            differences to 5 decimal places — the bars are the mathematics, not a metaphor.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 5 · activation functions
// ---------------------------------------------------------------------------

export function ActivationDemo() {
  const [act, setAct] = useState<ActName>("relu");
  const [zRange, setZRange] = useState(3);
  const a = ACTIVATIONS[act];

  const fPts = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const z = -zRange + (i * 2 * zRange) / 200;
      pts.push({ x: z, y: a.f(z) });
    }
    return pts;
  }, [a, zRange]);
  const dPts = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const z = -zRange + (i * 2 * zRange) / 200;
      pts.push({ x: z, y: a.df(z) });
    }
    return pts;
  }, [a, zRange]);

  // dead-unit fraction on a real batch of pre-activations
  const { dead, zSample } = useMemo(() => {
    const rand = mulberry32(8);
    const zs = Array.from({ length: 300 }, () => (rand() - 0.45) * 4);
    return { dead: zs.filter((z) => a.f(z) === 0).length / zs.length, zSample: zs };
  }, [a]);

  const yMax = Math.max(1.2, ...fPts.map((p) => p.y));
  const dMax = Math.max(1.1, ...dPts.map((p) => p.y));

  return (
    <MLFrame
      bench="deep"
      title="Activation functions — the nonlinearity budget"
      subtitle="The function and its derivative (the quantity backprop actually uses), plus the honest fraction of a 300-neuron batch that is dead under this activation."
    >
      <>
        <CurveChart
          xMin={-zRange}
          xMax={zRange}
          yMin={-1.2}
          yMax={yMax}
          series={[{ points: fPts, color: A, label: `f(z) — ${a.name}`, glow: true }]}
          xLabel="pre-activation z"
          yLabel="f(z)"
          ariaLabel="activation function curve"
          markers={[{ y: 0, color: "#64748B" }]}
          height={260}
        />
        <CurveChart
          xMin={-zRange}
          xMax={zRange}
          yMin={-0.25}
          yMax={dMax}
          series={[{ points: dPts, color: B, label: "f′(z) — what backprop multiplies" }]}
          xLabel="pre-activation z"
          yLabel="f′(z)"
          ariaLabel="activation derivative curve"
          markers={[{ y: 0, color: "#64748B" }]}
          height={230}
        />
        <Stats
          items={[
            { label: "formula", value: a.formula.slice(0, 26) + (a.formula.length > 26 ? "…" : ""), mono: false },
            { label: "dead units (of 300)", value: `${(dead * 300).toFixed(0)} (${(dead * 100).toFixed(1)}%)`, tone: dead > 0.3 ? "bad" : "good" },
            { label: "max f′", value: Math.max(...dPts.map((p) => p.y)).toFixed(2) },
            { label: "f′ at z=0", value: a.df(0).toFixed(3) },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "relu", label: "ReLU" },
              { value: "sigmoid", label: "sigmoid" },
              { value: "tanh", label: "tanh" },
              { value: "leaky", label: "leaky" },
              { value: "gelu", label: "GELU" },
            ]}
          />
          <VizSlider label="z window" symbol="±z" value={zRange} min={1.5} max={6} step={0.5} onChange={setZRange} format={(v) => `±${v.toFixed(1)}`} />
        </Panel>
        <Panel label="why derivatives rule the choice">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>sigmoid</strong>: f′ ≤ 0.25 everywhere — deep stacks multiply many small numbers → vanishing gradients.</li>
            <li><strong>tanh</strong>: f′ ≤ 1, zero-centred — better, still saturating.</li>
            <li><strong>ReLU</strong>: f′ = 1 for z &gt; 0, 0 below — fast, but dead units never recover (see the readout).</li>
            <li><strong>leaky / GELU</strong>: keep a small slope (0.1) or a soft floor below 0 — the modern fixes.</li>
          </ul>
        </Panel>
        <Panel label="the same gallery in PyTorch">
          <CodeBlock
            code={`import torch.nn.functional as F

z = torch.linspace(-${zRange}, ${zRange}, 200)
for name, f in [("relu", F.relu), ("sigmoid", torch.sigmoid),
                ("tanh", torch.tanh), ("gelu", F.gelu)]:
    print(name, f(z).min().item(), f(z).max().item())`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · loss functions
// ---------------------------------------------------------------------------

export function LossDemo() {
  const [lossName, setLossName] = useState<"mse" | "mae" | "bce" | "hinge">("mse");
  const [target, setTarget] = useState<number>(1);
  const loss = LOSSES[lossName];

  const lossPts = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const p = -2 + (i * 6) / 200;
      const y = Math.min(8, loss.loss(target, p));
      if (y < 8) pts.push({ x: p, y });
    }
    return pts;
  }, [loss, target]);
  const gradPts = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const p = -2 + (i * 6) / 200;
      const g = loss.dloss(target, p);
      if (Math.abs(g) < 6) pts.push({ x: p, y: g });
    }
    return pts;
  }, [loss, target]);

  const yMax = Math.max(1.5, ...lossPts.map((p) => p.y));

  return (
    <MLFrame
      bench="deep"
      title="Loss functions — the terrain gradient descent walks"
      subtitle="Loss and its derivative versus the prediction, for one fixed target. The derivative curve is the slope the optimiser actually follows."
    >
      <>
        <CurveChart
          xMin={-2}
          xMax={2}
          yMin={0}
          yMax={yMax}
          series={[{ points: lossPts, color: B, label: `L(ŷ) with y = ${target}`, glow: true }]}
          xLabel="prediction ŷ"
          yLabel="loss"
          ariaLabel="loss versus prediction"
          markers={[{ x: target, label: "perfect prediction", color: GREEN }]}
          height={280}
        />
        <CurveChart
          xMin={-2}
          xMax={2}
          yMin={-4}
          yMax={4}
          series={[{ points: gradPts, color: CYAN, label: "∂L/∂ŷ — the slope it follows" }]}
          xLabel="prediction ŷ"
          yLabel="∂L/∂ŷ"
          ariaLabel="loss derivative versus prediction"
          markers={[{ y: 0, color: "#64748B" }, { x: target, color: GREEN }]}
          height={230}
        />
        <Stats
          items={[
            { label: "loss", value: loss.name },
            { label: "formula", value: loss.formula, mono: false },
            { label: "L at ŷ=target", value: loss.loss(target, target).toFixed(3) },
            { label: "∂L/∂ŷ at ŷ=0", value: loss.dloss(target, 0).toFixed(3) },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="loss"
            value={lossName}
            onChange={setLossName}
            options={[
              { value: "mse", label: "MSE" },
              { value: "mae", label: "MAE" },
              { value: "bce", label: "BCE" },
              { value: "hinge", label: "hinge" },
            ]}
          />
          <Seg
            segLabel="target"
            value={String(target)}
            onChange={(v) => setTarget(Number(v))}
            options={[
              { value: "1", label: "y = 1" },
              { value: "0", label: "y = 0" },
              ...(lossName === "hinge" ? [{ value: "-1", label: "y = −1" }] : []),
            ]}
          />
        </Panel>
        <Panel label="choosing a loss">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>MSE</strong> — regression default; quadratic growth punishes big misses hard (and outliers harder).</li>
            <li><strong>MAE</strong> — robust: constant slope, no explosion on outliers, but zero gradient at perfect.</li>
            <li><strong>BCE</strong> — probabilities; pairs with sigmoid, gradient ŷ − y.</li>
            <li><strong>hinge</strong> — SVM margin loss: zero <em>inside</em> the margin — it only pushes violators.</li>
          </ul>
        </Panel>
        <Panel label="the same losses in PyTorch">
          <CodeBlock
            code={`import torch.nn.functional as F

F.mse_loss(pred, y)      # quadratic
F.l1_loss(pred, y)       # absolute
F.binary_cross_entropy_with_logits(z, y)
F.hinge_embedding_loss(pred, torch.ones_like(pred))`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 7 · gradient descent
// ---------------------------------------------------------------------------

export function GradientDescentDemo() {
  const [surfaceName, setSurfaceName] = useState<"bowl" | "valley" | "saddle">("valley");
  const [lr, setLr] = useState(0.06);
  const [momentum, setMomentum] = useState(0);
  const [steps, setSteps] = useState(40);

  const surface = SURFACES[surfaceName];
  const traj = useMemo(() => gdTrajectory(surface, { x: 2.8, y: 2.0 }, lr, steps, momentum), [surface, lr, steps, momentum]);

  // contour field of the surface
  const contours = useMemo(() => {
    const cells: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < 60; i++)
      for (let j = 0; j < 40; j++) {
        const x = -4 + (i * 8) / 59;
        const y = -3 + (j * 6) / 39;
        cells.push({ x, y, v: surface.f(x, y) });
      }
    return cells;
  }, [surface]);
  const vmax = Math.max(...contours.map((c) => Math.abs(c.v)));

  return (
    <MLFrame
      bench="deep"
      title="Gradient descent — −∇f, step by step"
      subtitle="A real trajectory on a real surface. The slope at each point is computed by the same analytic gradient the engines use; the dot slides down it."
    >
      <>
        <Plane xMin={-4} xMax={4} yMin={-3} yMax={3} xLabel="w₁" yLabel="w₂" ariaLabel="gradient descent trajectory over the loss surface">
          {(m) => (
            <>
              {contours.map((c, i) => (
                <rect
                  key={i}
                  x={m.toX(c.x) - 5}
                  y={m.toY(c.y) - 5}
                  width={10}
                  height={10}
                  fill={c.v >= 0 ? A : B}
                  opacity={0.04 + 0.16 * Math.min(1, Math.abs(c.v) / vmax)}
                />
              ))}
              {/* trajectory */}
              <path
                d={traj.path.map((p, i) => `${i === 0 ? "M" : "L"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")}
                fill="none"
                stroke={GOLD}
                strokeWidth={2}
                strokeLinecap="round"
              />
              {traj.path.map((p, i) => (
                <circle
                  key={`t${i}`}
                  cx={m.toX(p.x)}
                  cy={m.toY(p.y)}
                  r={i === traj.path.length - 1 ? 6 : 3.2}
                  fill={i === traj.path.length - 1 ? GREEN : GOLD}
                  opacity={i === traj.path.length - 1 ? 1 : 0.75}
                />
              ))}
              {traj.diverged && (
                <text x={m.toX(-3.8)} y={m.toY(2.8)} className="fill-current text-[11px] font-semibold" fill={B}>
                  diverged — η too large
                </text>
              )}
            </>
          )}
        </Plane>
        <Stats
          items={[
            { label: "loss now", value: traj.path[traj.path.length - 1].loss.toFixed(4), tone: traj.diverged ? "bad" : "good" },
            { label: "steps taken", value: `${traj.path.length - 1}` },
            { label: "distance to 0", value: Math.hypot(traj.path[traj.path.length - 1].x, traj.path[traj.path.length - 1].y).toFixed(4) },
            { label: "status", value: traj.diverged ? "diverged" : "descending" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="surface"
            value={surfaceName}
            onChange={setSurfaceName}
            options={[
              { value: "bowl", label: "convex bowl" },
              { value: "valley", label: "narrow valley" },
              { value: "saddle", label: "saddle" },
            ]}
          />
          <VizSlider label="learning rate" symbol="η" value={lr} min={0.005} max={0.5} step={0.005} onChange={setLr} format={(v) => v.toFixed(3)} />
          <VizSlider label="momentum β" value={momentum} min={0} max={0.95} step={0.05} onChange={setMomentum} format={(v) => v.toFixed(2)} />
          <VizSlider label="steps" value={steps} min={5} max={120} step={5} onChange={setSteps} format={(v) => `${v}`} />
        </Panel>
        <Panel label="experiments worth running">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>Valley, η = 0.06, β = 0</strong>: zig-zag across the ravine — slow, painful progress.</li>
            <li><strong>Same, β = 0.9</strong>: momentum averages the zig-zag away and the dot glides along the floor.</li>
            <li><strong>Bowl, η = 1.5</strong>: divergence — the step overshoots the curvature and amplifies.</li>
            <li><strong>Saddle</strong>: flat escape is slow at small η; this is the pathology deep nets actually live on.</li>
          </ul>
        </Panel>
        <Panel label="the same descent in PyTorch">
          <CodeBlock
            code={`opt = torch.optim.SGD(net.parameters(), lr=${lr.toFixed(3)}${momentum > 0 ? `, momentum=${momentum.toFixed(2)}` : ""})

loss.backward()   # writes the gradient
opt.step()        # w ← w − η·∇L  (× 1/epoch here)`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 8 · training epochs (step-by-step training)
// ---------------------------------------------------------------------------

export function EpochsDemo() {
  const [dataset, setDataset] = useState<"xor" | "spiral">("xor");
  const [lr, setLr] = useState(0.25);
  const [epochsShown, setEpochsShown] = useState(1);
  const [hidden, setHidden] = useState<number[]>([8]);
  const [playing, setPlaying] = useState(false);
  const [act, setAct] = useState<ActName>("tanh");

  const data = useMemo(() => (dataset === "xor" ? xorData(36, 0.45) : spiralData(45, 1.75, 0.09)), [dataset]);

  const run = useMemo(() => {
    const val = { X: data.X.slice(70), y: data.y.slice(70) };
    const net = createMlp({ hidden, hiddenAct: act, mode: "classify", lr, momentum: 0.9, seed: 11 });
    return trainMlp(net, data.X, data.y, val.X.length ? val.X : data.X, val.y.length ? val.y : data.y, 80);
  }, [data, lr, hidden, act]);

  const state = run.state;
  const trace = run.trace;
  const current = trace[Math.min(epochsShown, trace.length) - 1];

  // replay to the shown epoch: cheap — retrain up to k epochs is wasteful, so
  // we snapshot the weights per epoch? trainMlp returns final only. Instead we
  // retrain to k (small nets, fast).
  const shownState = useMemo(() => {
    const val = { X: data.X.slice(70), y: data.y.slice(70) };
    const net = createMlp({ hidden, hiddenAct: act, mode: "classify", lr, momentum: 0.9, seed: 11 });
    const r = trainMlp(net, data.X, data.y, val.X.length ? val.X : data.X, val.y.length ? val.y : data.y, epochsShown);
    return r.state;
  }, [data, lr, hidden, act, epochsShown]);

  // auto-play
  const playRef = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    playRef.current = window.setInterval(() => {
      setEpochsShown((e) => {
        if (e >= 80) {
          setPlaying(false);
          return e;
        }
        return e + 1;
      });
    }, 260);
    return () => {
      if (playRef.current) window.clearInterval(playRef.current);
    };
  }, [playing]);

  return (
    <MLFrame
      bench="deep"
      title="Training epochs — the boundary learning, one epoch at a time"
      subtitle="Real SGD on real data: the panel at epoch k is the network retrained for exactly k epochs (same seed, same order) — the honest state, not an interpolation."
    >
      <>
        <DecisionPlane
          xMin={-1.6}
          xMax={1.6}
          yMin={-1.6}
          yMax={1.6}
          pts={data.X.map((row, i) => ({ x: row[0], y: row[1], cls: data.y[i] }))}
          classes={["class 0", "class 1"]}
          xLabel="input x₁"
          yLabel="input x₂"
          resolution={44}
          heat
          ariaLabel="neural network decision boundary at the selected epoch"
          predict={(x, y) => mlpPredict(shownState, [x, y])}
        />
        <Stats
          items={[
            { label: "epoch shown", value: `${epochsShown} / 80` },
            { label: "train loss", value: current.loss.toFixed(4) },
            { label: "train accuracy", value: current.trainAcc.toFixed(3) },
            { label: "val accuracy", value: current.valAcc.toFixed(3) },
          ]}
        />
        <CurveChart
          xMin={1}
          xMax={80}
          yMin={0}
          yMax={Math.max(0.8, ...trace.map((t) => t.loss))}
          series={[
            { points: trace.slice(0, epochsShown).map((t) => ({ x: t.epoch, y: t.loss })), color: B, label: "training loss", glow: true },
          ]}
          xLabel="epoch"
          yLabel="loss"
          ariaLabel="training loss up to the shown epoch"
          integerX
          height={200}
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="dataset"
            value={dataset}
            onChange={(v) => {
              setDataset(v);
              setEpochsShown(1);
            }}
            options={[
              { value: "xor", label: "XOR" },
              { value: "spiral", label: "two spirals" },
            ]}
          />
          <VizSlider label="learning rate" symbol="η" value={lr} min={0.05} max={0.8} step={0.05} onChange={setLr} format={(v) => v.toFixed(2)} />
          <VizSlider label="hidden width" value={hidden[0]} min={2} max={12} step={1} onChange={(v) => setHidden([v])} format={(v) => `${v}`} />
          <Seg
            segLabel="activation"
            value={act}
            onChange={setAct}
            options={[
              { value: "tanh", label: "tanh" },
              { value: "relu", label: "ReLU" },
            ]}
          />
          <VizSlider label="epochs shown" value={epochsShown} min={1} max={80} step={1} onChange={setEpochsShown} format={(v) => `${v}`} />
          <div className="flex gap-2">
            <VizButton variant="primary" onClick={() => setPlaying((p) => !p)}>
              {playing ? "pause" : "▶ play"}
            </VizButton>
            <VizButton onClick={() => { setEpochsShown(1); setPlaying(false); }}>reset</VizButton>
          </div>
        </Panel>
        <Panel label="what to watch">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>Epochs 1–5</strong>: the boundary is nearly straight — the net is still roughly linear.</li>
            <li><strong>Epochs 10–40</strong>: curvature appears exactly where the classes interleave.</li>
            <li><strong>XOR</strong> needs the bend; <strong>spirals</strong> need width and patience (try width 10, all 80 epochs).</li>
            <li>Learning rate 0.8: the loss curve becomes jagged — visible overshooting, per epoch.</li>
          </ul>
        </Panel>
        <Panel label="the same loop in PyTorch">
          <CodeBlock
            caption="One epoch = one full pass over the data, shuffling included."
            code={`for epoch in range(${epochsShown}):
    for xb, yb in loader:            # shuffled batches
        loss = F.binary_cross_entropy(net(xb), yb)
        loss.backward()
        opt.step(); opt.zero_grad()
    print(epoch, loss.item())`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 9 · loss curves (train vs validation)
// ---------------------------------------------------------------------------

export function LossCurvesDemo() {
  const [lr, setLr] = useState(0.3);
  const [width, setWidth] = useState(12);
  const [epochs, setEpochs] = useState(140);

  const run = useMemo(() => {
    const { X, y } = spiralData(45, 1.75, 0.1);
    const valIdx = Array.from({ length: X.length }, (_, i) => i).filter((i) => i % 4 === 3);
    const trainIdx = Array.from({ length: X.length }, (_, i) => i).filter((i) => i % 4 !== 3);
    const net = createMlp({ hidden: [width], hiddenAct: "tanh", mode: "classify", lr, momentum: 0.9, seed: 17 });
    return trainMlp(net, trainIdx.map((i) => X[i]), trainIdx.map((i) => y[i]), valIdx.map((i) => X[i]), valIdx.map((i) => y[i]), epochs);
  }, [lr, width, epochs]);

  const trace = run.trace;
  const bestVal = trace.reduce((a, b) => (b.valLoss < a.valLoss ? b : a));
  const finalGap = trace[trace.length - 1].valLoss - trace[trace.length - 1].loss;

  return (
    <MLFrame
      bench="deep"
      title="Loss curves — the two lines that diagnose training"
      subtitle="Training and validation loss from one real run (75/25 split, momentum SGD). Where they part ways is where memorisation begins."
    >
      <>
        <CurveChart
          xMin={1}
          xMax={epochs}
          yMin={0}
          yMax={Math.max(0.9, ...trace.map((t) => t.loss), ...trace.map((t) => t.valLoss))}
          series={[
            { points: trace.map((t) => ({ x: t.epoch, y: t.loss })), color: A, label: "training loss", glow: true },
            { points: trace.map((t) => ({ x: t.epoch, y: t.valLoss })), color: B, label: "validation loss", dashed: true },
          ]}
          xLabel="epoch"
          yLabel="mean BCE loss"
          ariaLabel="training and validation loss curves"
          markers={[
            { x: bestVal.epoch, label: `best val @ ${bestVal.epoch}`, color: GREEN },
            ...(finalGap > 0.15 ? [{ x: Math.round(epochs * 0.6), label: "overfitting zone", color: GOLD }] : []),
          ]}
          integerX
          height={340}
        />
        <Stats
          items={[
            { label: "final train loss", value: trace[trace.length - 1].loss.toFixed(4) },
            { label: "final val loss", value: trace[trace.length - 1].valLoss.toFixed(4) },
            { label: "best val epoch", value: `${bestVal.epoch}`, tone: "accent" },
            { label: "generalisation gap", value: finalGap.toFixed(4), tone: finalGap > 0.15 ? "bad" : "good" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="learning rate" symbol="η" value={lr} min={0.05} max={0.9} step={0.05} onChange={setLr} format={(v) => v.toFixed(2)} />
          <VizSlider label="hidden width" value={width} min={2} max={20} step={1} onChange={setWidth} format={(v) => `${v}`} />
          <VizSlider label="epochs" value={epochs} min={40} max={300} step={10} onChange={setEpochs} format={(v) => `${v}`} />
        </Panel>
        <Panel label="the three diagnoses">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>Both high, together</strong> — underfitting: more capacity (width), more epochs, better lr.</li>
            <li><strong>Train ↓, val ↓ then ↑</strong> — overfitting: the gap is the symptom; early-stop at the green marker.</li>
            <li><strong>Jagged train line</strong> — lr too high: halve η and watch it smooth.</li>
          </ul>
        </Panel>
        <Panel label="the same curves from a real run">
          <CodeBlock
            code={`history = []
for epoch in range(${epochs}):
    tr = step(train_loader)          # returns mean loss
    va = evaluate(val_loader)
    history.append((tr, va))         # both lines, honestly`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 10 · accuracy curves
// ---------------------------------------------------------------------------

export function AccuracyCurvesDemo() {
  const [noise, setNoise] = useState(0.12);
  const [width, setWidth] = useState(8);

  const run = useMemo(() => {
    const { X, y } = spiralData(40, 1.75, noise);
    const valIdx = Array.from({ length: X.length }, (_, i) => i).filter((i) => i % 4 === 3);
    const trainIdx = Array.from({ length: X.length }, (_, i) => i).filter((i) => i % 4 !== 3);
    const net = createMlp({ hidden: [width], hiddenAct: "tanh", mode: "classify", lr: 0.3, momentum: 0.9, seed: 23 });
    return trainMlp(net, trainIdx.map((i) => X[i]), trainIdx.map((i) => y[i]), valIdx.map((i) => X[i]), valIdx.map((i) => y[i]), 120);
  }, [noise, width]);

  const trace = run.trace;
  const bestVal = trace.reduce((a, b) => (b.valAcc > a.valAcc ? b : a));
  const gap = trace[trace.length - 1].trainAcc - trace[trace.length - 1].valAcc;

  return (
    <MLFrame
      bench="deep"
      title="Accuracy curves — and the gap between them"
      subtitle="Same run, different lens: accuracy plateaus early while loss keeps falling — confidence keeps sharpening after correctness is done improving."
    >
      <>
        <CurveChart
          xMin={1}
          xMax={120}
          yMin={0.3}
          yMax={1.02}
          series={[
            { points: trace.map((t) => ({ x: t.epoch, y: t.trainAcc })), color: A, label: "training accuracy", glow: true },
            { points: trace.map((t) => ({ x: t.epoch, y: t.valAcc })), color: B, label: "validation accuracy", dashed: true },
          ]}
          xLabel="epoch"
          yLabel="accuracy"
          ariaLabel="training and validation accuracy curves"
          markers={[
            { y: bestVal.valAcc, label: `best val acc ${bestVal.valAcc.toFixed(3)}`, color: GREEN },
            { x: bestVal.epoch, color: GREEN },
          ]}
          integerX
          height={340}
        />
        <Stats
          items={[
            { label: "final train acc", value: trace[trace.length - 1].trainAcc.toFixed(3) },
            { label: "final val acc", value: trace[trace.length - 1].valAcc.toFixed(3) },
            { label: "best val acc", value: bestVal.valAcc.toFixed(3), tone: "accent" },
            { label: "gap (overfit)", value: gap.toFixed(3), tone: gap > 0.12 ? "bad" : gap > 0.05 ? "warn" : "good" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="spiral noise" symbol="σ" value={noise} min={0} max={0.3} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} />
          <VizSlider label="hidden width" value={width} min={2} max={16} step={1} onChange={setWidth} format={(v) => `${v}`} />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Width 16 + noise 0: the gap opens wide — pure memorisation of a clean signal. Noise 0.3: both curves sag
            — no architecture can separate what overlaps.
          </p>
        </Panel>
        <Panel label="the accuracy / loss contrast">
          <p className="text-[12px] leading-relaxed text-ink-2">
            Compare with the loss-curve bench: accuracy saturates near epoch{" "}
            {trace.findIndex((t) => t.valAcc >= bestVal.valAcc - 0.01) + 1} while validation loss is still falling — the
            model is refining its <em>confidence</em> (probabilities), not its decisions. When you early-stop, decide
            which line you are stopping on.
          </p>
        </Panel>
        <Panel label="reporting honestly">
          <CodeBlock
            caption="Always report the split: an accuracy without its validation story is a rumour."
            code={`val_acc, val_loss = evaluate(net, val_loader)
train_acc = evaluate(net, train_loader)
print(f"train {train_acc:.3f}  val {val_acc:.3f}  gap {train_acc - val_acc:+.3f}")`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 11 · transformer attention
// ---------------------------------------------------------------------------

export function AttentionDemo() {
  const attn = useMemo(() => toyAttention(), []);
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);
  const [showOutputs, setShowOutputs] = useState(false);

  const maxWeight = Math.max(...attn.weights.flat());

  return (
    <MLFrame
      bench="deep"
      title="Transformer attention — softmax(QKᵀ/√d) on a real sentence"
      subtitle="A one-head attention over 'the cat sat on the mat'. Every cell is computed from the actual query–key dot products; hover to see the arithmetic."
    >
      <>
        <AttentionMatrix
          weights={attn.weights}
          tokens={attn.tokens}
          ariaLabel="attention weight matrix for the toy sentence"
          onHover={setHover}
        />
        <Stats
          items={[
            { label: "tokens", value: `${attn.tokens.length}` },
            { label: "max attention", value: maxWeight.toFixed(3) },
            { label: "uniform attention would be", value: (1 / attn.tokens.length).toFixed(3) },
            { label: "head dim d", value: "2 (√d scaling)" },
          ]}
        />
        <Panel label={hover ? `row "${attn.tokens[hover.i]}" → column "${attn.tokens[hover.j]}"` : "hover a cell to inspect it"}>
          {hover ? (
            <p className="font-mono text-[12px] leading-relaxed text-ink-2">
              attention("{attn.tokens[hover.i]}", "{attn.tokens[hover.j]}") = softmax(q{hover.i + 1}·k{hover.j + 1}/√2) ={" "}
              <strong className="text-ink">{attn.weights[hover.i][hover.j].toFixed(4)}</strong>
              <br />
              <span className="text-ink-3">
                row {hover.i + 1}'s softmax mass on column {hover.j + 1} — the share of “{attn.tokens[hover.j]}”'s value
                that “{attn.tokens[hover.i]}” receives. The row sums to exactly 1.
              </span>
            </p>
          ) : (
            <p className="text-[12px] leading-relaxed text-ink-3">
              Each row is one token's query; each column a key's share. Rows sum to exactly 1 — verify any row with a
              calculator.
            </p>
          )}
        </Panel>
        {showOutputs && (
          <Panel label="value outputs (attention-weighted sums of V)">
            <Plane xMin={-2.2} xMax={2.2} yMin={-2.2} yMax={2.2} xLabel="output dim 1" yLabel="output dim 2" ariaLabel="attention output vectors">
              {(m) => (
                <>
                  {attn.outputs.map((o, i) => (
                    <g key={i}>
                      <circle cx={m.toX(o[0])} cy={m.toY(o[1])} r={5} fill={CLASS_COLORS[i % CLASS_COLORS.length]} />
                      <text x={m.toX(o[0]) + 8} y={m.toY(o[1]) - 6} className="fill-current text-[10px] font-mono opacity-75">
                        {attn.tokens[i]}
                      </text>
                    </g>
                  ))}
                  <line x1={m.toX(-2.2)} y1={m.toY(0)} x2={m.toX(2.2)} y2={m.toY(0)} stroke="currentColor" strokeWidth={0.5} opacity={0.2} />
                  <line x1={m.toX(0)} y1={m.toY(-2.2)} x2={m.toX(0)} y2={m.toY(2.2)} stroke="currentColor" strokeWidth={0.5} opacity={0.2} />
                </>
              )}
            </Plane>
          </Panel>
        )}
      </>
      <>
        <Panel label="parameters">
          <ToggleChip active={showOutputs} onClick={() => setShowOutputs(!showOutputs)}>
            show value outputs
          </ToggleChip>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            With d = 2 the whole computation stays inspectable: Q and K are 2-D projections of positional embeddings,
            and the √d scaling is what keeps dot products from saturating softmax.
          </p>
        </Panel>
        <Panel label="the same attention in PyTorch">
          <CodeBlock
            caption="One line of the scaled dot-product attention that runs every transformer."
            code={`import torch

scores = Q @ K.transpose(-2, -1) / (2 ** 0.5)
attn = scores.softmax(dim=-1)      # rows sum to 1
out = attn @ V                     # the outputs toggle`}
          />
        </Panel>
        <Expl>
          <p>
            Attention is a <strong>soft lookup</strong>: each token's query scores every key, softmax turns scores into
            a distribution, and the output is the distribution-weighted average of values. The diagonal is not
            automatically dominant here — the strongest weights emerge from the geometry of the projected embeddings,
            which is why real trained heads develop interpretable patterns (previous-token, syntactic, semantic). In a
            full transformer this block is repeated per head, per layer, with learned Q/K/V — this demo is the atom of
            it, computed for real.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}
