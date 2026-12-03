/**
 * Matplotlib course output verifier — the "no fake output" gate for
 * "Matplotlib: The Complete Course".
 *
 * Proves, by executing with the SAME matplotlib build the in-browser
 * playground runs (matplotlib 3.8.4 + numpy 2.0.2 in .venv-mpl), that
 * every output the course claims is real:
 *
 *   1. code blocks (lang "python")   -> run headless (agg forced),
 *                                       compare stdout against `output`
 *   2. code blocks with expectError  -> run, require nonzero exit and the
 *                                       exact error line in stderr
 *   3. tryIt blocks                  -> must run cleanly (exit 0) unless
 *                                       expectError is true (then must fail);
 *                                       imports restricted to the browser
 *                                       sandbox allowlist
 *   4. plotDoc cards                 -> example must run; exampleOutput must
 *                                       match; exampleExpectError must match
 *   5. plotDemo blocks               -> code must run cleanly AND construct
 *                                       at least one Figure (counted by
 *                                       instrumenting Figure.__init__);
 *                                       optional output must match
 *   5b. animDemo blocks (Part M)     -> must run cleanly, construct >= 1
 *                                       Figure, use NO animation writer,
 *                                       and leave a valid __anim_frames__
 *                                       bridge (ANIMBRIDGE stderr marker,
 *                                       machine-checked)
 *   5c. interactDemo blocks (Part N) -> must run cleanly, construct >= 1
 *                                       Figure, call fig.canvas.draw()
 *                                       BEFORE leaving the session (stale
 *                                       transforms break event delivery),
 *                                       and leave a valid __dv_interact__
 *                                       bridge: a dict with REAL
 *                                       matplotlib.widgets Slider/Button
 *                                       objects (bounds: 1-4 sliders,
 *                                       0-4 buttons, 1-3 open figures) —
 *                                       machine-checked on stderr
 *   6. exercise solutions            -> run, compare against expectedOutput
 *   7. starterExpectError            -> starter must crash with that error
 *   8. project starter + solution    -> must run cleanly AND construct at
 *                                       least one Figure
 *
 * Also enforces the course contract:
 *   - lesson slugs/titles match the pinned SYLLABUS (syllabus.ts) exactly
 *   - 12 exercises per part in tier order (b1..b4, i1..i4, a1..a4)
 *   - 8 assessment questions per part (ids <mpx>-as-1..8)
 *   - quiz shapes (3-4 options, exactly one correct, feedback everywhere)
 *   - lesson minimums (blocks >= 5, objectives >= 3, terms >= 3,
 *     mistakes >= 2, takeaways >= 3, quiz >= 2, why >= 200 chars)
 *   - project brief >= 200 chars, 5-8 requirements, 5-8 steps
 *   - NO plt.show() in any executable code (headless no-op; the browser
 *     renders via savefig). Teach plt.show() in prose only.
 *   - plotViz structural rules (real colormap names, hi>lo data ranges,
 *     sane subplot grids, palettes with hex colors)
 *
 * Usage:
 *   bun scripts/verify-mpl-outputs.ts [--fix] [partLetter...]
 *
 * --fix runs each block and WRITES the real stdout back into the part file
 * (AUTOFILL placeholders and mismatched values), so authors never type
 * outputs by hand. It never invents content: it only copies what running
 * the code actually produced. Crashing code is reported, never "fixed".
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type { MplBlock, MplPart, MplLesson, Exercise, PlotDocBlock, PlotDemoBlock, PlotVizBlock } from "../src/lib/mplcourse/types";
import { MPL_SYLLABUS } from "../src/lib/mplcourse/syllabus";
import { COLORMAP_BY_NAME } from "../src/lib/mplcourse/colormaps.generated";

const RUNNER = process.env.MPL_PYTHON ?? "/home/z/my-project/.venv-mpl/bin/python";
const TIMEOUT_MS = 30_000;
const FIX = process.argv.includes("--fix");
const partArgs = process.argv.filter((a) => !a.startsWith("--") && a.length > 0 && a.length <= 2 && /^[a-rA-R]+$/.test(a));

/** The real colormap names extracted from the pinned build. */
const REAL_COLORMAPS = new Set(Object.keys(COLORMAP_BY_NAME));

/** tryIt blocks also run in the browser sandbox: restrict their imports. */
const TRYIT_IMPORT_ALLOWLIST = new Set([
  "matplotlib", "numpy", "pandas", "math", "io", "datetime", "random",
  "statistics", "itertools", "functools", "collections", "string", "time",
  "base64", // Part M: the frame-inspection bridge encodes frame PNGs
]);

interface Result {
  code: number | null;
  stdout: string;
  stderr: string;
  /** Number of Figure objects constructed (when figureCheck was requested). */
  figures: number | null;
}

/**
 * Headless prelude: force the agg backend BEFORE user code imports pyplot,
 * and instrument Figure.__init__ so we can count constructions.
 */
const AGG_PRELUDE = [
  "import matplotlib",
  'matplotlib.use("agg", force=True)',
].join("\n");

const FIG_PRELUDE = [
  AGG_PRELUDE,
  "import matplotlib.figure as _mf",
  "_mpl_fig_count = [0]",
  "_mpl_orig_init = _mf.Figure.__init__",
  "def _mpl_count_init(self, *args, **kwargs):",
  "    _mpl_fig_count[0] += 1",
  "    return _mpl_orig_init(self, *args, **kwargs)",
  "_mf.Figure.__init__ = _mpl_count_init",
].join("\n");

