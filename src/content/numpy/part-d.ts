/**
 * PART D — GETTING AT THE DATA: INDEXING, SLICING, VIEWS
 *
 * The part where the ndarray becomes reachable: basic indexing done
 * properly (one index per axis, views all the way down) -> slicing with
 * start:stop:step on every axis (clamping, negative steps, slice
 * assignment, strided views) -> THE memory lesson (views vs copies, base,
 * shares_memory, the classic mutating-row bug) -> boolean indexing
 * (questions become masks) -> fancy indexing (lists of places, paired
 * indexes, np.ix_, last-write-wins) -> the specialist toolkit (take, put,
 * choose, select) plus a combined data-surgery run.
 *
 * Every `output` field in this file is the REAL output produced by running
 * the code with the same NumPy build the browser playground uses
 * (numpy 2.0.2, Python 3.12) — verified by scripts/verify-numpy-outputs.ts.
 * Machine-dependent outputs use lang "bash"/"text" and are never presented
 * as verified program output.
 *
 * Authoring conventions:
 *   - code blocks use the AUTOFILL placeholder for their output field; the
 *     verifier fills each one by actually running the code.
 *   - every executed block proves its output; expectError blocks teach errors.
 *   - every view-vs-copy claim in prose is backed by a nearby verified
 *     np.shares_memory or mutation demo.
 */
import type { NumpyPart } from "@/lib/numpycourse/types";

