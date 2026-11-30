/**
 * verify-mpl-lab.ts — prove every Matplotlib Lab preset runs cleanly on the
 * pinned build (matplotlib 3.8.4 in .venv-mpl) and constructs at least one
 * figure. The lab's Run buttons must genuinely work.
 *
 * Usage: bun scripts/verify-mpl-lab.ts
 */
import { spawnSync } from "node:child_process";

const RUNNER = process.env.MPL_PYTHON ?? "/home/z/my-project/.venv-mpl/bin/python";

const mod = (await import("../src/components/mpl/lab-page.tsx")) as { PRESETS?: Array<{ id: string; title: string; code: string }> };
const presets = mod.PRESETS;
if (!presets || presets.length === 0) {
  console.error("No PRESETS export found in lab-page.tsx");
  process.exit(1);
}

const FIG_PRELUDE = [
  "import matplotlib",
  'matplotlib.use("agg", force=True)',
  "import matplotlib.figure as _mf",
  "_mpl_fig_count = [0]",
  "_mpl_orig_init = _mf.Figure.__init__",
  "def _mpl_count_init(self, *args, **kwargs):",
  "    _mpl_fig_count[0] += 1",
  "    return _mpl_orig_init(self, *args, **kwargs)",
  "_mf.Figure.__init__ = _mpl_count_init",
].join("\n");
const FIG_TAIL = ['import sys as _sys', '_sys.stderr.write("MPLFIGCOUNT:%d\\n" % _mpl_fig_count[0])'].join("\n");

let failed = 0;
for (const p of presets) {
  const res = spawnSync(RUNNER, ["-I", "-c", FIG_PRELUDE + "\n" + p.code + "\n" + FIG_TAIL], {
    encoding: "utf8",
    timeout: 30_000,
    env: { ...process.env, PYTHONIOENCODING: "utf-8", MPLBACKEND: "agg" },
  });
  const figs = /MPLFIGCOUNT:(\d+)/.exec(res.stderr ?? "")?.[1] ?? "0";
  const banned = /plt\.show\s*\(/.test(p.code);
  if (res.status !== 0 || figs === "0" || banned) {
    failed++;
    console.log(`FAIL ${p.id} (exit ${res.status}, figures ${figs}${banned ? ", contains plt.show()" : ""})`);
    console.log((res.stderr ?? "").split("\n").slice(-4).join("\n"));
  } else {
    console.log(`ok   ${p.id} — exit 0, ${figs} figure(s)`);
  }
}

console.log(`\n${presets.length - failed}/${presets.length} lab presets verified.`);
if (failed > 0) process.exit(1);