const FIG_TAIL = [
  "import sys as _sys",
  '_sys.stderr.write("MPLFIGCOUNT:%d\\n" % _mpl_fig_count[0])',
].join("\n");

function usesMpl(code: string): boolean {
  return /matplotlib|plt\.|pyplot/.test(code);
}

function runPython(code: string, opts?: { figureCheck?: boolean }): Result {
  let full = code;
  if (opts?.figureCheck) {
    full = FIG_PRELUDE + "\n" + code + "\n" + FIG_TAIL;
  } else if (usesMpl(code)) {
    full = AGG_PRELUDE + "\n" + code;
  }
  const res = spawnSync(RUNNER, ["-I", "-c", full], {
    encoding: "utf8",
    timeout: TIMEOUT_MS,
    env: { ...process.env, PYTHONIOENCODING: "utf-8", MPLBACKEND: "agg" },
  });
  if (res.error) {
    return { code: null, stdout: "", stderr: res.error.message, figures: null };
  }
  let figures: number | null = null;
  if (opts?.figureCheck) {
    const m = /MPLFIGCOUNT:(\d+)/.exec(res.stderr ?? "");
    figures = m ? Number(m[1]) : 0;
  }
  return { code: res.status, stdout: res.stdout ?? "", stderr: res.stderr ?? "", figures };
}

function normalize(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();
}

const failures: string[] = [];
const counts = { checked: 0, passed: 0, failed: 0, fixed: 0 };

function fail(where: string, message: string) {
  failures.push(`[${where}] ${message}`);
  counts.failed++;
}

function ok() {
  counts.passed++;
}

/** Where the lesson lives on disk (part files map to letters a.ts..r.ts). */
function partFile(letter: string): string {
  return `/home/z/my-project/src/content/matplotlib/part-${letter.toLowerCase()}.ts`;
}

// ---------------------------------------------------------------------------
// autofill machinery
// ---------------------------------------------------------------------------

interface FixNote {
  file: string;
  key: string;
  needle: string;
  replacement: string;
  where: string;
}

const fixes: Array<FixNote & { occurrence: number }> = [];

/** Register a fix: replace the next occurrence of `key: needle` in file. */
function addFix(where: string, file: string, key: string, needle: string, replacement: string) {
  const existing = fixes.filter((f) => f.file === file && f.key === key && f.needle === needle).length;
  fixes.push({ file, key, needle, replacement, where, occurrence: existing });
}

/** Replace a `key: needle` occurrence in a file with the real output. */
function applyFix(file: string, key: string, needle: string, replacement: string): boolean {
  const src = readFileSync(file, "utf8");
  const value = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const tpl = (s: string) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const variants = [`"${value(needle)}"`, "`" + tpl(needle) + "`"];
  const head = `${key}: `;
  let idx = -1;
  let used: string | null = null;
  for (const v of variants) {
    const at = src.indexOf(head + v);
    if (at !== -1) {
      idx = at;
      used = v;
      break;
    }
  }
  if (idx === -1 || !used) return false;
  const newStr = "`" + tpl(replacement) + "`";
  const out = src.slice(0, idx) + head + newStr + src.slice(idx + head.length + used.length);
  writeFileSync(file, out);
  return true;
}

function tryFix(where: string, file: string, key: string, oldValue: string, res: Result): boolean {
  if (!FIX) return false;
  if (res.code !== 0) return false;
  const actual = normalize(res.stdout);
  if (actual === normalize(oldValue)) return false;
  addFix(where, file, key, oldValue, actual);
  return true;
}

