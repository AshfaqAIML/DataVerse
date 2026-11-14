# PG — Part G "Intermediate Python" authoring record

## Scope
- File authored (and ONLY this file touched): `src/content/python/part-g.ts` — exports `PART_G: Part`.
- Lessons 8, exact slugs/titles/order per brief: g-01 Modules, g-02 Packages, g-03 File Handling,
  g-04 Exception Handling, g-05 Comprehensions, g-06 Iterators, g-07 Generators, g-08 Decorators.
- 12 exercises (g-b1..b4, g-i1..i4, g-a1..a4), 8 assessment questions (g-as-1..8),
  mini project "The Notes Vault" (/tmp/notes_vault.txt).

## Method (per authoring-spec)
- Chunked writing: header+g01/g02 -> +g03/g04 -> +g05/g06 -> +g07/g08 -> exercises -> assessment+project.
  After every chunk: slug count + `bun -e import(...)` lesson count + verifier run on the partial file.
- No-fake-output rule honored: EVERY executed snippet was run with `python3 -I` BEFORE being written,
  outputs pasted from real runs (captured via files/Read when the terminal display mangled `[h` sequences).
- The verifier caught 2 real transcription errors (a stale "all done" line in the g-07 getsizeof block,
  and `nananana` vs the true `nanananana` for `"na" * 5`); both fixed and re-verified.
- Block counts were trimmed from initial 18-21 to 15-16 per lesson (spec range 9-16) by merging
  adjacent text blocks and removing redundant headings; all teaching content retained.

## Determinism decisions
- random: always `random.seed(42)` before any random call (verified outputs: randint seq 6,1,1;
  random() 0.742; choice Diamonds; ten rolls [6,1,1,6,3,2,2,2,6,1]).
- datetime: fixed dates only (`datetime(2026, 11, 14)` etc.), never now().
- Files: executed code and tryIts write only to /tmp paths (planets, haiku, shopping, todo, scores,
  readings, notes_vault, does_not_exist_g) — works in both the verifier's python3 and Pyodide's FS.
  Each executed block re-creates what it reads (self-contained), filenames are unique per concern.
- Machine-varying content (pip install, venv activate, requirements.txt) is `lang: "bash"/"text"`
  display-only, never presented as verified output. The one size-dependent demo (sys.getsizeof,
  8448728 vs 192 bytes) carries an outputNote that byte counts vary by version/machine; the value
  matches the verifier's CPython 3.12 exactly.

## expectError blocks (all verified in stderr)
- g-04: `ValueError: invalid literal for int() with base 10: '12 tacos'` (uncaught int parse)
- g-04: `ValueError: 105 C would boil water` (raise demo, uncaught)
- g-06: `StopIteration` (manual next past end)
- g-07: `StopIteration` (exhausted generator)
- Exercise g-a1 starter: `ZeroDivisionError: division by zero` (bare-except anti-pattern bug)

## Assessment predict-the-output traces (all executed to confirm)
- as-3 try/else/finally order -> "ok, bye, success"
- as-4 comprehension squares of evens -> [4, 16, 36] then 56
- as-5 generator prints between yields -> start, 1, middle, 2 (not end)
- as-6 next() then for over SAME iterator -> 10, 40, 60
(4 trace questions >= the required 3.)

## Cross-part connections used
- Part A (a-02 import this, a-06 help(), a-09 tracebacks), Part D (loops/append, enumerate),
  Part E (dicts/sets/items), Part F (functions/docstrings, f-08 functions-as-values callbacks,
  Part F project's hand-rolled average -> statistics.mean).

## Notes for other agents
- The project-wide `GET / 500` in dev.log comes from parts D/E/H stubs that still lack
  `exercises`/`assessment` fields — not from part-g.ts (part G is complete and imports clean).
- `python3 -I` sys.path does not include cwd; anything importing local files would need
  sys.path manipulation — part G avoids this by keeping executed code stdlib-only single-file.
- The terminal display in this environment strips the literal sequence "[h" from command output;
  use file capture + Read (or base64) when verifying outputs containing it.

## Final verification (all green)
- `bun scripts/verify-course-outputs.ts G` -> Blocks checked: 62, Passed: 63, Failed: 0
- `bun run lint` -> exit 0 (part-g.ts individually lint-clean as well)
- Counts: lessons 8, exercises 12 (4/4/4 tiers), assessment 8, project complete; 116 total minutes.
