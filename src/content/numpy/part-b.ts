/**
 * PART B — CREATING ARRAYS: EVERY WAY TO BUILD A BLOCK
 *
 * The construction kit: zeros/ones/full/empty and the _like family ->
 * ranges (arange, linspace, logspace, geomspace) and the reshape preview ->
 * special matrices (eye, diag, meshgrid, triangles, a taste of vander) ->
 * converters (asarray, fromiter, fromfunction, frombuffer, copy) -> the
 * complete dtype system (sizes, limits, iinfo/finfo, silent overflow) ->
 * casting and type promotion (astype, promote_types, result_type, and
 * NumPy 2's weak-scalar rule).
 *
 * Every `output` field in this file is the REAL output produced by running
 * the code with the same NumPy build the browser playground uses
 * (numpy 2.0.2, Python 3.12) — verified by scripts/verify-numpy-outputs.ts.
 * Machine-dependent outputs (install dialogs, timings) use lang "bash"/"text"
 * and are never presented as verified program output.
 *
 * Authoring conventions:
 *   - code blocks use the AUTOFILL placeholder for their output field; the
 *     verifier fills each one by actually running the code.
 *   - every executed block proves its output; expectError blocks teach errors.
 */
import type { NumpyPart } from "@/lib/numpycourse/types";