/** plt.show() is banned in executable code (headless no-op; browser renders via savefig). */
function checkNoShow(where: string, code: string): boolean {
  if (/plt\.show\s*\(/.test(code)) {
    fail(where, "plt.show() is banned in course code — it is a no-op headless and the browser renders figures via savefig. Teach plt.show() in prose only.");
    return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// block checks
// ---------------------------------------------------------------------------

function checkCodeBlock(part: MplPart, lesson: MplLesson, block: Extract<MplBlock, { kind: "code" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi}`;
  const file = partFile(part.letter);
  const lang = block.lang ?? "python";
  if (lang !== "python") return; // bash/text/repl are display-only in this course (repl is banned below)

  counts.checked++;
  if (lang === "python" && !checkNoShow(where, block.code)) return;

  const res = runPython(block.code);
  if (block.expectError) {
    if (res.code === 0) {
      fail(where, `expected an error (${block.expectError}) but the code ran cleanly:\n${res.stdout}`);
    } else if (!normalize(res.stderr).includes(block.expectError)) {
      fail(where, `expected error line "${block.expectError}" not found in stderr:\n${res.stderr.trim()}`);
    } else ok();
    return;
  }
  if (res.code !== 0) {
    fail(where, `claimed an output but the code crashes:\n${res.stderr.trim()}`);
    return;
  }
  if (block.output === undefined) {
    fail(where, `python block has no output field — add output: "AUTOFILL" and run with --fix (actual stdout was:\n${res.stdout})`);
    return;
  }
  if (normalize(block.output) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (tryFix(where, file, "output", block.output, res)) {
    counts.fixed++;
    ok();
  } else {
    fail(where, `output mismatch (could not auto-fix — value not found verbatim).\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

function checkPlotDoc(part: MplPart, lesson: MplLesson, block: PlotDocBlock, bi: number) {
  const where = `${part.letter}/${lesson.slug} plotDoc:${block.name}`;
  const file = partFile(part.letter);
  counts.checked++;
  if (!checkNoShow(where, block.example)) return;
  const res = runPython(block.example);
  if (block.exampleExpectError) {
    if (res.code === 0) {
      fail(where, `expected error (${block.exampleExpectError}) but the example ran cleanly`);
    } else if (!normalize(res.stderr).includes(block.exampleExpectError)) {
      fail(where, `expected error line "${block.exampleExpectError}" not found:\n${res.stderr.trim()}`);
    } else ok();
    return;
  }
  if (res.code !== 0) {
    fail(where, `example crashes:\n${res.stderr.trim()}`);
    return;
  }
  if (block.exampleOutput === undefined) {
    fail(where, `plotDoc example has no exampleOutput — add exampleOutput: "AUTOFILL" and run with --fix (actual stdout:\n${res.stdout})`);
    return;
  }
  if (normalize(block.exampleOutput) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (tryFix(where, file, "exampleOutput", block.exampleOutput, res)) {
    counts.fixed++;
    ok();
  } else {
    fail(where, `exampleOutput mismatch.\n--- claimed ---\n${normalize(block.exampleOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

function checkPlotDemo(part: MplPart, lesson: MplLesson, block: PlotDemoBlock, bi: number) {
  const where = `${part.letter}/${lesson.slug} plotDemo:${block.title}`;
  const file = partFile(part.letter);
  counts.checked++;
  if (!checkNoShow(where, block.code)) return;
  const res = runPython(block.code, { figureCheck: true });
  if (res.code !== 0) {
    fail(where, `demo must run cleanly headless but crashes:\n${res.stderr.trim()}`);
    return;
  }
  if ((res.figures ?? 0) < 1) {
    fail(where, `demo must construct at least one Figure (constructed: ${res.figures})`);
    return;
  }
  if (block.output !== undefined && normalize(block.output) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (block.output === undefined) {
    ok(); // figure-only demo: no output claimed, nothing to fill
    return;
  }
  if (tryFix(where, file, "output", block.output, res)) {
    counts.fixed++;
    ok();
  } else {
    fail(where, `demo output mismatch.\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

/** Headless tail appended to animDemo code: proves the run left a valid
 * __anim_frames__ bridge (one entry per generated frame, labels aligned)
 * AND that no animation writer was used to produce them. */
const ANIM_BRIDGE_TAIL = [
  "import sys as _asys",
  "_frames_ok = False",
  "_detail = 'no __anim_frames__ global left by the code'",
  "if '__anim_frames__' in globals():",
  "    _d = __anim_frames__",
  "    if isinstance(_d, dict) and isinstance(_d.get('images'), list) and len(_d['images']) >= 1:",
  "        _labels = _d.get('labels')",
  "        _frames_ok = _labels is None or (isinstance(_labels, list) and len(_labels) == len(_d['images']))",
  "        if _frames_ok:",
  "            _detail = 'frames=%d labels=%d' % (len(_d['images']), 0 if _labels is None else len(_labels))",
  "        else:",
  "            _detail = 'labels length %d does not match %d images' % (len(_labels), len(_d['images']))",
  "    else:",
  "        _detail = 'images missing or empty'",
  "_asys.stderr.write('ANIMBRIDGE:%s|%s' % (_frames_ok, _detail))",
].join("\n");

function checkAnimDemo(part: MplPart, lesson: MplLesson, block: Extract<MplBlock, { kind: "animDemo" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} animDemo:${block.title}`;
  const file = partFile(part.letter);
  counts.checked++;
  if (!checkNoShow(where, block.code)) return;
  // an animation demo must never depend on a writer (browser parity)
  if (/\b(PillowWriter|FFMpegWriter|FFMpegFileWriter|HTMLWriter|to_jshtml|to_html5_video|\.save\s*\()/.test(block.code)) {
    fail(where, "animDemo code must not use animation writers, to_jshtml/to_html5_video, or anim.save — the browser has no writers (drive frames via _init_draw/new_saved_frame_seq/_draw_next_frame)");
    return;
  }
  const res = runPython(block.code + "\n" + ANIM_BRIDGE_TAIL, { figureCheck: true });
  if (res.code !== 0) {
    fail(where, `animDemo must run cleanly headless but crashes:\n${res.stderr.trim()}`);
    return;
  }
  if ((res.figures ?? 0) < 1) {
    fail(where, `animDemo must construct at least one Figure (constructed: ${res.figures})`);
    return;
  }
  const m = res.stderr.match(/ANIMBRIDGE:([^\n]*)/);
  const bridge = m ? m[1] : "ANIMBRIDGE marker missing";
  if (!bridge.startsWith("True|")) {
    fail(where, `animDemo must leave a valid __anim_frames__ bridge for the frame viewer — ${bridge}`);
    return;
  }
  if (block.output !== undefined && normalize(block.output) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (block.output === undefined) {
    ok(); // frames-only demo: no output claimed, nothing to fill
    return;
  }
  if (tryFix(where, file, "output", block.output, res)) {
    counts.fixed++;
    ok();
  } else {
    fail(where, `animDemo output mismatch.\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

/** __dv_interact__ bridge tail (Part N): proves an interactDemo left a
 * VALID interactive-session contract — a dict whose sliders list holds
 * real matplotlib.widgets.Slider instances, whose buttons list holds real
 * matplotlib.widgets.Button instances, within the platform's bounds, and
 * that at least one figure is still open (the session needs it alive). */
const INTERACT_BRIDGE_TAIL = [
  "import sys as _isys",
  "_inter_ok = False",
  "_idetail = 'no __dv_interact__ global left by the code'",
  "if '__dv_interact__' in globals():",
  "    _d = __dv_interact__",
  "    from matplotlib.widgets import Slider as _Sl, Button as _Bt",
  "    _sl = _d.get('sliders', []) if isinstance(_d, dict) else []",
  "    _bt = _d.get('buttons', []) if isinstance(_d, dict) else []",
  "    if not isinstance(_d, dict) or not isinstance(_sl, list) or not isinstance(_bt, list):",
  "        _idetail = 'contract must be a dict with sliders/buttons lists'",
  "    elif not (0 <= len(_sl) <= 4 and 0 <= len(_bt) <= 4):",
  "        _idetail = 'too many widgets (max 4 sliders, 4 buttons)'",
  "    elif not all(isinstance(w, _Sl) for w in _sl):",
  "        _idetail = 'sliders list must hold matplotlib.widgets.Slider objects'",
  "    elif not all(isinstance(w, _Bt) for w in _bt):",
  "        _idetail = 'buttons list must hold matplotlib.widgets.Button objects'",
  "    else:",
  "        import matplotlib.pyplot as _plt",
  "        _figs = list(_plt.get_fignums())",
  "        if not (1 <= len(_figs) <= 3):",
  "            _idetail = 'session needs 1-3 open figures (found %d)' % len(_figs)",
  "        else:",
  "            _inter_ok = True",
  "            _idetail = 'sliders=%d buttons=%d figs=%d' % (len(_sl), len(_bt), len(_figs))",
  "_isys.stderr.write('INTERACTBRIDGE:%s|%s' % (_inter_ok, _idetail))",
].join("\n");

function checkInteractDemo(part: MplPart, lesson: MplLesson, block: Extract<MplBlock, { kind: "interactDemo" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} interactDemo:${block.title}`;
  const file = partFile(part.letter);
  counts.checked++;
  if (!checkNoShow(where, block.code)) return;
  // the interactions contract: events are only trustworthy after the
  // figure's first draw settles the transforms (stale viewLim -> wrong
  // xdata, missed picks) — the same wake rule Part M discovered
  if (!/\.draw\s*\(\s*\)/.test(block.code)) {
    fail(where, "interactDemo must call fig.canvas.draw() before leaving the session — transforms must be settled before any event is delivered");
    return;
  }
  const res = runPython(block.code + "\n" + INTERACT_BRIDGE_TAIL, { figureCheck: true });
  if (res.code !== 0) {
    fail(where, `interactDemo must run cleanly headless but crashes:\n${res.stderr.trim()}`);
    return;
  }
  if ((res.figures ?? 0) < 1) {
    fail(where, `interactDemo must construct at least one Figure (constructed: ${res.figures})`);
    return;
  }
  const m = res.stderr.match(/INTERACTBRIDGE:([^\n]*)/);
  const bridge = m ? m[1] : "INTERACTBRIDGE marker missing";
  if (!bridge.startsWith("True|")) {
    fail(where, `interactDemo must leave a valid __dv_interact__ bridge for the interactive session — ${bridge}`);
    return;
  }
  if (block.output !== undefined && normalize(block.output) === normalize(res.stdout)) {
    ok();
    return;
  }
  if (block.output === undefined) {
    ok(); // session-only demo: no output claimed, nothing to fill
    return;
  }
  if (tryFix(where, file, "output", block.output, res)) {
    counts.fixed++;
    ok();
  } else {
    fail(where, `interactDemo output mismatch.\n--- claimed ---\n${normalize(block.output)}\n--- actual ---\n${normalize(res.stdout)}`);
  }
}

function checkTryIt(part: MplPart, lesson: MplLesson, block: Extract<MplBlock, { kind: "tryIt" }>, bi: number) {
  const where = `${part.letter}/${lesson.slug} block#${bi} (tryIt)`;
  counts.checked++;
  if (!checkNoShow(where, block.code)) return;
  // import allowlist: the browser sandbox can only load these
  const imports = [...block.code.matchAll(/^\s*(?:from|import)\s+([A-Za-z_][\w.]*)/gm)].map((m) => m[1].split(".")[0]);
  const banned = imports.filter((m) => !TRYIT_IMPORT_ALLOWLIST.has(m));
  if (banned.length > 0) {
    fail(where, `tryIt imports ${[...new Set(banned)].join(", ")} — not in the browser-sandbox allowlist`);
    return;
  }
  const res = runPython(block.code);
  if (block.expectError) {
    if (res.code === 0) fail(where, `tryIt expected to crash but ran cleanly:\n${res.stdout}`);
    else ok();
  } else if (res.code !== 0) {
    fail(where, `tryIt starter must run cleanly but crashes:\n${res.stderr.trim()}`);
  } else ok();
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function checkPlotViz(part: MplPart, lesson: MplLesson, block: PlotVizBlock, bi: number) {
  const where = `${part.letter}/${lesson.slug} plotViz#${bi} (${block.mode})`;
  counts.checked++;
  switch (block.mode) {
    case "subplots": {
      const presets = block.presets ?? [];
      if (presets.length === 0) {
        fail(where, "subplots visualization requires at least one preset");
        return;
      }
      for (const p of presets) {
        if (p.rows < 1 || p.cols < 1 || p.rows * p.cols > 16) {
          fail(where, `preset "${p.label}" is not a sane grid (rows=${p.rows}, cols=${p.cols})`);
          return;
        }
      }
      break;
    }
    case "scale": {
      const r = block.dataRange;
      if (!r || !(r.hi > r.lo)) {
        fail(where, "scale visualization requires dataRange with hi > lo");
        return;
      }
      break;
    }
    case "colormap": {
      const names = block.colormapNames ?? [];
      if (names.length === 0) {
        fail(where, "colormap visualization requires at least one colormap name");
        return;
      }
      const unknown = names.filter((n) => !REAL_COLORMAPS.has(n));
      if (unknown.length > 0) {
        fail(where, `colormap names not in the real extracted set: ${unknown.join(", ")}`);
        return;
      }
      break;
    }
    case "colorblind": {
      const palettes = block.palettes ?? [];
      if (palettes.length === 0) {
        fail(where, "colorblind visualization requires at least one palette");
        return;
      }
      for (const p of palettes) {
        if (p.colors.length < 2 || !p.colors.every((c) => HEX_RE.test(c))) {
          fail(where, `palette "${p.name}" needs >= 2 six-digit hex colors`);
          return;
        }
      }
      break;
    }
    case "coordinates": {
      const lim = block.limits;
      const pt = block.point;
      if (!lim || !(lim.xmax > lim.xmin) || !(lim.ymax > lim.ymin)) {
        fail(where, "coordinates visualization requires limits with max > min on both axes");
        return;
      }
      if (!pt || pt.x < lim.xmin || pt.x > lim.xmax || pt.y < lim.ymin || pt.y > lim.ymax) {
        fail(where, "coordinates visualization requires the point inside the limits");
        return;
      }
      break;
    }
    case "norm": {
      const r = block.dataRange;
      if (!r || !(r.hi > r.lo)) {
        fail(where, "norm visualization requires dataRange with hi > lo");
        return;
      }
      const names = block.colormapNames ?? [];
      if (names.length === 0) {
        fail(where, "norm visualization requires at least one colormap name");
        return;
      }
      const unknown = names.filter((n) => !REAL_COLORMAPS.has(n));
      if (unknown.length > 0) {
        fail(where, `colormap names not in the real extracted set: ${unknown.join(", ")}`);
        return;
      }
      if (block.center !== undefined && !(r.lo < block.center && block.center < r.hi)) {
        fail(where, `norm center ${block.center} must satisfy lo < center < hi (${r.lo} < c < ${r.hi})`);
        return;
      }
      break;
    }
    case "anatomy": {
      if (!block.title || block.title.trim().length < 3) {
        fail(where, "anatomy visualization requires a meaningful title");
        return;
      }
      break;
    }
    case "layout": {
      const patterns = block.patterns ?? [];
      if (patterns.length === 0) {
        fail(where, "layout visualization requires at least one pattern");
        return;
      }
      for (const p of patterns) {
        if (p.rows < 1 || p.cols < 1 || p.rows > 4 || p.cols > 4) {
          fail(where, `pattern "${p.label}" is not a sane grid (rows=${p.rows}, cols=${p.cols})`);
          return;
        }
        if (!p.code || p.code.trim().length < 10) {
          fail(where, `pattern "${p.label}" needs the canonical matplotlib spelling in code`);
          return;
        }
        // panels must stay in bounds and never double-cover a cell
        // (uncovered cells are legitimate design — mosaic holes)
        const covered = new Set<string>();
        for (const [r0, r1, c0, c1] of p.panels) {
          if (r0 < 0 || r1 <= r0 || r1 > p.rows || c0 < 0 || c1 <= c0 || c1 > p.cols) {
            fail(where, `pattern "${p.label}" has a panel out of bounds: [${r0}, ${r1}, ${c0}, ${c1}]`);
            return;
          }
          for (let r = r0; r < r1; r++) {
            for (let c = c0; c < c1; c++) {
              const key = `${r},${c}`;
              if (covered.has(key)) {
                fail(where, `pattern "${p.label}" covers cell (${r}, ${c}) more than once`);
                return;
              }
              covered.add(key);
            }
          }
        }
      }
      break;
    }
    case "boxplot": {
      const datasets = block.datasets ?? [];
      if (datasets.length === 0) {
        fail(where, "boxplot visualization requires at least one dataset");
        return;
      }
      for (const d of datasets) {
        if (!Array.isArray(d.values) || d.values.length < 5) {
          fail(where, `dataset "${d.label}" needs at least 5 values`);
          return;
        }
        if (!d.values.every((v) => typeof v === "number" && Number.isFinite(v))) {
          fail(where, `dataset "${d.label}" contains a non-finite value`);
          return;
        }
      }
      const k = block.whiskerK ?? 1.5;
      if (!(k >= 0.5 && k <= 3)) {
        fail(where, `whiskerK ${k} must be within [0.5, 3]`);
        return;
      }
      break;
    }
    case "dataplot": {
      const tables = block.dataTables ?? [];
      if (tables.length === 0) {
        fail(where, "dataplot visualization requires at least one data table");
        return;
      }
      for (const t of tables) {
        if (!Array.isArray(t.values) || t.values.length === 0 || t.values.some((r) => r.length === 0)) {
          fail(where, `table "${t.label}" needs at least one values row with entries`);
          return;
        }
        const n = t.values[0].length;
        if (t.values.some((r) => r.length !== n)) {
          fail(where, `table "${t.label}" has ragged values rows (need equal length ${n})`);
          return;
        }
        if (t.kind === "frame" && (!t.columns || t.columns.length !== t.values.length)) {
          fail(where, `frame "${t.label}" needs one column name per values row`);
          return;
        }
        if (t.index && t.index.length !== n) {
          fail(where, `table "${t.label}" index length ${t.index.length} != values length ${n}`);
          return;
        }
        if (t.values.flat().some((v) => v !== null && typeof v !== "number")) {
          fail(where, `table "${t.label}" contains a non-number, non-null value`);
          return;
        }
      }
      break;
    }
    case "threed": {
      const scenes = block.threed ?? [];
      if (scenes.length === 0) {
        fail(where, "threed visualization requires at least one scene");
        return;
      }
      for (const sc of scenes) {
        if (!Array.isArray(sc.sensors) || sc.sensors.length < 2) {
          fail(where, `scene "${sc.label}" needs at least two sensors`);
          return;
        }
        const lim = sc.limits;
        if (!(lim.xmax > lim.xmin) || !(lim.ymax > lim.ymin) || !(lim.zmax > lim.zmin)) {
          fail(where, `scene "${sc.label}" needs max > min on all three axes`);
          return;
        }
        const t = sc.terrain;
        if (
          !Array.isArray(t.x) || !Array.isArray(t.y) || !Array.isArray(t.z) ||
          t.z.length !== t.y.length || t.z.length === 0 ||
          t.z.some((row) => row.length !== t.x.length) ||
          t.x.some((v) => !Number.isFinite(v)) || t.y.some((v) => !Number.isFinite(v)) ||
          t.z.some((row) => row.some((v) => !Number.isFinite(v)))
        ) {
          fail(where, `scene "${sc.label}" terrain must be a rectangular finite grid (z[i].length == x.length, z.length == y.length)`);
          return;
        }
        for (const s of sc.sensors) {
          if (
            !Number.isFinite(s.x) || !Number.isFinite(s.y) || !Number.isFinite(s.z) ||
            s.x < lim.xmin || s.x > lim.xmax || s.y < lim.ymin || s.y > lim.ymax ||
            s.z < lim.zmin || s.z > lim.zmax
          ) {
            fail(where, `scene "${sc.label}" has a sensor outside the limits or non-finite: (${s.x}, ${s.y}, ${s.z})`);
            return;
          }
          if (s.value !== undefined && !Number.isFinite(s.value)) {
            fail(where, `scene "${sc.label}" has a non-finite sensor value`);
            return;
          }
        }
      }
      break;
    }
    case "timeseries": {
      const sets = block.timeSeries ?? [];
      if (sets.length === 0) {
        fail(where, "timeseries visualization requires at least one dataset");
        return;
      }
      const ISO_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/;
      for (const s of sets) {
        if (!Array.isArray(s.points) || s.points.length < 2) {
          fail(where, `dataset "${s.label}" needs at least two points`);
          return;
        }
        for (const p of s.points) {
          if (!ISO_RE.test(p.date)) {
            fail(where, `dataset "${s.label}" has a non-ISO date: ${p.date}`);
            return;
          }
          if (p.value !== null && typeof p.value !== "number") {
            fail(where, `dataset "${s.label}" has a non-number, non-null value`);
            return;
          }
        }
        for (const e of s.events ?? []) {
          if (!ISO_RE.test(e.date)) {
            fail(where, `dataset "${s.label}" event has a non-ISO date: ${e.date}`);
            return;
          }
        }
        for (const sp of s.spans ?? []) {
          if (!ISO_RE.test(sp.from) || !ISO_RE.test(sp.to) || sp.to < sp.from) {
            fail(where, `dataset "${s.label}" span needs ISO dates with to >= from`);
            return;
          }
        }
      }
      break;
    }
  }
  ok();
}

// ---------------------------------------------------------------------------
// exercise / project checks
// ---------------------------------------------------------------------------

function checkExercise(part: MplPart, ex: Exercise) {
  const where = `${part.letter}/${ex.id} (${ex.tier})`;
  const file = partFile(part.letter);

  if (ex.starterExpectError) {
    counts.checked++;
    const res = runPython(ex.starter ?? "");
    if (res.code === 0) {
      fail(where, `starterExpectError declared but starter runs cleanly`);
    } else if (!normalize(res.stderr).includes(ex.starterExpectError)) {
      fail(where, `starter does not produce the declared error "${ex.starterExpectError}":\n${res.stderr.trim()}`);
    } else ok();
  }

  if (ex.solution !== undefined) {
    counts.checked++;
    if (!checkNoShow(where, ex.solution)) return;
    const res = runPython(ex.solution);
    if (res.code !== 0) {
      fail(where, `solution crashes:\n${res.stderr.trim()}`);
      return;
    }
    if (ex.expectedOutput !== undefined && normalize(res.stdout) === normalize(ex.expectedOutput)) {
      ok();
      return;
    }
    if (ex.expectedOutput === undefined) {
      // no auto-check claimed — allowed for figure-only exercises
      ok();
      return;
    }
    if (tryFix(where, file, "expectedOutput", ex.expectedOutput, res)) {
      counts.fixed++;
      ok();
    } else {
      fail(where, `solution output mismatch.\n--- expectedOutput ---\n${normalize(ex.expectedOutput)}\n--- actual ---\n${normalize(res.stdout)}`);
    }
  } else if (ex.expectedOutput !== undefined) {
    fail(where, "expectedOutput declared without a solution — nothing to verify against");
  }
}

function checkProject(part: MplPart) {
  const where = `${part.letter}/project (${part.project.title})`;
  counts.checked++;
  if (!checkNoShow(where, part.project.starter)) return;
  const res = runPython(part.project.starter, { figureCheck: true });
  if (res.code !== 0) {
    fail(where, `project starter must run cleanly but crashes:\n${res.stderr.trim()}`);
    return;
  }
  if ((res.figures ?? 0) < 1) {
    fail(where, `project starter must construct at least one Figure (constructed: ${res.figures})`);
    return;
  }
  if (part.project.solution) {
    counts.checked++;
    if (!checkNoShow(`${where}/solution`, part.project.solution)) return;
    const sres = runPython(part.project.solution, { figureCheck: true });
    if (sres.code !== 0) {
      fail(where, `project solution crashes:\n${sres.stderr.trim()}`);
      return;
    }
    if ((sres.figures ?? 0) < 1) {
      fail(where, `project solution must construct at least one Figure`);
      return;
    }
    ok();
  }
  ok();
}

// ---------------------------------------------------------------------------
// structure checks — the course contract
// ---------------------------------------------------------------------------

function checkLessonStructure(part: MplPart, lesson: MplLesson) {
  const where = `structure/${part.letter}/${lesson.slug}`;
  counts.checked++;
  let bad = false;
  if (lesson.blocks.length < 5) { fail(where, `lesson has only ${lesson.blocks.length} blocks (minimum 5)`); bad = true; }
  if (lesson.objectives.length < 3) { fail(where, `objectives: ${lesson.objectives.length} (minimum 3)`); bad = true; }
  if (lesson.terms.length < 3) { fail(where, `terms: ${lesson.terms.length} (minimum 3)`); bad = true; }
  if (lesson.mistakes.length < 2) { fail(where, `mistakes: ${lesson.mistakes.length} (minimum 2)`); bad = true; }
  if (lesson.takeaways.length < 3) { fail(where, `takeaways: ${lesson.takeaways.length} (minimum 3)`); bad = true; }
  if (lesson.quiz.length < 2) { fail(where, `quiz questions: ${lesson.quiz.length} (minimum 2)`); bad = true; }
  if (lesson.why.length < 200) { fail(where, `"why" is only ${lesson.why.length} characters (minimum 200)`); bad = true; }
  for (let qi = 0; qi < lesson.quiz.length; qi++) {
    const q = lesson.quiz[qi];
    const qw = `${where} quiz#${qi + 1}`;
    if (q.options.length < 3 || q.options.length > 4) { fail(qw, `${q.options.length} options (need 3-4)`); bad = true; }
    const correct = q.options.filter((o) => o.correct).length;
    if (correct !== 1) { fail(qw, `${correct} correct options (need exactly 1)`); bad = true; }
    if (q.options.some((o) => !o.feedback || o.feedback.trim().length < 10)) { fail(qw, "every option needs meaningful feedback (>= 10 chars)"); bad = true; }
    if (!q.explanation || q.explanation.trim().length < 20) { fail(qw, "question needs a takeaway explanation"); bad = true; }
    const expectedId = `${lesson.slug}-q${qi + 1}`;
    if (q.id !== expectedId) { fail(qw, `quiz id "${q.id}" should be "${expectedId}"`); bad = true; }
  }
  if (!bad) ok();
}

function checkPartStructure(part: MplPart) {
  const where = `structure/${part.letter}`;
  counts.checked++;
  let bad = false;

  // 12 exercises, tier order b1..b4, i1..i4, a1..a4
  const prefix = `mp${part.letter.toLowerCase()}`;
  const expected = [
    ...[1, 2, 3, 4].map((n) => ({ id: `${prefix}-b${n}`, tier: "beginner" as const })),
    ...[1, 2, 3, 4].map((n) => ({ id: `${prefix}-i${n}`, tier: "intermediate" as const })),
    ...[1, 2, 3, 4].map((n) => ({ id: `${prefix}-a${n}`, tier: "advanced" as const })),
  ];
  if (part.exercises.length !== 12) {
    fail(where, `part has ${part.exercises.length} exercises (need 12: 4 beginner, 4 intermediate, 4 advanced)`);
    bad = true;
  }
  part.exercises.forEach((ex, i) => {
    if (expected[i] && (ex.id !== expected[i].id || ex.tier !== expected[i].tier)) {
      fail(where, `exercise #${i + 1} is "${ex.id}" (${ex.tier}) — expected "${expected[i].id}" (${expected[i].tier})`);
      bad = true;
    }
    if (ex.prompt.trim().length < 120) {
      fail(where, `exercise ${ex.id} prompt is only ${ex.prompt.trim().length} chars (minimum 120)`);
      bad = true;
    }
  });

  // 8 assessment questions with pinned ids
  if (part.assessment.length !== 8) {
    fail(where, `part has ${part.assessment.length} assessment questions (need 8)`);
    bad = true;
  }
  part.assessment.forEach((q, i) => {
    const qw = `${where}/${q.id}`;
    const expectedId = `${prefix}-as-${i + 1}`;
    if (q.id !== expectedId) { fail(qw, `assessment id "${q.id}" should be "${expectedId}"`); bad = true; }
    const correct = q.options.filter((o) => o.correct).length;
    if (q.options.length < 3 || q.options.length > 4 || correct !== 1) {
      fail(qw, "assessment question needs 3-4 options with exactly one correct");
      bad = true;
    }
  });

  // project minimums
  const proj = part.project;
  if (proj.brief.trim().length < 200) { fail(where, `project brief is only ${proj.brief.trim().length} chars (minimum 200)`); bad = true; }
  if (proj.requirements.length < 5 || proj.requirements.length > 8) { fail(where, `project has ${proj.requirements.length} requirements (need 5-8)`); bad = true; }
  if (proj.steps.length < 5 || proj.steps.length > 8) { fail(where, `project has ${proj.steps.length} steps (need 5-8)`); bad = true; }

  if (!bad) ok();
}

function checkSyllabus(part: MplPart) {
  const entry = MPL_SYLLABUS.find((p) => p.letter === part.letter);
  const where = `syllabus/${part.letter}`;
  counts.checked++;
  if (!entry) {
    fail(where, `part letter ${part.letter} is not in the pinned syllabus`);
    return;
  }
  const requiredSlugs = entry.lessons.map((l) => l.slug);
  const actual = part.lessons.map((l) => l.slug);
  const missing = requiredSlugs.filter((slug) => !actual.includes(slug));
  const extra = actual.filter((slug) => !requiredSlugs.includes(slug));
  let bad = false;
  if (missing.length > 0) { fail(where, `missing lessons: ${missing.join(", ")} (found: ${actual.join(", ")})`); bad = true; }
  if (extra.length > 0) { fail(where, `unexpected lessons not in syllabus: ${extra.join(", ")}`); bad = true; }
  // titles must match the pinned syllabus too
  for (const lesson of part.lessons) {
    const pinned = entry.lessons.find((l) => l.slug === lesson.slug);
    if (pinned && pinned.title !== lesson.title) {
      fail(where, `lesson ${lesson.slug} title "${lesson.title}" does not match pinned "${pinned.title}"`);
      bad = true;
    }
  }
  if (!bad) ok();
}

// ---------------------------------------------------------------------------
// run
// ---------------------------------------------------------------------------

function checkLesson(part: MplPart, lesson: MplLesson) {
  lesson.blocks.forEach((block, i) => {
    switch (block.kind) {
      case "code":
        checkCodeBlock(part, lesson, block, i);
        break;
      case "plotDoc":
        checkPlotDoc(part, lesson, block, i);
        break;
      case "plotDemo":
        checkPlotDemo(part, lesson, block, i);
        break;
      case "animDemo":
        checkAnimDemo(part, lesson, block, i);
        break;
      case "interactDemo":
        checkInteractDemo(part, lesson, block, i);
        break;
      case "tryIt":
        checkTryIt(part, lesson, block, i);
        break;
      case "plotViz":
        checkPlotViz(part, lesson, block, i);
        break;
      default:
        break;
    }
  });
}

function checkPart(part: MplPart) {
  checkSyllabus(part);
  checkPartStructure(part);
  for (const lesson of part.lessons) {
    checkLessonStructure(part, lesson);
    checkLesson(part, lesson);
  }
  for (const ex of part.exercises) checkExercise(part, ex);
  checkProject(part);
}

// When letters are requested, import ONLY those part files (solo mode) so
// that a mid-write part file can never break this verification. With no
// letters, import the whole course (cross-part integrity).
const requestedLetters = [...new Set(partArgs.map((a) => a.toUpperCase()))];
const parts: MplPart[] = [];
if (requestedLetters.length === 0) {
  const mod = (await import("../src/content/matplotlib")) as { MPL_COURSE: { parts: MplPart[] } };
  parts.push(...mod.MPL_COURSE.parts);
} else {
  for (const letter of requestedLetters) {
    const file = partFile(letter);
    const mod = (await import(`../src/content/matplotlib/part-${letter.toLowerCase()}.ts`)) as Record<string, unknown>;
    const part = Object.values(mod).find(
      (v): v is MplPart => typeof v === "object" && v !== null && "lessons" in v && "letter" in v,
    );
    if (!part) {
      console.error(`No MplPart export found in ${file}`);
      process.exit(1);
    }
    if (part.letter.toUpperCase() !== letter) {
      console.error(`${file} exports letter "${part.letter}" but was asked for "${letter}"`);
      process.exit(1);
    }
    parts.push(part);
  }
}

if (parts.length === 0) {
  console.error(`No parts matched: ${partArgs.join(", ") || "(course has no parts)"}`);
  process.exit(1);
}

for (const part of parts) checkPart(part);

console.log(`\n=== Matplotlib output verification (${RUNNER}) ===`);
console.log(`Mode         : ${FIX ? "FIX (fills real outputs into part files)" : "verify"}`);
console.log(`Parts checked: ${parts.map((p) => p.letter).join(", ")}`);
console.log(`Items checked: ${counts.checked}`);
console.log(`Passed       : ${counts.passed}`);
if (FIX) console.log(`Fixed        : ${counts.fixed}`);
console.log(`Failed       : ${counts.failed}`);

if (fixes.length > 0) {
  let applied = 0;
  let skipped = 0;
  for (const f of fixes) {
    if (applyFix(f.file, f.key, f.needle, f.replacement)) applied++;
    else skipped++;
  }
  console.log(`Fixes applied: ${applied} (skipped ${skipped} — needle not found verbatim; edit by hand)`);
  console.log(`  files touched: ${[...new Set(fixes.map((f) => f.file))].join(", ")}`);
}

if (failures.length > 0) {
  console.log(`\n--- FAILURES ---`);
  for (const f of failures.slice(0, 40)) console.log(`\n* ${f}`);
  if (failures.length > 40) console.log(`\n... and ${failures.length - 40} more failures`);
  if (!FIX) process.exit(1);
  else if (counts.failed > counts.fixed) process.exit(1);
} else {
  console.log(`\nAll claimed outputs are real. No fake output shipped.`);
}