export const PART_D: NumpyPart = {
  letter: "D",
  title: "Getting at the Data: Indexing, Slicing, Views",
  tagline: "Every way to reach into an array — and the memory model that decides what writes back",
  description:
    "Data sitting in an array is useless until you can reach exactly the pieces you need: one element, a row, every other column, 'wherever the value is too high'. This part teaches every route in — basic indexing with one index per axis, slicing with start:stop:step on every axis, boolean masks that answer questions about your data, and fancy indexing that visits places in your order — and then teaches the thing most courses skip: which of those operations hand you a view onto the original memory and which hand you a fresh copy. You will prove it with np.shares_memory, meet the classic bug where 'reading out a row' silently mutates the original, and finish with the specialist toolkit (take, put, choose, select) and a full data-surgery project.",
  lessons: [
    // ------------------------------------------------------------- d-01
    {
      slug: "d-01",
      title: "Indexing, Properly",
      minutes: 16,
      summary:
        "You met a[1, 2] in Part A; now make it systematic. One index per axis, negatives counting from the end, and the fact that changes everything downstream: every integer index removes a dimension — and hands you a view, not a copy.",
      kind: "concept",
      objectives: [
        "Select single elements with one index per axis, mixing positive and negative indexes freely",
        "Explain why indexing reduces ndim — and predict the shape of a[1] taken from a 2-D array",
        "Assign through basic indexing (a[1, 2] = 99, a[2] = [...]) and know the value must fit the selected shape",
        "Choose a[1, 2] over chained a[1][2] for reads, and explain why the difference will matter for writes",
        "Use ... and np.newaxis as indexes, with a taste of where each earns its keep",
      ],
      why: "Indexing is the single most-used operation in all of NumPy — every DataFrame lookup, every image crop, every model prediction passes through it. Doing it 'mostly right' means a lifetime of off-by-one errors and surprise mutations, because two facts hide under the familiar brackets: each integer index collapses one axis (so a[1] of a 2-D array is a 1-D array, not a row-object), and basic indexing never copies (so the row you 'extracted' is a live window onto the original). This lesson makes both facts visible and verified, so the slicing, views and boolean lessons that follow have a solid floor to stand on.",
      blocks: [
        {
          kind: "text",
          text: "Part A gave you the ten-second version: to fetch one element you give **one index per axis**, `a[row, col]`. That is the right instinct. This lesson deepens it into something you can lean on: how negative indexes really behave, what indexing does to the array's *shape*, how to **write** through an index, and the quiet superpower underneath it all — everything you get back from basic indexing is a **view** onto the original array's memory.",
        },
        {
          kind: "heading",
          text: "Recap with teeth: one index per axis, negatives from the end",
        },
        {
          kind: "text",
          text: "The brackets hold one position per axis, in axis order: first index walks down axis 0 (rows), second walks across axis 1 (columns). Each index may be **negative**, counting from that axis's end — and the two axes are independent, so `a[2, -2]` mixes a positive row with a negative column without complaint.",
        },
        {
          kind: "code",
          title: "Reading single elements, positive and negative",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

print("a[1, 2]   =", a[1, 2])      # row 1, column 2 -> one index per axis
print("a[-1, -1] =", a[-1, -1])    # last row, last column
print("a[-1, 0]  =", a[-1, 0])     # last row, first column
print("a[2, -2]  =", a[2, -2])     # positive and negative mix freely
`,
          output: "AUTOFILL",
          outputNote: "Same 3x4 grid as Part A's anatomy lesson, so you can check every value against the picture in your head.",
          explain: [
            "`a[1, 2]` is 22: the first index selects row 1, the second selects column 2. One bracket, one comma, one lookup.",
            "`a[-1, -1]` is 33 — minus one on each axis counts from that axis's end, independently.",
            "`a[2, -2]` is 32: last row, second-to-last column. Mixing signs per axis is completely legal.",
          ],
        },
        {
          kind: "heading",
          text: "Indexing shrinks the array: a[1] of a 2-D is a 1-D",
        },
        {
          kind: "text",
          text: "Here is the fact that reorganizes everything: **every integer index removes one axis**. Give two indexes to a 2-D array and you get a 0-dimensional scalar. Give one index and you get a **1-D array** — the whole row, as an ndarray in its own right, with its own shape and its own indexing. There is no special 'row object' in NumPy: a row of a 2-D array just *is* a 1-D array.",
        },
        {
          kind: "code",
          title: "Watch the dimensions fall",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

print("a        ndim:", a.ndim, "shape:", a.shape)
print("a[1]     ndim:", a[1].ndim, "shape:", a[1].shape)
print("a[1, 2]  ndim:", a[1, 2].ndim, "shape:", a[1, 2].shape)
`,
          output: "AUTOFILL",
          outputNote: "One index per axis given, one axis removed per index given: 2-D -> 1-D -> 0-D (a scalar).",
          explain: [
            "`a` is 2-D with shape (3, 4) — two axes, so two indexes available.",
            "`a[1]` used ONE index, so one axis is gone: a 1-D array of shape (4,). It is the whole second row, alive and indexable.",
            "`a[1, 2]` used both indexes, so both axes are gone: a 0-dimensional scalar with shape (). You cannot index it further.",
          ],
        },
        {
          kind: "heading",
          text: "And that row is a VIEW — verified",
        },
        {
          kind: "text",
          text: "When you 'extract' a row with an integer index, NumPy does not copy four numbers into new memory. It hands you a **view**: a new header pointing into the *same data block*. Change the row, and the parent array changes. Lesson d-03 turns this into a full theory; here is the proof, so the claim is never hearsay:",
        },
        {
          kind: "code",
          title: "A row extracted by index is a live window",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

row = a[1]                                   # "just reading out row 1"
print("row shares memory with a:", np.shares_memory(a, row))

row[0] = 99                                  # write through the row...
print("a's row 1 is now      :", a[1])       # ...and a felt it

a[1, 0] = 20                                 # put it back, through the parent
print("restored              :", a[1])
`,
          output: "AUTOFILL",
          outputNote: "np.shares_memory says True, and the mutation demo confirms it: the row and the parent are the same bytes.",
          explain: [
            "`np.shares_memory(a, row)` returns True — no new block was allocated for the row; it is a header that walks a's memory.",
            "`row[0] = 99` therefore landed inside `a` — printing a's row 1 shows 99. Reading out a row is not taking a copy.",
            "`a[1, 0] = 20` writes through the parent and the row sees it too. One block of memory, two front doors.",
          ],
        },
        {
          kind: "visual",
          title: "One block of memory, two headers",
          ascii: `  a  (shape (3, 4), strides (32, 8))       row = a[1]
  +---------------------------+            (shape (4,), strides (8,))
  | header: shape, dtype, ... |            +---------------------------+
  +---------------------------+            | header: shape, dtype, ... |
  |                           |            +---------------------------+
  |   data block              |<--same--   |                           |
  |   10 11 12 13             |  bytes     |   (points into a's block, |
  |   20 21 22 23  <- row     |            |    32 bytes in)           |
  |   30 31 32 33             |            +---------------------------+
  +---------------------------+
  writing through either header edits the SAME numbers`,
          caption:
            "Basic indexing never touches the data block — it builds a new header aimed at the old bytes. Cheap (no copy), powerful, and the reason Lesson d-03 exists.",
        },
        {
          kind: "heading",
          text: "Writing through an index: assignment",
        },
        {
          kind: "text",
          text: "Anything you can read with basic indexing you can also **write**: put `a[indexes] = value` and the selected cells take the value. The one rule: the value you assign must fit the shape you selected — a scalar fits anywhere (it broadcasts to every selected cell), and a sequence must match the selected shape exactly. Broadcasting rules arrive in Part G; today, scalar-and-exact-shape covers you safely.",
        },
        {
          kind: "code",
          title: "Assignment through indexing (int array, int values)",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

a[1, 2] = 99                    # one element
print("after a[1, 2] = 99:")
print(a)

a[2] = [41, 42, 43, 44]         # one whole row: list fits the row's shape (4,)
print("after a[2] = [41, 42, 43, 44]:")
print(a)

a[0, -1] += 100                 # read-modify-write through an index
print("row 0 after a[0, -1] += 100:", a[0])
`,
          output: "AUTOFILL",
          outputNote: "All values stay integers — the dtype is never disturbed. Assignment shapes: scalar anywhere, exact-fit sequence for a row.",
          explain: [
            "`a[1, 2] = 99` replaced 22 with 99 in place. No new array is created; the write goes straight into the block.",
            "`a[2] = [41, 42, 43, 44]` rewrites a whole row because the list's length (4) matches the row's shape.",
            "`a[0, -1] += 100` is sugar for 'read a[0, -1], add 100, write it back' — 13 became 113.",
          ],
        },
        {
          kind: "heading",
          text: "Chained brackets vs the comma: a[1][2] vs a[1, 2]",
        },
        {
          kind: "text",
          text: "Two syntaxes, one value — for reads. `a[1, 2]` is a single indexing operation that NumPy resolves in one step. `a[1][2]` is two operations: first `a[1]` builds the row view, then `[2]` indexes that view. For basic indexing the results are identical; the comma form is still better — it is one lookup, it extends naturally to more axes, and it is the only form that behaves correctly when you **write** through fancier indexes (Lesson d-03 shows the exact case where chaining silently writes to a throwaway copy).",
        },
        {
          kind: "code",
          title: "Same value today; trust the comma",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

print("a[1, 2] :", a[1, 2])    # one operation: row 1, column 2
print("a[1][2] :", a[1][2])    # two operations: a[1] -> row view, then [2]
`,
          output: "AUTOFILL",
          outputNote: "Identical value — both are 22. The difference is cost today (two lookups vs one) and correctness tomorrow (Lesson d-03).",
          explain: [
            "`a[1, 2]` — the tuple (1, 2) is resolved by a single, optimizable indexing call. This is the idiom the whole ecosystem uses.",
            "`a[1][2]` — works, but builds an intermediate row view just to index it again. On reads, harmless; on writes, dangerous.",
            "House rule for this course: keep the whole index inside ONE pair of brackets.",
          ],
        },
        {
          kind: "heading",
          text: "Two special indexers: ... and np.newaxis",
        },
        {
          kind: "text",
          text: "Two more things legally fit inside the brackets, and both are worth a taste now. The **ellipsis** `...` means 'all remaining axes' — with a 3-D array, `cube[..., 1]` selects column 1 of every row of every table without typing `:, :, ` out. And **np.newaxis** (also spelled `None`) inside an index does the opposite of a normal index: instead of removing an axis, it *inserts* a brand-new axis of length 1 — turning a 1-D vector into a column or a row. Its main-content moment comes in Part G, where inserting length-1 axes is how broadcasting begins; you will also use it in this part's mini project.",
        },
        {
          kind: "code",
          title: "Ellipsis reads cleaner; newaxis grows the shape",
          code: `import numpy as np

cube = np.arange(24).reshape(2, 3, 4)   # 2 tables x 3 rows x 4 columns
print("cube[..., 1] shape:", cube[..., 1].shape)
print("same as [:, :, 1]  :", np.array_equal(cube[..., 1], cube[:, :, 1]))

v = np.array([10, 20, 30])
print("v shape               :", v.shape)
print("v[:, np.newaxis] shape:", v[:, np.newaxis].shape)   # a column: (3, 1)
print("v[np.newaxis, :] shape:", v[np.newaxis, :].shape)   # a row: (1, 3)
print("newaxis keeps the data:", np.shares_memory(v, v[:, np.newaxis]))
`,
          output: "AUTOFILL",
          outputNote: "cube[..., 1] has shape (2, 3) — the ellipsis covered axes 0 and 1. newaxis added a length-1 axis and copied nothing.",
          explain: [
            "`cube[..., 1]` has shape (2, 3): one explicit index consumed the LAST axis, and ... stood for 'every position on all axes before it'.",
            "`v[:, np.newaxis]` has shape (3, 1) — a column vector; `v[np.newaxis, :]` has shape (1, 3) — a row vector. Same three numbers, different geometry.",
            "`np.shares_memory` is True: newaxis is basic indexing, so it is a view. Reshaping geometry without touching data — the Part G story in miniature.",
          ],
        },
        {
          kind: "tryIt",
          title: "Pull a row, bend it, put it back",
          task: "Run this, then: (1) predict the four corner-tour values BEFORE uncommenting the last line; (2) change row[3] to 77 through the row and confirm a feels it; (3) make a 3x3 grid of your own and fetch its center with negative indexes only.",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

row = a[1]
print("row:", row, "ndim:", row.ndim)
row[0] = 99
print("a's row 1 now:", a[1])
a[1, 0] = 20                    # put it back
print("restored     :", a[1])

# print("corner tour:", a[0, 0], a[0, -1], a[-1, 0], a[-1, -1])
`,
          hint: "The corner tour of this grid is 10, 13, 30, 33 — first and last of the first and last rows. Negative-only for a 3x3 center: a[-2, -2].",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "One index per axis; each index removes an axis; negatives count from each axis's end; and everything you get back is a live window onto the parent's memory — read or write.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Where this is going",
          text: "Indexing with single integers selects one position per axis. The natural next question is 'how do I select a RANGE of positions?' — that is slicing, Lesson d-02. The question after that — 'wait, does this copy?' — you have already answered here: it does not, and Lesson d-03 turns that fact into a complete decision table.",
        },
      ],
      terms: [
        { term: "Basic indexing", definition: "Indexing with integers, slices, ellipsis or newaxis — the family that always returns a view of the original memory." },
        { term: "Negative index", definition: "An index counting from the end of its axis: -1 is the last position, -2 the one before, computed per axis independently." },
        { term: "View", definition: "An array that shares its data block with another array: writes through either one are visible in both. Basic indexing returns views." },
        { term: "Ellipsis (...)", definition: "An index placeholder meaning 'all remaining axes' — cube[..., 1] selects column 1 while covering every earlier axis." },
        { term: "np.newaxis", definition: "A special index that INSERTS a length-1 axis instead of selecting one; v[:, np.newaxis] turns a (3,) vector into a (3, 1) column. Star of Part G." },
      ],
      mistakes: [
        {
          mistake: "Expecting a[1] to hand over a safe copy of the row.",
          why: "Basic indexing returns a view — a new header over the same bytes. Mutating the 'extracted' row mutates the parent array, verified in this lesson.",
          fix: "If you need independence, ask for it explicitly: `row = a[1].copy()`. Lesson d-03 builds the complete view/copy decision table.",
        },
        {
          mistake: "Writing a[1][2] = value out of habit (chained brackets).",
          why: "With basic indexing it happens to work, but the habit transfers to fancy indexing, where a[1] returns a COPY — and your write lands in a throwaway array while the original silently stays the same.",
          fix: "Keep the whole index inside one bracket pair: `a[1, 2] = value`. Lesson d-03 demonstrates the exact failure case.",
        },
        {
          mistake: "Indexing past the end of an axis (a[3, 0] on a 3-row array).",
          why: "Single integer indexes must exist — NumPy raises IndexError: index 3 is out of bounds for axis 0 with size 3. There is no silent clamping for integer indexes (slices DO clamp; that is Lesson d-02).",
          fix: "Remember positions run 0 to len-1, and -1 is the last. When unsure, print a.shape first — the professional reflex from Part A.",
        },
      ],
      takeaways: [
        "One index per axis, in axis order: a[row, col]. Each axis accepts positive (from the start) or negative (from the end) positions.",
        "Every integer index removes one axis: a[1] of a 2-D array is a full 1-D array of shape (4,); a[1, 2] is a 0-D scalar.",
        "Basic indexing returns views — np.shares_memory(a, a[1]) is True, and writing through the row writes the parent. No copy happens.",
        "Assignment works through the same brackets: scalar values broadcast to whatever you selected; sequences must match the selected shape exactly.",
        "Prefer a[1, 2] over a[1][2] — one operation, and the only form that stays correct when you write through fancy indexes.",
      ],
      quiz: [
        {
          id: "d-01-q1",
          prompt: "From a 2-D array `a` with shape (3, 4), what exactly is `a[1]`?",
          options: [
            { text: "A 1-D array of shape (4,) that shares memory with a", correct: true, feedback: "Exactly: one index removed one axis, and basic indexing hands back a view onto a's own bytes." },
            { text: "A 2-D array of shape (1, 4) holding a copy of the row", correct: false, feedback: "Two errors: indexing with one integer does not keep the axis as length-1, and basic indexing never copies." },
            { text: "A 1-D array of shape (4,) that is a fresh copy of the row", correct: false, feedback: "The shape is right, the copy is wrong — np.shares_memory(a, a[1]) is True; it is a view." },
            { text: "A Python list of the row's four values", correct: false, feedback: "NumPy returns ndarrays from indexing, not lists — .tolist() is the explicit trip back to Python-land." },
          ],
          explanation: "a[1] is a 1-D view of the row: one integer index removed axis 0, and no memory was copied.",
        },
        {
          id: "d-01-q2",
          prompt: "Which expression reads the element in the LAST row and LAST column of a 3x4 array `a`?",
          options: [
            { text: "a[-1, -1]", correct: true, feedback: "Right — each axis counts independently from its own end: -1 is the last row, and the last column." },
            { text: "a[3, 4]", correct: false, feedback: "That is the one-based, inclusive habit — on a 3x4 grid, valid indexes run 0..2 and 0..3, so this raises IndexError." },
            { text: "a[-4, -3]", correct: false, feedback: "Count again: -4 on a 3-length axis is the FIRST row, -3 on a 4-length axis is the FIRST column. You found a[0, 0]." },
            { text: "a[-1, 0]", correct: false, feedback: "Last row, but column 0 — the first column. Halfway there; change the second index to -1." },
          ],
          explanation: "a[-1, -1] is the bottom-right corner: negatives count from each axis's end independently.",
        },
        {
          id: "d-01-q3",
          prompt: "After `row = a[1]` followed by `row[0] = 99`, what is true of the parent array `a`?",
          options: [
            { text: "a[1, 0] is now 99 — the write landed inside a's memory", correct: true, feedback: "Correct — a[1] is a view, and the verified demo in this lesson showed exactly this mutation." },
            { text: "a is unchanged, because indexing extracts a copy", correct: false, feedback: "Basic indexing never copies; np.shares_memory(a, row) is True, so a definitely felt that write." },
            { text: "It raises an error: rows are read-only once extracted", correct: false, feedback: "Views are writable by default (you can lock them with flags.writeable, but nothing is locked here)." },
            { text: "a becomes 99 everywhere in row 1's former positions and row is deleted", correct: false, feedback: "Only the single cell row[0] — that is a[1, 0] — changed; nothing gets deleted." },
          ],
          explanation: "Extracted rows are views: writes through them write the parent. Copy explicitly with .copy() if you need independence.",
        },
      ],
    },

    // ------------------------------------------------------------- d-02
    {
      slug: "d-02",
      title: "Slicing: start, stop, step",
      minutes: 18,
      summary:
        "One index per axis selects one cell per axis; a slice selects a whole run of them. The full start:stop:step syntax on every axis at once, negative steps (the reversal trick), the fact that slices clamp instead of raising, slice assignment, and why strided slices are still views.",
      kind: "concept",
      objectives: [
        "Write start:stop:step slices on every axis of an array, with any component omitted",
        "Use negative steps to reverse an axis — a[::-1] — and explain what the negative stride means",
        "Predict what out-of-range slices return (clamped, or empty — never an error) and contrast with integer indexes",
        "Assign into slices (a[1:, ::2] = 0) with scalar and exact-shape values",
        "Explain the slice() object underneath the colon syntax, and prove strided slices are views by printing their strides",
      ],
      why: "Real questions are almost never about one cell — they are about 'rows 1 through 3', 'every other column', 'the last 100 samples', 'the timeline backwards'. Slicing is NumPy's language for ranges, and it works per axis, so a 2-D slice carves a rectangle out of a grid in one expression. Two behaviors decide whether your slices do what you think: out-of-range slices silently clamp (which is either a convenience or a bug-hider, depending on whether you know it), and every slice — including reversed and strided ones — is a view with recomputed strides, not a copy. Both are verified in this lesson, along with the write side: assigning into a slice edits the original array through the window.",
      blocks: [
        {
          kind: "text",
          text: "An index picks one position; a **slice** picks a *run* of positions along an axis: `start:stop:step`. You already know the colon syntax from Python lists — NumPy keeps it, then does something lists cannot: **each axis gets its own slice**, comma-separated in one bracket pair. `g[1:3, 2:5]` means 'rows 1 to 2, columns 2 to 4' — a rectangle carved out of a grid in a single expression.",
        },
        {
          kind: "heading",
          text: "The full syntax: start:stop:step, once per axis",
        },
        {
          kind: "code",
          title: "A rectangle out of a grid, in one expression",
          code: `import numpy as np

g = np.arange(24).reshape(4, 6)
print("g =")
print(g)
print()
print("g[1:3, 2:5]  rows 1-2, columns 2-4:")
print(g[1:3, 2:5])
print()
print("g[:, 1]      every row, column 1 :", g[:, 1])
print("g[2, :]      row 2, every column :", g[2, :])
print("g[:, :]      everything, still a view:", np.shares_memory(g, g[:, :]))
`,
          output: "AUTOFILL",
          outputNote: "stop is exclusive on every axis: 1:3 keeps rows 1 and 2; 2:5 keeps columns 2, 3 and 4 — the same fencepost rule as Python lists and range().",
          explain: [
            "`g[1:3, 2:5]` — first slice for rows, second for columns. Result shape (2, 3): the lengths of the two runs.",
            "`g[:, 1]` — an empty slice means 'everything on this axis', so this is one full column: every row, position 1.",
            "`g[:, :]` — two empty slices is the whole array, and np.shares_memory confirms it is a view, not a copy of itself.",
          ],
        },
        {
          kind: "table",
          title: "Slice components and their defaults",
          headers: ["Component", "Meaning", "When omitted"],
          rows: [
            ["start", "First position included (inclusive)", "0 for positive step; len-1 for negative step"],
            ["stop", "First position NOT included (exclusive)", "len for positive step; 'before the beginning' for negative step"],
            ["step", "Distance between picked positions", "1 — consecutive positions"],
            ["negative start/stop", "Counts from the end of the axis (-1 = last)", "Same fenceposts, counted backwards"],
            ["negative step", "Walks the axis backwards", "Reversal — see below"],
          ],
          caption:
            "Every slot of every axis's slice can be omitted independently: a[::2], a[1:], a[:3:2], a[::, -1] are all legal. Omitted never means 'nothing' — it means 'to the edge'.",
        },
        {
          kind: "code",
          title: "Defaults in action on a 1-D array",
          code: `import numpy as np

one = np.array([0, 10, 20, 30, 40, 50])

print("one[2:]    :", one[2:])       # start omitted -> from 2 to the end
print("one[:4]    :", one[:4])       # stop omitted  -> beginning through 3
print("one[::2]   :", one[::2])      # step 2        -> every other element
print("one[1:5:2] :", one[1:5:2])    # the full syntax in one slot
`,
          output: "AUTOFILL",
          outputNote: "Same fencepost arithmetic as Python's lists and range(): stop is the first position NOT taken.",
          explain: [
            "`one[2:]` starts at position 2 and runs to the end — stop omitted means 'through the last element'.",
            "`one[:4]` runs from the beginning up to but not including 4.",
            "`one[1:5:2]` takes positions 1 and 3 — start 1, stop before 5, hopping 2 at a time.",
          ],
        },
        {
          kind: "heading",
          text: "Negative steps: the reversal trick",
        },
        {
          kind: "text",
          text: "A negative step walks the axis **backwards**: start defaults to the last position, stop to 'before the first'. The extreme case, `a[::-1]` — everything, step -1 — is the idiomatic NumPy reversal, and because slices are views, it costs no copying at all.",
        },
        {
          kind: "code",
          title: "a[::-1]: reverse an axis without copying",
          code: `import numpy as np

g = np.arange(24).reshape(4, 6)

print("g[::-1] reverses the rows:")
print(g[::-1])
print()
print("g[:, ::-1] reverses the columns (row 0 shown):", g[:, ::-1][0])
print("g[0, ::-1] same thing, read as one row       :", g[0, ::-1])
`,
          output: "AUTOFILL",
          outputNote: "The reversal is a view — Lesson d-03's memory model explains how a view can walk backwards (negative strides; you will print them at the end of this lesson).",
          explain: [
            "`g[::-1]` flips the row order: row 3 first, row 0 last. The columns inside each row are untouched.",
            "`g[:, ::-1]` flips each row left-to-right instead — same colon syntax, negative step on axis 1.",
            "Reversals compose per axis: g[::-1, ::-1] would flip both. One expression, zero copying.",
          ],
        },
        {
          kind: "heading",
          text: "Slices never raise: out of range just clamps",
        },
        {
          kind: "text",
          text: "Ask a list for `[2:100]` and Python quietly gives you what exists — slices describe a *range*, and a range past the edge is simply truncated. NumPy keeps that behavior exactly. A slice that starts before the beginning clamps to 0; a slice that ends past the end clamps to len; a slice whose range contains nothing is **empty** — an array of length 0, with no error. This is convenient and also a classic bug-hider, so it deserves a verified look:",
        },
        {
          kind: "code",
          title: "Slicing past the edges: clamped, not crashed",
          code: `import numpy as np

one = np.array([3, 6, 9, 12, 15])

print("one[2:100]  :", one[2:100], "   # stop past the end: clamped to it")
print("one[-100:3] :", one[-100:3], "   # start before the beginning: clamped")
print("one[10:20]  :", one[10:20], "                # empty range: empty array, no error")
print("still a view:", np.shares_memory(one, one[2:100]))
`,
          output: "AUTOFILL",
          outputNote: "Compare the last line with an integer index out of range — the block below crashes on purpose.",
          explain: [
            "`one[2:100]` asked for positions 2 to 99; only 2 through 4 exist, so that is what you get: [9 12 15].",
            "`one[-100:3]` — the start clamps to the beginning; the slice is positions 0, 1, 2.",
            "`one[10:20]` — the whole range is off the end, so the result is EMPTY. No exception. If your code expected data there, it will silently process nothing.",
          ],
        },
        {
          kind: "code",
          title: "The contrast: a single bad index DOES crash",
          code: `import numpy as np

one = np.array([3, 6, 9, 12, 15])

print(one[100])   # an integer index names ONE position -- it must exist
`,
          expectError: "IndexError: index 100 is out of bounds for axis 0 with size 5",
          outputNote: "The rule in one line: slices clamp, integer indexes raise. 'Give me a range' vs 'give me exactly that one'.",
        },
        {
          kind: "heading",
          text: "Slice assignment: writing into a window",
        },
        {
          kind: "text",
          text: "Slices are views, so assignment through a slice edits the original — and like `a[1] = ...` in the last lesson, the value must fit. A scalar fills every selected cell; a sequence must match the selected shape. Both appear below on an all-integer array, so the dtype never has to convert (mixing dtypes is Part B's story, and float-into-int assignment silently truncates — worth avoiding in examples and in life).",
        },
        {
          kind: "code",
          title: "Zeroing a strided window, rewriting a row, flooding all",
          code: `import numpy as np

a = np.arange(12).reshape(3, 4)
print("before:")
print(a)

a[1:, ::2] = 0                  # rows 1-2, columns 0 and 2 -> four cells
print("after a[1:, ::2] = 0:")
print(a)

a[0] = [100, 200, 300, 400]     # a whole row: the list fits shape (4,)
print("after rewriting row 0:")
print(a)

a[:] = 7                        # every cell: a[:] is the whole array as a view
print("after a[:] = 7:")
print(a)
`,
          output: "AUTOFILL",
          outputNote: "a[1:, ::2] selected a (2, 2) sub-grid — rows 1-2 times columns 0 and 2 — and the scalar 0 filled all four cells.",
          explain: [
            "`a[1:, ::2] = 0` — the slice selected rows 1, 2 and columns 0, 2: four cells in a strided pattern. One scalar filled them all.",
            "`a[0] = [100, 200, 300, 400]` — exact shape match with the row: every cell replaced.",
            "`a[:] = 7` — an empty slice on the only axis is everything; 7 went everywhere. The array object itself is unchanged (same shape, same dtype); only its values moved.",
          ],
        },
        {
          kind: "heading",
          text: "The slice() object: what the colon syntax really is",
        },
        {
          kind: "text",
          text: "The colons are sugar. Every `a[start:stop:step]` compiles down to `a[slice(start, stop, step)]` — a Python `slice` object, which you can build yourself, store in a variable, and reuse. `None` inside a slice() means 'omitted', so `a[1::2]` is literally `a[slice(1, None, 2)]`.",
        },
        {
          kind: "code",
          title: "Slicing with slice objects, including per-axis tuples",
          code: `import numpy as np

one = np.array([3, 6, 9, 12, 15])

s = slice(1, None, 2)              # start 1, stop omitted, step 2
print("one[s]      :", one[s])
print("one[1::2]   :", one[1::2])
print("identical   :", np.array_equal(one[s], one[1::2]))

g = np.arange(24).reshape(4, 6)
cols = (slice(None), slice(2, 5))  # every row, columns 2-4
print("g[cols] == g[:, 2:5]:", np.array_equal(g[cols], g[:, 2:5]))
`,
          output: "AUTOFILL",
          outputNote: "Passing a tuple of slice objects is exactly what the comma syntax builds for you. Store one, reuse it everywhere — the DRY of slicing.",
          explain: [
            "`slice(1, None, 2)` with None as the stop is the object form of `1::2`.",
            "A tuple of slices, one per axis, indexes just like the comma syntax — handy when the same window appears in many places.",
            "This is also how you slice with computed bounds: build slice(lo, hi) programmatically, then index once.",
          ],
        },
        {
          kind: "heading",
          text: "Strided slices are views — and their strides change",
        },
        {
          kind: "text",
          text: "Part A introduced strides as 'how many bytes to jump per axis'. Now watch them *move*: when you slice with a step, NumPy does not touch the data block — it simply re-derives the header's strides. Every-other-column doubles the column stride; every-other-row doubles the row stride; a reversal makes the row stride negative. All three are views, and the strides print proves it:",
        },
        {
          kind: "code",
          title: "Same block, new walking rules (strides, verified)",
          code: `import numpy as np

g = np.arange(24).reshape(4, 6)       # int64: 8 bytes per element

print("g         strides:", g.strides)          # (48, 8): 6 cols * 8, then 8
print("g[:, ::2] strides:", g[:, ::2].strides)  # (48, 16): column hop = 2 elements
print("g[::2]    strides:", g[::2].strides)     # (96, 8): row hop = 2 rows
print("g[::-1]   strides:", g[::-1].strides)    # (-48, 8): rows walked backwards

for label, view in [("g[:, ::2]", g[:, ::2]), ("g[::2]", g[::2]), ("g[::-1]", g[::-1])]:
    print(label, "shares memory with g:", np.shares_memory(g, view))
`,
          output: "AUTOFILL",
          outputNote: "int64 elements are 8 bytes: a row of 6 is 48 bytes. The strided views re-derive strides over the same block — shares_memory says True for all three.",
          explain: [
            "`g` strides (48, 8): down a row jumps 6 elements (48 bytes); right a column jumps 1 element (8 bytes).",
            "`g[:, ::2]` strides (48, 16): the column hop doubled because step-2 skips an element each time. Same bytes, twice the hop.",
            "`g[::-1]` strides (-48, 8): a NEGATIVE row stride — start from the end and walk backwards. That is how a reversal can be a zero-copy view.",
          ],
        },
        {
          kind: "arrayViz",
          title: "The slice explorer — six selections, one 4x6 grid",
          mode: "slice",
          name: "g",
          caption:
            "The grid from this lesson. Step through the selections in order and watch exactly which cells light up: one cell, a full row, a band of rows, every other column, the last two columns (negatives), and a strided 2-D sub-grid. Predict each one before you click it.",
          data: [
            [0, 1, 2, 3, 4, 5],
            [6, 7, 8, 9, 10, 11],
            [12, 13, 14, 15, 16, 17],
            [18, 19, 20, 21, 22, 23],
          ],
          selections: [
            {
              expr: "g[2, 4]",
              cells: [[2, 4]],
              note: "One index per axis (no colons): a single cell. Value 16.",
            },
            {
              expr: "g[1, :]",
              cells: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5]],
              note: "An integer on axis 0 plus an empty slice on axis 1: all of row 1.",
            },
            {
              expr: "g[1:3, :]",
              cells: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [2, 5]],
              note: "A run of rows (stop exclusive) times every column: a 2x6 band.",
            },
            {
              expr: "g[:, ::2]",
              cells: [[0, 0], [0, 2], [0, 4], [1, 0], [1, 2], [1, 4], [2, 0], [2, 2], [2, 4], [3, 0], [3, 2], [3, 4]],
              note: "Every row, every other column (0, 2, 4) — the stride-2 column hop from the strides demo.",
            },
            {
              expr: "g[:, -2:]",
              cells: [[0, 4], [0, 5], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]],
              note: "Negative start: -2 counts from the end of each row, so this is the last two columns.",
            },
            {
              expr: "g[::2, 1:4]",
              cells: [[0, 1], [0, 2], [0, 3], [2, 1], [2, 2], [2, 3]],
              note: "Both axes sliced at once: every other row times columns 1-3 — a 2x3 sub-grid.",
            },
          ],
        },
        {
          kind: "tryIt",
          title: "Slice surgery on a 4x6",
          task: "Run this, then: (1) change the column slice to ::3 and predict the result before rerunning; (2) print g[::-1, 0] and explain which value you get and why; (3) assign 0 into your own slice (try g[1:3, 1:4] = 0) and watch the grid change.",
          code: `import numpy as np

g = np.arange(24).reshape(4, 6)
print("full grid:")
print(g)
print()
print("row 3                :", g[3])
print("columns 2-4 of row 1 :", g[1, 2:5])
print("every other column, row 0:", g[0, ::2])
print("reversed rows, column 0  :", g[::-1, 0])
`,
          hint: "g[::-1, 0] reverses the ROWS then takes column 0: you get 18, 12, 6, 0 — bottom of column 0 first. Assignments through slices edit g itself, because slices are views.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "A slice per axis, start:stop:step, stop exclusive, negatives from the end, negative step walks backwards. Slices clamp past the edges instead of raising, they are views with recomputed strides, and you can write through them.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The clamping trap",
          text: "Because out-of-range slices never raise, a wrong bound quietly returns fewer rows than you asked for — or an empty array. If a downstream result looks 'too short' or a mean() returns nan on nothing, print the sliced shape and compare it with what you expected. The bug is never mysterious; it is a fencepost.",
        },
      ],
      terms: [
        { term: "Slice", definition: "A start:stop:step range selecting a run of positions along one axis; every axis of an array can carry its own slice in one bracket pair." },
        { term: "Step", definition: "The distance between consecutive picked positions in a slice; step 2 takes every other element, step -1 walks the axis backwards." },
        { term: "Clamping", definition: "Slicing behavior past an axis's edges: starts before 0 clamp to 0, stops past the end clamp to len, and empty ranges return an empty array — never an error." },
        { term: "Slice assignment", definition: "Writing into a slice (a[1:, ::2] = 0): the selected view's cells are overwritten in the original array; values must fit the selected shape." },
        { term: "slice() object", definition: "The Python object underneath the colon syntax: a[1::2] is a[slice(1, None, 2)]. Build them programmatically and reuse them." },
      ],
      mistakes: [
        {
          mistake: "Expecting an out-of-range slice to raise an error.",
          why: "Slices describe ranges and clamp at the edges — a[10:20] on a length-5 array returns an empty array, silently. Only integer indexes raise IndexError.",
          fix: "Validate bounds yourself when they matter, and treat 'my result is unexpectedly short/empty' as a fencepost smell. The verified clamp demo in this lesson is the mental model.",
        },
        {
          mistake: "Assuming a[::-1] (or any strided slice) made a reversed copy.",
          why: "All basic slices are views: the reversal is a new header with a negative stride (-48, 8 in this lesson's print) walking the same block.",
          fix: "Expect views. If you truly need a detached reversed array, .copy() it — and expect that to be the rare case, not the rule.",
        },
        {
          mistake: "Forgetting that stop is exclusive, then being off by one.",
          why: "a[1:3] keeps positions 1 and 2 — the same fencepost rule as range() and list slicing, but easy to second-guess under pressure.",
          fix: "Read a slice as 'from start, up to but not including stop'. Row band 1:3 has 3 - 1 = 2 rows; column window 2:5 has 3 columns.",
        },
        {
          mistake: "Assigning a sequence that does not fit the sliced shape.",
          why: "a[0] = [1, 2, 3] on a (3, 4) array raises ValueError — the row wants 4 values. Assignment must broadcast to the selection (scalar fits anywhere).",
          fix: "Print the selection's shape first (a[0].shape), or assign a scalar when you just want a constant fill.",
        },
      ],
      takeaways: [
        "One slice per axis: g[1:3, 2:5] carves rows 1-2 times columns 2-4 out of a grid in one expression.",
        "Defaults: omitted start means the beginning, omitted stop means the end, omitted step means 1; negatives count from the end; a negative step walks backwards (a[::-1] reverses, zero-copy).",
        "Slices clamp past the edges and never raise; integer indexes must exist and do raise. Two rules, no exceptions.",
        "Slice assignment writes the original through the view: scalar fills the selection, sequences must match its shape exactly.",
        "Strided slices are views whose strides changed — g[:, ::2] strides (48, 16), g[::-1] strides (-48, 8) — same bytes, new walking rule.",
      ],
      quiz: [
        {
          id: "d-02-q1",
          prompt: "`one = np.arange(10)`. What does `print(one[3:99])` do?",
          options: [
            { text: "Prints [3 4 5 6 7 8 9] — the stop clamps to the end of the axis", correct: true, feedback: "Correct — slices describe ranges and are truncated to what exists; no error, no padding." },
            { text: "Raises IndexError: index 99 is out of bounds", correct: false, feedback: "That is the rule for a single INTEGER index (one[99]), not for a slice — slices clamp." },
            { text: "Prints [3 4 5 6 7 8 9 0 0 ...] padded with zeros to length 96", correct: false, feedback: "NumPy never pads slices; ranges are clamped to the axis's actual length." },
            { text: "Prints an empty array, because 99 is out of range", correct: false, feedback: "Empty only happens when the WHOLE range is off the end (like one[10:20]). Here position 3 exists, so you get 3 through 9." },
          ],
          explanation: "Slices clamp: one[3:99] is every position from 3 to the end — [3 4 5 6 7 8 9].",
        },
        {
          id: "d-02-q2",
          prompt: "After `rev = a[::-1]` on a 1-D array, which statement is TRUE?",
          options: [
            { text: "rev is a view of a with a negative stride — writing rev[0] changes a's last element", correct: true, feedback: "Exactly: reversal is zero-copy; the header walks backwards (-8 per step for int64). rev[0] IS a[-1]." },
            { text: "rev is a reversed copy, so a is safe from writes through rev", correct: false, feedback: "No copy happens — shares_memory(a, rev) is True. The 'safe' version would be a[::-1].copy()." },
            { text: "rev has positive strides and stores the elements in reverse order in a new block", correct: false, feedback: "That describes what a copy would need to do; the view instead just flips the sign of the stride." },
            { text: "rev shares a's header, so a itself now prints reversed too", correct: false, feedback: "a never changes — only the new view rev has the reversed walking rule." },
          ],
          explanation: "Reversal by slice is a view with a negative stride: same block, walked backwards. Writes through rev land in a.",
        },
        {
          id: "d-02-q3",
          prompt: "`a` has shape (4, 6). How many cells does `a[1:3, ::2]` select, and which?",
          options: [
            { text: "Six cells: rows 1 and 2, columns 0, 2 and 4", correct: true, feedback: "Right: 2 rows times 3 columns (0, 2, 4 of 0..5). The selection is a 2x3 view." },
            { text: "Eight cells: rows 1, 2 and 3, columns 0, 2 and 4", correct: false, feedback: "Row stop 3 is exclusive — row 3 is NOT included. Only rows 1 and 2." },
            { text: "Six cells: rows 1 and 2, columns 2 and 4", correct: false, feedback: "Close, but ::2 starts at 0: the columns are 0, 2 and 4 — three of them, not two." },
            { text: "Twelve cells: rows 1 through 3, all columns", correct: false, feedback: "That would be a[1:4, :] — you would need stop 4 (or omitted) for three rows, and ::2 halves the columns." },
          ],
          explanation: "a[1:3, ::2] = rows 1, 2 x columns 0, 2, 4 = a (2, 3) selection — six cells.",
        },
      ],
    },

    // ------------------------------------------------------------- d-03
    {
      slug: "d-03",
      title: "Views vs Copies: Who Shares Memory",
      minutes: 20,
      summary:
        "The lesson Part A promised. Some extractions hand you a window onto the original memory (views) and some hand you a fresh block (copies) — and which one you got decides whether your writes leak. The decision table, ndarray.base, np.shares_memory, the classic mutating-row bug, and .copy() as the firewall.",
      kind: "concept",
      objectives: [
        "State the view/copy decision table for the operations in this course so far, and verify each row with np.shares_memory",
        "Use ndarray.base to tell whether an array owns its memory or borrows it",
        "Diagnose the classic bug — row = a[0]; row[0] = 999 mutates a — and fix it with .copy()",
        "Explain why chained writes differ from single-bracket writes in exactly one case: chained FANCY assignment writes a copy",
        "Lock and unlock a view with flags.writeable, and read the error a blocked write produces",
      ],
      why: "Part A showed you the transpose sharing its buffer and said the full story lands here. It matters more than any syntax in this part: when a function hands you an array, is it a window or a photocopy? Get it wrong and you mutate data you thought was safe (the classic 'cleaning my local copy' bug that silently corrupts the original), or you copy gigabytes you thought were free and your pipeline crawls. The rules are few and completely mechanical — basic indexing and slicing view; fancy and boolean index copy; transpose and reshape view when strides allow — and every single rule in this lesson is proven by running code, so you never have to trust a mnemonic you can verify.",
      blocks: [
        {
          kind: "text",
          text: "Every operation that hands you an array is answering a question you cannot see: **same memory, or new memory?** A *view* is a new header aimed at the old data block — cheap, zero-copy, and every write goes into the original. A *copy* is a fresh block of bytes — yours alone, safe to mutate, and it cost time and memory to build. This lesson gives you the complete decision table for everything you know so far, then the two tools that prove any case on the spot: `ndarray.base` and `np.shares_memory`.",
        },
        {
          kind: "heading",
          text: "The decision table",
        },
        {
          kind: "table",
          title: "What you did, and what you got",
          headers: ["Operation", "Result", "Writes reach the original?"],
          rows: [
            ["a[1] or a[1, 2] (basic indexing)", "view (or scalar)", "Yes — a[1] is a window; scalars are values"],
            ["a[1:, ::2] (any slice)", "view", "Yes — slice assignment edits a through the window"],
            ["a.T (transpose)", "view", "Yes — swapped strides over the same block"],
            ["a.reshape(...) when strides allow", "view", "Yes — when the block can be walked the new way"],
            ["a[[0, 2]] (fancy indexing)", "copy", "No — Lesson d-05's deep dive"],
            ["a[a > 5] (boolean mask)", "copy", "No — Lesson d-04's topic"],
            ["a * 2 (arithmetic)", "copy", "No — new arrays are always fresh blocks"],
            ["a.copy() (explicit)", "copy", "No — the firewall you ask for by name"],
          ],
          caption:
            "Every row of this table is verified by the block below. The pattern to remember: indexing by POSITION (integers, slices) views; indexing by LIST of places or by QUESTION (masks) copies; math always copies.",
        },
        {
          kind: "code",
          title: "The table, proven row by row",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

tests = {
    "a[1]           (basic index)": a[1],
    "a[1:, ::2]     (slice)      ": a[1:, ::2],
    "a.T            (transpose)  ": a.T,
    "a.reshape(4, 3)              ": a.reshape(4, 3),
    "a[[0, 1]]      (fancy)      ": a[[0, 1]],
    "a[a > 15]      (boolean)    ": a[a > 15],
    "a * 2          (arithmetic) ": a * 2,
    "a.copy()       (explicit)   ": a.copy(),
}

for label, result in tests.items():
    print(f"{label} -> shares memory: {np.shares_memory(a, result)}")
`,
          output: "AUTOFILL",
          outputNote: "Eight operations, eight verdicts — True for the first four (views), False for the last four (copies). Exactly the table above.",
          explain: [
            "The four True rows — basic index, slice, transpose, reshape — never allocated: they are headers over a's block. Writes through any of them edit `a`.",
            "The four False rows — fancy, boolean, arithmetic, explicit copy — each built a fresh block. Mutating them cannot touch `a`.",
            "reshape CAN copy when no stride pattern can walk the block the new way (Part C covered the details) — but for a plain 3x4 reshape of a row-major block, it views.",
          ],
        },
        {
          kind: "heading",
          text: "ndarray.base: who owns these bytes?",
        },
        {
          kind: "text",
          text: "Every array carries a `base` attribute: **None when the array owns its memory**, or the parent array it borrows from when it is a view. It answers 'am I standing on someone else's data?' at a glance — and it chains: the parent itself may be a view of something bigger.",
        },
        {
          kind: "code",
          title: "Reading base on owners, borrowers, and copies",
          code: `import numpy as np

a = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

print("a owns its memory (a.base is None)      :", a.base is None)

row = a[1]
print("a[1] borrows (row.base is a)            :", row.base is a)
chunk = a[0:2]
print("a[0:2] borrows (chunk.base is a)        :", chunk.base is a)
transposed = a.T
print("a.T borrows (transposed.base is a)      :", transposed.base is a)

fancy = a[[0, 2]]
print("a[[0, 2]] owns (fancy.base is None)     :", fancy.base is None)
masked = a[a > 15]
print("a[a > 15] owns (masked.base is None)    :", masked.base is None)
fresh = a.copy()
print("a.copy() owns (fresh.base is None)      :", fresh.base is None)
`,
          output: "AUTOFILL",
          outputNote: "Views point at their parent; copies and owners point at nothing. base is a quick check; np.shares_memory (next) is the definitive one.",
          explain: [
            "`a` was built by np.array, which allocates — so a.base is None: an owner.",
            "row, chunk and transposed all report base is a: they are views standing on a's block.",
            "fancy, masked and fresh report base is None — but for a different reason than a: they are copies that OWN their (newly allocated) memory.",
            "Note the asymmetry: base tells you about THIS array's parent, not about arbitrary pairs. For 'do these two specific arrays overlap?', use np.shares_memory.",
          ],
        },
        {
          kind: "heading",
          text: "The classic bug: one line that mutates the wrong array",
        },
        {
          kind: "text",
          text: "You will write this bug. Everyone does. You 'read out' a row to clean it up, tidy it — and the original dataset changes underneath you, because the row you 'extracted' was a view. Three lines, silently corrupt:",
        },
        {
          kind: "code",
          title: "The bug, caught in the act",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

day1 = temps[1]        # "just reading out day 1"
day1[2] = 0            # "cleaning MY local copy" -- it is not a copy
print("temps day 1 is now:", temps[1])
print("day1 shares memory with temps:", np.shares_memory(temps, day1))
`,
          output: "AUTOFILL",
          outputNote: "The 92 became 0 in the ORIGINAL. No error, no warning — this is why the view/copy table is worth memorizing.",
          explain: [
            "`temps[1]` is basic indexing: a view. `day1` and `temps` are one block of memory with two headers.",
            "`day1[2] = 0` therefore wrote into temps — the original's 92 is gone. In a real pipeline, that is silent data corruption.",
            "The fix is one word long, and it is the next block's whole topic: .copy().",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The rule of thumb that saves you",
          text: "The moment a variable name suggests ownership — 'clean', 'scratch', 'local', 'my_copy' — write .copy() at the end of the expression that created it. Intent in the name, intent in the code. If you only READ from the row, skip the copy: views are a feature, not a trap.",
        },
        {
          kind: "heading",
          text: ".copy(): the explicit firewall",
        },
        {
          kind: "text",
          text: "`.copy()` allocates a brand-new block and copies every value into it. The result has base None, ignores writes to everything else, and is exactly as independent as it looks. Both tools get full reference cards below — read them like documentation, because they are.",
        },
        {
          kind: "code",
          title: "The same three lines, firewalled",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

day1 = temps[1].copy()   # explicitly independent
day1[2] = 0
print("temps day 1 is untouched:", temps[1])
print("day1 is its own memory  :", day1)
print("shares memory           :", np.shares_memory(temps, day1))
`,
          output: "AUTOFILL",
          outputNote: "One word, three verified consequences: the original survives, the copy holds the edit, shares_memory reports False.",
          explain: [
            "`temps[1].copy()` — index (a view), then copy (a new block). The write to day1[2] lands in the new block only.",
            "`temps[1]` still shows 92: the original is untouched. This is what 'safe' looks like, verified.",
            "Cost check: a copy of one row is trivial; a copy of a 10 GB array is a 10 GB allocation. Copy deliberately, not by reflex.",
          ],
        },
        {
          kind: "functionDoc",
          name: "ndarray.copy",
          purpose: "Build a fully independent duplicate of an array — new memory block, same values — so nothing you do to the copy can touch the original.",
          signature: "a.copy(order='C')",
          purposeDetail:
            "Views make NumPy fast: slicing, transposing and reshaping cost nothing because they reuse the data block. The price is that writes travel — mutate a view and you mutate its parent. `.copy()` is the escape hatch: it allocates a fresh block, copies every value, and hands you an array whose base is None and whose fate is unrelated to anything else. Reach for it exactly when you intend to mutate data you do not own: cleaning a scratch copy, handing a safe snapshot to a function, or breaking a view chain before heavy writes.",
          params: [
            {
              name: "order",
              type: "\"C\", \"F\", \"A\", or \"K\"",
              required: false,
              description: "Memory layout of the new block: \"C\" row-major (default), \"F\" column-major, \"A\" like the source if possible, \"K\" keep the source's exact layout. Layout matters for Part J's file formats and performance tuning; \"C\" is right for almost everything.",
              example: "order=\"C\"",
            },
          ],
          returns: {
            type: "ndarray",
            description: "A new array with the same shape, dtype and values, owning its own memory (result.base is None). Writes to it affect nothing else.",
          },
          example: `import numpy as np

a = np.array([[10, 11], [20, 21]])

safe = a.copy()          # new block, same values
safe[0, 0] = 99          # mutates ONLY the copy

print("a is untouched:", a[0, 0])
print("safe          :", safe, sep="\\n")
print("shares memory :", np.shares_memory(a, safe))
`,
          exampleOutput: "AUTOFILL",
          commonMistakes: [
            {
              mistake: "Confusing a.copy() with np.array(a) or copy.copy(a).",
              why: "np.array(a) also copies (with default copy=True), so it works here — but it goes through conversion logic and reads as 'building from data'. copy.copy(a) is the shallow PYTHON copy: for arrays it happens to copy, but its meaning is object-level, not block-level.",
              fix: "Use the method that says what you mean: a.copy() when the intent is 'an independent array'.",
            },
            {
              mistake: "Copying reflexively 'to be safe' inside a loop or function.",
              why: "Every copy allocates and walks the whole block. Copy a 100 MB array in a 10,000-iteration loop and you have manufactured a memory-churning pipeline for no benefit.",
              fix: "Copy at boundaries where ownership changes (once), and let views do the free work inside algorithms.",
            },
            {
              mistake: "Expecting a.copy() to also copy the parent chain.",
              why: "It copies exactly the array you called it on — one level. a[1:, :2].copy() copies that (2, 2) window, not all of a.",
              fix: "That is usually exactly right. If you need the whole original duplicated, copy the whole original: a.copy().",
            },
          ],
          related: [
            { name: "np.copy", relation: "The function spelling of the same operation: np.copy(a) is a.copy() with an out-target option." },
            { name: "np.shares_memory", relation: "The verifier: proves whether two arrays overlap after the fact, no guessing." },
            { name: "ndarray.view", relation: "A DIFFERENT method (dtype reinterpretation) that also returns a view — despite the name, .view() is not the general 'make a view' tool." },
            { name: "np.asarray", relation: "Avoids a copy when the input is already a matching array — the zero-copy front door, opposite intent of .copy()." },
          ],
          applications: [
            "Firewalling scratch edits: clean = raw.copy() before zeroing spikes through a mask (this part's mini project)",
            "Snapshotting state before an in-place experiment, so a failed run can be rolled back",
            "Breaking read-only or awkward views into writable, contiguous blocks before heavy mutation",
          ],
          notes:
            ".copy() copies the VALUES, not the provenance: the result is always writable and owns its block, even if it was sliced from something read-only. For copying with a different dtype, see .astype (Part B).",
        },
        {
          kind: "functionDoc",
          name: "np.shares_memory",
          purpose: "Definitively answer 'do these two arrays overlap in memory?' — the view/copy question, settled by machine instead of by memory of the rules.",
          signature: "np.shares_memory(a, b, /, max_work=None)",
          purposeDetail:
            "The decision table tells you what an operation USUALLY returns; this function tells you what two specific arrays ACTUALLY do. It checks whether any byte of a's data block is also a byte of b's — so a tiny slice of a giant array shares memory with the giant, while two arrays built separately never do. Use it to prove assumptions before mutating, to write assertions that guard in-place code, and to debug the classic 'my local copy changed the original' bug in one line instead of an afternoon.",
          params: [
            {
              name: "a",
              type: "ndarray",
              required: true,
              description: "First array to compare.",
              example: "clean",
            },
            {
              name: "b",
              type: "ndarray",
              required: true,
              description: "Second array to compare.",
              example: "raw",
            },
            {
              name: "max_work",
              type: "int or np.MAY_SHARE_EXACT / np.MAY_SHARE_BOUNDS",
              required: false,
              description: "Effort allowed for the exact answer. The default MAY_SHARE_EXACT is precise but can be slow for wild stride patterns; MAY_SHARE_BOUNDS only checks whether the blocks' address ranges overlap (fast, may say True for arrays that merely could overlap).",
              example: "max_work=np.MAY_SHARE_BOUNDS",
            },
          ],
          returns: {
            type: "bool",
            description: "True when the two arrays share at least one byte (for the exact mode: at least one ELEMENT). False means writes to one can never reach the other.",
          },
          example: `import numpy as np

a = np.arange(12).reshape(3, 4)

row = a[1]              # basic indexing -> view
fancy = a[[0, 1]]       # fancy indexing -> copy
safe = a.copy()         # explicit copy

print(np.shares_memory(a, row))
print(np.shares_memory(a, fancy))
print(np.shares_memory(a, safe))
print(np.shares_memory(a, a.T))
`,
          exampleOutput: "AUTOFILL",
          commonMistakes: [
            {
              mistake: "Assuming False means the arrays are unrelated in VALUE.",
              why: "It only speaks about memory. A copy has identical values and shares nothing; two different arrays can share memory ranges without you noticing.",
              fix: "Use np.array_equal for value comparison and np.shares_memory for memory questions — different tools, different questions.",
            },
            {
              mistake: "Confusing np.shares_memory with np.may_share_memory.",
              why: "may_share_memory is the cheap, conservative check (bounds only): True means 'they might overlap', not 'they do'. They can disagree on tricky strided cases.",
              fix: "Reach for the exact np.shares_memory in tests and assertions; keep may_share_memory for hot loops where a conservative answer suffices.",
            },
            {
              mistake: "Using it to compare an array with a scalar or a list.",
              why: "It is defined for two ndarrays — a Python list has no data block to share.",
              fix: "Convert first (np.asarray(your_list)) or just compare arrays you already have.",
            },
          ],
          related: [
            { name: "np.may_share_memory", relation: "The fast, conservative sibling: bounds-check only, never false-positives-free — check it when 'maybe' is enough." },
            { name: "ndarray.base", relation: "The parent-pointer check: quick 'does THIS array borrow?' — but it cannot compare arbitrary pairs." },
            { name: "ndarray.copy", relation: "The remedy when shares_memory says True and you need it to say False." },
            { name: "np.array_equal", relation: "The VALUE question (do they hold equal numbers?) — orthogonal to the memory question." },
          ],
          applications: [
            "Guard clauses before in-place mutation: assert not np.shares_memory(clean, raw) so a refactor can't silently reintroduce corruption",
            "Teaching and debugging view/copy behavior — every claim in this lesson is one call long",
            "Optimization work: proving two views alias the same block to avoid double computation (Part J's performance playbook)",
          ],
          notes:
            "The docs warn the EXACT mode can be exponentially slow for pathological stride patterns; with max_work=np.MAY_SHARE_BOUNDS it answers from address ranges only. For day-to-day slices and copies the exact mode is instant.",
        },
        {
          kind: "heading",
          text: "The one edge case: chained writes with fancy indexes",
        },
        {
          kind: "text",
          text: "Lesson d-01 said `a[1][2]` equals `a[1, 2]` for reads, and promised the write-mode difference here it is. With **basic** indexing, chained writes are still fine: `a[1][2] = 99` writes through the row view into `a`. The moment the FIRST bracket contains a *fancy* index (a list of places — Lesson d-05), the chain breaks: `a[[0, 2]]` returns a **copy**, so writing into it edits a throwaway array while `a` silently stays the same. One bracket, no bug: `a[[0, 2], 0] = 555` writes the original.",
        },
        {
          kind: "code",
          title: "The same write, chained vs single-bracket (verified)",
          code: `import numpy as np

b = np.array([[10, 11, 12, 13],
              [20, 21, 22, 23],
              [30, 31, 32, 33]])

b[[0, 2]][0, 0] = 999            # chained: first bracket COPIES, then we
print("after chained write, b[0, 0]:", b[0, 0])   # wrote into the copy

b[np.array([0, 2]), 0] = 555     # single bracket: fancy assignment writes b
print("after single-bracket write, b[:, 0]:", b[:, 0])
`,
          output: "AUTOFILL",
          outputNote: "10 survived the chained write (it landed in a copy); 555 landed in b itself. The rule: put the whole index in ONE bracket, always.",
          explain: [
            "`b[[0, 2]]` is fancy indexing — it returns a COPY of rows 0 and 2. The second bracket then wrote 999 into that copy, which nobody kept. b never saw it.",
            "`b[np.array([0, 2]), 0] = 555` — the full index (row list + column 0) in one bracket pair is fancy ASSIGNMENT, which writes into b: rows 0 and 2, column 0 became 555.",
            "Notice the asymmetry with d-01: for basic indexing, a[1][2] = x works by accident of views; for fancy indexing it fails silently. One style, zero accidents: single bracket.",
          ],
        },
        {
          kind: "heading",
          text: "Writeable views: locking a window",
        },
        {
          kind: "text",
          text: "Views are writable by default — that is the power and the danger. You can lock one: `view.flags.writeable = False` freezes the window, and any write through it fails loudly instead of corrupting quietly. NumPy itself uses this: `np.diagonal` (Lesson d-06) hands you a *read-only* view of the diagonal, because the stride pattern behind a diagonal view has ambiguities NumPy refuses to let you trip over.",
        },
        {
          kind: "code",
          title: "Lock, blocked write, unlock",
          code: `import numpy as np

a = np.array([[1, 2],
              [3, 4]])
view = a[0]

print("view writeable by default:", view.flags.writeable)

view.flags.writeable = False        # freeze the window
try:
    view[0] = 99
except ValueError as err:
    print("blocked:", err)

view.flags.writeable = True         # thaw it again
view[0] = 99
print("after unlock, a[0, 0] is:", a[0, 0])
`,
          output: "AUTOFILL",
          outputNote: "The blocked write raises ValueError: assignment destination is read-only — the exact error np.diagonal views produce if you try to edit them.",
          explain: [
            "`view.flags.writeable` is True out of the box: views inherit writability when the base block is writable.",
            "Setting it False makes writes through THIS view raise immediately — the parent `a` stays writable through its own header (try a[0, 0] = 5 right after and it works).",
            "Unlocking works when the underlying memory is writable — so this is a soft guard for YOUR code, not a security boundary.",
          ],
        },
        {
          kind: "tryIt",
          title: "The view/copy detective kit",
          task: "Run this, then: (1) predict each line's two booleans BEFORE looking; (2) add probes for a[1:, :2].copy() and a.reshape(2, 2, 3); (3) flip the writeable flag on one probe and try to write through it.",
          code: `import numpy as np

a = np.array([[10, 11, 12],
              [20, 21, 22]])

probes = {
    "a[0]         ": a[0],
    "a[0:2, 0:2]  ": a[0:2, 0:2],
    "a.T          ": a.T,
    "a[[1]]       ": a[[1]],
    "a[a > 15]    ": a[a > 15],
}

for label, piece in probes.items():
    print(label,
          "| base is a:", piece.base is a,
          "| shares with a:", np.shares_memory(a, piece))
`,
          hint: "a[[1]] looks like a row but is a LIST-indexed extraction — a (1, 3) COPY, not the (3,) view a[1] gives. The brackets tell you which world you are in.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "Position-based indexing (integers, slices) and stride tricks (transpose, reshape) hand you WINDOWS — writes travel. List-of-places indexing, boolean masks, arithmetic and .copy() hand you PHOTOCOPIES — writes stay put. Prove any case with np.shares_memory; ask for independence with .copy().",
        },
      ],
      terms: [
        { term: "View", definition: "An array whose header walks another array's data block: zero-copy, and writes through it are visible in every other view of that block (including the parent)." },
        { term: "Copy", definition: "An array with its own freshly allocated block: identical values perhaps, but mutations never travel to the source. Fancy indexing, boolean indexing and arithmetic produce copies." },
        { term: "ndarray.base", definition: "The array this one borrows its memory from, or None when it owns its block. A quick single-array check — the parent chain can be several levels deep." },
        { term: "np.shares_memory", definition: "The definitive two-array test: do their data blocks overlap at all? True means writes to one can reach the other." },
        { term: "Writeable flag", definition: "view.flags.writeable — locks or unlocks writes through THIS header. Read-only views (like np.diagonal's) raise ValueError: assignment destination is read-only on write." },
      ],
      mistakes: [
        {
          mistake: "Extracting a row/slice to 'work on it locally', then corrupting the original.",
          why: "Basic indexing and slicing return views — day1 = temps[1]; day1[2] = 0 changed temps in this lesson's verified demo. No error is raised; the data just changes.",
          fix: "Name intent in code: end the expression with .copy() whenever the variable is meant to be independent. Verify with np.shares_memory when in doubt.",
        },
        {
          mistake: "Writing through chained brackets with a fancy first index: b[[0, 2]][0, 0] = 999.",
          why: "The first bracket (fancy indexing) returns a COPY; the second bracket's write lands in that unnamed temporary, and b is silently unchanged — verified in this lesson.",
          fix: "Always keep the full index in one bracket pair: b[np.array([0, 2]), 0] = 999 writes b itself.",
        },
        {
          mistake: "Blanket-copying everything 'to be safe'.",
          why: "Copies allocate and walk the whole block. Copying inside loops or functions that run thousands of times turns a free view operation into a memory-churning one.",
          fix: "Copy at ownership boundaries (once per pipeline stage), let views carry the free work, and prove the boundary with an assertion: assert not np.shares_memory(raw, clean).",
        },
        {
          mistake: "Reading base is None as 'this array is original/important'.",
          why: "base is None means 'owns its memory' — a copy owns its (new) memory too. Owners and copies both report None; only views report a parent.",
          fix: "Use base for 'does this one borrow?', and np.shares_memory(a, b) for 'do these two overlap?' — the question you usually actually have.",
        },
      ],
      takeaways: [
        "The table, one line: integers/slices/transpose/reshape view; fancy lists and boolean masks copy; arithmetic copies; .copy() copies on purpose.",
        "Every claim above is one np.shares_memory call away from proof — the function exists precisely so view/copy behavior never has to be folklore.",
        "The classic bug is three lines long: row = a[0]; row[0] = 999; print(a) — and its fix is one word: .copy().",
        "Chained brackets are safe for basic indexing by accident, and silently wrong for fancy indexing: keep the whole index in one bracket pair, especially when writing.",
        "Views are writable by default; flags.writeable = False turns silent corruption into a loud ValueError: assignment destination is read-only.",
      ],
      quiz: [
        {
          id: "d-03-q1",
          prompt: "Which of these operations returns a COPY of the original's values?",
          options: [
            { text: "a[[0, 1]] — indexing with a list of positions", correct: true, feedback: "Right — fancy indexing gathers values into a fresh block; shares_memory(a, a[[0, 1]]) is False." },
            { text: "a[1:3] — a plain slice", correct: false, feedback: "Slices are views: shares_memory(a, a[1:3]) is True, and writes through it edit a." },
            { text: "a.T — the transpose", correct: false, feedback: "Transpose swaps strides over the same block — a view, as Part A first showed you." },
            { text: "a[1] — indexing with a single integer", correct: false, feedback: "Basic integer indexing is a view — that is exactly the 'extracted row mutates the parent' bug from this lesson." },
          ],
          explanation: "List-of-places (fancy) indexing copies; position-based indexing — integers and slices — views.",
        },
        {
          id: "d-03-q2",
          prompt: "After `x = a.copy()`, what does `np.shares_memory(a, x)` return, and what does it mean?",
          options: [
            { text: "False — x has its own block, so writes to either never reach the other", correct: true, feedback: "Correct — that is the entire point and the entire cost of .copy(): total independence, one allocation." },
            { text: "True — copy() keeps the same buffer for speed", correct: false, feedback: "Sharing the buffer would defeat .copy()'s purpose; it always allocates a fresh block." },
            { text: "False — but only because a and x have different dtypes now", correct: false, feedback: "The dtype is unchanged: same shape, same dtype, same VALUES — only the memory is new." },
            { text: "It depends on the array's size", correct: false, feedback: "Never — .copy() allocates regardless of size (that is why big copies are expensive)." },
          ],
          explanation: ".copy() = new block + copied values: shares_memory is False, and the two arrays' futures are independent.",
        },
        {
          id: "d-03-q3",
          prompt: "`b[[0, 2]][0, 0] = 999` runs without error, but b[0, 0] is still 10 afterwards. Why?",
          options: [
            { text: "b[[0, 2]] is fancy indexing, which returns a copy — the 999 was written into that unnamed temporary", correct: true, feedback: "Exactly the chained-fancy trap from this lesson: the first bracket copied, the second bracket edited the copy, b never saw anything." },
            { text: "Assignment through fancy indexes is not allowed, so NumPy silently ignored it", correct: false, feedback: "Fancy ASSIGNMENT works fine — when the whole index is in one bracket: b[[0, 2], 0] = 999 writes b. It was the chaining that failed." },
            { text: "b is read-only, so all writes to it fail silently", correct: false, feedback: "b is a normal writable array; and NumPy never fails writeably 'silently' — read-only views raise ValueError loudly." },
            { text: "999 was written to b[2, 0] instead of b[0, 0]", correct: false, feedback: "No position confusion here — nothing was written anywhere in b at all. The write went to a copy." },
          ],
          explanation: "Chained brackets with fancy indexing write into a throwaway copy. Keep the whole index in one bracket pair, especially on the write side.",
        },
      ],
    },

    // ------------------------------------------------------------- d-04
    {
      slug: "d-04",
      title: "Boolean Indexing: Asking Questions",
      minutes: 18,
      summary:
        "Stop describing WHERE the interesting data is — describe WHAT it looks like. Comparisons produce boolean arrays; indexing with a mask gathers every match as a 1-D result; compound questions need & | ~ (never and/or); and assignment through a mask is the clip-by-hand idiom.",
      kind: "concept",
      objectives: [
        "Explain why a comparison like temps > 26 produces a boolean ARRAY of the same shape",
        "Index with a mask and predict the result: 1-D, in reading order, regardless of the source's dimensions",
        "Combine masks with & (and), | (or), ~ (not) — with parentheses — and explain why Python's and/or raise",
        "Assign through masks (a[a > 100] = 100) and count hits with np.count_nonzero",
        "Use np.where(condition, x, y) as the build-a-new-array fork, and state the performance cost masks carry",
      ],
      why: "'Which readings are above the safety limit?' is the question data work actually asks — and in NumPy you answer it by literally writing the question as an expression. Boolean indexing turns conditions into selections: the comparison builds a mask, the mask picks the matches. It is the idiom behind data cleaning (clipping spikes), filtering (extracting valid rows), flagging (counting violations), and np.where — the fork-in-the-road function that powers feature engineering. Two rules make or break it in practice: compound questions use & | ~ with mandatory parentheses (using and/or crashes with NumPy's most famous error message), and every mask ALLOCATES — same-shape bool arrays plus a copy of every selected value. This lesson makes both rules concrete and verified.",
      blocks: [
        {
          kind: "text",
          text: "Slicing says *where*; boolean indexing says *what*. You write a question — `temps > 26` — and NumPy evaluates it for every element at once, producing an array of **True/False answers with the same shape as the data**. That answer array is called a **mask**, and putting it inside the brackets selects exactly the elements that answered True. You have been using this grammar since school: 'the days where the temperature exceeded 26' is a where-clause, and NumPy lets you write where-clauses as code.",
        },
        {
          kind: "heading",
          text: "Comparisons produce boolean arrays",
        },
        {
          kind: "code",
          title: "Ask the question, get the answers",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

mask = temps > 26
print(mask)
print("dtype:", mask.dtype, "shape:", mask.shape, "same as temps:", mask.shape == temps.shape)
`,
          output: "AUTOFILL",
          outputNote: "Every element answered the question individually: 28, 30, 92, 95 and 27 said True; the other seven said False. dtype is bool.",
          explain: [
            "`temps > 26` ran the comparison on all twelve elements at once — vectorized, like the arithmetic from Part A.",
            "The result has temps' exact shape (3, 4) and dtype bool: an array of answers, one per element, in position.",
            "Five cells read True in this data — count them in the printout; they are about to be selected.",
          ],
        },
        {
          kind: "heading",
          text: "Indexing WITH a mask: the matches, 1-D, in reading order",
        },
        {
          kind: "code",
          title: "Put the question inside the brackets",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

mask = temps > 26
sel = temps[mask]

print("values over 26:", sel)
print("shape:", sel.shape, "ndim:", sel.ndim)
print("is a copy, not a view:", not np.shares_memory(temps, sel))
`,
          output: "AUTOFILL",
          outputNote: "The five matches, in reading order (row by row, left to right within each row) — as a 1-D array no matter how many dimensions temps had.",
          explain: [
            "`temps[mask]` gathered 28, 30, 92, 95, 27 — every element whose mask cell said True, visited in reading order.",
            "The result is 1-D *because* the matches have no grid structure to preserve: they are scattered. Contrast slicing (result shape follows the data) with fancy indexing, whose result shape follows the INDEX (Lesson d-05).",
            "`shares_memory` says False: boolean selection always COPIES the picked values into a fresh block (the decision table from d-03).",
          ],
        },
        {
          kind: "heading",
          text: "Compound questions: & | ~ (and never and/or)",
        },
        {
          kind: "text",
          text: "Real questions have compound conditions: 'above 20 AND below 26', 'freezing OR boiling'. NumPy's operators are **`&` (and), `|` (or), `~` (not)**, applied element-wise to masks — and the parentheses around each comparison are **mandatory**, because `&` binds more tightly than `>` and `<`. Python's own `and`/`or`/`not` cannot work here at all, and the block after next shows you the exact crash.",
        },
        {
          kind: "code",
          title: "AND, OR, NOT — element-wise, parenthesized",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

mild = (temps > 20) & (temps < 26)      # both ends, parentheses required
print("mild values:", temps[mild])

hot = temps > 26
cold = temps < 20
print("hot OR cold count:", np.count_nonzero(hot | cold))
print("NOT hot count    :", np.count_nonzero(~hot))
`,
          output: "AUTOFILL",
          outputNote: "mild caught 21, 25, 24 and 22 — above 20 AND below 26. The OR mask counted hot and cold together; ~hot flipped every answer.",
          explain: [
            "`(temps > 20) & (temps < 26)` — each comparison built a mask first, then & kept the cells where BOTH said True.",
            "`hot | cold` kept cells where either said True; `~hot` flipped every True to False and vice versa.",
            "Strip the parentheses and `temps > 20 & temps < 26` parses as `temps > (20 & temps) < 26` — a chained comparison that tries to treat an array as a single boolean, and crashes exactly like `and` does.",
          ],
        },
        {
          kind: "code",
          title: "Why and/or crash on arrays",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

both = temps > 20 and temps < 26    # Python's 'and' needs ONE truth value
print(both)
`,
          expectError: "ValueError: The truth value of an array with more than one element is ambiguous. Use a.any() or a.all()",
          outputNote: "NumPy's most famous error. 'and' wants to know if its left side is truthy — but which truth? Twelve answers exist, so NumPy refuses to guess.",
          explain: [
            "Python's `and` evaluates `bool(left_side)` — one True or False. An array of twelve answers has no single truth value.",
            "NumPy deliberately raises instead of guessing (older array libraries guessed 'any' or 'all' — both wrong half the time).",
            "The element-wise operators are the fix: `&` when you mean 'both masks True HERE', `.any()` / `.all()` when you genuinely want to collapse an array to one boolean (their full treatment is Part H).",
          ],
        },
        {
          kind: "heading",
          text: "Assignment through a mask: the clip-by-hand idiom",
        },
        {
          kind: "text",
          text: "Masks do not just READ — `a[mask] = value` writes every selected cell at once. The single most useful instance is the **clip by hand**: cap everything above a limit AT the limit (and its mirror, floor everything below a minimum). One line, no loop, and it reads like the policy it implements. Note the workflow below: work on a `.copy()`, keep the raw data raw — Lesson d-03's firewall applied for real.",
        },
        {
          kind: "code",
          title: "Capping the spikes at 26",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

clean = temps.copy()             # Lesson d-03's firewall: raw stays raw
clean[clean > 26] = 26           # the clip-by-hand idiom

print("clean:")
print(clean)
print("spiked readings that got capped:", np.count_nonzero(temps > 26))
print("none survive above 26           :", np.count_nonzero(clean > 26))
`,
          output: "AUTOFILL",
          outputNote: "Five cells were capped (28, 30, 92, 95, 27 — counted on the RAW data before editing), and afterwards zero cells exceed 26.",
          explain: [
            "`clean[clean > 26] = 26` — the mask selected five cells; the scalar 26 was written into exactly those cells, through the copy (so temps is untouched).",
            "`np.count_nonzero(temps > 26)` counted 5 hits BEFORE editing — always count on the raw side when you want the true incident total.",
            "After the clip, counting on clean gives 0: the policy held. (NumPy also ships np.clip(a, lo, hi) for exactly this — Part F gives it its card.)",
          ],
        },
        {
          kind: "heading",
          text: "Counting answers: np.count_nonzero",
        },
        {
          kind: "code",
          title: "Three ways to count, one clear favorite",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

hot = temps > 26
print("np.count_nonzero(hot):", np.count_nonzero(hot))   # counts the True cells
print("hot.sum()             :", hot.sum())              # True is 1, False is 0
print("np.count_nonzero(temps):", np.count_nonzero(temps))  # no mask: counts non-zero VALUES
`,
          output: "AUTOFILL",
          outputNote: "On a bool mask, count_nonzero and .sum() agree (True acts as 1). Without a mask, count_nonzero counts non-zero values — here all twelve temperatures are non-zero.",
          explain: [
            "`np.count_nonzero(mask)` reads as what it does and is the idiomatic count — for booleans, non-zero IS True.",
            "`mask.sum()` exploits the fact that bool arrays add as 1s and 0s — a trick you will see everywhere in other people's code.",
            "On the raw data (no mask), count_nonzero counts non-zero VALUES: all 12 temperatures are non-zero, so it says 12. Same function, different question.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.count_nonzero",
          purpose: "Count how many elements are non-zero — which, on a boolean mask, means how many cells answered True.",
          signature: "np.count_nonzero(a, axis=None, *, keepdims=False)",
          purposeDetail:
            "Once you start asking questions of arrays, the immediate follow-up is always 'how many?'. count_nonzero is the dedicated answer: it walks the array (or one axis of it) and counts truthy elements — and because boolean masks store True as 1, it is THE way to count mask hits. It is also faster and clearer than (a > x).sum(), and unlike len(a[a > x]) it never allocates the selected values just to count them.",
          params: [
            {
              name: "a",
              type: "array_like",
              required: true,
              description: "The array to count in. Non-boolean arrays count non-zero values; boolean arrays count True.",
              example: "mask",
            },
            {
              name: "axis",
              type: "int or tuple of int or None",
              required: false,
              description: "Count along one axis (or several) instead of the whole array: axis=0 counts per column, axis=1 per row. None (default) counts everything.",
              example: "axis=1",
            },
            {
              name: "keepdims",
              type: "bool",
              required: false,
              description: "Keep the reduced axes as length-1 dimensions so the result still broadcasts against the input (same idea as reductions, Part H).",
              example: "keepdims=True",
            },
          ],
          returns: {
            type: "int or ndarray of int",
            description: "The total count (axis=None) or an array of per-axis-slice counts with the counted axes removed.",
          },
          example: `import numpy as np

data = np.array([[0, 1, 2],
                 [0, 0, 3]])

print("non-zero values overall:", np.count_nonzero(data))
print("non-zero per row       :", np.count_nonzero(data, axis=1))
print("non-zero per column    :", np.count_nonzero(data, axis=0))

mask = np.array([True, False, True, True])
print("True cells in mask     :", np.count_nonzero(mask))
`,
          exampleOutput: "AUTOFILL",
          commonMistakes: [
            {
              mistake: "Using len(a[mask]) to count matches.",
              why: "It gives the right number but builds the full selected COPY first — for a 100M-element array that is a real allocation just to throw it away.",
              fix: "Count the mask directly: np.count_nonzero(mask). Same number, no gather.",
            },
            {
              mistake: "Expecting count_nonzero to count only 'positive' values.",
              why: "It counts NON-ZERO — and -3 is non-zero. Negative values count too.",
              fix: "Count a specific range by counting its mask: np.count_nonzero((a > lo) & (a < hi)).",
            },
            {
              mistake: "Passing a comparison where you meant to count values, and misreading the result.",
              why: "count_nonzero(a > 5) counts the ANSWERS (True cells), while count_nonzero(a) counts non-zero VALUES. Two different questions, one function.",
              fix: "Say the question out loud: 'how many elements exceed 5' needs the mask form; 'how many elements are set' needs the plain form.",
            },
          ],
          related: [
            { name: "np.where", relation: "Not just 'how many' but 'WHERE': the one-argument form returns the indexes of the True cells (previewed below)." },
            { name: "ndarray.sum", relation: "mask.sum() gives the same count via 1s-and-0s addition — the classic trick, slightly less literal than count_nonzero." },
            { name: "np.any / np.all", relation: "Collapse a mask to a single boolean ('at least one True' / 'all True') — Part H's aggregations." },
            { name: "np.flatnonzero", relation: "The positions (indexes) of the non-zero cells as a 1-D array — Lesson d-06 previews it." },
          ],
          applications: [
            "Data quality reports: how many readings exceeded the limit, per sensor (axis=1) and overall",
            "Assertion gates: if np.count_nonzero(spikes) != expected: fail loudly before the pipeline continues",
            "Coverage checks: what fraction of a mask is True — count_nonzero(mask) / mask.size",
          ],
          notes:
            "count_nonzero predates booleans being a first-class dtype and predates .sum() tricks being obvious; it stuck because it names its intent. Prefer it when readability matters more than the last nanosecond.",
        },
        {
          kind: "heading",
          text: "np.where: the bridge from questions to arrays",
        },
        {
          kind: "text",
          text: "Masks select; **np.where builds**. Its two-argument lookup form, `np.where(condition, x, y)`, walks the condition cell by cell and answers: 'x where True, y where False'. Same clip, but producing a NEW array instead of editing one — which is often what you want (original preserved, no copy needed first). Its full treatment — including the one-argument form that returns WHERE the matches are — lands in Part E with searching; here is the card, because it is the natural next move after masks:",
        },
        {
          kind: "code",
          title: "The same clip, built instead of edited",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

capped = np.where(temps > 26, 26, temps)
print("capped:")
print(capped)

labels = np.where(temps > 26, "spike", "ok")
print("labels:", labels, sep="\\n")

# The one-argument form: WHERE are the spikes? (indexes -- Part E's full story)
print("spike locations:", np.where(temps > 26))
`,
          output: "AUTOFILL",
          outputNote: "np.where produced the same capped values as the mask-assignment version — without touching temps. The label line shows it forking between any two values, and the last print is a taste of the index form.",
          explain: [
            "`np.where(temps > 26, 26, temps)` — cell by cell: 26 where the mask is True, the original temperature where False. temps itself never changed.",
            "`np.where(temps > 26, \"spike\", \"ok\")` — the two branches can be any broadcastable values; here it builds a label grid. (Cross-axis types are Part B's rules.)",
            "`np.where(temps > 26)` with ONE argument returns a tuple of index arrays — the coordinates of every True cell, in reading order. Part E turns that into a searching toolkit.",
          ],
        },
        {
          kind: "functionDoc",
          name: "np.where",
          purpose: "Build a new array that forks cell by cell: x's value where the condition is True, y's value where it is False.",
          signature: "np.where(condition, [x, y], /)",
          purposeDetail:
            "`np.where` is the array version of a conditional expression — 'x if condition else y' evaluated for every element at once. It is how you repair data without loops (cap spikes), remap categories (flag every outlier), and blend two arrays by a rule (take yesterday's values only where today's are invalid). Its one-argument form answers a different question — 'at which indexes is the condition True?' — and that searching form gets its full treatment in Part E; this card covers the bridging three-argument form you need today.",
          params: [
            {
              name: "condition",
              type: "array_like of bool",
              required: true,
              description: "The fork: a boolean array (or anything that becomes one). Where True the result takes x, where False it takes y.",
              example: "temps > 26",
            },
            {
              name: "x",
              type: "array_like",
              required: false,
              description: "Values used where the condition is True. Scalars, arrays, or mixtures — they broadcast against the condition's shape.",
              example: "26",
            },
            {
              name: "y",
              type: "array_like",
              required: false,
              description: "Values used where the condition is False. Same broadcasting rules as x.",
              example: "temps",
            },
          ],
          returns: {
            type: "ndarray",
            description: "With x and y: a new array shaped like the broadcast combination of all three inputs. With only the condition: a TUPLE of index arrays locating the True cells.",
          },
          example: `import numpy as np

temps = np.array([21, 27, 25, 30, 19])

capped = np.where(temps > 25, 25, temps)
print("capped:", capped)

labels = np.where(temps > 25, "hot", "ok")
print("labels:", labels)

# One-argument form (Part E's searching story): WHERE are they?
print("positions of the hot ones:", np.where(temps > 25))
`,
          exampleOutput: "AUTOFILL",
          commonMistakes: [
            {
              mistake: "Writing np.where(a > 5) and expecting the VALUES above 5.",
              why: "With one argument np.where returns INDEXES (a tuple of arrays), not values. The values are one step away: a[np.where(a > 5)] — or simply a[a > 5].",
              fix: "Want values? Use the mask directly: a[a > 5]. Want positions? That is exactly what the one-argument form is for.",
            },
            {
              mistake: "Expecting np.where to edit x or y in place.",
              why: "It BUILDS a new array from the two branches; its inputs are only read. (Contrast with mask assignment a[a > 5] = 0, which edits in place.)",
              fix: "Choose by intent: assign through the mask to edit the original, np.where to produce a fresh result while keeping the source intact.",
            },
            {
              mistake: "Passing the condition without parentheses when it is compound.",
              why: "np.where(temps > 20 & temps < 26, ...) mis-parses exactly like bare masks — & binds tighter than comparisons, and you get the ambiguous-truth crash.",
              fix: "Parenthesize every comparison: np.where((temps > 20) & (temps < 26), ...).",
            },
          ],
          related: [
            { name: "boolean mask assignment", relation: "The in-place sibling: a[mask] = value edits the original; np.where builds a new array and leaves it alone." },
            { name: "np.select", relation: "The multi-way fork — more than two branches, first match wins (Lesson d-06)." },
            { name: "np.nonzero", relation: "What the one-argument where returns: the indexes of the True cells. Part E expands both." },
            { name: "np.clip", relation: "The dedicated cap-both-ends function for the most common where-trick (Part F)." },
          ],
          applications: [
            "Cleaning without mutating: capped = np.where(raw > limit, limit, raw)",
            "Flagging and labeling: status = np.where(errors > 0, 'FAIL', 'PASS')",
            "Blending sources: merged = np.where(np.isnan(today), fallback, today) — NaN handling is Part J's turf",
          ],
          notes:
            "The three arrays (condition, x, y) broadcast against each other (rules in Part G), so scalars and columns mix freely. When both branches are scalars, the result's dtype comes from combining them — the same promotion rules as np.array from Part B.",
        },
        {
          kind: "heading",
          text: "What masks cost: they allocate",
        },
        {
          kind: "text",
          text: "Every comparison builds a same-shape boolean array, and every selection copies the picked values. On a 3x4 grid that is nothing; on a 100-million-element array the mask alone is a real allocation (one byte per element), and chained questions allocate one mask per comparison. Verify the per-element cost yourself:",
        },
        {
          kind: "code",
          title: "The price of a question, measured in bytes",
          code: `import numpy as np

print("one bool is", np.dtype(bool).itemsize, "byte")

big = np.zeros(1_000_000)            # a million float64 values
mask = big > 0.5                     # the question allocates...
print("mask for a million floats:", mask.nbytes, "bytes")
print("picked values (none here):", big[mask].size, "elements")
`,
          output: "AUTOFILL",
          outputNote: "One byte per element: the mask for a million floats is exactly one million bytes — a megabyte per question, per axis, per comparison in a chain.",
          explain: [
            "`np.dtype(bool).itemsize` is 1: True/False fit in a single byte each.",
            "The mask for a 1,000,000-element array is 1,000,000 bytes — allocated fresh for EVERY question, released when the name goes away.",
            "The selection `big[mask]` then allocates AGAIN, sized to the number of matches. None matched here (all zeros), so the copy is empty — the mask was still paid for.",
          ],
        },
        {
          kind: "arrayViz",
          title: "The mask explorer — questions as selections",
          mode: "slice",
          name: "t",
          caption:
            "The 3x4 temperature grid from this lesson. Each chip below is a question; the lit cells are the elements it selects, in reading order. Walk them in order and predict each result before clicking: over the limit, under the floor, inside a band, NOT over the limit, and divisibility by 2.",
          data: [
            [21, 19, 25, 28],
            [30, 18, 92, 24],
            [22, 95, 20, 27],
          ],
          selections: [
            {
              expr: "t[t > 26]",
              cells: [[0, 3], [1, 0], [1, 2], [2, 1], [2, 3]],
              note: "The five spikes: 28, 30, 92, 95, 27 — gathered 1-D in reading order.",
            },
            {
              expr: "t[t < 20]",
              cells: [[0, 1], [1, 1]],
              note: "Below 20: 19 and 18. A mask can select any count — here just two cells.",
            },
            {
              expr: "t[(t >= 20) & (t < 25)]",
              cells: [[0, 0], [1, 3], [2, 0], [2, 2]],
              note: "Compound question with &: both comparisons true in the same cell — 21, 24, 22, 20.",
            },
            {
              expr: "t[~(t > 26)]",
              cells: [[0, 0], [0, 1], [0, 2], [1, 1], [1, 3], [2, 0], [2, 2]],
              note: "~ flips every answer: the seven cells that are NOT over 26.",
            },
            {
              expr: "t[t % 2 == 0]",
              cells: [[0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 0], [2, 2]],
              note: "Masks can come from any element-wise computation, not just >: here t % 2 == 0 picks the even values.",
            },
          ],
        },
        {
          kind: "tryIt",
          title: "Run a small cleaning policy",
          task: "Run this, then: (1) change the cap from 26 to 24 and predict the new count of capped cells before rerunning; (2) add a floor: clean[clean < 20] = 20, and print the final min and max; (3) build the same result WITHOUT editing, using np.where.",
          code: `import numpy as np

temps = np.array([[21, 19, 25, 28],
                  [30, 18, 92, 24],
                  [22, 95, 20, 27]])

hot = temps > 26
print("hot readings:", temps[hot])
print("how many:", np.count_nonzero(hot))

clean = temps.copy()          # firewall: raw stays raw
clean[hot] = 26               # cap the spikes
print("after capping at 26:")
print(clean)
`,
          hint: "With a cap of 24, count the raw cells above 24 (not above 26): 28, 30, 92, 24? no, 95 and 27 — count carefully on the RAW side. For np.where: capped = np.where(temps > 26, 26, temps).",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One breath summary",
          text: "Comparisons build same-shape boolean masks; mask-in-brackets gathers the True cells as a 1-D copy in reading order; compound questions use & | ~ with parentheses (and/or crash); mask assignment is the clip idiom; np.where builds a forked array instead of editing; and every question allocates a byte per element.",
        },
      ],
      terms: [
        { term: "Boolean mask", definition: "A bool array with the same shape as the data, holding one True/False answer per element; placed inside brackets, it selects the True cells." },
        { term: "Compound mask", definition: "A mask built by combining masks element-wise with & (and), | (or) or ~ (not) — each comparison parenthesized." },
        { term: "Reading order", definition: "Row-major visit order (left to right, top to bottom): the order mask selection gathers matches, and the order fancy indexes visit." },
        { term: "Clip-by-hand idiom", definition: "Capping values with mask assignment — a[a > limit] = limit — and its mirror a[a < floor] = floor." },
        { term: "The ambiguous-truth error", definition: "ValueError raised when Python's and/or/not (or a chained comparison) needs one truth value from an array with several: 'The truth value of an array with more than one element is ambiguous.'" },
      ],
      mistakes: [
        {
          mistake: "Combining mask conditions with and / or instead of & / |.",
          why: "Python's and evaluates bool(array) — impossible for a multi-element array, so NumPy raises its famous ValueError about ambiguous truth (verified in this lesson).",
          fix: "Use the element-wise & | ~ and parenthesize every comparison: (t > 20) & (t < 26).",
        },
        {
          mistake: "Dropping the parentheses: temps > 20 & temps < 26.",
          why: "& binds tighter than comparisons, so Python groups it as temps > (20 & temps) < 26 — a chained comparison needing one truth value, crashing with the same ambiguous-truth error.",
          fix: "Parenthesize each comparison as you write it. The brackets are not style; they change the parse.",
        },
        {
          mistake: "Expecting mask selection to return a 2-D region shaped like the data.",
          why: "The True cells can be scattered anywhere — there is no grid to preserve, so the result is always 1-D in reading order (verified: shape (5,) from a 3x4 source).",
          fix: "If you need per-row structure, count per row (np.count_nonzero(mask, axis=1)) or reach for Part E's argwhere toolset.",
        },
        {
          mistake: "Editing the original while 'just exploring', via mask assignment.",
          why: "a[a > 100] = 100 writes through the mask INTO a — powerful when intended, corruption when not. This is d-03's view lesson wearing a mask.",
          fix: "Assign into a .copy() when the raw data must survive; produce a fresh result with np.where when you never want to edit at all.",
        },
      ],
      takeaways: [
        "A comparison is a vectorized question: temps > 26 returns a same-shape bool array with one answer per element.",
        "Mask selection gathers the True cells as a 1-D COPY, in reading order — no matter the source's dimensions (shape (5,) from a 3x4 grid here).",
        "Compound questions: & | ~ element-wise, every comparison parenthesized; and/or raise 'The truth value of an array ... is ambiguous' — NumPy's most famous error.",
        "Mask assignment is policy as code: clean[clean > 26] = 26 caps five cells in one line; count on the raw side first with np.count_nonzero.",
        "np.where(condition, x, y) builds the forked array instead of editing it — and every mask allocates: one byte per element per question, plus a copy of whatever is selected.",
      ],
      quiz: [
        {
          id: "d-04-q1",
          prompt: "`t` is a 3x4 array. What is the shape of `t[t > 26]` when exactly five cells exceed 26?",
          options: [
            { text: "(5,) — the matches, 1-D, in reading order", correct: true, feedback: "Right: scattered matches have no grid shape to keep, so mask results are always 1-D regardless of the source's dimensions." },
            { text: "(3, 4) — a same-shape grid with gaps removed", correct: false, feedback: "The mask's shape is (3, 4), but the SELECTED result is not — it is the flat list of matches." },
            { text: "(1, 5) — a row of the five matches", correct: false, feedback: "Close in spirit, wrong in shape: mask selection never invents a 2-D wrapper; it returns a flat 1-D array." },
            { text: "It depends on where in the grid the five cells sit", correct: false, feedback: "Position never matters — reading order (row by row) fixes the output order; the count fixes the length." },
          ],
          explanation: "Mask results are 1-D in reading order: five matches, shape (5,).",
        },
        {
          id: "d-04-q2",
          prompt: "Why do the parentheses in `(t > 20) & (t < 26)` matter?",
          options: [
            { text: "& binds more tightly than comparisons, so without them Python mis-groups the expression into a chained comparison that crashes", correct: true, feedback: "Exactly: t > 20 & t < 26 parses as t > (20 & t) < 26, which needs one truth value from an array — the ambiguous-truth ValueError." },
            { text: "They are purely stylistic; NumPy re-parses either way", correct: false, feedback: "Nothing re-parses anything: Python's precedence rules are fixed, and & beats > in them." },
            { text: "Parentheses convert the masks to dtype bool", correct: false, feedback: "The comparisons already return bool arrays — parentheses change grouping, not types." },
            { text: "They make the masks copy instead of view", correct: false, feedback: "Comparisons always produce fresh bool arrays; views never enter this picture." },
          ],
          explanation: "Parentheses force the comparisons to complete before & combines them — without them, precedence hands you the ambiguous-truth crash.",
        },
        {
          id: "d-04-q3",
          prompt: "What does `clean[clean > 100] = 100` do to `clean`?",
          options: [
            { text: "Replaces every value above 100 with exactly 100, in place — the clip idiom", correct: true, feedback: "Correct: the mask selects the over-limit cells, the scalar 100 is written into each of them, shape and dtype unchanged." },
            { text: "Returns a new array with the cap applied, leaving clean untouched", correct: false, feedback: "That is np.where(clean > 100, 100, clean). Assignment through a mask edits in place." },
            { text: "Deletes the values above 100, shortening the array", correct: false, feedback: "Arrays never change shape by assignment — values are replaced, never removed." },
            { text: "Raises an error: you cannot assign a scalar through a boolean mask", correct: false, feedback: "You can — the scalar broadcasts to every selected cell. That is the whole point of the idiom." },
          ],
          explanation: "Mask assignment writes the selected cells in place: every value above 100 becomes 100, everything else untouched.",
        },
      ],
    },

    // __TAIL__
  ],

  // ------------------------------------------------------------------
  // Part D exercises
  // ------------------------------------------------------------------
  exercises: [],

  // ------------------------------------------------------------------
  // Part D assessment (8 questions, 80% to pass)
  // ------------------------------------------------------------------
  assessment: [],

  // ------------------------------------------------------------------
  // Part D mini project
  // ------------------------------------------------------------------
  project: {
    title: "PLACEHOLDER",
    brief: "PLACEHOLDER",
    requirements: [],
    steps: [],
    starter: "import numpy as np\n",
    concepts: [],
  },
};