export const PART_B: NumpyPart = {
  letter: "B",
  title: "Creating Arrays: Every Way to Build a Block",
  tagline: "Zeros, ones, ranges, grids and dtypes — the full construction kit",
  description:
    "Part A taught you the front door: np.array converts data you already have. This part hands you the whole construction kit. Describe a shape and get a blank slate (zeros, ones, full, empty — and their _like cousins). Generate ranges without typing a single number (arange, linspace, logspace, geomspace). Build the famous grids — identities, diagonals, coordinate meshes, triangles. Convert anything array-ish into an array without wasting copies (asarray, fromiter, fromfunction). Then master the system underneath it all: every dtype on the menu, its size and its limits (including the one cliff every NumPy user must know — silent integer wraparound), and the casting and promotion rules that decide what type comes out of every mix you will ever write.",
  lessons: [
    // ------------------------------------------------------------- b-01
    {
      slug: "b-01",
      title: "Zeros, Ones, and Blank Slates",
      minutes: 16,
      summary:
        "Most arrays in real work are not converted from lists — they are ordered by shape and filled in later. Learn the describe-the-shape family (zeros, ones, full, empty), the _like cousins that copy an existing array's outfit, and the one honest surprise: np.empty hands you uninitialized memory.",
      kind: "concept",
      objectives: [
        "Create arrays by describing their shape: np.zeros, np.ones, np.full",
        "Explain why describe-the-shape beats list-every-value for generated data",
        "Use np.empty correctly: allocate first, fill immediately, never trust its initial contents",
        "Use the _like family (zeros_like, ones_like, full_like, empty_like) to match an existing array's shape and dtype",
        "Choose a sensible dtype at creation time instead of fixing it later",
      ],
      why: "A 4K grayscale frame is 8.3 million numbers. Nobody types 8.3 million values into a list — they say 'give me a 2160x3840 block of zeros, I will paint into it.' Science code works this way constantly: allocate a results grid, fill it in a loop or a vectorized expression; create a mask of all-True and flip selected entries; reserve scratch space and overwrite every cell. If the only array you can build is np.array([...]) then every generated dataset starts with a wasteful Python list. The describe-the-shape family is how professionals create arrays — and np.empty, misread by every beginner at least once, is the lesson's one trap worth meeting on purpose.",
      blocks: [
        {
          kind: "text",
          text: "Part A taught you the front door: `np.array` takes data you already have and packs it into a block. But most arrays in the wild are not converted from anything — they are **ordered by shape** and filled in later. Think of a notebook manufacturer: they do not photocopy a filled notebook; they bind 200 blank pages because you asked for 200 pages. NumPy has a whole shelf of blank-slate makers, and they all share one idea: **you describe the shape, NumPy builds the block.**",
        },
        {
          kind: "heading",
          text: "Describe the shape, don't list the values",
        },
        {
          kind: "text",
          text: "`np.zeros((3, 4))` reads as a sentence: *three rows, four columns, all zeros*. You never wrote a single 0, yet you get a full float64 block — and the same call scales unchanged to `np.zeros((2160, 3840))` for a 4K image. That is the first win. The second is subtler: **a shape description cannot be wrong by one element.** A hand-typed list of 1001 values where you meant 1000 is a bug nobody can see; `(1000,)` is either right or visibly wrong.",
        },
        {
          kind: "code",
          title: "The two most-ordered slates",
          code: `import numpy as np

# Shape is a TUPLE: (rows, columns). One number may be bare: np.zeros(5)
zeros = np.zeros((3, 4))
ones = np.ones(5, dtype=np.int32)      # dtype chosen at the counter, not later

print(zeros, zeros.dtype)
print(ones, ones.dtype)
`,
          output: `[[0. 0. 0. 0.]
 [0. 0. 0. 0.]
 [0. 0. 0. 0.]] float64
[1 1 1 1 1] int32`,
          outputNote: "Default dtype is float64 for all blank-slate makers — say dtype= when you want integers, booleans, or a narrower type.",
          explain: [
            "`np.zeros((3, 4))` — note the double parentheses: the shape is one tuple argument, not two numbers (that trap gets its own warning below).",
            "`np.ones(5, dtype=np.int32)` — a bare integer shape is fine for 1-D; and the dtype you ask for at creation is the dtype you keep.",
            "Both functions also accept a shape *list* like [3, 4], but tuples are the ecosystem's habit — use them.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.zeros",
          purpose: "Build a new array of a given shape where every element is 0.0 (or the zero of the dtype you ask for).",
          signature: "np.zeros(shape, dtype=float, order=\"C\", *, like=None)",
          purposeDetail:
            "np.zeros is the most-created array in numerical computing, because 'a block of zeros I will write into' is the natural starting point for results buffers, accumulators, images, masks and simulations. Describing the shape costs three arguments and zero data movement from Python-land — the block is carved, zeroed, and handed back without a Python loop ever touching an element. It is also your measuring instrument: np.zeros with a shape and dtype tells you the nbytes of a dataset before you have any data (Lesson a-05 used it exactly that way).",
          params: [
            {
              name: "shape",
              type: "int or tuple of ints",
              required: true,
              description: "The shape of the new block. One integer gives a 1-D array; a tuple gives any number of dimensions.",
              example: "(3, 4) or 5",
            },
            {
              name: "dtype",
              type: "dtype",
              description: "Element type of the block. Default is float64; pass np.int64, np.uint8, bool, ... to order a different zero (integer zeros, False entries for bool).",
              example: "dtype=np.float32",
            },
            {
              name: "order",
              type: "\"C\" or \"F\"",
              description: "Memory layout: row-major (C, the default) or column-major (F). Leave it alone until Part J.",
              example: 'order="C"',
            },
          ],
          returns: {
            type: "ndarray",
            description: "A fresh array of the requested shape and dtype, every element set to zero.",
          },
          example: `import numpy as np

# a results buffer for 100 experiments x 4 metrics
results = np.zeros((100, 4))
print(results.shape, results.dtype)

# a 1-D integer counter rack (zeros as integers, not floats)
counts = np.zeros(10, dtype=np.int64)
print(counts)

# a boolean mask that starts all-False -- booleans have a zero too
mask = np.zeros(4, dtype=bool)
print(mask)
`,
          exampleOutput: `(100, 4) float64
[0 0 0 0 0 0 0 0 0 0]
[False False False False]`,
          commonMistakes: [
            {
              mistake: "Passing dimensions as separate arguments: np.zeros(3, 4).",
              why: "NumPy reads the second positional argument as the dtype and chokes: TypeError: Cannot interpret '4' as a data type. The shape must arrive as ONE tuple.",
              fix: "np.zeros((3, 4)) — parentheses around the shape, parentheses around the whole call. Two layers, always.",
            },
            {
              mistake: "Building a list of zeros first, then np.array-ing it.",
              why: "[0] * 1000000 followed by np.array works but walks a million Python objects to fill a block np.zeros fills directly.",
              fix: "If you know the shape and the fill value, order the block directly: np.zeros(shape) or np.full(shape, value).",
            },
            {
              mistake: "Forgetting that the default dtype is float64 when integers were intended.",
              why: "0. prints differently from 0, comparisons like arr == 0 still work, but the block carries 8-byte floats where 1- or 4-byte ints were the honest choice.",
              fix: "Say it when you order it: np.zeros(n, dtype=np.int64). The dtype decision IS the memory decision (Lesson b-05).",
            },
          ],
          related: [
            { name: "np.ones", relation: "Same shape-by-description, filled with 1.0 — the natural start for counters and all-ones factors." },
            { name: "np.full", relation: "Same idea when the fill value is anything other than 0 or 1." },
            { name: "np.empty", relation: "Skips the zero-fill for speed — contents are uninitialized until you write them." },
            { name: "np.zeros_like", relation: "Copies the shape AND dtype of an existing array instead of you restating them." },
          ],
          applications: [
            "Results buffers: allocate zeros((n_trials, n_metrics)) and fill one row per experiment",
            "Image and signal canvases: a black 512x512 frame is np.zeros((512, 512), dtype=np.uint8)",
            "Boolean masks that start all-False and get switched on cell by cell (Part E leans on this)",
          ],
          notes:
            "np.zeros touches every byte (it must zero them), so it is a hair slower than np.empty — but the difference only matters in tight loops. Correct first, fast where it counts (Part J).",
        },
        {
          kind: "functionDoc",
          name: "np.ones",
          purpose: "Build a new array of a given shape where every element is 1.0 (or the one of the dtype you ask for).",
          signature: "np.ones(shape, dtype=float, order=\"C\", *, like=None)",
          purposeDetail:
            "Arrays of ones are the seed of proportion: a vector of ones is the neutral element for sums (averaging = dot with ones / count), the starting point for counters you will increment, and the default 'everything included' mask when True is spelled 1. Like np.zeros it builds the block directly from a shape description — no Python list, no loop, and the same three-argument grammar.",
          params: [
            {
              name: "shape",
              type: "int or tuple of ints",
              required: true,
              description: "The shape of the new block; a bare int gives 1-D, a tuple gives more.",
              example: "(2, 3) or 8",
            },
            {
              name: "dtype",
              type: "dtype",
              description: "Element type. Default float64; np.ones(5, dtype=bool) gives a compact all-True mask.",
              example: "dtype=bool",
            },
            {
              name: "order",
              type: "\"C\" or \"F\"",
              description: "Row-major (default) or column-major memory layout — a Part J concern.",
              example: 'order="C"',
            },
          ],
          returns: {
            type: "ndarray",
            description: "A fresh array of the requested shape and dtype, every element set to one.",
          },
          example: `import numpy as np

# every element counts once: ones are the neutral weight vector
weights = np.ones(5)
total = (weights * np.array([2.0, 4.0, 6.0, 8.0, 10.0])).sum()
print("sum   :", total)

# an all-True mask in one call
keep_all = np.ones(4, dtype=bool)
print("mask  :", keep_all)

# integer ones: a counter rack ready to be incremented
hits = np.ones(3, dtype=np.int64)
hits[1] += 41
print("hits  :", hits)
`,
          exampleOutput: `sum   : 30.0
mask  : [ True  True  True  True]
hits  : [ 1 42  1]`,
          commonMistakes: [
            {
              mistake: "Writing np.ones(3, 4) and expecting a 3x4 grid of ones.",
              why: "Same tuple trap as np.zeros: the 4 is read as a dtype argument and the call dies with TypeError.",
              fix: "np.ones((3, 4)) — the shape is one tuple.",
            },
            {
              mistake: "Using ones + arithmetic where full was the honest tool.",
              why: "7 * np.ones((2, 2)) gets you a grid of 7.0, but the reader has to do the multiplication in their head.",
              fix: "np.full((2, 2), 7.0) says the fill value out loud.",
            },
          ],
          related: [
            { name: "np.zeros", relation: "The zero-filled sibling — the more common starting point for buffers." },
            { name: "np.full", relation: "Generalizes both: any fill value, any shape, one call." },
            { name: "np.ones_like", relation: "Ones in the exact shape and dtype of an array you already hold." },
          ],
          applications: [
            "Neutral weight/counting vectors: average = (data * ones).sum() / n",
            "All-True or all-1 masks that start permissive and get narrowed down",
            "Denominators and scaling grids built to be broadcast against data (Part G)",
          ],
          notes:
            "Every trick np.zeros knows (shape tuples, dtype at creation, _like variants) applies unchanged to np.ones — learn the grammar once, use it four times.",
        },
        {
          kind: "heading",
          text: "np.full: any fill value, stated out loud",
        },
        {
          kind: "text",
          text: "Zero and one are so common they got their own functions. Every other constant — a background gray of 128, a sentinel of -999.0, a start temperature of 20 degrees — is a job for `np.full(shape, value)`. One rule worth internalizing now: **the fill value drives the dtype** unless you overrule it. `np.full((2, 2), 7)` fills with the *integer* 7, so the block is int64; `np.full((2, 2), 7.5)` needs floats; and `np.full((2, 2), 255, dtype=np.uint8)` is the honest way to say 'pixel white'.",
        },
        {
          kind: "code",
          title: "One function, three dtypes, zero loops",
          code: `import numpy as np

background = np.full((2, 3), 128)               # int fill -> int64 block
ph_setting = np.full((2, 2), 7.5)              # float fill -> float64 block
white      = np.full((2, 2), 255, dtype=np.uint8)  # dtype wins over the int literal

print(background, background.dtype)
print(ph_setting, ph_setting.dtype)
print(white, white.dtype, white.nbytes, "bytes")
`,
          output: `[[128 128 128]
 [128 128 128]] int64
[[7.5 7.5]
 [7.5 7.5]] float64
[[255 255]
 [255 255]] uint8 4 bytes`,
          outputNote: "The dtype follows the fill value's type unless you pass dtype= explicitly — np.full is where 'choosing the dtype at the counter' becomes a habit.",
          explain: [
            "`np.full((2, 3), 128)` — an integer fill value produces an integer block (int64). Same shape, different dtype than a 7.5 fill.",
            "`dtype=np.uint8` — the explicit dtype overrules the literal: 255 stored in one byte. Four elements, 4 bytes total.",
            "Compare with `128 * np.ones((2, 3))` — it works, but it multiplies after building; np.full writes the value directly.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.full",
          purpose: "Build a new array of a given shape with every element set to a value you choose.",
          signature: "np.full(shape, fill_value, dtype=None, order=\"C\", *, like=None)",
          purposeDetail:
            "Constants are everywhere in data work: a background level, a sentinel for missing readings, an initial temperature for a simulation, a neutral score. np.full states the fill value in the call itself, so the reader sees the constant once — not once per row in a printed array. It also settles the dtype question honestly: without dtype= the block takes the fill value's own type, so a float sentinel and an int sentinel come out in their natural widths.",
          params: [
            {
              name: "shape",
              type: "int or tuple of ints",
              required: true,
              description: "The shape of the new block.",
              example: "(3, 3)",
            },
            {
              name: "fill_value",
              type: "scalar",
              required: true,
              description: "The value written into every cell. Its Python type (int, float, bool) picks the dtype when dtype is not given.",
              example: "-999.0",
            },
            {
              name: "dtype",
              type: "dtype or None",
              description: "Overrules the fill value's natural type — e.g. force uint8 for pixel constants.",
              example: "dtype=np.uint8",
            },
            {
              name: "order",
              type: "\"C\" or \"F\"",
              description: "Memory layout, Part J territory.",
              example: 'order="C"',
            },
          ],
          returns: {
            type: "ndarray",
            description: "A fresh array of the given shape, every element equal to fill_value.",
          },
          example: `import numpy as np

# a sentinel block for 'sensor offline'
offline = np.full((2, 3), -999.0)
print(offline)

# pixel constants: force the honest image dtype
gray = np.full((3, 3), 128, dtype=np.uint8)
print(gray, gray.dtype)

# a starting temperature field for a simulation
field = np.full((2, 2), 20.5)
print(field, field.dtype)
`,
          exampleOutput: `[[-999. -999. -999.]
 [-999. -999. -999.]]
[[128 128 128]
 [128 128 128]
 [128 128 128]] uint8
[[20.5 20.5]
 [20.5 20.5]] float64`,
          commonMistakes: [
            {
              mistake: "Expecting np.full((2, 2), 7) to be float64.",
              why: "The int literal 7 makes an int64 block; only a float literal (7.0) or dtype= makes floats.",
              fix: "Match the literal to the meaning: 7.0 for measurements, dtype=np.uint8 for pixel bytes. The dtype is the fill value's shadow.",
            },
            {
              mistake: "Swapping the arguments: np.full(7, (2, 2)).",
              why: "The signature is (shape, fill_value); reversed, NumPy tries to interpret the tuple as the fill and the 7 as a shape — an error or a bizarre result.",
              fix: "Read it as English: 'full, shape (2, 2), with 7' — shape first, value second.",
            },
            {
              mistake: "Using a list as fill_value and expecting element-wise filling.",
              why: "fill_value must be one scalar broadcast to every cell; a list either errors (shape mismatch) or becomes an object scalar.",
              fix: "To fill rows or regions with different values, create the block first and assign into slices (Part D) or use broadcasting (Part G).",
            },
          ],
          related: [
            { name: "np.zeros / np.ones", relation: "The two constants common enough to get their own faster-to-type functions." },
            { name: "np.full_like", relation: "Same fill, but shape and dtype inherited from an existing array." },
            { name: "ndarray.fill", relation: "Fills an EXISTING array in place (a.fill(3)) — no new block, and it cannot change the dtype." },
          ],
          applications: [
            "Sentinel grids for missing data (-999.0, NaN) before real readings arrive",
            "Constant color or gray-level images in image pipelines",
            "Initial conditions for simulations and initial guesses for iterative algorithms",
          ],
          notes:
            "np.full with 0 or 1 does exactly what np.zeros / np.ones do — use the named functions for those two, since readers recognize them instantly.",
        },
        {
          kind: "arrayViz",
          title: "A shape described, not typed",
          mode: "explore",
          name: "grid",
          caption:
            "This 3x4 grid was ordered, not typed: np.zeros((3, 4)) — three sensors (rows) x four hours (columns), float64. Click around: the inspector reads out indexes, flat positions, shape and size, and every one of the 12 zeros arrived from a nine-character description. This is what 'describe the shape' buys you — the same call builds a (300, 400) grid without changing a character.",
          data: [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ],
          labels: {
            rows: ["sensor 0", "sensor 1", "sensor 2"],
            cols: ["00:00", "06:00", "12:00", "18:00"],
          },
          dtype: "float64",
        },
        {
          kind: "heading",
          text: "np.empty: fast, blank, and full of surprises",
        },
        {
          kind: "text",
          text: "The last blank-slate maker is the one that surprises everyone. `np.empty(shape)` allocates the block and **does not initialize it** — whatever bytes were already in that memory are now 'your values'. This is not a bug; it is a deliberate speed trade: if you are about to overwrite every cell anyway, zeroing them first is wasted work. The contract is simple: **empty means uninitialized. Allocate, then fill, and never read before you write.** We will not claim what its contents are — they are not even the same from run to run — so the verified example below checks only the facts that are guaranteed (shape, dtype, size) and then fills every cell before printing a single value.",
        },
        {
          kind: "code",
          title: "Using np.empty the honest way",
          code: `import numpy as np

# Reserve a scratch block. Its VALUES are uninitialized -- do not print them.
scratch = np.empty((2, 3), dtype=np.float64)

# The only facts guaranteed at this moment:
print("shape:", scratch.shape, " dtype:", scratch.dtype, " size:", scratch.size)

# Fill every cell BEFORE reading anything
scratch[:] = -1.0
print("after filling:")
print(scratch)
`,
          output: `shape: (2, 3)  dtype: float64  size: 6
after filling:
[[-1. -1. -1.]
 [-1. -1. -1.]]`,
          outputNote: "The first print shows the passport facts that np.empty guarantees from the moment it returns; the values only become defined once we write them. Notice the fill uses [:] = value — assigning to every element at once.",
          explain: [
            "`scratch[:] = -1.0` — the slice `:` on every axis means 'all cells', so one assignment fills the whole block. Part D makes this syntax fully precise.",
            "If we had printed scratch before filling, we might have seen zeros, old data, or garbage — nothing is promised, which is exactly why this block never prints it.",
            "`np.empty` exists for the moment you know you will overwrite everything — it skips the zeroing pass np.zeros pays for.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The np.empty rule, in one line",
          text: "Never read a cell of an np.empty array before writing it. If you need guaranteed values at creation, you wanted np.zeros, np.ones, or np.full.",
        },
        {
          kind: "functionDoc",
          name: "np.empty",
          purpose: "Allocate a new array of a given shape without initializing its contents — the fastest way to reserve a block you are about to overwrite completely.",
          signature: "np.empty(shape, dtype=float, order=\"C\", *, like=None)",
          purposeDetail:
            "np.zeros must touch every byte to zero them. np.empty skips that pass entirely: it carves the block out of memory and returns it with whatever bytes happened to be there. That is a real speed win when every cell is about to be overwritten — the textbook use is a temporary buffer inside a function that fully populates it before returning. The price is the one rule that gives the function its name: the contents are NOT zero, NOT random-on-purpose, NOT anything — they are undefined until you write them.",
          params: [
            {
              name: "shape",
              type: "int or tuple of ints",
              required: true,
              description: "The shape of the block to reserve.",
              example: "(1000, 1000)",
            },
            {
              name: "dtype",
              type: "dtype",
              description: "Element type of the reserved block (default float64). The bytes are interpreted as this type once written.",
              example: "dtype=np.float32",
            },
            {
              name: "order",
              type: "\"C\" or \"F\"",
              description: "Row-major (default) or column-major layout — see Part J.",
              example: 'order="C"',
            },
          ],
          returns: {
            type: "ndarray",
            description: "A fresh array with the requested shape and dtype; element values are uninitialized until you assign them.",
          },
          example: `import numpy as np

# reserve a results buffer, then overwrite every cell before reading it
buffer = np.empty(4, dtype=np.float64)
print("reserved:", buffer.shape, buffer.dtype, buffer.size)

for i in range(4):
    buffer[i] = (i + 1) ** 2

print("filled  :", buffer)
`,
          exampleOutput: `reserved: (4,) float64 4
filled  : [ 1.  4.  9. 16.]`,
          commonMistakes: [
            {
              mistake: "Assuming np.empty gives zeros.",
              why: "Beginners read 'empty' as 'emptied of values', i.e. zero. It means 'empty of promises': the memory is handed over as-is.",
              fix: "Want zeros? np.zeros. Want a fast scratch block you will fully overwrite? np.empty. There is no third meaning.",
            },
            {
              mistake: "Printing or saving an np.empty array before filling it.",
              why: "You will see plausible-looking numbers (old memory) and be tempted to reason about them. They are meaningless — and worse, they differ between runs, so a 'result' built on them is not reproducible.",
              fix: "Fill first (buf[:] = value or a loop that writes every cell), then read. If you catch yourself debugging uninitialized values, that is the bug.",
            },
            {
              mistake: "Choosing np.empty for speed in code that only partially fills the block.",
              why: "The speedup only pays when EVERY cell is overwritten. Half-filled empty buffers ship uninitialized values into your analysis — silently.",
              fix: "Default to np.zeros; switch to np.empty only with a comment saying why, when profiling justifies it (Part J).",
            },
          ],
          related: [
            { name: "np.zeros", relation: "The safe default: same allocation, plus a guaranteed zero-fill." },
            { name: "np.empty_like", relation: "Reserves an uninitialized block in the shape and dtype of an existing array." },
            { name: "np.full", relation: "When the 'uninitialized' phase would just be 'set every cell to one constant' anyway." },
          ],
          applications: [
            "Scratch buffers inside functions that overwrite every element before returning",
            "Preallocating output arrays for loops that fill them completely (measure first — Part J)",
            "Testing dtype/shape plumbing without paying for initialization",
          ],
          notes:
            "This card's example deliberately never prints the buffer before filling it — that is the usage rule in executable form. On freshly allocated memory np.empty often LOOKS like zeros, which is precisely why the mistake survives contact with beginners.",
        },
        {
          kind: "heading",
          text: "The _like family: copy my outfit",
        },
        {
          kind: "text",
          text: "Shapes change as code evolves. If you write `np.zeros((3, 4), dtype=np.float32)` next to an array that later becomes (3, 5), the two drift apart silently. The **_like family** fixes that: `np.zeros_like(a)`, `np.ones_like(a)`, `np.empty_like(a)`, and `np.full_like(a, value)` each build a new block **in the exact shape and dtype of `a`** — self-maintaining by construction. `full_like` also shows a fourth habit: it **inherits the dtype** unless you say otherwise, so `np.full_like(int_block, 2.5)` gives you integer 2s unless you pass a dtype. (One caveat: they copy shape and dtype, never the *values*.)",
        },
        {
          kind: "code",
          title: "Like this array, but blank",
          code: `import numpy as np

readings = np.full((2, 3), 21.5, dtype=np.float32)   # the template

zeros  = np.zeros_like(readings)      # same shape, same dtype, all 0.0
ones   = np.ones_like(readings)       # same shape, same dtype, all 1.0
sentinel = np.full_like(readings, -999.0)   # dtype inherited: -999 truncated? no --
                                          # float32 fill stays float32

print("template:", readings.shape, readings.dtype)
print("zeros   :", zeros.shape, zeros.dtype)
print("ones    :", ones.shape, ones.dtype)
print("sentinel:", sentinel, sentinel.dtype)

# Override the dtype when the mission differs:
ints = np.zeros_like(readings, dtype=np.int64)
print("ints    :", ints.shape, ints.dtype)
`,
          output: `template: (2, 3) float32
zeros   : (2, 3) float32
ones    : (2, 3) float32
sentinel: [[-999. -999. -999.]
 [-999. -999. -999.]] float32
ints    : (2, 3) int64`,
          outputNote: "Every _like result matches the template's shape (2, 3) and dtype (float32) — including full_like, whose fill value lands in the inherited float32. The dtype= override switches only the new block.",
          explain: [
            "`np.full_like(readings, -999.0)` — the fill is stored as float32 because the TEMPLATE is float32; that inheritance is the whole point of the family.",
            "`np.zeros_like(readings, dtype=np.int64)` — when the new block genuinely needs a different type, say so explicitly; the rest of the outfit is still copied.",
            "empty_like exists too, with np.empty's rule unchanged: reserve, fill, then read.",
          ],
        },
        {
          kind: "tryIt",
          title: "Order your own blank slates",
          task: "Run this, then: (1) predict the printout BEFORE running each line; (2) change the template to dtype=np.uint8 and watch every _like result follow; (3) build an all-True mask with np.ones_like; (4) break it on purpose once — np.zeros(3, 4) — and read the TypeError.",
          code: `import numpy as np

template = np.zeros((3, 5), dtype=np.int64)

zeros = np.zeros_like(template)
mask = np.ones_like(template, dtype=bool)
sentinel = np.full_like(template, -1)

print("zeros  :", zeros.shape, zeros.dtype)
print("mask   :", mask.shape, mask.dtype)
print("first  :", mask[:1], sentinel[:1])
`,
          hint: "The dtype= override on ones_like is how you turn an integer template into a boolean mask without restating the shape.",
        },
        {
          kind: "table",
          title: "Which blank slate, when",
          headers: ["You want", "Call", "Guaranteed contents"],
          rows: [
            ["A buffer starting at zero (the default instinct)", "`np.zeros(shape)`", "All zeros"],
            ["A counter or all-included mask", "`np.ones(shape, dtype=...)`", "All ones (or True)"],
            ["Any constant, stated in the call", "`np.full(shape, value)`", "All value"],
            ["Scratch you will fully overwrite", "`np.empty(shape)`", "NOTHING — uninitialized"],
            ["Any of the above, matching an array you hold", "`np.<maker>_like(a)`", "Same as the maker"],
          ],
          caption: "Five makers, one grammar: shape (or template) first, dtype at the counter, contents guaranteed — except empty, whose contents are guaranteed to be nobody's business.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "Describe the shape, get the block: zeros and ones for the famous constants, full for any constant, empty for nothing-at-all (until you write). The _like cousins copy shape and dtype from a template array so your blocks can never drift out of sync.",
        },
      ],
      terms: [
        { term: "Shape-by-description", definition: "Creating an array by stating its shape tuple (and optional fill/dtype) instead of listing every value — the professional default for generated data." },
        { term: "Blank slate / buffer", definition: "An allocated array whose values will be written later; usually zeros, ones, or a sentinel at creation time." },
        { term: "Uninitialized memory (np.empty)", definition: "A freshly allocated block whose bytes are handed over as-is — undefined, not zero, not reproducible — until you write every cell." },
        { term: "_like family", definition: "zeros_like, ones_like, empty_like, full_like: blank slates that inherit the shape AND dtype of a template array." },
        { term: "Sentinel value", definition: "A constant written into a grid to mark a special state (e.g. -999.0 for 'sensor offline') until real data replaces it." },
      ],
      mistakes: [
        {
          mistake: "Calling np.zeros(3, 4) — shape as two arguments.",
          why: "NumPy reads positional arguments as (shape, dtype): the 4 is treated as a dtype and the call dies with TypeError: Cannot interpret '4' as a data type.",
          fix: "The shape is one tuple: np.zeros((3, 4)). Whenever you see that TypeError, you almost certainly forgot the inner parentheses.",
        },
        {
          mistake: "Trusting np.empty to contain zeros (or anything).",
          why: "'Empty' sounds like 'cleared'. It means the opposite: no initialization happened, so the values are whatever the memory last held — often zeros on a fresh interpreter, which is exactly what makes the bug survive testing.",
          fix: "np.zeros when you need defined values; np.empty only when every cell is written before any read, with a comment saying so.",
        },
        {
          mistake: "Being surprised by np.full's dtype: full((2, 2), 7) is int64.",
          why: "Without dtype=, the block takes the fill value's own type — the integer 7 makes an integer array, and 7.5 makes a float array.",
          fix: "Choose the literal to match the mission (7.0 for measurements) or pass dtype= explicitly. Same rule governs np.array inference from Part A.",
        },
      ],
      takeaways: [
        "Generated data starts with a shape description, not a typed list: np.zeros, np.ones, np.full — and the shape is always a tuple.",
        "The dtype you order at creation is the dtype you keep: say dtype= when integers, booleans or narrow types are the honest choice.",
        "np.empty is uninitialized, not zeroed: fill every cell before reading anything, or use np.zeros.",
        "The _like family inherits shape AND dtype from a template array, so related blocks cannot drift apart as code evolves.",
        "Default dtype for all blank-slate makers is float64 — every call site that wants something else should say so.",
      ],
      quiz: [
        {
          id: "b-01-q1",
          prompt: "`np.zeros((3, 4))` returns an array with dtype:",
          options: [
            { text: "int64 — zeros are whole numbers", correct: false, feedback: "Tempting, but zeros arrive as floats by default: the whole blank-slate family defaults to float64." },
            { text: "float64 — the default element type of every blank-slate maker", correct: true, feedback: "Correct: describe the shape, get float64 zeros; pass dtype=np.int64 (or anything else) to order differently." },
            { text: "bool — zeros read as False", correct: false, feedback: "A boolean zero-block exists (np.zeros(n, dtype=bool)) but it is something you must ask for, never the default." },
            { text: "It depends on available memory", correct: false, feedback: "Dtypes never depend on the machine's mood — the default is pinned by the library: float64." },
          ],
          explanation: "All describe-the-shape makers default to float64; the dtype is yours to choose at the counter.",
        },
        {
          id: "b-01-q2",
          prompt: "A teammate's function returns `np.empty(100)` and their code prints its sum before writing to it. What is the honest review comment?",
          options: [
            { text: "'Works fine — empty arrays are all zeros, so the sum is 0'", correct: false, feedback: "This is the classic misreading: empty means UNINITIALIZED. It often looks like zeros on a fresh interpreter — until the day it isn't." },
            { text: "'Bug: the array is uninitialized; sum it only after every element is written'", correct: true, feedback: "Exactly. Reading uninitialized memory is undefined behavior wearing a number's clothes." },
            { text: "'Bug: np.empty needs a dtype argument'", correct: false, feedback: "dtype is optional (default float64) — the problem here is reading before writing, not the signature." },
            { text: "'Just switch the sum to np.nansum'", correct: false, feedback: "NaN-handling sums are for missing data (Part H) — uninitialized memory is not NaN, it is undefined bytes." },
          ],
          explanation: "np.empty's contract: allocate, then fill, then read. Any read before the fill is a bug even when it happens to print 0.0.",
        },
        {
          id: "b-01-q3",
          prompt: "You hold `tpl = np.zeros((6, 10), dtype=np.uint8)` and need a float32 scratch grid of the same shape. The clearest call is:",
          options: [
            { text: "np.zeros_like(tpl)", correct: false, feedback: "That inherits uint8 along with the shape — the scratch grid would be one byte per element when you asked for float32." },
            { text: "np.zeros_like(tpl, dtype=np.float32)", correct: true, feedback: "Correct: the _like family copies the outfit, and dtype= swaps exactly the part you need different." },
            { text: "np.zeros((6, 10))", correct: false, feedback: "This works today and drifts tomorrow: if tpl ever changes shape, this line silently disagrees. It also needs the shape restated by hand." },
            { text: "np.empty(tpl)", correct: false, feedback: "Two problems: empty takes a shape, not an array; and it would be uninitialized besides." },
          ],
          explanation: "_like + dtype= is the self-maintaining form: shape inherited, dtype deliberately chosen, no shape literals to keep in sync.",
        },
      ],
    },

    // ------------------------------------------------------------- b-02
    {
      slug: "b-02",
      title: "Ranges: arange, linspace and Friends",
      minutes: 18,
      summary:
        "Counting numbers without typing them: np.arange for integer steps (and its float-step pitfall), np.linspace when you know HOW MANY values you want, logspace and geomspace for scales that multiply. Plus the reshape preview: one flat block, many grids.",
      kind: "concept",
      objectives: [
        "Build ranges with np.arange using one, two, or three arguments, including negative steps",
        "Explain the float-step pitfall and switch to np.linspace whenever the step is not an integer",
        "Use np.linspace with endpoint and retstep, and pick between arange/linspace by whether you know the step or the count",
        "Use np.logspace and np.geomspace for logarithmic and geometric scales",
        "Predict how a flat range refills row-major into 2-D shapes (the reshape preview)",
      ],
      why: "Half of all arrays in science are ranges: time axes, frequency sweeps, pixel coordinates, grid points for plots, epoch numbers for training loops. If your only tool is a typed list, every one of these is a chore and a typo risk; with the range family each is one call. But the family has a hidden cliff — np.arange with a float step produces a length that depends on accumulated floating-point error, and that bug appears in real dashboards as a graph that is one point short. Knowing when to say 'I know the step' (arange) versus 'I know how many' (linspace) is a permanent, load-bearing distinction, and the reshape preview at the end of this lesson is your first hands-on feel for the row-major fill order that Part C will make exact.",
      blocks: [
        {
          kind: "text",
          text: "Time steps. Frequencies. Pixel coordinates. Epoch numbers. Grid points for a plot. An enormous share of arrays in real work are *evenly spaced runs of numbers*, and typing them by hand is both miserable and typo-prone. NumPy gives you two machines for this, built around the two ways you can describe an even run: **name the gaps** (`np.arange`: start, stop, step — like Python's `range`, but returning an array) or **name the posts** (`np.linspace`: start, stop, and HOW MANY values, endpoints guaranteed).",
        },
        {
          kind: "heading",
          text: "np.arange: the counting machine",
        },
        {
          kind: "text",
          text: "`np.arange` takes one, two, or three numbers. One argument is the stop; two adds a start; three adds a step. The interval is **half-open** — start included, stop excluded — exactly like `range` and like every slice you will meet in Part D. That single convention explains most off-by-one surprises before they happen: `arange(5)` counts 0 through 4, and there is no 5 in it.",
        },
        {
          kind: "code",
          title: "One, two, three arguments (and going backwards)",
          code: `import numpy as np

print(np.arange(5))            # stop only: 0..4  (stop excluded)
print(np.arange(2, 10))        # start, stop
print(np.arange(2, 10, 3))     # start, stop, step
print(np.arange(10, 0, -3))    # negative step: counts DOWN toward 0
print(np.arange(1, 5, dtype=np.float32))  # dtype at the counter
`,
          output: `[0 1 2 3 4]
[2 3 4 5 6 7 8 9]
[2 5 8]
[10  7  4  1]
[1. 2. 3. 4.]`,
          outputNote: "Stop is never included. With step -3 the run counts down and stops before hitting 0 — same half-open rule, walking backwards.",
          explain: [
            "`np.arange(5)` — the default start is 0 and the default step is 1, exactly like range(5), but you get a real array.",
            "`np.arange(10, 0, -3)` — a negative step walks down; the run includes 10, 7, 4, 1 and stops before 0.",
            "`dtype=np.float32` — as with the blank-slate makers, the dtype can be ordered at the counter instead of converted later.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.arange",
          purpose: "Build an array of evenly spaced values from start (included) up to stop (excluded), moving by step.",
          signature: "np.arange([start, ]stop, [step, ]dtype=None, *, like=None)",
          purposeDetail:
            "np.arange is 'give me the integers 0 to n-1' and its cousins — the most-ordered range in computing, feeding array indexes, epoch counters, tick positions and coordinate axes. It mirrors Python's range but returns a packed array, and it accepts floats (with a warning you will meet below). The interval is half-open like every NumPy interval: start in, stop out. With an integer step the length is exactly (stop - start) / step rounded up — predictable. With a float step, the length can wobble by one element because of accumulated floating-point error; that is not a bug in your code, it is the reason np.linspace exists.",
          params: [
            {
              name: "start",
              type: "int or float",
              description: "First value of the run (included). Defaults to 0 when omitted.",
              example: "2",
            },
            {
              name: "stop",
              type: "int or float",
              required: true,
              description: "End of the half-open interval — NEVER included (except in rare float-step flukes, the pitfall below).",
              example: "10",
            },
            {
              name: "step",
              type: "int or float",
              description: "Spacing between values (default 1). May be negative to count down; the run then walks from start toward stop from above.",
              example: "3 or -0.5",
            },
            {
              name: "dtype",
              type: "dtype or None",
              description: "Element type. Inferred from the arguments when omitted (all ints -> int64; any float -> float64).",
              example: "dtype=np.float32",
            },
          ],
          returns: {
            type: "ndarray",
            description: "A 1-D array of evenly spaced values, length ceil((stop - start) / step) — empty when start is unreachable from start toward stop.",
          },
          example: `import numpy as np

# the workhorse: index runs
print(np.arange(5))

# a countdown with a negative step
print(np.arange(10, 0, -3))

# when start is unreachable, you get an EMPTY array -- not an error
hopeless = np.arange(5, 1)        # stepping UP from 5 toward 1
print(hopeless, hopeless.size)
`,
          exampleOutput: `[0 1 2 3 4]
[10  7  4  1]
[] 0`,
          commonMistakes: [
            {
              mistake: "Expecting the stop value to appear (arange(0, 10) 'should' end at 10).",
              why: "The interval is half-open on purpose — it matches slicing (Part D) and makes lengths exact: arange(0, n) has exactly n elements.",
              fix: "Want the endpoint too? Pass stop + step for integer steps, or better: switch to np.linspace(0, 10, 11), where endpoints are guaranteed.",
            },
            {
              mistake: "Using a float step and trusting the length: np.arange(0, 1.1, 0.3).",
              why: "The length becomes ceil of a float division polluted by representation error (0.3 is not exactly 0.3 in binary). Sometimes you get the element you expected, sometimes you don't — a nondeterminism-shaped bug in deterministic clothing.",
              fix: "Float step -> np.linspace, always. arange is for integer steps.",
            },
            {
              mistake: "Writing np.arange(5, 1) or np.arange(0, 10, -1) and expecting an error.",
              why: "When stop lies in the wrong direction, arange returns an EMPTY array silently. Code downstream then computes on zero elements and produces empty results — the classic 'my plot vanished' bug.",
              fix: "Check .size when a range's emptiness is possible, and read negative-step code twice: the step sign must point from start toward stop.",
            },
          ],
          related: [
            { name: "np.linspace", relation: "The count-based machine: you say how many values, endpoints guaranteed — the right tool for float steps." },
            { name: "range", relation: "Python's built-in counterpart: lazy, integers only, no dtype control; np.arange is its array-returning sibling." },
            { name: "np.arange.reshape", relation: "The classic pairing: arange makes the values, reshape folds them into a grid (see the lab below)." },
          ],
          applications: [
            "Index runs and epoch counters: for epoch in np.arange(1, 21)",
            "Integer tick marks and category positions for plots",
            "The raw material for grids: np.arange(12).reshape(3, 4) (Part C makes reshaping a full subject)",
          ],
          notes:
            "The NumPy documentation itself says it: when the step is not an integer, linspace is usually what you actually want. Treat 'float step in arange' as a code smell to refactor on sight.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The float-step pitfall (see it once, recognize it forever)",
          text: "`np.arange(0, 1.1, 0.3)` LOOKS like it should end near 1.0 — but 0.3 cannot be stored exactly in binary, so the accumulated sum drifts, and the last element you 'obviously' expected may or may not survive the cutoff. The run below comes out four elements long; nudge the numbers slightly and you get a different length with no warning at all. The rule is absolute in this course: **integer steps -> arange; anything else -> linspace.**",
        },
        {
          kind: "code",
          title: "The pitfall and the empty surprise, verified",
          code: `import numpy as np

wobbly = np.arange(0, 1.1, 0.3)     # float step: length depends on
print("float-step run:", wobbly)    # accumulated binary error

# the honest fix: count the posts, not the gaps
posts = np.linspace(0, 1.2, 5)
print("linspace run  :", posts)

# and the silent emptiness: stop in the wrong direction
backwards = np.arange(0, 10, -1)
print("empty arange  :", backwards, " size:", backwards.size)
`,
          output: `float-step run: [0.  0.3 0.6 0.9]
linspace run  : [0.  0.3 0.6 0.9 1.2]
empty arange  : []  size: 0`,
          outputNote: "The float-step run stopped at 0.9 — the element near 1.2 that a decimal human expects is gone, eaten by representation error. The misdirected arange returns an empty array with size 0, not an error.",
          explain: [
            "0.3 in binary is 0.299999... — after three additions the running value sits just past 0.9, and the cutoff rule drops anything that would reach 1.1 or beyond.",
            "`np.linspace(0, 1.2, 5)` — when you want exactly 5 values from 0 to 1.2 inclusive, SAY that, and float error is not invited to the meeting.",
            "`np.arange(0, 10, -1)` — start 0, walking down, can never reach 10: the result is empty, and only .size tells you so.",
          ],
        },
        {
          kind: "heading",
          text: "np.linspace: count the fence posts, not the gaps",
        },
        {
          kind: "text",
          text: "Here is the mental picture that makes the choice automatic. A fence from your house to the lake: **arange describes the gaps** ('a post every 0.3 meters') and the number of posts is whatever falls out; **linspace describes the posts** ('exactly 50 posts, house to lake, both ends included') and the gap is whatever falls out. Scientific code knows the *count* far more often than the *gap* — 100 samples per second for 2 seconds, 256 frequency bins, 20 grid lines — so linspace is the range you will reach for most.",
        },
        {
          kind: "code",
          title: "linspace: endpoints guaranteed, step derivable",
          code: `import numpy as np

t = np.linspace(0.0, 1.0, 5)          # 5 posts from 0 to 1, BOTH included
print("posts      :", t)

# retstep=True returns (array, step) -- let linspace do the division
t2, step = np.linspace(0.0, 1.0, 5, retstep=True)
print("spacing    :", step)

# endpoint=False: n intervals instead of n posts (sample windows!)
left_edges = np.linspace(0.0, 1.0, 5, endpoint=False)
print("left edges :", left_edges)
`,
          output: `posts      : [0.   0.25 0.5  0.75 1.  ]
spacing    : 0.25
left edges : [0.  0.2 0.4 0.6 0.8]`,
          outputNote: "Five posts from 0 to 1 inclusive means a spacing of exactly 0.25 — which retstep hands back alongside the array. With endpoint=False the same call produces five interval STARTS: 0, 0.2, 0.4, ...",
          explain: [
            "`num=5` includes BOTH endpoints, so the gaps are (1 - 0) / (5 - 1) = 0.25 — count the gaps between posts, one fewer than the posts.",
            "`retstep=True` changes the return to a (array, step) pair — handy when downstream code needs the spacing but you want linspace to compute it.",
            "`endpoint=False` is the 'n intervals' flavor: perfect for bin left-edges and window starts, and the antidote when someone adds a phantom 1.0 to a time axis.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.linspace",
          purpose: "Build an array of exactly num evenly spaced values from start to stop, with both endpoints included by default.",
          signature: "np.linspace(start, stop, num=50, endpoint=True, retstep=False, dtype=None, axis=0)",
          purposeDetail:
            "linspace is the range machine for floats, and the reason is arithmetic honesty: it computes each value from its position (start + i * (stop - start) / (num - 1)) rather than by repeated addition, so representation error cannot accumulate and the endpoints arrive EXACTLY as ordered. You specify the count — which is what scientific code almost always knows (samples per second, bins, grid lines) — and both endpoints are guaranteed. It is the default choice for time axes, parameter sweeps and any float run; arange stays king for integer steps.",
          params: [
            {
              name: "start",
              type: "array_like (scalar)",
              required: true,
              description: "The first value of the run (included).",
              example: "0.0",
            },
            {
              name: "stop",
              type: "array_like (scalar)",
              required: true,
              description: "The last value of the run — included unless endpoint=False.",
              example: "1.0",
            },
            {
              name: "num",
              type: "int",
              description: "How many values to generate (default 50). For n intervals with endpoints, ask for n + 1 posts.",
              example: "num=5",
            },
            {
              name: "endpoint",
              type: "bool",
              description: "When False, stop is excluded and the run becomes num evenly spaced interval starts — the bin-edges flavor.",
              example: "endpoint=False",
            },
            {
              name: "retstep",
              type: "bool",
              description: "When True, returns (values, step) so the spacing comes along for free.",
              example: "retstep=True",
            },
            {
              name: "dtype",
              type: "dtype or None",
              description: "Cast the result to this type after computing in float64 — computing first, casting second keeps the endpoints honest.",
              example: "dtype=np.float32",
            },
          ],
          returns: {
            type: "ndarray (or tuple with retstep=True)",
            description: "A 1-D array of num evenly spaced values from start to stop; with retstep=True, a (values, step) tuple.",
          },
          example: `import numpy as np

# a 2-second recording sampled 5 times: endpoints included
t = np.linspace(0.0, 2.0, 5)
print("time axis:", t)

# retstep: the spacing, computed by the machine that made the run
t2, dt = np.linspace(0.0, 2.0, 5, retstep=True)
print("spacing  :", dt)

# 5 interval starts instead of 5 posts
starts = np.linspace(0.0, 2.0, 5, endpoint=False)
print("starts   :", starts)
`,
          exampleOutput: `time axis: [0.  0.5 1.  1.5 2. ]
spacing  : 0.5
starts   : [0.  0.4 0.8 1.2 1.6]`,
          commonMistakes: [
            {
              mistake: "Forgetting the endpoints are INCLUDED and building n bins with num=n.",
              why: "5 posts from 0 to 1 span only 4 gaps; if you wanted 5 intervals of 0.2 each, the posts must be 6 — or use endpoint=False.",
              fix: "Say it in fence language before typing: posts or intervals? intervals -> endpoint=False, posts -> num = intervals + 1.",
            },
            {
              mistake: "Computing the step yourself and feeding it to arange instead.",
              why: "hand-computed 0.25 as an arange step re-introduces the float-accumulation problem linspace was designed to avoid.",
              fix: "Let retstep=True give you the spacing, or np.diff(t)[0] — but generate the values with linspace.",
            },
            {
              mistake: "Expecting an error from num=0 or num=1.",
              why: "num=0 gives an empty array; num=1 gives just the start value (there is no span to divide). Both are silent.",
              fix: "Sanity-check num when it is computed rather than typed — an off-by-one in a loop bound becomes an axis with one point.",
            },
          ],
          related: [
            { name: "np.arange", relation: "The step-based sibling: use it for integer steps, linspace for everything else." },
            { name: "np.logspace / np.geomspace", relation: "The same count-based grammar on multiplicative scales (below)." },
            { name: "np.diff", relation: "Recovers the step from an existing run: diff(t) gives every gap between neighbors." },
          ],
          applications: [
            "Time axes: np.linspace(0, duration, n_samples) for evenly sampled recordings",
            "Parameter sweeps: 100 settings of a threshold from 0.0 to 1.0, endpoints guaranteed",
            "Plot grids: x = np.linspace(-5, 5, 200) before y = f(x) — the bread and butter of every figure ever plotted",
          ],
          notes:
            "linspace computes in full precision and casts at the end, so even dtype=np.float32 keeps its endpoints as close as float32 allows — another reason it beats hand-rolled arange loops.",
        },
        {
          kind: "heading",
          text: "logspace and geomspace: when steps multiply",
        },
        {
          kind: "text",
          text: "Some scales do not add — they multiply. Octaves double. Decibels step by factors. A learning-rate sweep tries 0.1, 0.01, 0.001. For those, two siblings extend the linspace grammar: **`np.logspace(first, last, num)`** spaces the *exponents* evenly (it takes POWERS of 10: logspace(1, 3, 3) gives 10, 100, 1000), and **`np.geomspace(start, stop, num)`** spaces actual *values* evenly on a multiplicative ruler (geomspace(1, 256, 9) gives the eight octaves: 1, 2, 4, ... 256). Use logspace when you think in exponents; geomspace when you think in values.",
        },
        {
          kind: "code",
          title: "Rulers that multiply",
          code: `import numpy as np

print("logspace  :", np.logspace(1, 3, 3))      # exponents 1..3: 10, 100, 1000
print("octaves   :", np.geomspace(1, 256, 9))   # 8 doublings, 9 posts
print("learning  :", np.geomspace(1e-3, 1e-1, 3))  # 0.001, 0.01, 0.1
`,
          output: `logspace  : [  10.  100. 1000.]
octaves   : [  1.   2.   4.   8.  16.  32.  64. 128. 256.]
learning  : [0.001 0.01  0.1  ]`,
          outputNote: "logspace's arguments are EXPONENTS — 1 to 3 means ten to ten-cubed. geomspace takes real values and spaces them by a constant ratio: each number here is double the previous one.",
          explain: [
            "`np.logspace(1, 3, 3)` — three posts where the EXPONENTS 1, 2, 3 are evenly spaced: 10^1, 10^2, 10^3.",
            "`np.geomspace(1, 256, 9)` — nine posts from 1 to 256 with a constant ratio of 2: the piano of octaves.",
            "For sweeps like 0.001 to 0.1, geomspace reads naturally; logspace(-3, -1, 3) gives the same three values but asks you to think in exponents.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.geomspace",
          purpose: "Build an array of exactly num values from start to stop where each value is the previous times a constant ratio.",
          signature: "np.geomspace(start, stop, num=50, endpoint=True, dtype=None, axis=0)",
          purposeDetail:
            "geomspace is linspace for multiplicative scales. Equal ratios instead of equal differences: 1, 2, 4, 8 is 'evenly spaced' to a musician, a frequency sweep, or a learning-rate search. You state real start and stop values (not exponents), and it guarantees both endpoints while making every step the same factor. It is the least surprising of the two logarithmic range makers — you read start and stop directly — and it handles the sign edge cases (both negative, or crossing zero) that hand-rolled pow(ratio, i) loops get wrong.",
          params: [
            {
              name: "start",
              type: "array_like (scalar)",
              required: true,
              description: "The first value (included). Its sign pairs with stop's: both positive, both negative, or either may be zero with special handling.",
              example: "1.0",
            },
            {
              name: "stop",
              type: "array_like (scalar)",
              required: true,
              description: "The last value (included unless endpoint=False).",
              example: "256.0",
            },
            {
              name: "num",
              type: "int",
              description: "How many values to generate (default 50).",
              example: "num=9",
            },
            {
              name: "endpoint",
              type: "bool",
              description: "When False, stop is excluded and the run becomes num interval starts on the multiplicative ruler.",
              example: "endpoint=False",
            },
            {
              name: "dtype",
              type: "dtype or None",
              description: "Element type of the result (computed in float precision, cast at the end).",
              example: "dtype=np.float64",
            },
          ],
          returns: {
            type: "ndarray",
            description: "A 1-D array of num values with a constant ratio between neighbors, from start to stop.",
          },
          example: `import numpy as np

# eight octaves of a frequency sweep
octaves = np.geomspace(1, 256, 9)
print(octaves)

# a learning-rate ladder: 0.001 -> 0.1 in constant factors
lrs = np.geomspace(1e-3, 1e-1, 3)
print(lrs)
`,
          exampleOutput: `[  1.   2.   4.   8.  16.  32.  64. 128. 256.]
[0.001 0.01  0.1  ]`,
          commonMistakes: [
            {
              mistake: "Reaching for linspace on a multiplicative scale.",
              why: "np.linspace(1, 256, 9) gives 1, 32.9, 64.75, ... — arithmetic steps that are 'even' to nobody who thinks in octaves or factors.",
              fix: "Ask 'is the NEXT value the previous PLUS something, or TIMES something?' Times -> geomspace (or logspace).",
            },
            {
              mistake: "Passing exponents to geomspace (the logspace habit).",
              why: "geomspace(1, 3, 3) politely gives 1.0, 1.73, 3.0 — the values between 1 and 3 — not 10, 100, 1000.",
              fix: "geomspace takes values; logspace takes exponents. If you catch yourself typing powers, you wanted logspace.",
            },
            {
              mistake: "geomspace across zero: np.geomspace(-1, 1, 5).",
              why: "A constant ratio cannot walk through zero, and mixing signs has no continuous geometric path; NumPy returns NaN values in the run.",
              fix: "Build the two sides separately (negative side, positive side) and concatenate (np.concatenate, Part C), or re-express the sweep additively.",
            },
          ],
          related: [
            { name: "np.logspace", relation: "The exponent-flavored sibling: you specify powers of a base — natural when your field speaks in decades or dB." },
            { name: "np.linspace", relation: "The additive ruler: constant differences instead of constant ratios." },
            { name: "np.geomspace endpoint=False", relation: "The interval-starts flavor, same as linspace's — for log-spaced bin edges." },
          ],
          applications: [
            "Frequency and audio sweeps (octaves), wavelength ladders, filter cutoff candidates",
            "Hyperparameter searches: learning rates, regularization strengths over orders of magnitude",
            "Log-scale plot ticks and histogram edges for long-tailed data (Part H uses them for binning)",
          ],
          notes:
            "np.logspace(start_exp, stop_exp, num) = 10 ** np.linspace(start_exp, stop_exp, num) with the same endpoint guarantees; geomspace is equivalent when you express start and stop as matching powers of your ratio.",
        },
        {
          kind: "heading",
          text: "Preview: one flat run, many grids",
        },
        {
          kind: "text",
          text: "Ranges arrive flat, but the world is rectangular. The bridge is `reshape` — Part C's full subject, previewed here because `arange` + `reshape` is the single most idiomatic way to make a numbered grid. The one fact you need today: **NumPy refills row-major** — across the first row left to right, then the next row — the same last-axis-fastest order you met in Lesson a-04's flat block. The lab below hands you `np.arange(12)` and four shapes; watch which number lands where.",
        },
        {
          kind: "arrayViz",
          title: "The reshape lab — same numbers, four grids",
          mode: "reshape",
          name: "a",
          caption:
            "np.arange(12) refilled as [12], [3, 4], [4, 3] and [2, 6]. Switch shapes and trace the fill order: values pour in row by row (last axis fastest), so flat position 4 is always the number 4 no matter which cell it lands in. Reshape moves NO data — it changes the walking rule over the same block (Lesson a-04).",
          data: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
          targets: [[12], [3, 4], [4, 3], [2, 6]],
        },
        {
          kind: "code",
          title: "arange + reshape: the idiomatic pair",
          code: `import numpy as np

run = np.arange(12)            # the flat material: 0..11

grid_a = run.reshape(3, 4)     # 3 rows x 4 cols
grid_b = run.reshape(4, 3)     # same numbers, different walking rule
grid_c = run.reshape(2, 6)

print(grid_a)
print(grid_b)
print("same data underneath:", np.array_equal(grid_a.ravel(), grid_b.ravel()))
`,
          output: `[[ 0  1  2  3]
 [ 4  5  6  7]
 [ 8  9 10 11]]
[[ 0  1  2]
 [ 3  4  5]
 [ 6  7  8]
 [ 9 10 11]]
same data underneath: True`,
          outputNote: "All three grids hold the identical twelve numbers in the identical row-major order — only the shape (the walking rule) differs, which is why the raveled comparison is True.",
          explain: [
            "`run.reshape(3, 4)` — the values refill row by row: 0, 1, 2, 3 across the first row, then 4, 5, 6, 7.",
            "`run.reshape(4, 3)` — the same block walked three-at-a-time: the 3 that ended row 0 now starts row 1.",
            "The shapes must multiply to the run's length — 12 elements fold into (3, 4), (4, 3), (2, 6), (12,), and Part C adds -1 for 'you figure out this axis'.",
          ],
        },
        {
          kind: "table",
          title: "Which range machine, when",
          headers: ["You know the...", "Call", "Endpoints", "Watch out for"],
          rows: [
            ["Integer step (indexes, epochs)", "`np.arange(start, stop, step)`", "stop excluded", "Silent EMPTY array when the step points the wrong way"],
            ["Count, additive scale (time axes, sweeps)", "`np.linspace(start, stop, num)`", "both included (default)", "Posts vs intervals: n intervals needs num = n + 1, or endpoint=False"],
            ["Count, in exponents (decades, dB)", "`np.logspace(e1, e2, num)`", "both included", "Arguments are EXPONENTS, not values"],
            ["Count, in values that multiply (octaves, lrs)", "`np.geomspace(a, b, num)`", "both included", "Cannot cross zero — constant ratios don't pass through it"],
          ],
          caption: "One question picks the tool: do you know the gaps (arange, integers only) or the count (linspace and its logarithmic cousins)?",
        },
        {
          kind: "tryIt",
          title: "Run your own ranges",
          task: "Press Run, then: (1) predict each line before you see it; (2) change the linspace to 7 posts and say the new spacing out loud BEFORE rerunning; (3) make an empty arange on purpose (start 10, stop 0, step 1) and print its size; (4) reshape the countdown np.arange(12, 0, -1) to (3, 4) and check the fill order.",
          code: `import numpy as np

print(np.arange(0, 30, 5))
print(np.linspace(0, 1, 5))
print(np.geomspace(10, 1000, 3))

run = np.arange(12, 0, -1)
print(run.reshape(3, 4))
`,
          hint: "Fence language: arange names the gaps (5), linspace names the posts (5 of them, 0 to 1 inclusive, so 0.25 apart).",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "Name the gaps for integers (arange, stop excluded, beware float steps and silent empties); name the posts for everything else (linspace, endpoints guaranteed; logspace/geomspace when the ruler multiplies). Fold any flat run into a grid with reshape — row-major, no data moved.",
        },
      ],
      terms: [
        { term: "Half-open interval", definition: "A run that includes its start and excludes its stop — arange(0, 10) gives ten values ending at 9. The convention behind ranges and slices alike." },
        { term: "Float-step pitfall", definition: "np.arange with a non-integer step produces a length that depends on accumulated binary representation error — refactor to linspace on sight." },
        { term: "Posts vs intervals (endpoint/retstep)", definition: "linspace counts posts with both ends included; endpoint=False counts interval starts instead; retstep=True also returns the computed spacing." },
        { term: "Geometric progression", definition: "A run where each value is the previous times a constant ratio — geomspace's specialty (octaves, learning-rate ladders)." },
        { term: "Row-major fill order", definition: "The refill order of reshape: across the first row, then the next — the last axis changes fastest, matching the flat block underneath." },
      ],
      mistakes: [
        {
          mistake: "Using np.arange with a float step (0.1, 0.25, 0.3) and trusting the element count.",
          why: "Floats cannot represent most decimal steps exactly; the accumulated sum drifts and the cutoff swallows (or admits) a final element unpredictably.",
          fix: "The absolute rule: integer steps -> arange; any other step -> linspace with num. You know the count anyway.",
        },
        {
          mistake: "Expecting np.arange(5, 1) to raise an error.",
          why: "When stop lies in the wrong direction for the step, arange returns an EMPTY array. Downstream code then happily computes sums and means of nothing, producing empty or NaN results instead of crashing.",
          fix: "Treat .size == 0 as a checked condition wherever a range's inputs are computed rather than typed — and double-check the sign of negative steps.",
        },
        {
          mistake: "Building n bins with np.linspace(a, b, n) and getting intervals that don't match.",
          why: "n posts span n - 1 intervals. The sweep 'looks right' but every edge is off by a fraction of a bin.",
          fix: "Fence language first: posts -> num = intervals + 1; interval starts -> endpoint=False. Both appear in the verified example above.",
        },
      ],
      takeaways: [
        "arange mirrors range: half-open, integer steps, stop excluded — and returns an array, not a lazy iterator.",
        "A float step in arange is a bug with a delay: switch to linspace, where you name the count and both endpoints are exact.",
        "linspace is the scientist's default: time axes, sweeps, plot grids; endpoint=False for interval starts, retstep=True for the spacing.",
        "Multiplicative scales get logspace (think in exponents) or geomspace (think in values) — never a hand-typed list of round numbers.",
        "arange + reshape builds numbered grids idiomatically: values refill row-major, and the flat block underneath never changes.",
      ],
      quiz: [
        {
          id: "b-02-q1",
          prompt: "You need exactly 101 values from 0.0 to 1.0 inclusive (a fine plot axis). The professional call is:",
          options: [
            { text: "np.arange(0, 1, 0.01)", correct: false, feedback: "The float-step pitfall: 0.01 is not exact in binary, so the length wobbles — and this run stops short of 1.0 even on a good day." },
            { text: "np.linspace(0.0, 1.0, 101)", correct: true, feedback: "Correct: name the count, get both endpoints exactly — 101 posts spanning 100 intervals of 0.01." },
            { text: "np.linspace(0.0, 1.0, 100)", correct: false, feedback: "100 posts span only 99 intervals — a hundredth of a bin off everywhere. The off-by-one here is the lesson." },
            { text: "np.arange(0, 1.01, 0.01)", correct: false, feedback: "Closer, but still the float-step trap: whether 1.0 survives the cutoff depends on accumulated error, not on your intent." },
          ],
          explanation: "Counts and endpoints are what you know — linspace is the machine built for exactly that contract.",
        },
        {
          id: "b-02-q2",
          prompt: "What does `np.arange(10, 0, -3)` return?",
          options: [
            { text: "An error: you cannot count down with arange", correct: false, feedback: "Negative steps are fully supported — they walk from start toward stop from above." },
            { text: "[10, 7, 4, 1] — half-open, walking down", correct: true, feedback: "Right: start 10 included, step -3, stop 0 excluded — the run halts at 1, the last value above 0." },
            { text: "[10, 7, 4, 1, -2] — it continues past the stop", correct: false, feedback: "The half-open rule holds in both directions: nothing at or beyond the stop survives." },
            { text: "[] — an empty array, since 10 is greater than 0", correct: false, feedback: "Emptiness happens when the step points AWAY from stop. Here step -3 points from 10 toward 0, so the run is well-formed." },
          ],
          explanation: "arange(10, 0, -3) counts down by threes and stops before reaching 0: 10, 7, 4, 1.",
        },
        {
          id: "b-02-q3",
          prompt: "A sweep of learning rates '0.001 to 0.1, five steps, each a constant factor apart' should be built with:",
          options: [
            { text: "np.linspace(0.001, 0.1, 5)", correct: false, feedback: "That spaces ADDITIVELY: 0.001, 0.026, 0.051, ... — even to nobody shopping for learning rates." },
            { text: "np.geomspace(0.001, 0.1, 5)", correct: true, feedback: "Correct: constant ratio between neighbors, endpoints exact — the multiplicative ruler." },
            { text: "np.arange(0.001, 0.1, 0.025)", correct: false, feedback: "Float step (pitfall), additive spacing (wrong ruler), and a step that ignores the 'constant factor' requirement entirely." },
            { text: "np.logspace(0.001, 0.1, 5)", correct: false, feedback: "logspace takes EXPONENTS — this would produce values around 10**0.001, roughly 1.0, not anything near 0.001." },
          ],
          explanation: "'Each a constant factor apart' is the signature of a geometric progression — geomspace's whole job.",
        },
      ],
    },

    // ------------------------------------------------------------- b-03
    {
      slug: "b-03",
      title: "Special Matrices and Grids",
      minutes: 14,
      summary:
        "Some grids are so famous they have one-call recipes: identities (np.eye), diagonals (np.diag — which builds AND extracts), coordinate meshes (np.meshgrid, the reason ML can evaluate functions over whole planes), triangles, and a taste of Vandermonde.",
      kind: "concept",
      objectives: [
        "Build identity and shifted-diagonal matrices with np.eye (and know when np.identity spells it shorter)",
        "Use np.diag in both directions: build a matrix from a vector, extract a diagonal from a matrix",
        "Explain what np.meshgrid returns and why evaluating f(x, y) over a plane needs it",
        "Zero the upper or lower triangle of a matrix with np.triu / np.tril (and build masks with np.tri)",
        "Recognize a Vandermonde matrix as polynomial features when you see one",
      ],
      why: "Linear algebra classes hand you identity matrices and diagonal matrices as if they were exotic; in array code they are Tuesday. Inverting a system needs an identity to aim at (Part K territory), shifted identities shift a signal by one position in one call — the entire basis of time-series lag features — and triangular masks keep only one half of a symmetric table (think correlation or distance matrices, where the other half is a mirror). And np.meshgrid is quietly underneath a large share of machine learning: to evaluate a model's error over a plane of parameter settings, or a function over a 2-D region, you need every (x, y) combination as full coordinate grids. These one-call recipes replace loops that beginners write by hand — badly — every day.",
      blocks: [
        {
          kind: "text",
          text: "A handful of grids are so famous that NumPy builds them in one call. You met `np.array` (your data), the blank slates (your buffers), and the ranges (your axes). This lesson adds the **named shapes of linear algebra**: the identity, the diagonal, the triangle — plus the one grid-maker that is less about algebra and more about *combinations*: `np.meshgrid`, the coordinate machine that lets you evaluate a function over an entire plane at once.",
        },
        {
          kind: "heading",
          text: "eye and identity: ones on the diagonal",
        },
        {
          kind: "text",
          text: "`np.eye(N)` is the N x N **identity matrix** — ones down the main diagonal, zeros everywhere, the multiplicative neutral element of matrices (A @ I is A). Two dials make it more than a statue: `M` makes it rectangular (N x M), and `k` slides the diagonal band up (positive) or down (negative). That shifted band is secretly a *shift operator*: `np.eye(4, k=1)` has exactly the geometry of 'move every element one step along' — the trick behind building lag features from a series. `np.identity(n)` is simply `eye(n)` with no dials — the plain square version, spelled for readability.",
        },
        {
          kind: "code",
          title: "Identity, shifted and rectangular",
          code: `import numpy as np

print(np.eye(3), "\\n")               # the classic: 3x3 identity, float64
print(np.eye(3, k=1), "\\n")          # band slid UP one: the shift matrix
print(np.eye(2, 4, k=-1))            # rectangular, band slid DOWN one
`,
          output: `[[1. 0. 0.]
 [0. 1. 0.]
 [0. 0. 1.]]

[[0. 1. 0.]
 [0. 0. 1.]
 [0. 0. 0.]]

[[0. 0. 0. 0.]
 [1. 0. 0. 0.]]`,
          outputNote: "The double \\n in the prints just separates the matrices with a blank line. Note the dtype: eye defaults to float64 — pass dtype=np.int64 when you want integer ones.",
          explain: [
            "`np.eye(3)` — ones where row index equals column index: the do-nothing matrix of multiplication.",
            "`np.eye(3, k=1)` — the ones moved to the superdiagonal; matrix-multiplying a series by this shifts it by one position (Part H shows the @ in anger).",
            "`np.eye(2, 4, k=-1)` — shape first (2 rows, 4 columns), then the shift: the band enters one row below the main diagonal.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.eye",
          purpose: "Build a 2-D matrix with ones on a diagonal band (the main diagonal by default) and zeros everywhere else.",
          signature: "np.eye(N, M=None, k=0, dtype=float, order=\"C\", *, like=None)",
          purposeDetail:
            "np.eye is the identity matrix with two extra dials, and both dials matter in practice. M makes it rectangular — an N x M band you can lay inside a bigger structure. k slides the band off the main diagonal, and a shifted band is a shift operator: multiplying by eye(N, k=1) moves every element one position along — the one-line recipe behind lagged features in time-series work. With k=0 and a square shape it is the identity, the matrix that leaves others unchanged under multiplication.",
          params: [
            {
              name: "N",
              type: "int",
              required: true,
              description: "Number of rows.",
              example: "3",
            },
            {
              name: "M",
              type: "int or None",
              description: "Number of columns; defaults to N for a square matrix.",
              example: "4",
            },
            {
              name: "k",
              type: "int",
              description: "Diagonal offset: 0 is the main diagonal, positive k slides the band up, negative k slides it down.",
              example: "k=1",
            },
            {
              name: "dtype",
              type: "dtype",
              description: "Element type; default float64. Pass np.int64 or bool when the ones must be integers or True values.",
              example: "dtype=np.int64",
            },
          ],
          returns: {
            type: "ndarray",
            description: "A shape (N, M) array of zeros with ones along the k-th diagonal.",
          },
          example: `import numpy as np

I3 = np.eye(3)
print(I3, I3.dtype)

# a boolean mask with True on the diagonal -- handy for "keep self" logic
self_mask = np.eye(4, dtype=bool)
print(self_mask)

# the shift matrix: ones one step above the main diagonal
shift = np.eye(4, k=1, dtype=np.int64)
print(shift)
`,
          exampleOutput: `[[1. 0. 0.]
 [0. 1. 0.]
 [0. 0. 1.]] float64
[[ True False False False]
 [False  True False False]
 [False False  True False]
 [False False False  True]]
[[0 1 0 0]
 [0 0 1 0]
 [0 0 0 1]
 [0 0 0 0]]`,
          commonMistakes: [
            {
              mistake: "Forgetting eye's default dtype is float64 and comparing with == against integer arrays.",
              why: "1.0 == 1 is True in Python, so equality survives — but memory doubles and downstream integer arithmetic (Part F) will promote to float without warning.",
              fix: "State the dtype when the ones mean integers or booleans: np.eye(3, dtype=bool) for masks, np.int64 for integer algebra.",
            },
            {
              mistake: "Reading the k shift backwards: expecting k=1 to move the band DOWN.",
              why: "The convention mirrors indexing: k is the column offset, so positive k lands one column to the RIGHT — visually up.",
              fix: "Say it as 'k=1: ones at [i, i+1]' — row i, column i plus k. One index expression beats two mental pictures.",
            },
            {
              mistake: "Using np.identity when you needed the dials (or vice versa).",
              why: "np.identity(n) has NO M or k parameters — it is only ever the plain square identity.",
              fix: "Plain identity for readability, np.eye the moment you need rectangular or shifted.",
            },
          ],
          related: [
            { name: "np.identity", relation: "The no-dials spelling of eye(n): plain square identity, maximum readability." },
            { name: "np.diag", relation: "Builds a matrix from an arbitrary diagonal VECTOR (not just ones) — and extracts diagonals too." },
            { name: "np.tri / np.triu / np.tril", relation: "The triangle family: ones/zeros below or above the diagonal instead of a thin band." },
          ],
          applications: [
            "The identity target in matrix inversion and solving (A @ inv(A) should approach I)",
            "Shift operators: multiplying by eye(N, k=1) lags a series by one step",
            "Boolean self-masks: eye(n, dtype=bool) marks 'the diagonal cells' — e.g. excluding self-pairs from nearest-neighbor logic",
          ],
          notes:
            "eye vs identity is purely readability: np.identity(n) == np.eye(n) value-for-value. The eye form is what you will see in most real code because the dials are usually wanted sooner or later.",
        },
        {
          kind: "heading",
          text: "diag: the two-way door",
        },
        {
          kind: "text",
          text: "`np.diag` is the only function in this lesson that runs in **both directions**. Hand it a 1-D vector and it *builds* a square matrix with that vector on the diagonal. Hand it a 2-D matrix and it *extracts* the diagonal back out as a 1-D vector. Same name, opposite jobs — NumPy picks the direction from your input's number of dimensions, and `k` slides which diagonal in either direction. If that feels reckless, it is at least symmetrical: `np.diag(np.diag(m))` keeps exactly the diagonal of m and zeros the rest.",
        },
        {
          kind: "code",
          title: "Build it, extract it, shift it",
          code: `import numpy as np

m = np.diag([1, 2, 3])          # 1-D in  -> matrix built on the diagonal
print(m, "\\n")

d = np.diag(m)                  # 2-D in  -> diagonal extracted back out
print("extracted:", d)

print("offset k=1 :", np.diag(m, k=1))    # the band ABOVE the diagonal

print("round trip :", np.diag(d).tolist() == m.tolist())
`,
          output: `[[1 0 0]
 [0 2 0]
 [0 0 3]]

extracted: [1 2 3]
offset k=1 : [0 0]
round trip : True`,
          outputNote: "Direction follows dimensionality: 1-D input builds up, 2-D input extracts. The k=1 extraction of diag([1,2,3]) is empty-of-ones — the superdiagonal of this matrix is all zeros.",
          explain: [
            "`np.diag([1, 2, 3])` — the vector becomes the main diagonal; every other cell is 0 (int64 here, following the input's type).",
            "`np.diag(m)` — passing the matrix back extracts [1, 2, 3]. The two-way door in one breath.",
            "`np.diag(m, k=1)` — extracts the superdiagonal instead: the zeros sitting above [1, 2, 3].",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.diag",
          purpose: "Two-way diagonal tool: build a square matrix with a vector on its diagonal, or extract a diagonal from a matrix.",
          signature: "np.diag(v, k=0)",
          purposeDetail:
            "Diagonals are where square matrices keep their most interesting numbers — eigenvalues live there in triangular form, scale factors live there in pure scaling matrices, and 'keep only the diagonal' (a model's per-feature variances, a graph's self-connections) is a daily operation. np.diag covers both directions of the street: vector in, matrix out; matrix in, vector out. The k argument slides which diagonal, with the same sign convention as np.eye. The composition np.diag(np.diag(m)) is a readable recipe for 'm with everything off-diagonal zeroed'.",
          params: [
            {
              name: "v",
              type: "array_like",
              required: true,
              description: "A 1-D array (build direction: it becomes the k-th diagonal of a new square matrix) OR a 2-D array (extract direction: its k-th diagonal is returned).",
              example: "[1, 2, 3] or matrix",
            },
            {
              name: "k",
              type: "int",
              description: "Which diagonal: 0 main, positive above (superdiagonal), negative below (subdiagonal). Same sign convention as np.eye's k.",
              example: "k=-1",
            },
          ],
          returns: {
            type: "ndarray",
            description: "Build direction: a 2-D square matrix. Extract direction: a 1-D array of the diagonal's values.",
          },
          example: `import numpy as np

# BUILD: a per-axis scaling matrix (diag of scale factors)
scales = np.diag([2.0, 3.0, 4.0])
print(scales, "\\n")

# EXTRACT: pull the diagonal back out of a data matrix
readings = np.array([[9.1, 8.7, 7.2],
                     [1.0, 5.5, 3.3],
                     [4.4, 2.2, 6.6]])
print("main diagonal :", np.diag(readings))
print("superdiagonal :", np.diag(readings, k=1))
`,
          exampleOutput: `[[2. 0. 0.]
 [0. 3. 0.]
 [0. 0. 4.]]

main diagonal : [9.1 5.5 6.6]
superdiagonal : [8.7 3.3]`,
          commonMistakes: [
            {
              mistake: "Expecting diag to EXTRACT when you passed a vector (or vice versa).",
              why: "The direction is decided by the input's dimensionality, silently. np.diag(v) where v was meant as 'the matrix' builds a surprising new matrix instead.",
              fix: "Read the call aloud with the input's shape: 'diag of a vector builds; diag of a matrix extracts.' If both directions are possible in your code, assert v.ndim first.",
            },
            {
              mistake: "Assuming np.diag zeroes a matrix's off-diagonal in place.",
              why: "np.diag(np.diag(m)) builds a NEW matrix; m itself is untouched. Functions here return; they do not edit your inputs.",
              fix: "Assign the result: m = np.diag(np.diag(m)) — or better, name it: diagonal_only = np.diag(np.diag(m)).",
            },
            {
              mistake: "Reading np.diag(m, k=1) as 'the diagonal, then shifted by one element'.",
              why: "k picks a DIFFERENT diagonal band of the same matrix — the cells at [i, i+1] — not a shifted slice of the main one.",
              fix: "Say the index rule: k-th diagonal = cells [i, i + k]. Positive k looks up-and-right.",
            },
          ],
          related: [
            { name: "np.eye", relation: "The special case where the diagonal vector is all ones — with dials for size and shift." },
            { name: "ndarray.diagonal", relation: "The method form of extraction (m.diagonal(k=1)); the function and method agree." },
            { name: "np.trace", relation: "The sum of the diagonal — what you reach for when the diagonal was only a means to a total." },
          ],
          applications: [
            "Per-feature scale or variance matrices: diag of a vector turns per-axis numbers into a linear-algebra object",
            "Pulling self-pairs out of pairwise tables (distance, similarity): the diagonal of a distance matrix is the zeros of self-distance",
            "Keeping only the diagonal of a computed matrix (e.g. per-class variances from a covariance-like intermediate)",
          ],
          notes:
            "For large square matrices, np.diag(m) is a view-like extraction — cheap. The build direction always allocates the full square block, so a diagonal matrix with millions of rows takes memory proportional to N squared; scipy sparse is the real tool at that scale.",
        },
        {
          kind: "heading",
          text: "meshgrid: the coordinate machine",
        },
        {
          kind: "text",
          text: "Here is a question that hides in a remarkable amount of ML: *'evaluate this function at every combination of these x values and these y values.'* A heat map over a parameter plane. A model's prediction surface. A physics field over a region. The combinations form a grid — but your axes arrive as two flat lists. `np.meshgrid(x, y)` expands them into two full coordinate grids: `X` holds every point's x-coordinate, `Y` holds every point's y-coordinate, aligned cell for cell. Feed both into any element-wise formula (Part F's vectorized expressions) and you have evaluated it over the whole plane, no loops. That is why ML loves meshgrid: **gradients over parameter planes, decision boundaries over feature planes, anything-over-anything — one call, then arithmetic.**",
        },
        {
          kind: "code",
          title: "Every combination, evaluated at once",
          code: `import numpy as np

xs = np.array([0.0, 1.0, 2.0])     # 3 x-positions
ys = np.array([3.0, 4.0])          # 2 y-positions

X, Y = np.meshgrid(xs, ys)         # the coordinate grids

print("X =", X, "\\n")              # each point's x-coordinate
print("Y =", Y, "\\n")              # each point's y-coordinate

# any element-wise formula now runs over the whole plane:
Z = X + Y
print("Z =", Z)
`,
          output: `X = [[0. 1. 2.]
 [0. 1. 2.]]

Y = [[3. 3. 3.]
 [4. 4. 4.]]

Z = [[3. 4. 5.]
 [4. 5. 6.]]`,
          outputNote: "X repeats xs down its rows and Y repeats ys across its columns; aligned cell for cell, they enumerate all 3 x 2 = 6 combinations. Z = X + Y evaluated everywhere without a single loop.",
          explain: [
            "X is (2, 3): one row per y value, one column per x value — every cell knows its x.",
            "Y is the partner: every cell knows its y. Neither grid alone is enough; together they name every point of the plane.",
            "`Z = X + Y` — element-wise addition (Part F's bread and butter) turns two coordinate grids into function values over the plane. Swap in X**2 + Y**2 or any model and the picture is a heat map.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.meshgrid",
          purpose: "Expand flat coordinate axes into full coordinate grids, so element-wise formulas can run over every combination at once.",
          signature: "np.meshgrid(*xi, copy=True, sparse=False, indexing=\"xy\")",
          purposeDetail:
            "meshgrid is the bridge between 'I have axes' and 'I have a plane'. Given 1-D arrays of x values and y values, it returns 2-D grids holding every point's coordinates, aligned cell for cell — the raw material for evaluating functions, models and errors over entire regions. It is the standard first line of heat maps, contour plots, decision-boundary visualizations and parameter sweeps. With more input arrays it generalizes to 3-D and beyond. The indexing mode matters: the default 'xy' gives Cartesian (matrix-style) shapes; 'ij' gives tensor-style shapes where the FIRST input varies along axis 0 — when in doubt, print the shapes.",
          params: [
            {
              name: "xi",
              type: "array_like (1-D)",
              required: true,
              description: "One 1-D array per dimension: the coordinate axes to expand into grids.",
              example: "xs, ys",
            },
            {
              name: "indexing",
              type: "\"xy\" or \"ij\"",
              description: "'xy' (default): Cartesian orientation, first input varies along columns. 'ij': first input varies along rows — use it when matching matrix (row, col) conventions or older ml code.",
              example: 'indexing="ij"',
            },
            {
              name: "sparse",
              type: "bool",
              description: "When True, grids hold only one full row/column and rely on broadcasting (Part G) — memory savings for big planes.",
              example: "sparse=True",
            },
            {
              name: "copy",
              type: "bool",
              description: "Return fresh grids (default). False lets the result share memory with the inputs in the 1-D / 2-input case.",
              example: "copy=True",
            },
          ],
          returns: {
            type: "list of ndarrays",
            description: "One grid per input axis, each holding that coordinate at every combination point (length equals the number of inputs).",
          },
          example: `import numpy as np

xs = np.linspace(0.0, 2.0, 3)
ys = np.array([10.0, 20.0])

X, Y = np.meshgrid(xs, ys)
print("X:", X)
print("Y:", Y)

# the whole point: a formula over the plane, no loops
Z = X * Y
print("Z:", Z)
`,
          exampleOutput: `X: [[0. 1. 2.]
 [0. 1. 2.]]
Y: [[10. 10. 10.]
 [20. 20. 20.]]
Z: [[ 0. 10. 20.]
 [ 0. 20. 40.]]`,
          commonMistakes: [
            {
              mistake: "Assuming the FIRST input varies along the rows of the output.",
              why: "With the default indexing='xy' the output is Cartesian: rows follow the SECOND input (ys), columns follow the first (xs) — the opposite of matrix instinct.",
              fix: "Print X.shape right after calling, or pass indexing='ij' when you think in (row, col) = (first, second). Both are fine; silent surprise is not.",
            },
            {
              mistake: "Computing with xs and ys directly (Z = xs * ys) and getting a much smaller result.",
              why: "Flat axes multiply element-wise only up to their common length — 3 x-values times 2 y-values either die with a shape error or (worse, after Part G) broadcast into a tiny grid. The combinations never happen.",
              fix: "meshgrid first, formula second: the grids are what 'every combination' looks like as arrays.",
            },
            {
              mistake: "Calling meshgrid with the same array twice for a square plane and passing only one output.",
              why: "X, Y = np.meshgrid(p, p) returns TWO grids; binding only one (or binding both to one name via a comma slip) loses the other half of the coordinates.",
              fix: "Unpack both: X, Y = np.meshgrid(p, p). Even when the values coincide, the two grids are distinct objects.",
            },
          ],
          related: [
            { name: "np.fromfunction", relation: "Builds the coordinate grids AND applies the formula in one call — meshgrid + arithmetic rolled together." },
            { name: "broadcasting (Part G)", relation: "The memory-free way to get the same combined arithmetic: sparse=True leans on it explicitly." },
            { name: "np.mgrid / np.ogrid", relation: "Shorthand cousins: mgrid builds dense grids from a slice expression; ogrid the sparse (broadcastable) ones." },
          ],
          applications: [
            "Heat maps and contour plots: evaluate Z = f(X, Y) over a plane, then hand Z to your plotter",
            "Model surfaces and decision boundaries: predictions over a mesh of feature values",
            "Parameter sweeps: error landscapes over grids of (learning rate, regularization) candidates",
          ],
          notes:
            "For big planes, sparse=True (or np.ogrid) plus broadcasting does the same arithmetic with far less memory — a Part G-flavored optimization worth reaching for once broadcasting is second nature.",
        },
        {
          kind: "heading",
          text: "vander: a taste of polynomial features",
        },
        {
          kind: "text",
          text: "One more named grid, briefly. `np.vander(vector)` builds the **Vandermonde matrix**: each element raised to a whole ladder of powers, one column per power. If that sounds abstract, translate it: *polynomial features*. Fitting a curve y = a + b*x + c*x^2 to data means building exactly this powers-of-x table and solving for coefficients (Part H and linear-algebra practice make that journey). `increasing=True` orders the columns from x^0 up instead of the default high-power-first, which reads better when the columns are features.",
        },
        {
          kind: "code",
          title: "Powers of your vector, as columns",
          code: `import numpy as np

x = np.array([1, 2, 3, 4])

print(np.vander(x, increasing=True), "\\n")   # columns x^0 .. x^3
print(np.vander(x))                           # default: powers descend
`,
          output: `[[ 1  1  1  1]
 [ 1  2  4  8]
 [ 1  3  9 27]
 [ 1  4 16 64]]

[[ 1  1  1  1]
 [ 8  4  2  1]
 [27  9  3  1]
 [64 16  4  1]]`,
          outputNote: "With increasing=True the columns read left to right as 1, x, x^2, x^3 — the feature table for a cubic fit. The default order (highest power first) matches the coefficient convention of polynomial libraries.",
          explain: [
            "Row i holds the powers of x[i]: 1, 2, 4, 8 for x=2 — a geometric mini-run per row (b-02's geomspace makes an appearance inside a matrix builder).",
            "The number of columns defaults to the vector's length; pass N=x.length or an explicit N argument to control the polynomial degree.",
          ],
        },
        {
          kind: "heading",
          text: "triangles: tri, triu, tril",
        },
        {
          kind: "text",
          text: "The last family answers a quietly common question: *'keep only one half of this matrix.'* Symmetric tables — distances, correlations, similarities — carry their information twice; heat maps look better and computations run cheaper when you zero one triangle. `np.triu(m)` keeps the **upper** triangle (diagonal included), `np.tril(m)` keeps the **lower**, and both take the same `k` shift as eye and diag to include or exclude the diagonal band. `np.tri(n)` builds the mask itself: ones at and below the diagonal, zeros above — and with `dtype=bool` it becomes a ready-made boolean triangle mask.",
        },
        {
          kind: "code",
          title: "Halving a symmetric world",
          code: `import numpy as np

m = np.arange(9).reshape(3, 3)

print(np.triu(m), "\\n")          # upper triangle kept (diagonal in)
print(np.tril(m, k=1), "\\n")     # lower side, diagonal band EXCLUDED
print(np.tri(3, dtype=bool))      # the mask itself, as booleans
`,
          output: `[[0 1 2]
 [0 4 5]
 [0 0 8]]

[[0 1 0]
 [3 4 5]
 [6 7 8]]

[[ True False False]
 [ True  True False]
 [ True  True  True]]`,
          outputNote: "k=1 moves the cutoff: tril(m, k=1) keeps one extra band above the diagonal, so the strict lower triangle without the diagonal is k=-1 instead. tri returns floats by default — dtype=bool makes it a mask.",
          explain: [
            "`np.triu(m)` — zeros below the diagonal, values kept at and above it.",
            "`np.tril(m, k=1)` — the k shift applies to both functions identically: k=1 adds the first superdiagonal to the kept region.",
            "`np.tri(3, dtype=bool)` — the pure shape, ready to AND with other masks (Part E) or to index with.",
          ],
        },
        {
          kind: "tryIt",
          title: "Build the named shapes",
          task: "Run this, then: (1) change the shift matrix to k=-1 and predict the result before rerunning; (2) extract the diagonal of the triangle mask with np.diag; (3) zero the strict lower triangle of grid (diagonal excluded) by choosing the right k for triu; (4) build X, Y over xs = [0, 1] and ys = [0, 1, 2] and compute X * Y.",
          code: `import numpy as np

shift = np.eye(3, k=1, dtype=np.int64)
print(shift)

mask = np.tri(3, dtype=bool)
print(mask, np.diag(mask))

grid = np.arange(9).reshape(3, 3)
print(np.triu(grid))

X, Y = np.meshgrid([0, 1], [0, 1, 2])
print(X * Y)
`,
          hint: "k in triu/tril has the same meaning everywhere in NumPy: positive looks up-and-right. The strict upper triangle (diagonal out) is triu(m, k=1).",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "eye builds the identity (and, shifted, a lag operator); diag is the two-way diagonal door; meshgrid turns flat axes into full coordinate planes so formulas can run over every combination; vander turns a vector into polynomial features; triu/tril halve a symmetric world.",
        },
      ],
      terms: [
        { term: "Identity matrix", definition: "A square matrix of zeros with ones on the main diagonal — the multiplicative neutral element: A @ I equals A. np.eye builds it, with size and shift dials." },
        { term: "Shift operator", definition: "A shifted identity (np.eye(N, k=1)) whose matrix product moves every element one position along — the one-call recipe for lagging a series." },
        { term: "Two-way function (np.diag)", definition: "A function whose input's dimensionality picks the job: 1-D in builds a diagonal matrix; 2-D in extracts the diagonal." },
        { term: "Coordinate grid (meshgrid)", definition: "A pair of same-shape arrays holding every combination point's x- and y-coordinates — the substrate for evaluating formulas over a plane." },
        { term: "Vandermonde matrix", definition: "The powers-of-your-vector table (one column per power) — polynomial features in matrix form, built by np.vander." },
      ],
      mistakes: [
        {
          mistake: "Reading np.eye's k shift in the wrong direction.",
          why: "Positive k moves the ones band up-and-right (cells [i, i+k]), which is 'up' visually and 'to a higher column index' concretely. Expecting 'down' reverses every shifted identity you write.",
          fix: "Memorize the index rule, not the picture: k-th diagonal = cells [i, i + k]. The same rule then covers diag and triu/tril for free — one convention, four functions.",
        },
        {
          mistake: "Using diag's build direction when you meant extraction (or the reverse).",
          why: "The direction is chosen silently from the input's dimensions: passing a vector BUILDs a matrix when you expected a diagonal vector back.",
          fix: "Read the call aloud with the input shape ('diag of a vector builds') and print .shape on the result when the input's dimensionality is not obvious at the call site.",
        },
        {
          mistake: "Computing formulas directly on meshgrid's flat inputs instead of the returned grids.",
          why: "xs * ys multiplies two flat arrays element-wise (or broadcasts into a surprise, after Part G) — the full set of combinations never happens, and the result is silently the wrong shape.",
          fix: "The pattern is fixed: X, Y = np.meshgrid(xs, ys) FIRST, then any formula on X and Y. Axes in, grids out, arithmetic on grids.",
        },
      ],
      takeaways: [
        "np.eye(N) is the identity; M makes it rectangular and k slides the band — a shifted identity is a shift (lag) operator in matrix clothing.",
        "np.diag is a two-way door: vector in builds a diagonal matrix; matrix in extracts the diagonal. k picks which band, with one sign convention shared across eye, diag, triu and tril.",
        "np.meshgrid expands flat axes into full coordinate grids — the standard opening move for evaluating any formula over a plane, from heat maps to decision boundaries.",
        "np.vander turns a vector into a table of its powers — polynomial features in one call (increasing=True reads best as features).",
        "np.triu and np.tril keep one half of a matrix (k adjusts the diagonal); np.tri builds the triangle mask itself — dtype=bool for indexing.",
      ],
      quiz: [
        {
          id: "b-03-q1",
          prompt: "You want a 4x4 matrix that shifts a series one step when matrix-multiplied with it (a lag operator). The call is:",
          options: [
            { text: "np.eye(4, k=1)", correct: true, feedback: "Correct: ones on the superdiagonal — cells [i, i+1] — which slide positions by one under matrix multiplication." },
            { text: "np.eye(4, k=-1)", correct: false, feedback: "The band slides down-and-left instead: a shift in the opposite direction (lag vs lead, if you like)." },
            { text: "np.diag([1, 1, 1, 1])", correct: false, feedback: "That is the identity — it changes nothing under multiplication. No shift, no lag." },
            { text: "np.tri(4)", correct: false, feedback: "That is a lower-triangle of ones (not even square-of-ones on the diagonal alone) — a mask, not a shift operator." },
          ],
          explanation: "A shifted identity IS a shift operator: np.eye(N, k=1) moves every element one position along when multiplied with a series.",
        },
        {
          id: "b-03-q2",
          prompt: "Given `m = np.array([[5, 1, 9], [2, 6, 3], [7, 4, 8]])`, what is `np.diag(m, k=1)`?",
          options: [
            { text: "[5, 6, 8] — the main diagonal", correct: false, feedback: "That is np.diag(m) with k=0. The k=1 band sits one column to the right." },
            { text: "[1, 3] — the superdiagonal", correct: true, feedback: "Correct: cells [0, 1] and [1, 2] — one diagonal up-and-right of the main one." },
            { text: "[2, 4] — the subdiagonal", correct: false, feedback: "One diagonal DOWN is negative k: np.diag(m, k=-1). Same rule, other direction." },
            { text: "[1, 3, 0] — padded with a zero", correct: false, feedback: "Diagonals do not get padded: the k=1 band of a 3x3 holds exactly two cells." },
          ],
          explanation: "The k-th diagonal is cells [i, i+k]: for k=1 in a 3x3 that is [0, 1] and [1, 2] — values 1 and 3.",
        },
        {
          id: "b-03-q3",
          prompt: "You are about to compute Z = X**2 + Y**2 over a plane of xs (5 values) and ys (7 values). With the default indexing='xy', X and Y come back with shape:",
          options: [
            { text: "(5, 7) — first input first, like a matrix", correct: false, feedback: "That is the indexing='ij' answer (tensor convention). The default 'xy' is Cartesian." },
            { text: "(7, 5) — rows follow ys, columns follow xs", correct: true, feedback: "Correct: meshgrid's default is Cartesian — 7 rows (one per y) by 5 columns (one per x). Both grids share this shape." },
            { text: "(5, 5) and (7, 7) — each input its own square grid", correct: false, feedback: "The grids must ALIGN cell for cell, so they share one common shape — the combination shape." },
            { text: "(35,) — flattened combinations", correct: false, feedback: "Combinations are arranged as a grid, not a flat run; flattening is a separate (reshape) decision." },
          ],
          explanation: "indexing='xy' returns grids shaped (len(ys), len(xs)) — the Cartesian convention; 'ij' returns (len(xs), len(ys)). When the shape matters, print it.",
        },
      ],
    },

    // ------------------------------------------------------------- b-04
    {
      slug: "b-04",
      title: "From Anything to Array",
      minutes: 13,
      summary:
        "Data arrives in many forms — lists, generators, formulas, raw bytes. Meet the converters: np.asarray (the no-copy-if-possible twin of np.array), np.fromiter for lazy streams, np.fromfunction for index formulas, a brief honest look at frombuffer/fromstring, and np.copy for the explicit duplicate.",
      kind: "concept",
      objectives: [
        "Explain the difference between np.array and np.asarray: when each copies and when it does not",
        "Write functions that accept both lists and arrays gracefully by converting with np.asarray at the boundary",
        "Build arrays from generators with np.fromiter, including its count argument",
        "Build arrays from index formulas with np.fromfunction, knowing the surprise that the function receives index ARRAYS",
        "Know what np.frombuffer and np.fromstring are honestly for, and duplicate an array deliberately with np.copy",
      ],
      why: "Part A taught np.array: it always builds a block you own, which is exactly right at the edge of your program. But inside a library, that always-copy behavior becomes waste: if a caller hands your function an array that is already perfect, re-copying it doubles the memory of every call. The converters in this lesson are the professional boundary tools — asarray converts only when needed, fromiter streams generators into blocks without a staging list, fromfunction turns an index formula directly into a grid, and frombuffer interprets raw bytes from files, sockets and other systems. This is also the lesson where the view-versus-copy question first matters (b = a does NOT copy; np.asarray(a) does not either), a thread Part D pulls into a full subject when slicing enters the picture.",
      blocks: [
        {
          kind: "text",
          text: "Part A's `np.array` has one unshakeable habit: **it always builds a fresh block you fully own.** Perfect for converting data at the edge of your program — but inside a function called a thousand times, 'fresh block you fully own' becomes 'wasteful copy the caller never asked for.' NumPy's answer is a family of converters with different copy policies, and the flagship is a two-line idea: **convert only if needed.**",
        },
        {
          kind: "heading",
          text: "asarray vs array: the copy question",
        },
        {
          kind: "text",
          text: "`np.asarray(x)` behaves exactly like `np.array(x)` — *unless* x is already an array with the dtype you want, in which case it hands your own array straight back to you. No copy, no new memory, the very same object. One test makes the difference concrete: Python's `is` asks 'are these two names the same object?'",
        },
        {
          kind: "code",
          title: "The identity experiment",
          code: `import numpy as np

a = np.array([1, 2, 3])        # a block we own

fresh = np.array(a)            # np.array: ALWAYS copies
alias = np.asarray(a)          # asarray: no copy needed -- same object

print("np.array   is a:", fresh is a)
print("np.asarray is a:", alias is a)

# from a list, both must build -- there is nothing to reuse
from_list = np.asarray([1, 2, 3])
print("type now   :", type(from_list).__name__)

# a DIFFERENT dtype cannot share the block: conversion forces a copy
as_float = np.asarray(a, dtype=np.float64)
print("dtype change is a:", as_float is a, as_float.dtype)
`,
          output: `np.array   is a: False
np.asarray is a: True
type now   : ndarray
dtype change is a: False float64`,
          outputNote: "np.array(a) is a different object (a real copy lives underneath); np.asarray(a) is the SAME object. From a list there is nothing to reuse, so asarray builds. A dtype change can never alias — conversion must happen somewhere.",
          explain: [
            "`fresh is a` -> False: np.array copied the block, so mutating fresh would leave a untouched.",
            "`alias is a` -> True: asarray saw an array with the matching dtype and returned it unchanged — zero bytes spent.",
            "`as_float is a` -> False: asking for float64 while holding int64 forces conversion, which forces a copy. asarray avoids COPIES, not WORK you ordered.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.asarray",
          purpose: "Convert input to an ndarray, copying only when the input is not already a suitable array.",
          signature: "np.asarray(a, dtype=None, order=None, *, like=None)",
          purposeDetail:
            "asarray is the boundary function of the NumPy world: it guarantees 'an ndarray out' for whatever array-like comes in — list, tuple, scalar, another array — while skipping the copy whenever the input already qualifies. That makes it the standard first line of reusable functions: convert once at the boundary, then operate, never paying for a copy the caller did not need. The copy-avoidance has a consequence you must know: when the input IS an array, you get that same array back — so writing into your result writes into the caller's array too (the view-versus-copy story Part D makes complete).",
          params: [
            {
              name: "a",
              type: "array_like",
              required: true,
              description: "The input to convert: list, tuple, nested sequence, scalar, generator-fed iterator, or an existing array.",
              example: "[1, 2, 3] or arr",
            },
            {
              name: "dtype",
              type: "dtype or None",
              description: "The element type the result must have. When the input already has this dtype it is returned as-is; any other dtype forces a converting copy.",
              example: "dtype=np.float64",
            },
            {
              name: "order",
              type: "\"K\", \"A\", \"C\", or \"F\"",
              description: "Memory layout preference for copies ('K' keeps the input's layout). A Part J refinement.",
              example: 'order="C"',
            },
          ],
          returns: {
            type: "ndarray",
            description: "The input as an ndarray: the same object when no conversion was needed, a fresh array otherwise. Never None, never a copy in disguise when it could avoid one.",
          },
          example: `import numpy as np

# the boundary pattern: accept list OR array, normalize once
def to_celsius(values):
    v = np.asarray(values, dtype=np.float64)
    return (v - 32.0) * 5.0 / 9.0

print(to_celsius([32, 212]))            # a list converts
print(to_celsius(np.array([98.6])))     # an array passes through

# same object in, same object out (when dtype already matches)
a = np.arange(3)
print(np.asarray(a) is a)
`,
          exampleOutput: `[  0. 100.]
[37.]
True`,
          commonMistakes: [
            {
              mistake: "Mutating the result of np.asarray and assuming the caller's data is safe.",
              why: "When the input was already a matching array, you received THE CALLER'S ARRAY — writes flow both ways. asarray avoids the copy, which means it also avoids the isolation.",
              fix: "If your function needs to modify its input freely, copy deliberately at the boundary: np.array(a) or a.copy(). Reserve asarray for read-only use of the data.",
            },
            {
              mistake: "Using np.asarray(a, dtype=different) and expecting the original to change dtype.",
              why: "A different dtype cannot share the block, so a NEW converted array comes back; the original keeps its dtype.",
              fix: "Assign the result: converted = np.asarray(a, dtype=np.int64). Conversion is a return value, never an in-place edit.",
            },
            {
              mistake: "Calling np.asarray on a generator and expecting the elements.",
              why: "Generators are not array-like in the asarray sense: you get a 0-D object array wrapping the generator itself, not its values.",
              fix: "np.fromiter(gen, dtype) is the generator specialist — it walks the iterator and packs the values.",
            },
          ],
          related: [
            { name: "np.array", relation: "The always-copy sibling: right at program edges where you want ownership, wrong inside hot functions." },
            { name: "np.fromiter", relation: "The iterator specialist: walks a generator element by element and packs the values." },
            { name: "np.copy / ndarray.copy", relation: "The explicit duplicate: for the moments you need isolation from an array you already hold." },
          ],
          applications: [
            "Function boundaries: one line at the top of every reusable function makes it accept lists, tuples and arrays alike",
            "Library-friendly internals: avoiding a copy on every call keeps hot loops fast and memory flat",
            "Dtype normalization: asarray(x, dtype=np.float64) converts only the callers who arrived in the wrong type",
          ],
          notes:
            "The functional difference from np.array is ONLY the copy policy (and the absence of ndmin/copy keyword dials): same inference rules, same ragged-input errors, same dtype handling.",
        },
        {
          kind: "heading",
          text: "fromiter: the lazy stream collector",
        },
        {
          kind: "text",
          text: "Generators hand you one value at a time and refuse to say how many are coming. `np.fromiter(iterable, dtype)` walks the stream and packs every value into a block — no staging list, no len() required — and its `count` argument will stop after a fixed number of elements even if the stream could continue. The dtype is **required** here (not inferred): fromiter cannot peek ahead at values it has not consumed.",
        },
        {
          kind: "code",
          title: "Packing a stream",
          code: `import numpy as np

squares = (x * x for x in range(5))     # a generator: lazy, unmeasured

first3 = np.fromiter(squares, dtype=np.int64, count=3)   # take only 3
print("first 3:", first3)

# the generator continues where the first reading stopped:
rest = np.fromiter(squares, dtype=np.int64)
print("rest   :", rest)
`,
          output: `first 3: [0 1 4]
rest   : [ 9 16]`,
          outputNote: "count=3 consumed exactly three values; the second call collected what remained of the SAME generator. Streams remember their position — fromiter just reads from where the iterator is.",
          explain: [
            "`(x * x for x in range(5))` — a generator expression: values are computed only as demanded, which is why nothing was inferred in advance.",
            "`count=3` — reads a fixed prefix; leaving count at its default (-1) drains the whole stream.",
            "The dtype is mandatory: fromiter cannot look ahead to guess types from values it has not yet seen.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.fromiter",
          purpose: "Build an array by pulling values one at a time from an iterator or generator.",
          signature: "np.fromiter(iter, dtype, count=-1, *, like=None)",
          purposeDetail:
            "Some data arrives as a stream, not a list: a generator parsing a huge file line by line, a sensor reading on demand, an infinite mathematical sequence you want a prefix of. fromiter is the direct pipe from any iterable to a packed block — no intermediate Python list, no requirement that the source know its own length. count lets you read exactly k elements and leave the rest of the stream unconsumed. The price of streaming is that YOU declare the dtype: the function sees one value at a time and cannot infer a type it has not met yet.",
          params: [
            {
              name: "iter",
              type: "iterable",
              required: true,
              description: "The source iterator or generator; it is consumed as the array is built (from wherever it currently stands).",
              example: "(x * x for x in range(10))",
            },
            {
              name: "dtype",
              type: "dtype",
              required: true,
              description: "The element type of the result — mandatory, because a stream cannot be type-inferred from values not yet seen.",
              example: "dtype=np.float64",
            },
            {
              name: "count",
              type: "int",
              description: "Read at most this many elements (-1 reads until the stream ends). A positive count may leave the iterator with values remaining.",
              example: "count=100",
            },
          ],
          returns: {
            type: "ndarray",
            description: "A 1-D array of the values pulled from the iterator, in order.",
          },
          example: `import numpy as np

# a running average, generated lazily, collected into a block
averages = (n / (n + 1) for n in range(6))
a = np.fromiter(averages, dtype=np.float64)
print(a)

# take only a prefix; the rest of the stream stays unread
fib = (x for x in [1, 1, 2, 3, 5, 8, 13])
prefix = np.fromiter(fib, dtype=np.int64, count=4)
print(prefix)
`,
          exampleOutput: `[0.         0.5        0.66666667 0.75       0.8        0.83333333]
[1 1 2 3]`,
          commonMistakes: [
            {
              mistake: "Omitting the dtype (np.fromiter(gen)) and expecting inference.",
              why: "Unlike np.array, fromiter must allocate before it can look at values; with no length and no preview, only YOU can declare the type.",
              fix: "State the dtype every time: np.fromiter(gen, dtype=np.int64). It reads as documentation of the stream's contents, which is a bonus.",
            },
            {
              mistake: "Calling fromiter twice on the same generator and expecting the same array.",
              why: "Iterators are consumed: the second call continues from wherever the first stopped (the verified example above shows a stream split across two arrays).",
              fix: "Re-create the generator for a second pass, or collect once and reuse the array you got.",
            },
            {
              mistake: "Feeding fromiter a list and calling it an optimization.",
              why: "For a list you already hold, np.array or np.asarray is simpler and just as fast; fromiter's niche is sources with no length and no indexing.",
              fix: "Use the right collector for the shape of the source: lists -> np.array, streams -> np.fromiter.",
            },
          ],
          related: [
            { name: "np.asarray", relation: "The list-and-array converter; fromiter is its counterpart for sources that have no length to read." },
            { name: "list comprehension + np.array", relation: "The two-step alternative: materialize the stream into a list first, then convert — costs the staging list fromiter avoids." },
            { name: "np.fromfunction", relation: "The other 'build without a list' tool: values come from an index FORMULA instead of a stream." },
          ],
          applications: [
            "Reading values out of parsers and producers that naturally yield one item at a time",
            "Taking fixed-size prefixes of long or infinite sequences (count=...)",
            "Collecting simulation outputs or sensor readings without pre-counting them",
          ],
          notes:
            "If the stream's total length is known up front, np.empty(n) plus a fill loop can be slightly faster; fromiter wins on clarity and handles the unknown-length case gracefully.",
        },
        {
          kind: "heading",
          text: "fromfunction: the formula factory",
        },
        {
          kind: "text",
          text: "`np.fromfunction(f, shape)` builds an array whose values come from *calling your function with the coordinates*. The one surprise worth meeting here, in Part B, is that **f does not receive scalar indexes** — it receives one index ARRAY per dimension (the coordinate grids of the previous lesson, built behind the curtain). Your function must therefore work with arrays — which is exactly what element-wise expressions (Part F) do naturally.",
        },
        {
          kind: "code",
          title: "A grid from a rule, not from values",
          code: `import numpy as np

# i and j arrive as full coordinate grids, not as scalars:
addition_table = np.fromfunction(lambda i, j: i + j, (3, 4), dtype=np.int64)
print(addition_table)

row_of_ones = np.fromfunction(lambda i, j: 1 * (i == 0), (3, 4), dtype=np.int64)
print(row_of_ones)
`,
          output: `[[0 1 2 3]
 [1 2 3 4]
 [2 3 4 5]]
[[1 1 1 1]
 [0 0 0 0]
 [0 0 0 0]]`,
          outputNote: "Cell [i, j] of the first table is simply i + j — the function ran once on the whole coordinate grids, not once per cell. The second table shows a comparison producing 1 where i is 0 (True) and 0 elsewhere.",
          explain: [
            "`lambda i, j: i + j` — with (3, 4), NumPy calls this once with i and j as (3, 4) coordinate grids (meshgrid in disguise); the addition evaluates everywhere at once.",
            "`1 * (i == 0)` — a comparison grid times one: True becomes 1, False becomes 0. A first tiny taste of boolean-to-integer arithmetic (Part E's main course).",
            "`dtype=np.int64` — without it the results come back float64, the same default as everywhere else in this part.",
          ],
        },
        {
          kind: "heading",
          text: "frombuffer and fromstring: honest and brief",
        },
        {
          kind: "text",
          text: "Two converters exist for data that is not even *numbers* yet — it is raw **bytes** (from a file, a socket, another library). `np.frombuffer(buffer, dtype)` reinterprets an existing bytes object as a block of the given dtype with **zero copying** — the array is a *view of the bytes* — which is fast and sharp-edged: the result is read-only when the buffer is immutable, and the byte count must divide evenly by the dtype's itemsize. `np.fromstring(text, sep=\" \")` parses whitespace- or comma-separated numbers from a string — handy for quick pasted data. (Its ancient binary mode is long gone; text with an explicit `sep` is the only supported use.) For serious file loading, Part J's np.load/np.save and np.loadtxt are the real tools; these two are the interop door.",
        },
        {
          kind: "code",
          title: "Bytes to numbers, and back",
          code: `import numpy as np

# frombuffer: reinterpret existing bytes -- no copy, so read-only
raw = np.array([10, 20, 30], dtype=np.int32).tobytes()
view = np.frombuffer(raw, dtype=np.int32)
print("frombuffer:", view)

try:
    view[0] = 99                    # immutable bytes -> read-only view
except ValueError as err:
    print("read-only  :", err)

# fromstring (text mode): parse separated numbers out of a string
parsed = np.fromstring("1.5 2.5 3.5", dtype=np.float64, sep=" ")
print("fromstring:", parsed)
`,
          output: `frombuffer: [10 20 30]
read-only  : assignment destination is read-only
fromstring: [1.5 2.5 3.5]`,
          outputNote: "The frombuffer result shows the same three int32 values the bytes carried — a view, not a copy, which is why NumPy refuses the write. fromstring with an explicit sep parses the text into fresh float64 values.",
          explain: [
            "`tobytes()` then `frombuffer` round-trips a block into raw bytes and back — the shape is lost (1-D view) but the values and dtype survive.",
            "The ValueError is the zero-copy design: immutable bytes cannot be written through, so the view is read-only. Copy it (`view.copy()`) to gain a writable block.",
            "`sep=\" \"` is required for fromstring's text mode — without a separator NumPy assumes you wanted the removed binary mode and says so.",
          ],
        },
        {
          kind: "heading",
          text: "np.copy: the deliberate duplicate",
        },
        {
          kind: "text",
          text: "One converter is not about converting at all — it is about **isolation**. `b = a` does not copy (two names, one block); `np.asarray(a)` does not copy; but `b = np.copy(a)` (or the method form `a.copy()`) builds a true duplicate. You reach for it at the exact moment you plan to modify while the original must stay intact — Part D turns this into a full map of which operations view and which copy.",
        },
        {
          kind: "code",
          title: "Three assignments, one difference",
          code: `import numpy as np

original = np.array([1, 2, 3])

alias = original                # a NAME, not a copy: same block
duplicate = np.copy(original)   # a true second block

alias[0] = 99
print("original:", original, " <- the alias write went THROUGH")

duplicate[0] = 42               # isolated write
print("original:", original, " <- untouched by the copy's write")
print("copy    :", duplicate)
print("memory shared with copy:", np.shares_memory(original, duplicate))
`,
          output: `original: [99  2  3]  <- the alias write went THROUGH
original: [99  2  3]  <- untouched by the copy's write
copy    : [42  2  3]
memory shared with copy: False`,
          outputNote: "alias and original are one block wearing two names; duplicate is separate memory, proven both by the untouched original and by shares_memory's False.",
          explain: [
            "`alias = original` — Python assignment never copies; the write through alias is a write to original.",
            "`np.copy(original)` — new block, same values; writes stay home.",
            "`np.shares_memory` — the direct question 'do these two arrays overlap?' — your tool of record until Part D formalizes the full view/copy map.",
          ],
        },
        {
          kind: "tryIt",
          title: "Write an asarray boundary function",
          task: "This rescale function must accept a plain list, a tuple, or an array, and must never modify its input. Run it, then: (1) call it with a list and confirm the list survived; (2) call it with an array and check that the input array is unchanged after the call; (3) explain why the internal write to normalized (normalized -= lo) does not touch the caller's data.",
          code: `import numpy as np

def rescale(values):
    # boundary: convert list OR array, then WORK ON A COPY we own
    v = np.asarray(values, dtype=np.float64).copy()
    lo, hi = v.min(), v.max()
    if hi > lo:
        normalized = (v - lo) / (hi - lo)
        v[:] = normalized
    return v

data = [3, 7, 11]
print(rescale(data))
print("input intact:", data)

arr = np.array([2.0, 4.0, 6.0])
print(rescale(arr))
print("input intact:", arr.tolist())
`,
          hint: "asarray normalizes the input types; the .copy() right after buys isolation. Together they are the standard 'friendly and safe' boundary pattern.",
        },
        {
          kind: "table",
          title: "Which converter, when",
          headers: ["Your input is...", "Call", "Copies?"],
          rows: [
            ["Data you own and want to own outright (program edge)", "`np.array(x)`", "Always"],
            ["List or array at a function boundary (read-only use)", "`np.asarray(x)`", "Only if needed"],
            ["A generator / iterator with no length", "`np.fromiter(it, dtype)`", "Builds fresh"],
            ["A coordinate formula (cell = f(i, j))", "`np.fromfunction(f, shape)`", "Builds fresh"],
            ["Raw bytes from a file, socket or another library", "`np.frombuffer(buf, dtype)`", "No — a view"],
            ["An array you plan to modify while the original survives", "`np.copy(a)`", "Deliberately"],
          ],
          caption: "One question picks the row: what does the data arrive AS, and who must own the block afterwards?",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "np.array always copies; np.asarray copies only when it must (and hands back the caller's own array when it must not — do not write through it). fromiter collects streams, fromfunction builds from coordinate formulas, frombuffer reinterprets bytes (read-only views), and np.copy is your deliberate, isolating duplicate.",
        },
      ],
      terms: [
        { term: "Copy semantics", definition: "The policy a converter follows about duplicating memory: np.array always copies; np.asarray copies only when conversion is required; assignment never copies." },
        { term: "Boundary conversion", definition: "The pattern of converting whatever arrives (list, tuple, array) into an ndarray once, at the top of a function, with np.asarray." },
        { term: "Zero-copy view (frombuffer)", definition: "An array that interprets existing bytes as numbers without copying them — fast, but read-only when the underlying buffer is immutable." },
        { term: "Stream collection (fromiter)", definition: "Pulling values one at a time from an iterator into a packed block, with no staging list and no length requirement." },
        { term: "Identity test (is)", definition: "Python's 'same object?' check — the direct experiment for whether a converter handed you your own array back or a new block." },
      ],
      mistakes: [
        {
          mistake: "Writing through the result of np.asarray and corrupting the caller's array.",
          why: "When the input already matched, asarray returned THE INPUT — the same block, now being modified from inside your function. The caller's data changes without any assignment they can see.",
          fix: "Read through asarray freely; when you need to modify, copy deliberately: np.asarray(x).copy() — or np.array(x) straight away.",
        },
        {
          mistake: "Expecting np.fromfunction's function to receive scalar indexes (i, j as numbers).",
          why: "The function is called ONCE with full coordinate grids (index arrays), so scalar-only code either crashes on array operations or returns a single value broadcast everywhere.",
          fix: "Write the function with element-wise expressions (i + j, i * j, comparisons) that work on arrays — the same vocabulary Part F formalizes.",
        },
        {
          mistake: "Treating b = a as a copy because it 'looks like assignment of a value'.",
          why: "Python assignment binds a NAME to the existing object; arrays are no exception. One block, two names — writes through either are visible through both.",
          fix: "When isolation is needed, say it: b = np.copy(a). np.shares_memory(a, b) answers the doubt directly.",
        },
      ],
      takeaways: [
        "np.array always builds a block you own; np.asarray returns your own array unchanged when it already qualifies — the function-boundary converter.",
        "asarray with a different dtype forces a converting copy; with the same dtype it aliases. Writes through an alias reach the caller.",
        "np.fromiter packs streams (dtype required, count optional, iterator consumed); np.fromfunction evaluates a coordinate formula once over index grids.",
        "np.frombuffer reinterprets raw bytes as a read-only view — the interop door; np.fromstring parses separated text; Part J owns real file I/O.",
        "np.copy is the deliberate duplicate; np.shares_memory is the direct 'do these overlap?' check until Part D completes the map.",
      ],
      quiz: [
        {
          id: "b-04-q1",
          prompt: "Inside a helper function you receive `x`, which callers pass as lists or as arrays, and you only READ it. The professional boundary line is:",
          options: [
            { text: "x = np.array(x)", correct: false, feedback: "Correct but wasteful: every call pays for a fresh copy even when the caller handed you a perfect array." },
            { text: "x = np.asarray(x)", correct: true, feedback: "Exactly the boundary pattern: lists convert, matching arrays pass through untouched, and read-only use makes the aliasing harmless." },
            { text: "x = np.copy(x)", correct: false, feedback: "Same waste as np.array with extra steps — copying is what you are trying to avoid at a read-only boundary." },
            { text: "Nothing — just index x directly", correct: false, feedback: "Lists have no vectorized math, no dtype, no .shape: the function's body would need two code paths forever." },
          ],
          explanation: "asarray at the boundary: one line, every caller's input shape welcome, zero copies when none are needed.",
        },
        {
          id: "b-04-q2",
          prompt: "`a = np.arange(5)`; `b = np.asarray(a, dtype=np.float64)`. Which is TRUE?",
          options: [
            { text: "b is a — asarray never copies", correct: false, feedback: "asarray avoids copies only when the dtype already matches; a conversion must materialize somewhere." },
            { text: "b is a fresh array; a keeps its int64 dtype untouched", correct: true, feedback: "Right: the float64 request forces a converting copy. The original never changes type — conversion is a return value." },
            { text: "a becomes float64 too — conversion is in place", correct: false, feedback: "Dtypes are fixed at block creation; an existing array never morphs its element type in place (that is astype's job, and even astype returns a new array — Lesson b-06)." },
            { text: "It raises an error — int64 cannot convert to float64", correct: false, feedback: "The conversion itself is perfectly legal (every int64 value survives as float64) — it just cannot be done without a copy." },
          ],
          explanation: "Different dtype means different bytes per element: no aliasing possible, so asarray converts — into a new block, leaving the original alone.",
        },
        {
          id: "b-04-q3",
          prompt: "`gen = (k * 10 for k in range(1000))` — an infinite-seeming generator you want the first 6 values of, as an array. The correct call is:",
          options: [
            { text: "np.array(gen)[:6]", correct: false, feedback: "np.array on a generator yields a 0-D object array wrapping the generator itself — the values never materialize. (This is the classic surprise.)" },
            { text: "np.fromiter(gen, dtype=np.int64, count=6)", correct: true, feedback: "Correct: the stream specialist, a declared dtype, and a count that reads exactly six values and leaves the rest unread." },
            { text: "np.asarray(gen, count=6)", correct: false, feedback: "asarray has no count argument — and it shares np.array's generator blindness besides." },
            { text: "np.frombuffer(gen, dtype=np.int64)", correct: false, feedback: "frombuffer reinterprets BYTES; a generator is not a buffer. Its niche is raw byte strings from files and sockets." },
          ],
          explanation: "Streams have no length and no preview: fromiter with a dtype and a count is the one tool built for exactly that contract.",
        },
      ],
    },
  ],

  // ------------------------------------------------------------------
  // Part B exercises (tiered: 4 beginner, 4 intermediate, 4 advanced)
  // ------------------------------------------------------------------
  exercises: [],

  // ------------------------------------------------------------------
  // Part B assessment (8 questions, 80% to pass)
  // ------------------------------------------------------------------
  assessment: [],

  // ------------------------------------------------------------------
  // Part B mini project
  // ------------------------------------------------------------------
  project: {
    title: "Placeholder project B",
    brief:
      "Placeholder brief. This must be replaced with the real project brief (at least 200 characters explaining what the learner builds and why it matters in real data work).",
    requirements: [],
    steps: [],
    starter: "import numpy as np\n",
    concepts: [],
  },
};
