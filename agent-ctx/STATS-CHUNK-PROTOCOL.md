# STATS CHUNK PROTOCOL — how lesson fragments are authored (all chunk agents: read in full)

The Statistics course parts are too large for one agent run, so each part is authored in
FRAGMENTS by parallel agents and assembled by the coordinator afterwards. This protocol
is the shared law for every chunk agent. It AMENDS the master brief in exactly one way
(noted below); everything else in `agent-ctx/STATS-AUTHORING-MASTER.md` applies to you
unchanged: the ten pedagogical steps, the count bounds, Unicode math, stdlib-only
Python, the tone, the prohibitions.

## THE ONE AMENDMENT — real outputs, not COMPUTE

The master brief's COMPUTE/`--fix` workflow applies to the assembled part files only.
As a fragment agent you cannot run the verifier on a fragment, so instead:

- For EVERY `output` / `expectedOutput` field you author, you RUN the code yourself
  (`python3` is available) and paste the EXACT stdout as the field's value (strip the
  final trailing newline, exactly like the verifier stores it).
- NEVER invent, round "by hand", or approximate an output. If a snippet's output looks
  surprising, that is the snippet telling you something — re-run it, understand it,
  fix the code or the claim.
- The coordinator's verifier re-executes every snippet after assembly and compares
  byte for byte (per-line trailing-whitespace trimmed). Any invented output fails the
  gate and bounces back to you.
- Determinism: fixed seeds only, no clock, no input(), no dict-ordering surprises
  (build dicts in insertion order; sort before printing when in doubt).

## What you produce

Exactly ONE file: `src/content/stats/fragments/<part>-<chunk>.ts` (create the directory
if missing), exporting ONE named constant, no default export:

**RESUMABLE WRITING (mandatory)**: write the file INCREMENTALLY — first `Write` the
file containing the import header + `export const frag...: StatLesson[] = [` + the
FIRST fully-authored lesson + the closing `];` (this makes the file valid TypeScript
after the very first write). Then, for EACH subsequent lesson, use `Edit` to insert
it before the closing `];`. Finisher exports (assessment + workshop) are appended the
same way. This way partial progress is never lost.

**RESUME RULE**: if the target file ALREADY exists with content from a previous
attempt, read it fully first: keep every lesson that is already complete and correct,
and author ONLY the missing lessons / exports (plus fill any real-output fields that
are still missing). Never delete or rewrite intact lessons.

- Lesson chunks: `export const frag<Letter><ChunkNumber>: StatLesson[] = [ ... ];`
  (e.g. `fragA1`, `fragB2`, `fragD3`) — the 2-3 lessons your dispatch names, in order,
  each fully compliant with the master brief.
- Finisher chunks (last chunk of a part) additionally produce the part's assessment
  and workshop in the SAME file:
  `export const frag<Letter>Assessment: StatAssessment = { questions: [ ... ] };`
  and `export const frag<Letter>Workshop: StatWorkshop = { ... };`
  (assessment ids `<slug-prefix>-as-1`…`-as-6` per your part brief; workshop per your
  part brief, with its `expectedOutput` filled from really running the solution).

Import the types exactly like this (match part-c.ts's import style):
```ts
import type { StatLesson } from "@/lib/statscourse/types";
import { barModel, flowDiagram, numberline, venn } from "@/lib/mathcourse/svgfig";
```
(import only the svgfig helpers you actually use; add `coordFigure` / others as needed).
For graph visuals use `import type { GraphSpec } from "@/lib/mathcourse/types";` if you
need the type. Fragments contain NO part header — just the exported constants.

## Style continuity (mandatory)

Before writing, read: (1) lesson `sc-01` in `src/content/stats/part-c.ts` (the course
exemplar — match its density and voice), and (2) any earlier fragment of your part that
already exists in `src/content/stats/fragments/` (continue its voice; do not re-teach a
term an earlier lesson of your part already taught; do not repeat its analogies). If
earlier fragments do not exist yet (parallel agents), rely on the exemplar alone. For
Part B continuation chunks: `src/content/stats/part-b.ts` already contains lessons
sb-01, sb-02, sb-03 — read them; you are continuing that exact part.

## Lesson identity (mandatory)

Slug, title, minutes, prerequisites: EXACTLY as your dispatch + part brief pin them.
The spine rule holds inside fragments: within your chunk, lesson i includes lesson i-1
of the same part; the FIRST lesson of your chunk includes the LAST lesson of the
previous chunk (your dispatch names it). Cross-part pins come from the part brief.

## Verification (your definition of done)

```bash
cd /home/z/my-project
bunx tsc --noEmit 2>&1 | grep "fragments/<part>-<chunk>"   # must be EMPTY (your file)
bunx eslint src/content/stats/fragments/<part>-<chunk>.ts  # must be clean
python3 - <<'EOF'   # re-run every snippet you authored; confirm the exact match
# paste each snippet and diff against your pasted output
EOF
```
(Errors in other files — other parts, part-c.ts, page.tsx — are other agents'
territory. Ignore them.)

## Prohibitions (unchanged, plus)

- Do NOT touch any file other than your ONE fragment file. Not other fragments, not
  the part files, not the verifier, not components, not index.ts.
- No TODO / placeholder / lorem text anywhere. No hand-waved arithmetic: every number
  in a derivation, example, solution or quiz must be checked with python3 before you
  write it.
- Every quiz question's correctIndex must point at the genuinely correct option —
  distractors must be REAL misconceptions with plausible wording.

## Report format

Report back: fragment path + exported names, lesson slugs covered, per-snippet run
results (count), tsc/eslint status, and any content decisions or deviations (with
one-line reasons).
