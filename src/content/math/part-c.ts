/**
 * PART C — LINEAR ALGEBRA: The Geometry of Data
 *
 * Twelve lessons: vectors as arrows and data rows, the operations on them,
 * the dot product as an agreement meter, matrices as grids with a job,
 * matrix multiplication as composed transformations. The language machine
 * learning is actually written in.
 *
 * Authoring rules (mirrored in scripts/verify-math-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: pinned chains + the part spine, nothing invented.
 */
import type { MathPart } from "@/lib/mathcourse/types";
import { numberline, barModel, coordFigure, flowDiagram } from "@/lib/mathcourse/svgfig";

export const partC: MathPart = {
  letter: "C",
  title: "Linear Algebra: The Geometry of Data",
  tagline: "Vectors and matrices, seen as arrows and space-bending maps",
  description:
    "Linear algebra is the working language of machine learning: under the marketing, every model you will ever meet is " +
    "vectors and matrices. In this part a vector stops being an intimidating arrow and becomes something you already own — " +
    "a row of data, a list of ratings, a customer profile — and a matrix becomes that same idea stacked into a grid that can " +
    "store a dataset or bend space. You will learn to add, scale and multiply these objects, to measure agreement with dot " +
    "products (the mathematics inside recommender systems and embeddings), and to read matrix multiplication as machines " +
    "chained one after another.",
  outcomes: [
    "Read any vector as both an arrow and a data row — and switch between the two costumes at will",
    "Add, subtract and scale vectors, and read linear combinations as recipes of journeys",
    "Use the dot product as an agreement meter, and cosine similarity as the formula behind recommenders",
    "Store datasets in matrices, add and scale them entry-wise, and multiply them as composed transformations",
    "Apply the shape rule (m×n)·(n×p) = m×p and respect the order of multiplication",
  ],
  lessons: [
    // =========================================================================
    // c-01 — SCALARS AND VECTORS
    // =========================================================================
    {
      slug: "c-01",
      title: "Scalars and Vectors: One Number vs a List With Direction",
      minutes: 35,
      summary:
        "The difference between one number and a list with direction — and why machine learning treats every customer, word and image as the second kind of thing.",
      objectives: [
        "Tell a scalar from a vector: one dial versus a list of dials in an agreed order",
        "Read a vector both ways — as an arrow on a grid and as a row of data — and translate between the costumes",
        "Find a vector's dimension and name its entries v₁, v₂, …",
        "Compute a vector's length from its list alone with Pythagoras: square, add, take the root",
      ],
      prerequisites: ["b-09"],

      analogy: {
        scene:
          "You are texting a friend to your picnic spot in a planned city. 'Third bench past the fountain' would not survive your friend's sense of direction, so you send what always works: 3 blocks east, then 2 blocks north. Two numbers, and the order carries the meaning — swap them and your friend ends up two blocks east and three north, standing in front of the wrong café entirely. That evening your friend texts back about the weather for the next picnic: one number, 17, and the story is complete.",
        bridge:
          "Some questions are answered by a single number; others need a short list whose slots have agreed meanings. That list is today's object — the vector — and the whole rest of this course is built out of it.",
      },

      intuition: [
        "Some questions have exactly one dial. How warm is it? 17 degrees. How much does the flat white cost? 3 euros. How many people visited the site today? 40,213. One number, placed on the ruler you rebuilt in Part A, and the answer is finished. Nothing about it needs a second slot, and nothing would improve if you added one.",
        "Other questions need several numbers at once — and this is the crucial part — those numbers only mean anything because their slots were agreed in advance. '3 east, 2 north' works because east always comes first. '2 east, 3 north' with the slots swapped is a different place entirely. The same trick pins down a customer with three agreed slots: age first, monthly spend second, shop visits third. The three-number row age 34, spend 120, visits 6 is one whole person, captured in one object.",
        "There is a second costume hanging next to the list: draw it. Stand at one fixed starting point, treat the first number as 'walk that far sideways' and the second as 'walk that far up', and your pencil lands on an arrow you could point at on a map. List and arrow are the same object wearing different clothes — the list is what you store and type; the arrow is what you draw and see. Machine learning keeps everything in lists and reasons about it in arrows, so swapping costumes freely is the single most useful habit this part of the course will build.",
      ],

      terminology: [
        {
          term: "Scalar",
          plain: "One number that answers the question on its own — a temperature, a price, a count.",
          formal: "A single real number, as opposed to a list of them; a quantity with size and no direction.",
        },
        {
          term: "Vector",
          symbol: "v = (v₁, v₂)",
          plain: "A list of numbers whose slots have agreed meanings; also drawable as an arrow.",
          formal: "An ordered list of numbers; geometrically, a step with a direction and a length in the plane or in higher-dimensional space.",
        },
        {
          term: "Component",
          symbol: "vᵢ",
          plain: "One slot of the list — the second number of the pair is the second component.",
          formal: "The i-th number of a vector, counted from the left (or from the top); the value sitting in slot i.",
        },
        {
          term: "Dimension",
          symbol: "ℝⁿ",
          plain: "How many slots the list has — how many dials you need to pin the object down.",
          formal: "The number of components of a vector; a vector with n components lives in n-dimensional space ℝⁿ.",
        },
        {
          term: "Origin",
          plain: "The fixed starting point every arrow is drawn from.",
          formal: "The point (0, 0) — the shared tail of position arrows and the zero of the grid.",
        },
        {
          term: "Length",
          symbol: "‖v‖",
          plain: "How far the arrow reaches from its start, computed from the list itself.",
          formal: "‖v‖ = √(v₁² + v₂² + …): the square root of the sum of squared components (Pythagoras; the full family of rulers arrives in lesson c-12).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "vector-board",
          title: "Drag the arrows — every arrow is a list",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -1,
              xMax: 6,
              yMin: -1,
              yMax: 5,
              segments: [
                { x1: 0, y1: 0, x2: 4, y2: 2, color: "#7c3aed", label: "u = (4, 2)" },
                { x1: 0, y1: 0, x2: 1, y2: 3, color: "#0ea5e9", label: "v = (1, 3)" },
              ],
            }),
            caption:
              "Two vectors, both costumes at once: each arrow is drawn from the origin, and each arrow IS its list — u is exactly '4 right, 2 up', v is '1 right, 3 up'.",
            alt:
              "A coordinate grid from minus one to six horizontally and minus one to five vertically, with a violet arrow from the origin to the point four comma two, and a sky-blue arrow from the origin to one comma three.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: the list decides the arrow's reach",
        intro:
          "An arrow's length never has to be measured with a ruler — the list alone settles it, using the oldest theorem in geometry plus the square root from Part A.",
        steps: [
          {
            do: "Write the arrow's list as two walks: x slots sideways, then y slots up.",
            math: "arrow = (x, y)   →   walk x sideways, then y up",
          },
          {
            do: "The two walks and the arrow enclose a right-angled triangle: the arrow is the long side, the walks are the legs.",
            math: "legs x and y meet at a right angle; the arrow is the long side",
            why: "Sideways and up are perpendicular directions, so the corner between the two legs is a 90° corner.",
          },
          {
            do: "Apply Pythagoras: the long side squared equals the two leg squares added.",
            math: "‖v‖² = x² + y²",
          },
          {
            do: "Undo the square with a square root.",
            math: "‖v‖ = √(x² + y²)",
            why: "Squaring then square-rooting cancels out; lengths are never negative, so the root is the honest inverse.",
          },
          {
            do: "Check it on the famous 3-4-5 triangle.",
            math: "‖(3, 4)‖ = √(3² + 4²) = √(9 + 16) = √25 = 5",
          },
          {
            do: "In three slots the same story holds: three legs at right angles, squared and added.",
            math: "‖(x, y, z)‖ = √(x² + y² + z²)",
          },
        ],
        result: "‖v‖ = √(v₁² + v₂² + …) — square every entry, add, take the root. The list decides its own arrow's reach.",
      },

      examples: [
        {
          title: "Example 1 — The drone's straight-line distance",
          problem:
            "A delivery drone flies 6 km east, then 8 km north, and lands. How far is it from its start, measured as the crow flies?",
          steps: [
            { do: "The flight is a vector: 6 east, 8 north.", math: "v = (6, 8)" },
            { do: "Square both entries.", math: "6² + 8² = 36 + 64 = 100" },
            { do: "Take the square root.", math: "‖v‖ = √100 = 10" },
          ],
          answer:
            "10 km from the start — flying straight saves 4 km against the 14 km of grid walking (6 + 8), which is exactly why the arrow's reach and the entries' sum are different numbers.",
          check: {
            code: "import math\nprint(math.hypot(6, 8))",
            output: "10.0",
            note: "math.hypot(a, b) is Python's built-in √(a² + b²) — the two-slot length recipe, ready-made.",
          },
        },
        {
          title: "Example 2 — How long is a customer?",
          problem:
            "A shop stores one customer as the three-slot list (29, 140, 4): age 29, monthly spend 140 euros, 4 visits this month. Compute the length of this profile vector, and say which entry dominates it.",
          steps: [
            { do: "Square every entry — the squares keep the units' scale but drop the signs.", math: "29² = 841,   140² = 19,600,   4² = 16" },
            { do: "Add the squares.", math: "841 + 19,600 + 16 = 20,457" },
            { do: "Take the root.", math: "‖v‖ = √20,457 ≈ 143.0" },
            { do: "Ask what the number mostly measures: 140² dwarfs the other squares.", math: "19,600 / 20,457 ≈ 96% of the sum comes from spend" },
          ],
          answer:
            "‖v‖ ≈ 143.0 — but the length is almost entirely the spend entry, because spend carries the biggest numbers. Raw profile lengths mostly measure whatever column uses the largest units, which is why data workers rescale columns before measuring (a habit you will meet again).",
          check: {
            code: "from math import sqrt\nprofile = [29, 140, 4]\nsq = [x * x for x in profile]\nprint(sq, sum(sq))\nprint(sqrt(sum(sq)))\nprint(140 * 140 / sum(sq))",
            output: "[841, 19600, 16] 20457\n143.02796929272262\n0.9581072493523",
          },
        },
      ],

      programming: {
        intro:
          "Vectors arrive in Python as plain lists — no special tools needed. Here is a whole customer table as a list of row lists, plus the one distinction this lesson keeps making: a count (one number, a scalar) versus an average profile (a list, a vector).",
        code: "customers = [\n    [34, 120, 6],   # each row: age, monthly spend, visits\n    [29, 140, 4],\n    [41, 95, 9],\n    [52, 210, 2],\n]\nn = len(customers)\naverage = [sum(c[i] for c in customers) / n for i in range(3)]\nprint(\"rows:\", len(customers), \"slots per row:\", len(customers[0]))\nfor label, value in [(\"count (a scalar)\", n), (\"average (a vector)\", [round(a, 2) for a in average])]:\n    print(label, \"=\", value)",
        output: "rows: 4 slots per row: 3\ncount (a scalar) = 4\naverage (a vector) = [39.0, 141.25, 5.25]",
        explanation: [
          "len(customers) counts rows — one number, a scalar. len(customers[0]) counts the slots of one row: the dimension of each customer vector.",
          "The average customer is built slot by slot: sum(c[i] for c in customers) walks down column i of the table, adding every row's i-th slot. The result is a list, not a number.",
          "Counting customers answers with 4; describing the typical customer needs all three slots at once. One dial versus a list of dials is the whole lesson, live in two lines of output.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Machine learning does not consume customers, words or songs — it consumes lists of numbers. A recommendation model at a streaming service represents every user as a vector of a few hundred slots and every film as a vector of the same length; a word-embedding model such as Word2Vec represents every word in a vocabulary as a vector of, say, 300 numbers learned from running text. The entire trick behind 'similar meaning' is that similar words end up with similar lists — a statement you can only even make once a word IS a list.",
          "The costume-switching habit is the real skill. A photo is a grid of brightness numbers; a patient is a row of measurements; a song is a list of frequency intensities. Scikit-learn models literally require their input as a feature matrix X: one row per sample, one column per feature — a vector per sample, stacked. When a machine-learning paper says 'embedding', read 'vector': a slot-list with learned meanings, drawable (in principle) as an arrow.",
        ],
        usedBy: [
          "Word2Vec word embeddings",
          "recommender systems (user and item vectors)",
          "scikit-learn feature matrices (n_samples × n_features)",
          "k-nearest neighbours",
        ],
      },

      exercises: [
        {
          id: "c-01-e1",
          tier: "beginner",
          title: "Arrow lengths from lists",
          prompt:
            "Three displacement arrows are stored as the lists a = (3, 4), b = (−5, 12) and c = (8, 15). For each one, compute the arrow's length with the square–add–root recipe, showing the working, and say which arrow reaches furthest. Then verify all three lengths in Python with the exact numbers above.",
          hint: "Square each slot, add the two squares, take the square root. These lists come from the classic right-triangle families, so the roots come out exact.",
          solution: {
            approach:
              "Run the length recipe on each list separately: square both entries, add the squares, take the square root. Then compare the three results to rank the arrows.",
            steps: [
              { do: "List a: square the entries and add.", math: "3² + 4² = 9 + 16 = 25" },
              { do: "Take the root.", math: "‖a‖ = √25 = 5" },
              { do: "List b: the minus sign disappears when squared.", math: "(−5)² + 12² = 25 + 144 = 169   →   ‖b‖ = √169 = 13" },
              { do: "List c: same recipe.", math: "8² + 15² = 64 + 225 = 289   →   ‖c‖ = √289 = 17" },
              { do: "Rank the three reaches.", math: "5 < 13 < 17" },
            ],
            answer:
              "‖a‖ = 5, ‖b‖ = 13, ‖c‖ = 17 — the third arrow reaches furthest. Note how (−5)² = 25: squaring erases the minus, so direction never changes a length.",
            check: {
              code: "from math import sqrt\nfor v in [(3, 4), (-5, 12), (8, 15)]:\n    print(v, \"->\", sqrt(v[0] ** 2 + v[1] ** 2))",
              output: "(3, 4) -> 5.0\n(-5, 12) -> 13.0\n(8, 15) -> 17.0",
            },
          },
        },
        {
          id: "c-01-e2",
          tier: "intermediate",
          title: "The average customer",
          prompt:
            "A shop stores four customers as three-slot lists (age, monthly spend in euros, visits this month): (34, 120, 6), (29, 140, 4), (41, 95, 9), (52, 210, 2). Compute the average customer — the vector whose slots are the per-slot averages — and state its dimension. Then compute each slot's range (largest minus smallest) and say which slot varies most across the four customers.",
          hint: "Build each answer slot separately: gather that column's four numbers, add them, divide by 4.",
          solution: {
            approach:
              "Treat the table column by column: each column is one slot's values across customers. Average each column to build the average customer, then subtract each column's smallest value from its largest for the ranges.",
            steps: [
              { do: "Average the age slot.", math: "(34 + 29 + 41 + 52) / 4 = 156 / 4 = 39.0" },
              { do: "Average the spend slot.", math: "(120 + 140 + 95 + 210) / 4 = 565 / 4 = 141.25" },
              { do: "Average the visits slot.", math: "(6 + 4 + 9 + 2) / 4 = 21 / 4 = 5.25" },
              { do: "State the dimension: three slots.", math: "average customer = (39.0, 141.25, 5.25), dimension 3" },
              { do: "Ranges per slot: biggest minus smallest.", math: "age: 52 − 29 = 23,   spend: 210 − 95 = 115,   visits: 9 − 2 = 7" },
            ],
            answer:
              "The average customer is (39.0, 141.25, 5.25), a 3-dimensional vector. Spend swings the most (range 115 euros, versus 23 years for age and 7 visits) — the shop's customers differ mostly in money, not age.",
            check: {
              code: "customers = [[34, 120, 6], [29, 140, 4], [41, 95, 9], [52, 210, 2]]\nn = len(customers)\navg = [sum(c[i] for c in customers) / n for i in range(3)]\nprint(\"average:\", [round(a, 2) for a in avg])\nranges = [max(c[i] for c in customers) - min(c[i] for c in customers) for i in range(3)]\nprint(\"ranges:\", ranges)",
              output: "average: [39.0, 141.25, 5.25]\nranges: [23, 115, 7]",
            },
          },
        },
        {
          id: "c-01-e3",
          tier: "advanced",
          title: "Scaling a vector scales its length",
          prompt:
            "Take v = (3, 4) and compute the lengths of v, 2·v, 0.5·v and −v. Repeat the doubling check for w = (5, 12). What rule do the numbers suggest? Finish by proving with the algebra of the recipe that ‖k·v‖ = |k|·‖v‖ for any number k — squaring both sides first makes the algebra friendly.",
          hint: "For the proof, write ‖k·v‖² = (k·v₁)² + (k·v₂)² and pull the k² out of both squares before rooting.",
          solution: {
            approach:
              "First compute the scaled lists and their lengths numerically, looking for the pattern in the numbers. Then prove the pattern by squaring: the factor k² comes out of both squared slots, and the square root of k² is |k|, Part A's absolute value.",
            steps: [
              { do: "Original and doubled, numerically.", math: "‖v‖ = 5,   2·v = (6, 8),   ‖2·v‖ = √(36 + 64) = 10 = 2 × 5" },
              { do: "Halved and flipped.", math: "0.5·v = (1.5, 2),   ‖0.5·v‖ = √(2.25 + 4) = 2.5,   −v = (−3, −4),   ‖−v‖ = 5" },
              { do: "Second family to be sure.", math: "‖w‖ = 13,   2·w = (10, 24),   ‖2·w‖ = √(100 + 576) = 26 = 2 × 13" },
              { do: "Square the general length, with the factor inside.", math: "‖k·v‖² = (k·v₁)² + (k·v₂)² = k²·v₁² + k²·v₂² = k²·(v₁² + v₂²)" },
              { do: "Recognise the bracket as the original length squared.", math: "‖k·v‖² = k²·‖v‖²" },
              { do: "Take square roots of both sides; √(k²) = |k|.", math: "‖k·v‖ = |k|·‖v‖" },
            ],
            answer:
              "The lengths are 10 = 2×5, 2.5 = 0.5×5, 5 = |−1|×5 and 26 = 2×13 — every scaled list's length is the original's times |k|. In general ‖k·v‖ = |k|·‖v‖: scaling resizes the reach, and a minus sign (walking backwards) never changes how far the arrow reaches.",
            check: {
              code: "from math import sqrt\nv = (3, 4)\nprint(\"||v||       =\", sqrt(v[0] ** 2 + v[1] ** 2))\nfor k in (2, 0.5, -1):\n    w = (k * v[0], k * v[1])\n    print(f\"||{k} * v||  =\", sqrt(w[0] ** 2 + w[1] ** 2))\nprint(\"||2 * w||   =\", sqrt((10) ** 2 + (24) ** 2))",
              output: "||v||       = 5.0\n||2 * v||  = 10.0\n||0.5 * v||  = 2.5\n||-1 * v||  = 5.0\n||2 * w||   = 26.0",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-01-q1",
          prompt: "Which of these is a vector rather than a scalar?",
          options: [
            "The temperature in Berlin: 21°C",
            "A customer stored as age 34, spend 120, visits 6",
            "The number of site visits today: 6",
            "The day's total revenue: €4,310",
          ],
          correctIndex: 1,
          explanation:
            "A vector is several numbers in agreed slots; a scalar is one number standing alone. The customer row has three slots with assigned meanings (age, spend, visits) — each of the others answers its question with a single value.",
        },
        {
          id: "c-01-q2",
          prompt: "A vector with four components (height, weight, age, income) has dimension:",
          options: ["1", "2", "3", "4"],
          correctIndex: 3,
          explanation:
            "Dimension counts the slots, not the size of the numbers: four agreed slots means the vector lives in four-dimensional space, however small the entries are. Confusing dimension with length is the classic slip — (0.001, 0.002, 0.003, 0.004) is still 4-dimensional.",
        },
        {
          id: "c-01-q3",
          prompt: "How far does the arrow for (5, 12) reach from its start?",
          options: ["17", "13", "7", "√7"],
          correctIndex: 1,
          explanation:
            "Square, add, root: 5² + 12² = 25 + 144 = 169, and √169 = 13. Choosing 17 adds the slots (5 + 12) — that is the walk along the grid edges, not the arrow's direct reach.",
        },
      ],

      misconceptions: [
        {
          myth: "A vector is a fancy physics arrow; data people never need them.",
          why: "School only ever drew vectors as forces pushing cars and planes.",
          reality:
            "A vector is any ordered list with agreed meanings — a customer, a word, a song. The arrow is one costume; the data row is the other, and machine learning lives almost entirely in the second.",
        },
        {
          myth: "The order of the numbers in a vector doesn't matter — it's just a bag of numbers.",
          why: "Shopping lists and sets in daily life are unordered, so 'a list' feels order-free.",
          reality:
            "Slots have assigned meanings: 3 east then 2 north is a different place from 2 east then 3 north. Swap the slots of a customer row and you have invented a 120-year-old who spends €34.",
        },
        {
          myth: "A vector's length is the sum of its entries.",
          why: "In one dimension, 'how big' and 'the number' coincide, and adding feels like accumulating size.",
          reality:
            "Length follows Pythagoras: (3, 4) reaches 5, not 7 — the slots are perpendicular directions, and perpendicular walks do not add directly. Sum the squares instead, then root.",
        },
      ],

      takeaways: [
        "A scalar is one number with one dial; a vector is several numbers whose slots have agreed meanings.",
        "List and arrow are the same object in two costumes — store the list, draw the arrow.",
        "Dimension = number of slots; it says where the vector lives, not how long it is.",
        "The list decides the arrow's reach: square every slot, add, take the root.",
      ],
    },
    // =========================================================================
    // c-02 — VECTOR OPERATIONS
    // =========================================================================
    {
      slug: "c-02",
      title: "Vector Operations: Adding Trips, Scaling Journeys",
      minutes: 35,
      summary:
        "Chaining trips, reversing them and resizing them — vector addition, subtraction and scalar multiplication — plus the recipe idea (linear combinations) that the rest of the course runs on.",
      objectives: [
        "Add vectors head-to-tail and slot by slot, reading the result as one combined trip",
        "Subtract a vector as adding the reversed trip, and read u − v as the gap arrow between tips",
        "Scale vectors by any number, negative included, predicting the effect on direction and reach",
        "Build a linear combination — a weighted recipe of vectors — and interpret its weights",
      ],
      prerequisites: ["c-01"],

      analogy: {
        scene:
          "A bike courier's afternoon is a chain of short hops: depot to the bakery, bakery to the bank, bank to a flat on the fourth floor. Each hop has a direction and a distance, and by evening the courier only cares about what the chain added up to — where the day dumped her relative to where it started. The tracking app never lists the hops back to her; it draws one arrow, depot to last stop. And when a colleague asks the way back from the bank to the depot, the app quietly runs the day in reverse.",
        bridge:
          "Adding vectors is chaining hops: the combined trip is found by stacking each leg's tail onto the previous leg's tip — and the list arithmetic, it turns out, matches the picture exactly.",
      },

      intuition: [
        "Follow the hops in order and keep running totals. Start at the depot; the first hop moves you so far sideways and so far up; the second hop adds its own sideways and up to wherever you already stand. Because sideways adds to sideways and up adds to up, each direction can be totalled separately — the day's arrow is just the hop lists added box by box. Nobody needs to remember the whole route; only the two running totals matter.",
        "Order turns out to be a red herring for the destination. Run the bakery hop before the bank hop or the other way round: the running totals collect the same numbers and land in the same place. (The courier's legs get tired in a different order, but the destination does not care.) And a hop of zero — sitting in the depot for an hour — changes nothing, which is how it should be: doing nothing should never move you.",
        "Undoing a hop means walking it backwards, which in list terms flips both of its numbers — and subtracting a hop from the day is exactly that: add the reversed hop. Repeating a hop twice doubles both of its numbers; taking half a hop halves them; a negative multiple walks a hop backwards, however strange that sounds for a bike. Scaled by five, the day's arrow is what five identical days would add up to, one picture instead of five.",
        "The quiet star of the lesson is the recipe: a bit of this hop plus a bit of that hop. Double the first leg, take a quarter of the second, add — you have built a brand-new trip out of two standard ones, and every destination within reach of your two favourite hops is some weighted blend like this. Once the hops are lists of data instead of bike legs, that blending idea becomes the engine under half of machine learning.",
      ],

      terminology: [
        {
          term: "Vector addition",
          symbol: "u + v",
          plain: "Chaining two trips: stack the second arrow's tail at the first arrow's tip.",
          formal: "u + v = (u₁+v₁, u₂+v₂): the vector whose components are the sums of matching components.",
        },
        {
          term: "Head-to-tail",
          plain: "The drawing rule for chaining: the next arrow starts where the last one ended.",
          formal: "The geometric construction of addition: place v's tail at u's tip; u + v then runs from u's tail to v's tip.",
        },
        {
          term: "Vector subtraction",
          symbol: "u − v",
          plain: "Adding the reversed trip; also the gap arrow from v's tip to u's tip.",
          formal: "u − v = u + (−v) = (u₁−v₁, u₂−v₂); the vector that, added to v, lands you at u.",
        },
        {
          term: "Scalar multiplication",
          symbol: "k·v",
          plain: "Resizing a trip: repeat it, shrink it, or flip it — the whole list scales together.",
          formal: "k·v = (k·v₁, k·v₂); scales the length by |k| and reverses the direction when k < 0.",
        },
        {
          term: "Linear combination",
          symbol: "a·u + b·v",
          plain: "A recipe of journeys: some of this trip plus some of that trip.",
          formal: "A vector a·u + b·v built from fixed vectors u and v with number weights a and b; the set of all such combinations is everything the ingredients can reach.",
        },
        {
          term: "Zero vector",
          symbol: "0",
          plain: "The stay-put trip: every slot zero, and adding it changes nothing.",
          formal: "The vector (0, 0, …, 0), the additive identity: u + 0 = u for every u.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "vector-board",
          title: "Chain and reverse trips (add and subtract modes)",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -1,
              xMax: 7,
              yMin: -1,
              yMax: 7,
              segments: [
                { x1: 0, y1: 0, x2: 4, y2: 2, color: "#7c3aed", label: "u = (4, 2)" },
                { x1: 4, y1: 2, x2: 5, y2: 5, color: "#0ea5e9", label: "v again, tail on u's tip", dashed: true },
                { x1: 0, y1: 0, x2: 5, y2: 5, color: "#059669", label: "u + v = (5, 5)" },
              ],
            }),
            caption:
              "Head-to-tail on paper: hop u from the origin, then hop v starting where u ended — the combined trip (green) is the list u + v = (4+1, 2+3) = (5, 5). Sliding v never changes v: same list, same hop.",
            alt:
              "A coordinate grid showing a violet arrow from the origin to four comma two, a dashed sky-blue arrow from four comma two to five comma five, and a green arrow from the origin straight to five comma five.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: why box-by-box adding is the honest way to chain trips",
        intro:
          "The slot-by-slot rule for adding lists is not a convention someone invented — it is what chaining walks forces, as soon as sideways and up are totalled separately.",
        steps: [
          {
            do: "Name the first trip's list: a sideways, b up.",
            math: "u = (a, b)",
          },
          {
            do: "After walking u you stand at (a, b); the second trip then moves you c more sideways and d more up.",
            math: "position after both = (a + c, b + d)",
            why: "Sideways moves add to sideways moves, up to up — matching slots describe the same direction, so they accumulate together.",
          },
          {
            do: "Read the combined trip as a single list: it is the two lists added slot by slot.",
            math: "u + v = (a + c, b + d)",
          },
          {
            do: "Undoing a trip means adding its opposite — every slot flipped.",
            math: "u − v = u + (−v) = (a − c, b − d)",
          },
          {
            do: "Repeating a trip k times (or a fraction k of it) scales every slot together.",
            math: "k·u = (k·a, k·b)",
          },
          {
            do: "Because walking counts in either order, chaining the trips in either order lands in the same place.",
            math: "u + v = v + u",
            why: "Part A's walking rule for addition, inherited slot by slot.",
          },
        ],
        result: "u + v = (u₁+v₁, u₂+v₂) and k·u = (k·u₁, k·u₂): chaining trips adds lists slot by slot; resizing scales every slot at once.",
      },

      examples: [
        {
          title: "Example 1 — The courier's chain and the way home",
          problem:
            "A courier rides u = (4, 2) (4 km east, 2 km north) to the bakery, then v = (1, 3) to the bank. Where does the day's first leg-pair put her, and what single hop brings her back to the depot?",
          steps: [
            { do: "Chain the hops: add the lists slot by slot.", math: "u + v = (4 + 1, 2 + 3) = (5, 5)" },
            { do: "She now stands 5 east, 5 north of the depot.", math: "position = (5, 5)" },
            { do: "The way home is the reversed trip: flip both slots.", math: "home = −(5, 5) = (−5, −5)" },
            { do: "Check: the full day including the return adds to the stay-put trip.", math: "(5, 5) + (−5, −5) = (0, 0)" },
          ],
          answer:
            "The two hops put her at (5, 5); the single return hop is (−5, −5), and chaining all three totals (0, 0) — back at the depot, as promised.",
          check: {
            code: "u = (4, 2)\nv = (1, 3)\ntotal = (u[0] + v[0], u[1] + v[1])\nprint(\"after two hops:\", total)\nprint(\"way home:\", (-total[0], -total[1]))\nday = [u, v, (-total[0], -total[1])]\nprint(\"full day:\", (sum(l[0] for l in day), sum(l[1] for l in day)))",
            output: "after two hops: (5, 5)\nway home: (-5, -5)\nfull day: (0, 0)",
          },
        },
        {
          title: "Example 2 — The blended campaign",
          problem:
            "Two customer segments have average profiles A = (34, 120, 6) and B = (30, 140, 8) (age, spend, visits). Marketing wants to aim a campaign at a blend: 40% segment A, 60% segment B. What profile does the campaign target?",
          steps: [
            { do: "The blend is a recipe: 0.4 of A plus 0.6 of B.", math: "w = 0.4·A + 0.6·B" },
            { do: "Slot 1: age.", math: "0.4 × 34 + 0.6 × 30 = 13.6 + 18.0 = 31.6" },
            { do: "Slot 2: spend.", math: "0.4 × 120 + 0.6 × 140 = 48 + 84 = 132.0" },
            { do: "Slot 3: visits.", math: "0.4 × 6 + 0.6 × 8 = 2.4 + 4.8 = 7.2" },
          ],
          answer:
            "The campaign targets the profile (31.6, 132.0, 7.2). The weights add to 0.4 + 0.6 = 1, so the blend sits between the two segments — pull it off balance and it drifts outside them.",
          check: {
            code: "A = [34, 120, 6]\nB = [30, 140, 8]\nw = [0.4 * a + 0.6 * b for a, b in zip(A, B)]\nprint([round(x, 2) for x in w])",
            output: "[31.6, 132.0, 7.2]",
          },
        },
      ],

      programming: {
        intro:
          "Vector addition and scaling are two of the smallest useful functions you will ever write — and they make the head-to-tail picture executable. Here is a courier's whole afternoon as a list of hops, totalled with a running vector.",
        code: "def add(u, v):\n    return (u[0] + v[0], u[1] + v[1])\n\ndef scale(k, u):\n    return (k * u[0], k * u[1])\n\nlegs = [(4, 2), (1, 3), (-3, 1), (-2, -5)]\ntotal = (0, 0)\nfor leg in legs:\n    total = add(total, leg)\nprint(\"net trip:\", total)\nprint(\"trip home:\", scale(-1, total))\nprint(\"five afternoons like this:\", scale(5, total))",
        output: "net trip: (0, 1)\ntrip home: (0, -1)\nfive afternoons like this: (0, 5)",
        explanation: [
          "The running total starts at (0, 0) — the stay-put trip — and each leg lands on it head-to-tail, exactly like the drawing.",
          "add and scale are slot-by-slot by construction; there is nothing else to remember.",
          "scale(-1, total) builds the trip home with no new geometry: flip both slots. scale(5, total) is five identical afternoons compressed into one arrow.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "A neural network layer is a recipe machine: its output vector is a weighted blend of the input's parts — weights times entries, added up — followed by a nudge. The 'neurons' language dresses it up, but the arithmetic is exactly this lesson's blending: linear combinations all the way down, stacked layer after layer, each layer cooking recipes from the layer before.",
          "PCA — the dimension-cutting tool this part builds towards — constructs each of its summary directions as a weighted recipe of the original columns, choosing the weights to keep as much spread as possible. Ensemble models average their members' prediction lists (weights 1/3, 1/3, 1/3 for three models), and k-nearest-neighbours regression predicts by averaging the neighbours' targets. Blending is not a metaphor in any of these — it is the arithmetic.",
        ],
        usedBy: [
          "neural network layers (weighted sums of inputs)",
          "PCA (components as weighted recipes of features)",
          "ensemble averaging",
          "k-NN regression (averaging neighbours)",
        ],
      },

      exercises: [
        {
          id: "c-02-e1",
          tier: "beginner",
          title: "Slot by slot, all four operations",
          prompt:
            "Let u = (2, −1) and v = (−1, 4). Compute u + v, u − v, 3·u and (−2)·v, showing the slot-by-slot arithmetic for each. Which of the four results point into the upper-right region (both slots positive)? Verify all four in Python.",
          hint: "Add, subtract and scale slot by slot: pairs of matching slots only, never crossed.",
          solution: {
            approach:
              "Apply each operation to the matching slots separately: sums for addition, differences for subtraction, and a factor multiplied into both slots for scaling. Then read the signs of the results.",
            steps: [
              { do: "Add matching slots.", math: "u + v = (2 + (−1), −1 + 4) = (1, 3)" },
              { do: "Subtract matching slots.", math: "u − v = (2 − (−1), −1 − 4) = (3, −5)" },
              { do: "Scale u by 3.", math: "3·u = (6, −3)" },
              { do: "Scale v by −2.", math: "(−2)·v = (2, −8)" },
              { do: "Check signs: only one result has both slots positive.", math: "(1, 3) ✓   (3, −5) ✗   (6, −3) ✗   (2, −8) ✗" },
            ],
            answer:
              "u + v = (1, 3), u − v = (3, −5), 3·u = (6, −3) and (−2)·v = (2, −8). Only u + v points into the upper-right — the others each carry one negative slot. Note how (−2)·v flipped v's direction: it now points right and down instead of left and up.",
            check: {
              code: "u = (2, -1)\nv = (-1, 4)\nprint(\"u + v =\", (u[0] + v[0], u[1] + v[1]))\nprint(\"u - v =\", (u[0] - v[0], u[1] - v[1]))\nprint(\"3u    =\", (3 * u[0], 3 * u[1]))\nprint(\"-2v   =\", (-2 * v[0], -2 * v[1]))",
              output: "u + v = (1, 3)\nu - v = (3, -5)\n3u    = (6, -3)\n-2v   = (2, -8)",
            },
          },
        },
        {
          id: "c-02-e2",
          tier: "intermediate",
          title: "The vacuum's net hop",
          prompt:
            "A robot vacuum's run is logged as four hops, each 'sideways, forward' in metres: (3, 1), (−2, 2), (1, −4), (−1, −3). It started at its dock. Compute the net hop of the whole run, then the vacuum's straight-line distance from the dock. Finally, write the single hop that brings it home, and verify that all five hops together total the stay-put trip.",
          hint: "Total the two directions separately across all four hops; the distance then needs the length recipe from the previous lesson.",
          solution: {
            approach:
              "Add all four hops slot by slot to get the net hop; feed the net hop into the square–add–root length recipe for the distance; flip the net hop for the homeward leg; then confirm everything sums to zero.",
            steps: [
              { do: "Total the sideways slots.", math: "3 + (−2) + 1 + (−1) = 1" },
              { do: "Total the forward slots.", math: "1 + 2 + (−4) + (−3) = −4" },
              { do: "Net hop.", math: "net = (1, −4) — one metre right, four back from where forward was" },
              { do: "Distance from the dock.", math: "‖(1, −4)‖ = √(1 + 16) = √17 ≈ 4.12 m" },
              { do: "Homeward hop: flip the net.", math: "home = (−1, 4),   and (1, −4) + (−1, 4) = (0, 0)" },
            ],
            answer:
              "Net hop (1, −4); the vacuum ended about 4.12 m from its dock (√17 exactly); the single homeward hop is (−1, 4), and all five hops together total (0, 0) — home.",
            check: {
              code: "from math import sqrt\nlegs = [(3, 1), (-2, 2), (1, -4), (-1, -3)]\nnet = (sum(l[0] for l in legs), sum(l[1] for l in legs))\nprint(\"net:\", net)\nprint(\"distance:\", round(sqrt(net[0] ** 2 + net[1] ** 2), 3))\nhome = (-net[0], -net[1])\nprint(\"home:\", home)\nallhops = legs + [home]\nprint(\"total with home:\", (sum(l[0] for l in allhops), sum(l[1] for l in allhops)))",
              output: "net: (1, -4)\ndistance: 4.123\nhome: (-1, 4)\ntotal with home: (0, 0)",
            },
          },
        },
        {
          id: "c-02-e3",
          tier: "advanced",
          title: "Where does a blend sit?",
          prompt:
            "Marketing blends two customer profiles A = (40, 150, 5) and B = (20, 90, 9) (age, spend, visits) into the campaign vector w = 0.25·A + 0.75·B. Compute w, then show it also satisfies w = B + 0.25·(A − B). Explain what that second form says about where the blend sits relative to B and A, and why the weights must sum to 1 for that reading to hold. Verify both computations agree exactly in Python.",
          hint: "Compute A − B first (the gap arrow from B to A), then take a quarter step along it from B.",
          solution: {
            approach:
              "Compute the blend directly with the recipe, then compute the gap from B to A and check that starting at B and walking a quarter of the gap lands on the same vector. The weights summing to 1 is what keeps the blend on the segment between the two profiles.",
            steps: [
              { do: "Blend directly, slot by slot.", math: "w = (0.25×40 + 0.75×20, 0.25×150 + 0.75×90, 0.25×5 + 0.75×9) = (25, 105, 8)" },
              { do: "Compute the gap arrow from B to A.", math: "A − B = (40 − 20, 150 − 90, 5 − 9) = (20, 60, −4)" },
              { do: "Start at B and walk a quarter of the gap.", math: "B + 0.25·(A − B) = (20 + 5, 90 + 15, 9 − 1) = (25, 105, 8)" },
              { do: "The two forms agree.", math: "w = B + 0.25·(A − B) = (25, 105, 8) ✓" },
              { do: "Why weights summing to 1 matters: rewrite 0.25·A + 0.75·B as B + 0.25·(A − B) exactly when 0.25 + 0.75 = 1.", math: "0.25·A + 0.75·B = B + 0.25·(A − B)   ⟺   0.25 + 0.75 = 1" },
            ],
            answer:
              "w = (25, 105, 8). The blend starts at B and walks a quarter of the way along the gap towards A — with weights summing to 1 it stays on the segment between the profiles; with weights summing to anything else it would overshoot or fall short of the segment entirely.",
            check: {
              code: "A = [40, 150, 5]\nB = [20, 90, 9]\nblend = [0.25 * a + 0.75 * b for a, b in zip(A, B)]\nvia_b = [b + 0.25 * (a - b) for a, b in zip(A, B)]\nprint(\"blend:\", blend)\nprint(\"from B towards A:\", via_b)\nprint(\"agree:\", blend == via_b)",
              output: "blend: [25.0, 105.0, 8.0]\nfrom B towards A: [25.0, 105.0, 8.0]\nagree: True",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-02-q1",
          prompt: "u = (3, 1) and v = (1, 2). What is u + v?",
          options: ["(4, 3)", "(2, −1)", "(3, 4)", "(2, 1)"],
          correctIndex: 0,
          explanation:
            "Add matching slots: sideways 3 + 1 = 4, up 1 + 2 = 3, so (4, 3). (2, −1) subtracts the slots; (3, 4) cross-adds the wrong pairs — slots only ever meet their own kind.",
        },
        {
          id: "c-02-q2",
          prompt: "Geometrically, u − v is best described as:",
          options: [
            "The trip that, added to v, lands you at u — the gap arrow from v's tip to u's tip",
            "The average of the two trips",
            "A trip that is always shorter than both u and v",
            "Exactly the same trip as v − u",
          ],
          correctIndex: 0,
          explanation:
            "u − v undoes v after u: start at v's tip, walk u − v, and you arrive at u's tip. v − u is its reverse — same length, opposite direction — so 'the same trip' is half wrong, which in directions means fully wrong.",
        },
        {
          id: "c-02-q3",
          prompt: "Multiplying a vector by −0.5:",
          options: [
            "Flips its direction and halves its length",
            "Halves its length and keeps its direction",
            "Only makes the entries negative, keeping the length",
            "Moves it to the other side of the origin without changing where it points",
          ],
          correctIndex: 0,
          explanation:
            "Every slot is multiplied by −0.5: the minus turns the arrow to point backwards, and the 0.5 shrinks the reach to half. Both direction and size change — one factor, two effects.",
        },
      ],

      misconceptions: [
        {
          myth: "u + v must be longer than both u and v.",
          why: "Adding positive numbers always grows — in one dimension it always did.",
          reality:
            "Trips can cancel: (4, 2) + (−4, −2) = (0, 0), the stay-put trip. Whether a sum grows depends on alignment, which is precisely what the next lesson measures.",
        },
        {
          myth: "You add vectors by adding their lengths.",
          why: "Number + number is all we ever did before lists carried meaning.",
          reality:
            "Lengths throw away direction. East 3 plus north 4 is a trip of length 5, not 7 — the slots add, and the length is computed afterwards, from the summed list.",
        },
        {
          myth: "u − v and v − u are basically the same thing.",
          why: "For ordinary numbers a − b and b − a differ only by a sign, which feels like a technicality.",
          reality:
            "They are reverse trips of each other: the gap arrow from v to u versus the gap arrow from u to v — same length, opposite direction. Sign is direction here, not a footnote.",
        },
        {
          myth: "A negative weight in a recipe makes no sense, so blends need positive weights.",
          why: "You cannot walk a trip −2 times in the physical world.",
          reality:
            "A negative weight walks the ingredient backwards — perfectly legal, and everywhere in machine learning, where weights are learned numbers that go either sign freely.",
        },
      ],

      takeaways: [
        "Adding vectors chains trips: stack tail to tip, or add slots — the two pictures always agree.",
        "u − v is reversed-trip addition: the gap arrow from v's tip to u's tip.",
        "Scaling multiplies every slot: |k| resizes the reach, a minus flips the direction.",
        "Blends with weights summing to 1 stay between their ingredients — the recipe idea under neural networks and PCA.",
      ],
    },
    // =========================================================================
    // c-03 — DOT PRODUCTS
    // =========================================================================
    {
      slug: "c-03",
      title: "Dot Products: The Agreement Meter",
      minutes: 35,
      summary:
        "Multiply matching entries, add them up — and the single number that comes out is a meter for how much two lists agree, from same direction to right angles to perfect opposites: the mathematics behind every 'recommended for you' you have ever seen.",
      objectives: [
        "Compute a dot product from two lists: multiply matching entries, add the products",
        "Read the sign of a dot product as agreement, indifference (right angles) or opposition",
        "Move between the list recipe and the angle picture with u·v = ‖u‖‖v‖cos θ",
        "Turn dot products into cosine similarities — the −1…0…1 agreement dial recommenders live on",
      ],
      prerequisites: ["c-02"],

      analogy: {
        scene:
          "Two flatmates are deciding whether to share one streaming account, so they each rate the same five shows from 1 to 10. Arguing show by show gets them nowhere — she gave the slow documentary a 9, he gave it a 2 — so they lay the two lists side by side and look for the pattern instead: when one list runs hot, does the other run hot too? What settles the evening is not any single score. It is whether the two columns of numbers rise and fall together.",
        bridge:
          "Lining up two lists and measuring how much they agree is exactly what today's tool does: the dot product multiplies matching entries and adds them up, and the single number that survives is an agreement meter.",
      },

      intuition: [
        "The meter itself takes ten seconds to build. Line the two lists up, multiply each pair of entries sitting in the same slot, and add every product into one total. A slot where you were both enthusiastic throws a big positive number into the pot; a slot where one of you raved and the other yawned contributes almost nothing, because a big number times a small one stays small. One total at the end carries the whole relationship between the two lists — no single slot decides it on its own.",
        "Why multiply, rather than just comparing? Because multiplying is how enthusiasm meeting enthusiasm gets amplified. If we both scored a slot 5, that slot contributes 25; if we both scored it 2, it contributes only 4 — shared excitement counts for more than shared mildness, which is exactly the behaviour a taste meter should have. And on scales where cold numbers (dislikes, minus points) are allowed, a hot score against a cold one drags the total down hard. The pot adds it all: shared highs push up, head-on clashes pull down.",
        "There is one catch, and it matters for everything that follows: the total also depends on how loud the lists are. Two passionate reviewers who agree everywhere rack up an enormous total; two mild-mannered people who agree just as perfectly rack up a small one. If you want to compare how-much-these-two-agree against how-much-those-two-agree, you have to divide the loudness out first — and that division is the famous agreement dial: a pure reading of togetherness with the volume turned all the way down, where the top of the dial means twins and the bottom means perfect opposites.",
        "The perfect-opposite end deserves a pause, because it is not the worst outcome — it is the most informative one. Someone who hates everything you love still predicts your taste perfectly, once you flip their scores. The genuinely useless person sits in the middle: liking what you like about as often as they like what you hate, so their list tells you nothing about yours. In the arrow picture, that no-relationship case is the two lists standing at a clean right angle to each other — neither pulling together nor pulling against, just… unrelated.",
      ],

      terminology: [
        {
          term: "Dot product",
          symbol: "u·v",
          plain: "Multiply matching entries, add everything up — one number per pair of lists.",
          formal: "u·v = u₁v₁ + u₂v₂ + … + uₙvₙ: the sum of products of matching components; always a single number, never a list.",
        },
        {
          term: "Angle between vectors",
          symbol: "θ",
          plain: "The opening between two arrows drawn from the same starting point.",
          formal: "For nonzero vectors u and v, the angle θ ∈ [0°, 180°] between them at their shared tail; θ = 0° means same direction, 90° right angles, 180° exact opposites.",
        },
        {
          term: "Perpendicular",
          symbol: "u ⊥ v",
          plain: "At right angles — no direction in common, so no agreement either way.",
          formal: "Two vectors are perpendicular when u·v = 0; their directions share nothing, which in data terms means one tells you nothing about the other.",
        },
        {
          term: "Unit vector",
          symbol: "û = u ÷ ‖u‖",
          plain: "An arrow resized to reach exactly 1 — same direction, volume removed.",
          formal: "û = u/‖u‖: the vector scaled to length 1; dividing by the length keeps the direction and normalises the size.",
        },
        {
          term: "Cosine similarity",
          symbol: "(u·v) ÷ (‖u‖‖v‖)",
          plain: "The agreement reading with the loudness divided out — the dial from −1 to +1.",
          formal: "cos θ = (u·v)/(‖u‖‖v‖): the dot product divided by both lengths; always between −1 and 1, with 1 = same direction, 0 = perpendicular, −1 = opposite directions.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "vector-board",
          title: "Drag two arrows and watch the agreement meter (dot mode)",
        },
        {
          kind: "figure",
          spec: {
            svg: numberline({
              min: -1,
              max: 1,
              ticks: [-1, -0.5, 0, 0.5, 1],
              marks: [
                { at: -1, label: "−1 exact opposites", color: "#dc2626" },
                { at: 0, label: "0 no relation", color: "#d97706" },
                { at: 1, label: "+1 same direction", color: "#059669" },
              ],
            }),
            caption:
              "The agreement dial: after dividing the loudness out, every pair of nonzero arrows lands somewhere on this ruler — minus one for exact opposites, zero for no relationship (right angles), plus one for the same direction. Nothing outside −1…+1 is possible.",
            alt:
              "A number line from minus one to plus one with a mark at minus one labelled exact opposites, a mark at zero labelled no relation, and a mark at plus one labelled same direction.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: from the law of cosines to u·v = ‖u‖‖v‖cos θ",
        intro:
          "The multiply-and-add recipe looks like bookkeeping, and the angle picture looks like geometry — they are secretly the same number. The bridge is an old friend from triangle geometry plus careful slot-by-slot algebra.",
        steps: [
          {
            do: "Draw u and v from the same start, and call the gap arrow between their tips w = u − v (the trip from v's tip to u's tip).",
            math: "w = u − v",
            why: "Subtraction is the gap arrow — the previous lesson's reversed-trip reading.",
          },
          {
            do: "Apply the law of cosines to the triangle with sides ‖u‖, ‖v‖, ‖w‖ and opening angle θ between u and v.",
            math: "‖w‖² = ‖u‖² + ‖v‖² − 2·‖u‖·‖v‖·cos θ",
            why: "The law of cosines is Pythagoras generalised: when θ = 90° the last term vanishes and it reads exactly a² + b² = c².",
          },
          {
            do: "Compute the same gap length from the lists alone: square u − v slot by slot.",
            math: "‖u − v‖² = (u₁−v₁)² + (u₂−v₂)²",
          },
          {
            do: "Expand both squares and regroup.",
            math: "‖u − v‖² = u₁² − 2u₁v₁ + v₁² + u₂² − 2u₂v₂ + v₂² = ‖u‖² + ‖v‖² − 2(u₁v₁ + u₂v₂)",
            why: "(a − b)² = a² − 2ab + b², expanded slot by slot; the plain squares pile into the two lengths squared.",
          },
          {
            do: "Both expressions measure the same gap, so set them equal.",
            math: "‖u‖² + ‖v‖² − 2(u₁v₁ + u₂v₂) = ‖u‖² + ‖v‖² − 2·‖u‖·‖v‖·cos θ",
          },
          {
            do: "Cancel the squared lengths from both sides, then divide by −2.",
            math: "u₁v₁ + u₂v₂ = ‖u‖·‖v‖·cos θ",
          },
          {
            do: "The left side is exactly the multiply-and-add recipe — the dot product.",
            math: "u·v = ‖u‖·‖v‖·cos θ",
          },
        ],
        result:
          "u·v = ‖u‖‖v‖cos θ — the list recipe equals the two lengths times the agreement of their directions; dividing the loudness out leaves cos θ = (u·v)/(‖u‖‖v‖), pure agreement on the −1…0…1 dial.",
      },

      examples: [
        {
          title: "Example 1 — Twin arrows",
          problem:
            "u = (3, 4) and v = (6, 8) — the second is exactly twice the first. Compute the dot product from the lists, then the agreement reading, and say what it means about their directions.",
          steps: [
            { do: "Multiply matching slots and add.", math: "u·v = 3×6 + 4×8 = 18 + 32 = 50" },
            { do: "Compute the lengths.", math: "‖u‖ = 5,   ‖v‖ = 10" },
            { do: "Divide the loudness out.", math: "cos θ = 50 ÷ (5 × 10) = 1" },
          ],
          answer:
            "cos θ = 1, so θ = 0°: the arrows point exactly the same way — v is just u with the volume doubled, and the meter is not fooled or impressed by the volume. Doubling one list never changes the agreement reading; that scale-independence is about to become a career skill.",
          check: {
            code: "u, v = (3, 4), (6, 8)\nd = u[0] * v[0] + u[1] * v[1]\nprint(\"u.v =\", d)\nprint(\"cos =\", d / (5 * 10))",
            output: "u.v = 50\ncos = 1.0",
          },
        },
        {
          title: "Example 2 — Do Ana and Ben agree?",
          problem:
            "Three viewers rate four films on a 1-to-5 scale: Ana (4, 5, 1, 5), Ben (5, 4, 2, 4), Cal (1, 2, 5, 1). Compare Ana to Ben and Ana to Cal with the agreement dial.",
          steps: [
            { do: "Ana against Ben, slot by slot.", math: "4×5 + 5×4 + 1×2 + 5×4 = 20 + 20 + 2 + 20 = 62" },
            { do: "The loudness: both lengths.", math: "‖Ana‖ = √(16+25+1+25) = √67 ≈ 8.19,   ‖Ben‖ = √(25+16+4+16) = √61 ≈ 7.81" },
            { do: "Divide it out.", math: "cos = 62 ÷ (8.19 × 7.81) = 62 ÷ 63.9 ≈ 0.97" },
            { do: "Ana against Cal the same way.", math: "dot = 4×1 + 5×2 + 1×5 + 5×1 = 24,   ‖Cal‖ = √31 ≈ 5.57,   cos = 24 ÷ (8.19 × 5.57) ≈ 0.53" },
          ],
          answer:
            "Ben is a strong match (≈ 0.97 — their lists rise and fall together); Cal is much weaker (≈ 0.53). Note both readings are positive: on a 1-to-5 scale nobody goes below the middle, so opposites rarely register as negatives — the dial still ranks the two correctly, which is what a recommender actually needs.",
          check: {
            code: "from math import sqrt\n\ndef dot(u, v):\n    return sum(a * b for a, b in zip(u, v))\n\nana, ben, cal = [4, 5, 1, 5], [5, 4, 2, 4], [1, 2, 5, 1]\nfor name, w in [(\"ben\", ben), (\"cal\", cal)]:\n    d = dot(ana, w)\n    n = sqrt(sum(x * x for x in ana)) * sqrt(sum(x * x for x in w))\n    print(name, \"dot =\", d, \"cosine =\", round(d / n, 3))",
            output: "ben dot = 62 cosine = 0.97\ncal dot = 24 cosine = 0.527",
          },
        },
      ],

      programming: {
        intro:
          "The agreement meter is three tiny functions in Python — dot, length, and the dial that divides one by the other. Every recommender ever shipped contains some version of these three lines of arithmetic.",
        code: "from math import sqrt\n\ndef dot(u, v):\n    return sum(a * b for a, b in zip(u, v))\n\ndef norm(u):\n    return sqrt(sum(a * a for a in u))\n\ndef cosine(u, v):\n    return dot(u, v) / (norm(u) * norm(v))\n\nana = [4, 5, 1, 5]\nben = [5, 4, 2, 4]\ncal = [1, 2, 5, 1]\nprint(\"dot(ana, ben) =\", dot(ana, ben))\nprint(\"agreement ana-ben:\", round(cosine(ana, ben), 3))\nprint(\"agreement ana-cal:\", round(cosine(ana, cal), 3))",
        output: "dot(ana, ben) = 62\nagreement ana-ben: 0.97\nagreement ana-cal: 0.527",
        explanation: [
          "zip(u, v) walks both lists in lockstep, so a * b pairs only matching slots — the meter's whole construction in one line.",
          "cosine divides the dot product by both lengths, cancelling the loudness: a rater who doubled every score would keep every cosine unchanged.",
          "The output ranks the two comparisons exactly as the worked example did: Ben near the top of the dial, Cal in the mushy middle.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "This is the single most data-relevant formula in the part. A recommender represents every user and every item as a list of ratings or learned features, then ranks candidates by cosine similarity between the lists: user vector dotted with movie vector, loudness divided out, highest dial wins. Because the division removes volume, a user who rates everything 10 and a user who rates everything 3 can still land at similarity 1 if their taste rises and falls together — recommenders must not confuse enthusiasm with compatibility.",
          "The same dial powers meaning. Word-embedding models such as Word2Vec and GloVe turn every word into a few hundred learned numbers; 'similar meaning' is then literally a high cosine similarity, and semantic search engines retrieve documents the same way, by comparing embedding lists. And inside every transformer — the architecture behind modern language models — attention works by dotting each query vector against each key vector: the attention score between two positions is a dot product measuring relevance, and the model learns which vectors should agree.",
        ],
        usedBy: [
          "cosine-similarity recommenders (user × item vectors)",
          "Word2Vec and GloVe word embeddings",
          "semantic search / retrieval (sentence embeddings)",
          "transformer attention scores (query · key)",
        ],
      },

      exercises: [
        {
          id: "c-03-e1",
          tier: "beginner",
          title: "Compute and classify three dot products",
          prompt:
            "Compute each dot product by hand, showing the slot-by-slot products, then classify the pair by the sign: broadly same direction (positive), right angles (zero), or opposed (negative). (a) u = (2, 3), v = (1, 4). (b) u = (2, 3), v = (−3, 2). (c) u = (1, 2), v = (−2, −4). For (c), also check that v is an exact negative multiple of u and explain what that means for the dial. Verify all three in Python.",
          hint: "Multiply matching slots, add. For the classification, only the sign of the total matters.",
          solution: {
            approach:
              "Run the multiply-and-add recipe on each pair, then read the sign of each total. For the third pair, notice that every entry of v is −2 times the matching entry of u, which forces the dial all the way to the bottom.",
            steps: [
              { do: "Pair (a): multiply matching slots and add.", math: "u·v = 2×1 + 3×4 = 2 + 12 = 14" },
              { do: "Positive total: broadly the same direction.", math: "14 > 0  →  acute angle, agreement" },
              { do: "Pair (b): watch the products cancel.", math: "u·v = 2×(−3) + 3×2 = −6 + 6 = 0" },
              { do: "Zero total: right angles, no relationship.", math: "0  →  u ⊥ v" },
              { do: "Pair (c): every product is negative.", math: "u·v = 1×(−2) + 2×(−4) = −2 − 8 = −10" },
              { do: "v is exactly −2 times u, so the dial bottoms out.", math: "v = −2·u  →  cos θ = −1,   θ = 180°" },
            ],
            answer:
              "(a) 14 — agreement; (b) 0 — right angles; (c) −10 — exact opposites, because v = −2·u walks precisely backwards along u. The three cases are the whole sign language of the dot product.",
            check: {
              code: "pairs = [((2, 3), (1, 4)), ((2, 3), (-3, 2)), ((1, 2), (-2, -4))]\nfor u, v in pairs:\n    print(u, \"dot\", v, \"=\", u[0] * v[0] + u[1] * v[1])",
              output: "(2, 3) dot (1, 4) = 14\n(2, 3) dot (-3, 2) = 0\n(1, 2) dot (-2, -4) = -10",
            },
          },
        },
        {
          id: "c-03-e2",
          tier: "intermediate",
          title: "The generous grader",
          prompt:
            "Three judges score the same three gymnasts from −5 to +5: Dana (3, 5, 4), Efe (4, 5, 3) and Finn (6, 10, 8). (1) Compute the agreement reading between Dana and Efe. (2) Finn grades exactly twice as generously as Dana — every score doubled. Compute the reading between Dana and Finn, and between Efe and Finn. (3) Explain in plain words what the numbers say about generosity, and verify all three readings in Python.",
          hint: "Compute each dot product and both lengths; the dial divides the loudness out. Expect one very clean pair of numbers.",
          solution: {
            approach:
              "Use the full dial (dot product divided by both lengths) for each pair. The interesting event is Finn: his list is exactly twice Dana's, so his dot products with anyone are exactly twice Dana's AND his length is exactly twice Dana's — the doublings cancel in the division.",
            steps: [
              { do: "Dana against Efe.", math: "dot = 3×4 + 5×5 + 4×3 = 12 + 25 + 12 = 49" },
              { do: "Both lengths come out the same here.", math: "‖Dana‖ = √(9+25+16) = √50 ≈ 7.07,   ‖Efe‖ = √(16+25+9) = √50 ≈ 7.07" },
              { do: "The dial.", math: "cos = 49 ÷ (√50 × √50) = 49 ÷ 50 = 0.98" },
              { do: "Dana against Finn: dot doubles, length doubles too.", math: "dot = 3×6 + 5×10 + 4×8 = 100,   ‖Finn‖ = √200 ≈ 14.14,   cos = 100 ÷ (7.07 × 14.14) = 1.0" },
              { do: "Efe against Finn: same cancellation.", math: "dot = 4×6 + 5×10 + 3×8 = 98,   cos = 98 ÷ (7.07 × 14.14) = 0.98" },
            ],
            answer:
              "Dana–Efe 0.98, Dana–Finn 1.0, Efe–Finn 0.98. Finn's doubled scores moved him exactly onto Dana's line (reading 1), and his reading with Efe matches Dana's (0.98) — generosity is pure loudness, and the dial is deaf to it. That is precisely why recommenders divide the lengths out before comparing people.",
            check: {
              code: "from math import sqrt\n\ndef dot(u, v):\n    return sum(a * b for a, b in zip(u, v))\n\ndef norm(u):\n    return sqrt(sum(x * x for x in u))\n\ndef cos(u, v):\n    return dot(u, v) / (norm(u) * norm(v))\n\ndana, efe, finn = [3, 5, 4], [4, 5, 3], [6, 10, 8]\nprint(\"dana-efe :\", round(cos(dana, efe), 3))\nprint(\"dana-finn:\", round(cos(dana, finn), 3))\nprint(\"efe-finn :\", round(cos(efe, finn), 3))",
              output: "dana-efe : 0.98\ndana-finn: 1.0\nefe-finn : 0.98",
            },
          },
        },
        {
          id: "c-03-e3",
          tier: "advanced",
          title: "A 45° angle, exactly, and the 90° family",
          prompt:
            "Two arrows are drawn from the same start: u = (4, 2) and v = (1, 3). (1) Compute the dot product from the lists. (2) Compute both lengths and their product exactly (√20 = 2√5 and √10, so the product is 10√2). (3) Divide to find cos θ and conclude that the angle is exactly 45°. (4) Then prove that for ANY list (a, b), the list (b, −a) sits at exactly 90° to it: compute the dot product, then use the agreement formula to justify the angle. Verify both parts numerically in Python.",
          hint: "For part (4), expand (a, b)·(b, −a) = ab − ab and watch it cancel to zero — then ask what the formula says cos θ must be when u·v = 0.",
          solution: {
            approach:
              "Part one is the formula forwards: dot product, lengths, divide, recognise the famous value 1/√2 = √2/2 from the unit circle. Part two is the formula backwards: a dot product that comes out zero forces cos θ = 0 (both lengths are positive), which forces θ = 90°.",
            steps: [
              { do: "Dot product from the lists.", math: "u·v = 4×1 + 2×3 = 4 + 6 = 10" },
              { do: "The two lengths.", math: "‖u‖ = √(16+4) = √20 = 2√5,   ‖v‖ = √(1+9) = √10" },
              { do: "Their product.", math: "‖u‖‖v‖ = 2√5 × √10 = 2√50 = 10√2" },
              { do: "Divide: a unit-circle classic.", math: "cos θ = 10 ÷ (10√2) = 1 ÷ √2 = √2/2 ≈ 0.7071" },
              { do: "Conclude the angle.", math: "cos θ = √2/2   →   θ = 45°" },
              { do: "The 90° family: the products cancel for any a, b.", math: "(a, b)·(b, −a) = ab − ab = 0" },
              { do: "Zero dot forces zero cosine — so a right angle.", math: "u·v = 0 = ‖u‖‖v‖·cos θ   →   cos θ = 0   →   θ = 90°" },
            ],
            answer:
              "cos θ = √2/2 ≈ 0.7071, so u and v open at exactly 45°. And every list (a, b) has a ready-made right-angle partner (b, −a): the slot products cancel to zero, and zero dot product with two positive lengths means cos θ = 0, a clean 90° — for example (4, 2) ⊥ (2, −4).",
            check: {
              code: "from math import sqrt, acos, degrees\nu, v = (4, 2), (1, 3)\nd = u[0] * v[0] + u[1] * v[1]\nn = sqrt(u[0] ** 2 + u[1] ** 2) * sqrt(v[0] ** 2 + v[1] ** 2)\nprint(\"dot =\", d, \" product of lengths =\", round(n, 4))\nprint(\"cos =\", round(d / n, 4), \" angle =\", round(degrees(acos(d / n)), 2), \"degrees\")\nprint(\"(b, -a) check for (4, 2): dot with (2, -4) =\", 4 * 2 + 2 * (-4))",
              output: "dot = 10  product of lengths = 14.1421\ncos = 0.7071  angle = 45.0 degrees\n(b, -a) check for (4, 2): dot with (2, -4) = 0",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-03-q1",
          prompt: "u = (2, 3) and v = (−3, 2). What is u·v, and what does it say about the arrows?",
          options: [
            "0 — the arrows are at right angles",
            "13 — they point in broadly the same direction",
            "−12 — they are opposed",
            "6 — they are identical",
          ],
          correctIndex: 0,
          explanation:
            "2×(−3) + 3×2 = −6 + 6 = 0: the matching products cancel exactly, and a zero dot product with two healthy lengths means cos θ = 0 — a clean right angle, neither agreeing nor disagreeing.",
        },
        {
          id: "c-03-q2",
          prompt: "A dot product that comes out large and positive (neither vector being zero) means:",
          options: [
            "the two arrows point in broadly the same direction",
            "both vectors have only positive entries",
            "the two arrows are perpendicular",
            "one arrow is much longer than the other",
          ],
          correctIndex: 0,
          explanation:
            "The sign reads direction: big positive means alignment. Entry signs are a red herring — (−2, −3)·(−3, −2) = 12 with not a single positive entry, and length alone cannot force a big total when the arrows disagree.",
        },
        {
          id: "c-03-q3",
          prompt: "You double one of the two lists. What happens to the cosine similarity between them?",
          options: [
            "Nothing — the dial divides the lengths out, and doubling only changes loudness",
            "It doubles, because the dot product doubles",
            "It halves, because the length grew",
            "It flips to negative",
          ],
          correctIndex: 0,
          explanation:
            "Doubling one list doubles its dot products AND its length; the division cancels the two doublings exactly. That scale-independence is the whole reason recommenders compare people with cosine rather than the raw dot product.",
        },
      ],

      misconceptions: [
        {
          myth: "The dot product of two vectors is another vector.",
          why: "Both ingredients are arrows, and arrows combine into arrows in the previous lesson, so an arrow-shaped answer feels natural.",
          reality:
            "The dot product is a single number — multiply matching slots, add, and no slots remain. It is an agreement meter, not a trip: you cannot draw it as an arrow.",
        },
        {
          myth: "A dot product of zero means at least one of the vectors is the zero vector.",
          why: "Products of ordinary numbers are zero only when a factor is zero.",
          reality:
            "Two perfectly healthy arrows at right angles multiply-match to zero: (2, 3)·(−3, 2) = −6 + 6 = 0. Zero means no direction in common, not no arrow.",
        },
        {
          myth: "Cosine similarity rewards enthusiastic raters.",
          why: "Bigger scores make bigger products, so louder lists look more similar at first glance.",
          reality:
            "The division by both lengths cancels the loudness exactly: a judge who doubles every score keeps every similarity reading unchanged. The dial measures direction of taste, never volume.",
        },
        {
          myth: "A similarity of −1 is the worst possible outcome — worse than 0.",
          why: "On school-number thinking, negative scores feel like failure and zero feels neutral.",
          reality:
            "−1 is perfect information, flipped: the list predicts yours exactly once you negate it. Zero — right angles — is the true 'knows nothing about you'; recommenders can even serve −1 users well by inverting them.",
        },
      ],

      takeaways: [
        "The dot product is one number: multiply matching slots, add everything up.",
        "The sign reads direction: positive = broadly aligned, 0 = right angles, negative = opposed.",
        "u·v = ‖u‖‖v‖cos θ: the list recipe equals lengths × agreement.",
        "Cosine similarity divides the loudness out — the −1…0…1 dial behind recommenders and embeddings.",
        "Zero is 'no information', not 'neutral': opposites (−1) predict you perfectly, once flipped.",
      ],
    },
    // =========================================================================
    // c-04 — MATRICES
    // =========================================================================
    {
      slug: "c-04",
      title: "Matrices: Grids of Numbers With a Job",
      minutes: 30,
      summary:
        "Stack lists into a grid and you get the matrix — an object with two costumes: a table of rows you can read, or a machine that moves lists. Shapes, entry addresses, and the grammar every later lesson runs on.",
      objectives: [
        "Read a matrix's shape as rows × columns and count its entries",
        "Address any entry as aᵢⱼ and pull out full rows and full columns",
        "Switch between the two costumes: a table of record-vectors and a machine that moves lists",
        "Name the places data people meet matrices: datasets, images, weight layers",
      ],
      prerequisites: ["c-01", "c-03"],

      analogy: {
        scene:
          "The bakery's order board hangs in the kitchen: four rows, one per regular customer, each row listing Monday's order — loaves, croissants, pretzels. In the morning the apprentice reads the board one way: a record of who wants what, row by row. By afternoon he reads the very same board another way: as instructions — work down the columns, combine them, and out comes the day's production plan. Nothing on the board changes between breakfast and lunch. Only the reading does.",
        bridge:
          "A matrix is exactly that board: a grid of numbers that works as a table of rows when you read it, and as a machine that moves lists when you run it — one object, two costumes, no contradiction.",
      },

      intuition: [
        "Take the customer rows you already own — age, spend, visits — and stack them one under another, slots aligned. The stack is the new object: a grid where every row is one whole person, and every column is one meaning shared by all of them. The stacking is not decoration; it is what makes cross-customer questions askable at all. 'Average age' is a question about a column. 'Tell me about customer 2' is a question about a row. The grid holds both answers in one place.",
        "The same ink has a second job. Read the board top-to-bottom and it is a table of records. But a grid can also be run: feed it a list, and it gives a list back — each output slot cooked from the input's slots using one row of the grid as the recipe. The rows you have been reading as customers can, in the machine costume, act as recipes that combine an input's entries. Reading and running are two different verbs applied to the same object, and part of becoming fluent is knowing which costume a situation is wearing.",
        "Every grid has a shape, and the shape is the first thing you say about it: how many rows, how many columns — rows first, columns second, like floors before rooms in a building address. Four customers with three slots each make a four-by-three grid with twelve numbers in it. Flip the convention and nothing else in the subject works, because every rule that comes later asks the shape before it allows anything.",
        "Data people meet these grids everywhere, usually without being told the word. A spreadsheet of customers is a grid: a row per customer, a column per feature. A black-and-white photo is a grid of brightness numbers — one row of pixels after another. And inside every trained model, the learned dials — the numbers the training process spent hours twiddling — are stored as grids too, grids whose job is to be run, not read. Same object at every scale, from a 2-by-2 doodle to the billions-of-entries weight grids inside a modern language model.",
      ],

      terminology: [
        {
          term: "Matrix",
          symbol: "A",
          plain: "A grid of numbers — lists stacked one under another.",
          formal: "A rectangular array of numbers with m rows and n columns; the central object of linear algebra, usable as data table or as transformation.",
        },
        {
          term: "Shape",
          symbol: "m × n",
          plain: "Rows first, columns second — floors before rooms.",
          formal: "An m × n matrix has m rows and n columns (m·n entries in total); shape is always stated rows × columns.",
        },
        {
          term: "Entry",
          symbol: "aᵢⱼ",
          plain: "One cell of the grid, addressed like a seat: row i, column j.",
          formal: "aᵢⱼ is the number in row i and column j, counted from the top-left; the first index names the row, the second the column.",
        },
        {
          term: "Row",
          plain: "One full line across the grid — one customer, one word, one pixel strip.",
          formal: "Row i of an m × n matrix is a vector with n components; the records of the table costume.",
        },
        {
          term: "Column",
          plain: "One full line down the grid — one meaning, once per record.",
          formal: "Column j of an m × n matrix is the list of m entries in slot j across all rows; in the machine costume, column j is where the input probe (1, …, 0) with 1 in slot j lands.",
        },
        {
          term: "Square matrix",
          plain: "As many rows as columns — a square block.",
          formal: "A matrix with m = n; e.g. 2 × 2 or 3 × 3. Square grids get special tools later (determinants, inverses, eigenvectors).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "Type numbers into the grid and inspect it",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["a table of rows", "…or a machine that moves vectors"]),
            caption:
              "One grid, two costumes. Read it row by row and it is a table of records — each row one customer, word or pixel strip. Run it and it is a machine that takes lists in and gives lists back, each output slot a recipe-row applied to the input. Linear algebra is, to a large extent, the craft of switching between the two costumes without dropping anything.",
            alt:
              "Two stacked boxes joined by a downward arrow: the first box labelled a table of rows, the second box labelled or a machine that moves vectors.",
          },
        },
      ],

      derivation: {
        title: "Where the shape rule comes from: stacking forces the grid",
        intro:
          "The rows-first, columns-second grammar is not bureaucracy — it is forced the moment you insist that every record in the stack keeps its slots aligned with the same meanings.",
        steps: [
          {
            do: "Store one record as a list with n slots, meanings agreed in advance.",
            math: "record = (v₁, v₂, …, vₙ)",
            why: "The vector from the first lesson of this part: one object, n agreed slots.",
          },
          {
            do: "Stack m records, one per row, slots aligned into shared columns.",
            math: "m rows, each carrying the same n slots",
          },
          {
            do: "The columns only line up if every record has the same number of slots — so the stack's shape is settled.",
            math: "shape = m × n   (rows × columns)",
            why: "A column means 'this slot, for everyone' — which requires everyone to have that slot.",
          },
          {
            do: "Address any cell by its row then its column, counted from the top-left.",
            math: "aᵢⱼ = the entry in row i, column j",
          },
          {
            do: "Count the entries: m rows of n cells each.",
            math: "total entries = m × n",
          },
          {
            do: "Read rows and columns back out as lists.",
            math: "row i is a vector with n slots;   column j is a list of m entries",
          },
        ],
        result:
          "A grid with m rows and n columns is an m × n matrix holding m·n entries; rows are the records (vectors with n slots), columns are the slots (one value per record), and every cell answers to the address aᵢⱼ — row first, column second.",
      },

      examples: [
        {
          title: "Example 1 — The customer table, read as a table",
          problem:
            "Four customers are stored with three slots each (age, monthly spend in euros, visits this month): (34, 120, 6), (29, 140, 4), (41, 95, 9), (52, 210, 2). State the shape, the address and value of the entry in row 3, column 2, row 2 as a list, and column 1 as a list.",
          steps: [
            { do: "Count rows (customers), then columns (slots).", math: "shape = 4 × 3,   4 × 3 = 12 entries" },
            { do: "Row 3, column 2: third customer, spend slot.", math: "a₃₂ = 95" },
            { do: "Row 2 is customer two's whole profile.", math: "row 2 = (29, 140, 4)" },
            { do: "Column 1 is everyone's age.", math: "column 1 = (34, 29, 41, 52)" },
          ],
          answer:
            "A 4 × 3 grid with 12 entries; a₃₂ = 95 euros; row 2 = (29, 140, 4); column 1 = (34, 29, 41, 52). Notice the two readings in action: rows answer 'tell me about one customer', columns answer 'tell me about one feature across everyone'.",
          check: {
            code: "customers = [[34, 120, 6], [29, 140, 4], [41, 95, 9], [52, 210, 2]]\nprint(\"shape:\", len(customers), \"x\", len(customers[0]))\nprint(\"a(3,2) =\", customers[2][1])\nprint(\"row 2  =\", customers[1])\nprint(\"column 1 =\", [row[0] for row in customers])",
            output: "shape: 4 x 3\na(3,2) = 95\nrow 2  = [29, 140, 4]\ncolumn 1 = [34, 29, 41, 52]",
          },
        },
        {
          title: "Example 2 — The same grid, run as a machine",
          problem:
            "The 2 × 2 grid Q = [[0, −1],[1, 0]] is the quarter-turn machine: to run it on an input list, dot each row against the input (the previous lesson's meter). Run Q on (1, 0), (2, 0) and (1, 1), and describe what it does.",
          steps: [
            { do: "Feed (1, 0): output slot 1 is row 1 dotted with the input.", math: "(0, −1)·(1, 0) = 0,   (1, 0)·(1, 0) = 1   →   output (0, 1)" },
            { do: "Feed (2, 0): same rows, doubled input.", math: "(0, −1)·(2, 0) = 0,   (1, 0)·(2, 0) = 2   →   output (0, 2)" },
            { do: "Feed (1, 1): both slots contribute now.", math: "(0, −1)·(1, 1) = −1,   (1, 0)·(1, 1) = 1   →   output (−1, 1)" },
            { do: "Compare outputs with inputs: each is the input turned a quarter circle anti-clockwise.", math: "(1, 0) → (0, 1),   (2, 0) → (0, 2),   (1, 1) → (−1, 1)" },
          ],
          answer:
            "Q turns every arrow a quarter circle anti-clockwise: right becomes up, up becomes left. The grid's rows — (0, −1) and (1, 0) — are recipes for the two output slots, and the same grid read as a table would just be two dull rows of numbers. Costume two is where the jobs live.",
          check: {
            code: "Q = [[0, -1], [1, 0]]\ndef run(M, x):\n    return [sum(r[k] * x[k] for k in range(len(x))) for r in M]\nfor v in [(1, 0), (2, 0), (1, 1)]:\n    print(v, \"->\", run(Q, v))",
            output: "(1, 0) -> [0, 1]\n(2, 0) -> [0, 2]\n(1, 1) -> [-1, 1]",
          },
        },
      ],

      programming: {
        intro:
          "In Python a matrix is a list of rows — a list of lists — and shape, cells, rows and columns all fall out of that one decision. Here is the whole customer table, interrogated every way this lesson knows.",
        code: "customers = [\n    [34, 120, 6],   # age, monthly spend (EUR), visits\n    [29, 140, 4],\n    [41, 95, 9],\n    [52, 210, 2],\n]\nrows, cols = len(customers), len(customers[0])\nprint(\"shape:\", rows, \"x\", cols, \"=\", rows * cols, \"entries\")\nprint(\"row 2 (customer two):\", customers[1])\nprint(\"a(3,2), row 3 column 2:\", customers[2][1])\nages = [row[0] for row in customers]\nprint(\"column 1 (ages):\", ages)\nprint(\"average age:\", sum(ages) / len(ages))",
        output: "shape: 4 x 3 = 12 entries\nrow 2 (customer two): [29, 140, 4]\na(3,2), row 3 column 2: 95\ncolumn 1 (ages): [34, 29, 41, 52]\naverage age: 39.0",
        explanation: [
          "customers[1] is the whole second row — one customer's vector, retrieved as a single list.",
          "customers[2][1] is a₃₂ in the lesson's notation: first index picks the row, second index the column.",
          "[row[0] for row in customers] walks down column 1 — the slot-per-record reading — and the average age is computed straight off that column.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every dataset an ML library has ever loaded is a matrix. Scikit-learn requires its input as a feature matrix X with one row per sample and one column per feature — the library's documentation literally types it X of shape (n_samples, n_features). An image is the same idea: the MNIST handwriting dataset stores each digit as a 28 × 28 grid of brightness numbers, 784 numbers per example, and flattening that grid into one long row is how it becomes a sample.",
          "The machine costume is where models live. A dense layer of a neural network — PyTorch's nn.Linear — is nothing but a matrix of learned weights; you feed a list in, the layer's rows combine it, a list comes out. Training a network means nudging millions of grid entries until the machine costume does something useful. And the big dimension-cutting tool of this part, PCA, works on the data matrix directly, treating your rows and columns as raw material for new, better rows.",
        ],
        usedBy: [
          "scikit-learn feature matrices (n_samples × n_features)",
          "MNIST digit images (28 × 28 pixel grids)",
          "neural network weight layers (PyTorch nn.Linear)",
          "PCA on the data matrix",
        ],
      },

      exercises: [
        {
          id: "c-04-e1",
          tier: "beginner",
          title: "Shapes, addresses, rows and columns",
          prompt:
            "A sensor log is stored as the grid M = [[12, 15, 9, 20],[8, 22, 11, 17],[14, 10, 16, 13]] — one row per sensor (three sensors), one column per hour (four hours). State the shape and the total number of entries. Then write down row 2 as a list, the values of m₁₃ and m₃₂, column 3 as a list, and the address of the largest entry in the grid.",
          hint: "Rows run across (one sensor's four hours); columns run down (one hour, all sensors). Addresses are row first, column second.",
          solution: {
            approach:
              "Count the rows, then the slots per row, then read off the requested cells using row-first addresses. For the largest entry, scan the grid for its maximum and report where it sits.",
            steps: [
              { do: "Three rows, four columns.", math: "shape = 3 × 4,   3 × 4 = 12 entries" },
              { do: "Row 2 is sensor two's four hours.", math: "row 2 = (8, 22, 11, 17)" },
              { do: "Two addresses, two different cells.", math: "m₁₃ = 9   (row 1, column 3),   m₃₂ = 10   (row 3, column 2)" },
              { do: "Column 3 is hour three, once per sensor.", math: "column 3 = (9, 11, 16)" },
              { do: "The largest entry is sensor two's hour-two spike.", math: "largest = 22 at m₂₂" },
            ],
            answer:
              "Shape 3 × 4 with 12 entries; row 2 = (8, 22, 11, 17); m₁₃ = 9 while m₃₂ = 10 — same digits swapped, different cells entirely; column 3 = (9, 11, 16); the maximum 22 lives at row 2, column 2.",
            check: {
              code: "M = [[12, 15, 9, 20], [8, 22, 11, 17], [14, 10, 16, 13]]\nprint(\"shape:\", len(M), \"x\", len(M[0]), \"=\", len(M) * len(M[0]), \"entries\")\nprint(\"row 2:\", M[1])\nprint(\"m13 =\", M[0][2], \" m32 =\", M[2][1])\nprint(\"column 3:\", [row[2] for row in M])\nprint(\"max =\", max(max(r) for r in M))",
              output: "shape: 3 x 4 = 12 entries\nrow 2: [8, 22, 11, 17]\nm13 = 9  m32 = 10\ncolumn 3: [9, 11, 16]\nmax = 22",
            },
          },
        },
        {
          id: "c-04-e2",
          tier: "intermediate",
          title: "Interrogate the table in Python",
          prompt:
            "Build the 4 × 3 customer table from this lesson in Python as a list of row lists: (34, 120, 6), (29, 140, 4), (41, 95, 9), (52, 210, 2) — slots are age, monthly spend in euros, visits. Print the shape, then: (a) the full row of the customer with the most visits; (b) the spend column as one list; (c) the row index of the biggest spender (counting from 1), found without hard-coding it. Say which costume each question wears — table or machine.",
          hint: "max() with a key= argument picks a row by one of its slots; a column is [row[j] for row in table].",
          solution: {
            approach:
              "All three questions are table-costume questions: they read rows and columns without running the grid on anything. Use Python's max with a key that looks at the visits slot, pull the spend column out with a comprehension, and locate the maximum spend's position with a scan.",
            steps: [
              { do: "Shape first.", math: "4 × 3 — four customer rows, three feature columns" },
              { do: "Most visits: max over rows, keyed on slot 3.", math: "visits are (6, 4, 9, 2)   →   row 3 = (41, 95, 9)" },
              { do: "The spend column.", math: "spend = (120, 140, 95, 210)" },
              { do: "The biggest spender's position.", math: "210 is the largest, at row 4" },
            ],
            answer:
              "The most-visited customer is row 3: (41, 95, 9). The spend column is (120, 140, 95, 210) and its maximum 210 belongs to customer 4. All three are table readings — rows and columns were inspected, but the grid was never run on an input.",
            check: {
              code: "T = [[34, 120, 6], [29, 140, 4], [41, 95, 9], [52, 210, 2]]\nprint(\"shape:\", len(T), \"x\", len(T[0]))\nprint(\"most visits row:\", max(T, key=lambda r: r[2]))\nprint(\"spend column:\", [r[1] for r in T])\nprint(\"biggest spender is row\", max(range(len(T)), key=lambda i: T[i][1]) + 1)",
              output: "shape: 4 x 3\nmost visits row: [41, 95, 9]\nspend column: [120, 140, 95, 210]\nbiggest spender is row 4",
            },
          },
        },
        {
          id: "c-04-e3",
          tier: "advanced",
          title: "Run the quarter-turn machine",
          prompt:
            "The grid Q = [[0, −1],[1, 0]] runs on an input list by dotting each of its rows against the input (Example 2's rule). Run it on (3, 1), (2, 0) and (1, 1). Then compute the length of each input and each output (square, add, root), and state the rule you observe. Finally explain, in one or two sentences, why a machine built from rows whose slots multiply-and-add can keep lengths unchanged at all — what is it about the two rows (0, −1) and (1, 0) that makes the output land exactly on the circle the input came from?",
          hint: "The rows of Q have length 1 and sit at right angles to each other: their dot product is 0·1 + (−1)·0 = 0.",
          solution: {
            approach:
              "Run each input through the machine slot by slot, then apply the length recipe to inputs and outputs side by side. For the explanation, test the two rows with the agreement meter: each row has length 1, and their dot product is zero — unit steps at right angles, which reshuffle directions without stretching anything.",
            steps: [
              { do: "Run (3, 1).", math: "(0, −1)·(3, 1) = −1,   (1, 0)·(3, 1) = 3   →   (−1, 3)" },
              { do: "Run (2, 0) and (1, 1).", math: "(2, 0) → (0, 2),   (1, 1) → (−1, 1)" },
              { do: "Lengths in and out.", math: "‖(3, 1)‖ = √10 = ‖(−1, 3)‖,   ‖(2, 0)‖ = 2 = ‖(0, 2)‖,   ‖(1, 1)‖ = √2 = ‖(−1, 1)‖" },
              { do: "The rule: outputs live on the same circle as inputs.", math: "‖Q·x‖ = ‖x‖ for every input x" },
              { do: "Why: the rows are unit steps at right angles.", math: "‖(0, −1)‖ = 1,   ‖(1, 0)‖ = 1,   (0, −1)·(1, 0) = 0" },
            ],
            answer:
              "(3, 1) → (−1, 3), (2, 0) → (0, 2), (1, 1) → (−1, 1); every output has exactly its input's length (√10, 2 and √2). The machine only re-points arrows, never stretches them, because its rows are two unit-length recipes sitting at right angles to each other — dot product zero — so they rebuild the input from perpendicular unit ingredients, same total reach, new direction.",
            check: {
              code: "from math import sqrt\nQ = [[0, -1], [1, 0]]\ndef run(M, x):\n    return [sum(r[k] * x[k] for k in range(len(x))) for r in M]\ndef norm(v):\n    return round(sqrt(sum(a * a for a in v)), 4)\nfor v in [(3, 1), (2, 0), (1, 1)]:\n    out = run(Q, v)\n    print(v, \"->\", out, \" lengths:\", norm(v), norm(out))",
              output: "(3, 1) -> [-1, 3]  lengths: 3.1623 3.1623\n(2, 0) -> [0, 2]  lengths: 2.0 2.0\n(1, 1) -> [-1, 1]  lengths: 1.4142 1.4142",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-04-q1",
          prompt: "A grid has 5 rows and 2 columns. Its shape is:",
          options: [
            "5 × 2 — rows first, columns second",
            "2 × 5 — columns first, rows second",
            "10 × 1 — the entry count",
            "7 — rows plus columns",
          ],
          correctIndex: 0,
          explanation:
            "Shape is always stated rows × columns, like floors before rooms: 5 × 2, holding 5 × 2 = 10 entries. The entry count 10 and the sum 7 are both real numbers about the grid, but neither is its shape.",
        },
        {
          id: "c-04-q2",
          prompt:
            "In a customer table with one row per customer and one column per feature, a single row is:",
          options: [
            "one customer's full profile — a vector with one entry per feature",
            "one feature's values across all customers",
            "a single number",
            "the table's average customer",
          ],
          correctIndex: 0,
          explanation:
            "Rows are records: one row holds all of one customer's slots together, which is exactly the data-row costume of a vector. A single feature across all customers is a column — the other reading, not this one.",
        },
        {
          id: "c-04-q3",
          prompt: "The address a₂₃ names:",
          options: [
            "the entry in row 2, column 3",
            "the entry in row 3, column 2",
            "the 23rd entry of the grid",
            "the grid with 23 entries",
          ],
          correctIndex: 0,
          explanation:
            "Row index first, column index second, counted from the top-left: a₂₃ sits in row 2, column 3. Its mirror a₃₂ is usually a different entry altogether — in the sensor grid of Exercise 1, 9 versus 10.",
        },
      ],

      misconceptions: [
        {
          myth: "Rows × columns, columns × rows — it's a detail, why fuss?",
          why: "Both orders produce a plausible-sounding pair of numbers, and everyday language says 'width by height' either way.",
          reality:
            "The convention carries meaning: a 4 × 3 grid is four customers with three slots; a 3 × 4 grid is three customers with four slots. Every later rule — addition, multiplication, shapes — asks the shape first, so flipping it flips every answer.",
        },
        {
          myth: "A matrix is just a table, a small spreadsheet — the word is decoration.",
          why: "Spreadsheets are the only grids most people meet, so 'table' feels like the whole job description.",
          reality:
            "The table is one costume. The same grid runs as a machine that takes lists in and gives lists out, and the weight layers inside every trained model are grids in exactly that second costume — run, not read.",
        },
        {
          myth: "a₁₂ and a₂₁ must be the same entry — it's just the 1 and the 2.",
          why: "The two addresses use the same two digits, so they feel interchangeable, like a door number written either way.",
          reality:
            "The order is the address: a₁₂ is row 1, column 2, and a₂₁ is row 2, column 1 — different cells that usually hold different numbers. Only for very special grids (you will meet them as 'symmetric') do the two agree everywhere.",
        },
      ],

      takeaways: [
        "A matrix is a grid: m rows × n columns, m·n entries, each with the address aᵢⱼ — row first.",
        "Every row is one of the vectors from before, stacked; every column is one meaning shared across records.",
        "Two costumes, one object: a table you read, and a machine that turns input lists into output lists.",
        "Data people meet grids constantly: feature tables, images, and the weight layers of trained models.",
      ],
    },
    // =========================================================================
    // c-05 — MATRIX OPERATIONS (ADD / SCALE)
    // =========================================================================
    {
      slug: "c-05",
      title: "Matrix Operations: Adding and Scaling Grids",
      minutes: 30,
      summary:
        "Grids combine the honest way: slot meets its own partner, never a neighbour. Entry-wise addition between same-shape grids, one-dial scaling for the whole sheet — and the shape discipline that makes both work.",
      objectives: [
        "Add two matrices entry by entry and say exactly when the sum is defined",
        "Scale a matrix by any number, negative included, predicting the effect",
        "Explain why shapes must match exactly — slot meanings, not slot counts",
        "Connect matrix addition and scaling back to the vector rules for rows",
      ],
      prerequisites: ["c-04"],

      analogy: {
        scene:
          "The festival's two drinks kiosks print their evening tally sheets: same layout everywhere — four drinks down the side, three time slots across the top. The manager stacks the two sheets on the light table and reads one combined sheet straight off the glow: 42 lemonades means 25 from the west kiosk plus 17 from the east. But the food cart's sheet, with its five rows of snacks, is useless on that light table — the rows do not line up with anything, and no honest combined reading exists.",
        bridge:
          "Adding grids is stacking tally sheets: same layout only, slot by slot — and resizing a sheet (half the day? two identical days?) turns one dial that multiplies every slot at once.",
      },

      intuition: [
        "Adding grids is the least mysterious operation in this whole part, and that is a feature. Put two same-layout sheets together and read off the combined sheet: each cell is just its two partners added. Nothing crosses, nothing mixes: the lemonade total for the 6-to-8 slot comes from the two lemonade 6-to-8 cells and from nothing else. If you added the customer tables from the last lesson, customer 2's combined spend would come from the two customer-2 spends — every row keeps to its own record.",
        "The same-layout rule is not paperwork; it is what the addition means. A cell can only be added to a cell with the same meaning — same drink, same time slot — or the total is a lie. Both a 4 × 3 sheet and a 3 × 4 sheet hold twelve numbers, but the meanings live in different places, and stapling them together slot-by-slot would pair lemonade-at-6pm with hot-dogs-at-9pm. Same count is not same layout. When shapes disagree, the sum is not 'hard' — it is undefined, refused at the door.",
        "Scaling is the other half, and it is one dial for the whole sheet. Multiply every cell by the same number: two identical festival days at west-kiosk pace is the sheet doubled; the morning-only half of the day is the sheet halved; a pessimistic forecast at 90% is the sheet times 0.9. There is no per-row dial and no per-column dial here — one number in, every cell multiplied, the whole sheet resized together like a photocopier setting.",
        "Notice what these two operations refuse to do: they never let a slot talk to its neighbours. Adding pairs slots with slots; scaling multiplies slots by an outside number. The interesting, powerful, dangerous operation — rows of one grid meeting columns of another — is deliberately held back for the next lesson. These humble rules are the vector rules you already own, run on every row at once, and they are exactly boring enough to build on.",
      ],

      terminology: [
        {
          term: "Matrix addition",
          symbol: "A + B",
          plain: "Stack two same-layout sheets and read the combined sheet off the glow.",
          formal: "(A + B)ᵢⱼ = aᵢⱼ + bᵢⱼ: entry-wise sum, defined only when A and B have the same shape.",
        },
        {
          term: "Shape agreement",
          plain: "Both grids must have the same rows and the same columns — or no sum exists.",
          formal: "A + B is defined only when A and B are both m × n; the sum is m × n too.",
        },
        {
          term: "Scalar multiplication",
          symbol: "k·A",
          plain: "One dial for the whole sheet — every cell multiplied by the same number.",
          formal: "(k·A)ᵢⱼ = k·aᵢⱼ for every entry; k can be any number, negative included.",
        },
        {
          term: "Zero matrix",
          symbol: "0",
          plain: "The blank sheet: every cell zero, and adding it changes nothing.",
          formal: "The all-zero m × n matrix; A + 0 = A for every A of the same shape.",
        },
        {
          term: "Entry-wise",
          plain: "Slot meets only its own same-position partner — never a neighbour.",
          formal: "An operation applied independently to each matched pair (aᵢⱼ, bᵢⱼ), with no cross-position mixing.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "Add and scale grids — watch each slot mind its own business",
        },
      ],

      derivation: {
        title: "Why entry-wise is forced, not chosen",
        intro:
          "Nobody sat down and decreed that grids add slot by slot. It is what the row picture forces the moment matrix addition means 'combine the records' — and the vector rule from earlier then does all the work.",
        steps: [
          {
            do: "Recall what a grid is: rows of records — m lists, each with n slots.",
            math: "A has rows r₁, r₂, …, rₘ;   B has rows s₁, s₂, …, sₘ",
            why: "The table costume from the last lesson: one row per record, slots aligned.",
          },
          {
            do: "Define adding grids as combining matching records: customer 1 with customer 1, row by row.",
            math: "row i of (A + B) = row i of A + row i of B = rᵢ + sᵢ",
          },
          {
            do: "Apply the vector rule to each row pair: slots add to matching slots.",
            math: "rᵢ + sᵢ = (rᵢ₁ + sᵢ₁, rᵢ₂ + sᵢ₂, …, rᵢₙ + sᵢₙ)",
            why: "Chaining trips adds lists slot by slot — the rule from the vector-operations lesson, inherited by every row.",
          },
          {
            do: "Collect the row statements into one grid statement.",
            math: "(A + B)ᵢⱼ = aᵢⱼ + bᵢⱼ   for every row i and column j",
          },
          {
            do: "The row pairing needs every row of A to have a partner row in B — same m — and the slot rule needs same n.",
            math: "A + B defined ⟺ both grids are m × n",
          },
          {
            do: "Scaling is the same story with one ingredient: scale each row, and each row scales slot by slot.",
            math: "(k·A)ᵢⱼ = k·aᵢⱼ",
          },
        ],
        result:
          "(A + B)ᵢⱼ = aᵢⱼ + bᵢⱼ and (k·A)ᵢⱼ = k·aᵢⱼ — grids combine slot by slot, each slot with its own same-position partner, and only when the shapes agree exactly.",
      },

      examples: [
        {
          title: "Example 1 — The kiosk light table",
          problem:
            "The west and east kiosks log two drinks (lemonade, iced tea) over three time slots. West = [[25, 31, 19],[12, 15, 8]], East = [[17, 22, 14],[9, 11, 10]]. Build the festival-wide combined sheet, and check that the grand totals also add up (West total + East total = combined total).",
          steps: [
            { do: "Add each cell to its same-position partner.", math: "combined = [[25+17, 31+22, 19+14],[12+9, 15+11, 8+10]] = [[42, 53, 33],[21, 26, 18]]" },
            { do: "West's grand total across all six cells.", math: "25 + 31 + 19 + 12 + 15 + 8 = 110" },
            { do: "East's grand total.", math: "17 + 22 + 14 + 9 + 11 + 10 = 83" },
            { do: "The combined sheet's total — and the cross-check.", math: "42 + 53 + 33 + 21 + 26 + 18 = 193 = 110 + 83 ✓" },
          ],
          answer:
            "combined = [[42, 53, 33],[21, 26, 18]]. The grand totals add too (110 + 83 = 193): because every cell went into exactly one combined cell, totals are preserved automatically — a free audit you get from doing the addition honestly.",
          check: {
            code: "west = [[25, 31, 19], [12, 15, 8]]\neast = [[17, 22, 14], [9, 11, 10]]\ncombined = [[a + b for a, b in zip(rw, re)] for rw, re in zip(west, east)]\nprint(\"combined:\", combined)\ntotals = sum(sum(r) for r in west), sum(sum(r) for r in east), sum(sum(r) for r in combined)\nprint(\"totals west, east, combined:\", totals, totals[0] + totals[1] == totals[2])",
            output: "combined: [[42, 53, 33], [21, 26, 18]]\ntotals west, east, combined: (110, 83, 193) True",
          },
        },
        {
          title: "Example 2 — One dial, whole sheet",
          problem:
            "The festival runs two identical days at the west kiosk's pace. (a) Give the two-day sheet. (b) The organisers want the half-day snapshot (first half of every slot's demand, at half pace) — give the 0.5 × West sheet, and state the shape of both results.",
          steps: [
            { do: "Two days: every cell doubled.", math: "2·West = [[50, 62, 38],[24, 30, 16]]" },
            { do: "Half pace: every cell halved.", math: "0.5·West = [[12.5, 15.5, 9.5],[6, 7.5, 4]]" },
            { do: "Scaling never changes the layout.", math: "both results are 2 × 3, same as West" },
          ],
          answer:
            "2·West = [[50, 62, 38],[24, 30, 16]] and 0.5·West = [[12.5, 15.5, 9.5],[6, 7.5, 4]]; both stay 2 × 3. Scaling resizes the whole sheet uniformly — the shape is untouchable, which is exactly why it can be flipped back by scaling with 1/k.",
          check: {
            code: "west = [[25, 31, 19], [12, 15, 8]]\nfor k in (2, 0.5):\n    print(k, \"x West:\", [[k * a for a in row] for row in west])",
            output: "2 x West: [[50, 62, 38], [24, 30, 16]]\n0.5 x West: [[12.5, 15.5, 9.5], [6.0, 7.5, 4.0]]",
          },
        },
      ],

      programming: {
        intro:
          "Two six-line functions add and scale whole grids in Python — plus the shape guard that refuses mismatched sheets before they can produce a nonsense total. Honest linear-algebra code starts exactly here.",
        code: "def add(A, B):\n    if len(A) != len(B) or len(A[0]) != len(B[0]):\n        raise ValueError(\"shapes must agree exactly\")\n    return [[a + b for a, b in zip(ra, rb)] for ra, rb in zip(A, B)]\n\ndef scale(k, A):\n    return [[k * a for a in row] for row in A]\n\nwest = [[25, 31, 19], [12, 15, 8]]\neast = [[17, 22, 14], [9, 11, 10]]\nprint(\"combined:\", add(west, east))\nprint(\"half pace:\", scale(0.5, west))\ntry:\n    add(west, [[1, 2], [3, 4], [5, 6]])\nexcept ValueError as e:\n    print(\"refused:\", e)",
        output: "combined: [[42, 53, 33], [21, 26, 18]]\nhalf pace: [[12.5, 15.5, 9.5], [6.0, 7.5, 4.0]]\nrefused: shapes must agree exactly",
        explanation: [
          "The guard checks rows then columns before any arithmetic: a 2 × 3 sheet plus a 3 × 2 sheet would pair cells with different meanings, so the function refuses rather than guess.",
          "zip(A, B) pairs whole rows, and the inner zip pairs slots inside each row — the light-table construction, twice nested.",
          "The try/except at the end shows the guard firing: mismatched shapes raise before any wrong number can escape.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Model ensembles add. When three models each hand you a prediction sheet — one row per customer, one column per outcome — the ensemble's answer is their sum scaled by 1/3: add the sheets, turn the dial. Random forests and gradient-boosted committees are built and blended this way, and averaging prediction grids is often the cheapest accuracy gain in the toolbox.",
          "Residual networks — the ResNets behind modern image recognition — are addition machines at heart: each block learns a correction grid and the architecture ADDS it to the incoming signal, so a block only has to capture what should change, never restate everything. And every data pipeline you will ever run starts with centering: subtract a mean row from the data matrix — an entry-wise subtraction between same-shape grids — before PCA or training. The humble slot-by-slot rules carry real models.",
        ],
        usedBy: [
          "model ensembles (averaging prediction matrices)",
          "ResNet skip connections (adding a correction grid)",
          "feature standardization (subtracting the mean row)",
          "PCA preprocessing (centered data matrices)",
        ],
      },

      exercises: [
        {
          id: "c-05-e1",
          tier: "beginner",
          title: "Add and scale a pair of 2 × 2 grids",
          prompt:
            "Let A = [[3, 8],[1, 5]] and B = [[2, 1],[4, 6]]. Compute A + B and 3·A by hand, showing every entry's arithmetic, and state the shape of both results. Then compute 3·A + B in one pass (first scale, then add), and finally verify in Python that (A + B) + A gives exactly the same grid as computing 2·A + B directly — brackets moving is a claim worth checking, not assuming.",
          hint: "Addition pairs same-position cells only; scaling multiplies every cell. Both keep the shape.",
          solution: {
            approach:
              "Work entry by entry with the two rules: sums pair same-position cells, scaling multiplies every cell by the dial. Then check the rearrangement claim by computing both sides separately — the slot-by-slot rules behave like ordinary number arithmetic because each cell is doing ordinary number arithmetic.",
            steps: [
              { do: "Add the grids cell by cell.", math: "A + B = [[3+2, 8+1],[1+4, 5+6]] = [[5, 9],[5, 11]]" },
              { do: "Scale A by 3.", math: "3·A = [[9, 24],[3, 15]]" },
              { do: "Scale-then-add in one pass.", math: "3·A + B = [[9+2, 24+1],[3+4, 15+6]] = [[11, 25],[7, 21]]" },
              { do: "Rearranged: double A first, then add (A + B) + A.", math: "(A + B) + A = [[5+3, 9+8],[5+1, 11+5]] = [[8, 17],[6, 16]] = 2·A + B" },
            ],
            answer:
              "A + B = [[5, 9],[5, 11]], 3·A = [[9, 24],[3, 15]], both 2 × 2; 3·A + B = [[11, 25],[7, 21]]. And (A + B) + A = [[8, 17],[6, 16]] matches 2·A + B exactly — brackets can move because every cell is adding ordinary numbers.",
            check: {
              code: "A = [[3, 8], [1, 5]]\nB = [[2, 1], [4, 6]]\nadd = [[a + b for a, b in zip(ra, rb)] for ra, rb in zip(A, B)]\nscale3 = [[3 * a for a in row] for row in A]\nprint(\"A+B:\", add)\nprint(\"3A:\", scale3)\nprint(\"3A+B:\", [[3 * a + b for a, b in zip(ra, rb)] for ra, rb in zip(A, B)])\nprint(\"(A+B)+A:\", [[a + b + c for a, b, c in zip(r1, r2, r3)] for r1, r2, r3 in zip(add, A, A)])",
              output: "A+B: [[5, 9], [5, 11]]\n3A: [[9, 24], [3, 15]]\n3A+B: [[11, 25], [7, 21]]\n(A+B)+A: [[11, 25], [7, 21]]",
            },
          },
        },
        {
          id: "c-05-e2",
          tier: "intermediate",
          title: "Two-store week totals, and a refusal",
          prompt:
            "Two stores log two products over Monday and Tuesday (rows: store 1, store 2; columns: cake, coffee): Monday = [[120, 34],[95, 22]], Tuesday = [[140, 41],[110, 18]]. (a) Compute the two-day totals grid. (b) Compute the per-day average grid (totals scaled by 0.5). (c) A colleague proposes adding Monday to the 2 × 3 grid [[1, 2, 3],[4, 5, 6]] 'since both have even size' — explain why that must be refused, in one sentence. Verify (a) and (b) in Python.",
          hint: "Add the same-position cells for the totals; the average is the totals times 0.5. For (c), think about what each cell would mean.",
          solution: {
            approach:
              "Add the two same-shape sheets cell by cell, then scale the totals by 0.5 for the daily average — add first, then turn the dial. The refusal comes from meaning, not counting: cells can only pair with cells that describe the same thing.",
            steps: [
              { do: "Two-day totals, cell by cell.", math: "[[120+140, 34+41],[95+110, 22+18]] = [[260, 75],[205, 40]]" },
              { do: "Daily average: the totals at half pace.", math: "0.5 × [[260, 75],[205, 40]] = [[130, 37.5],[102.5, 20]]" },
              { do: "The refusal: a 2 × 2 sheet and a 2 × 3 sheet pair cells that mean different things.", math: "2 × 2 and 2 × 3 → shapes differ → sum undefined" },
            ],
            answer:
              "Totals [[260, 75],[205, 40]]; daily averages [[130, 37.5],[102.5, 20]]. The colleague's addition must be refused because shape agreement is about matched meanings — the 2 × 3 grid has a column the Monday sheet does not, so some of its cells have no honest partners at all.",
            check: {
              code: "mon = [[120, 34], [95, 22]]\ntue = [[140, 41], [110, 18]]\ntotals = [[a + b for a, b in zip(rm, rt)] for rm, rt in zip(mon, tue)]\nprint(\"totals:\", totals)\nprint(\"daily average:\", [[0.5 * a for a in row] for row in totals])\nprint(\"mon is 2 x\", len(mon[0]), \", odd grid is 2 x 3 -> refused\")",
              output: "totals: [[260, 75], [205, 40]]\ndaily average: [[130.0, 37.5], [102.5, 20.0]]\nmon is 2 x 2 , odd grid is 2 x 3 -> refused",
            },
          },
        },
        {
          id: "c-05-e3",
          tier: "advanced",
          title: "The algebra of sheets reduces to the algebra of numbers",
          prompt:
            "Take A = [[2, 0],[1, 3]], B = [[1, 4],[2, 0]] and C = [[5, 1],[0, 2]]. (a) Verify numerically that (A + B) + C = A + (B + C). (b) Verify numerically that 3·(A + B) = 3·A + 3·B. (c) Then explain, in words, why BOTH facts are guaranteed in advance by looking at a single cell — which ordinary number fact is doing the work? (d) Finally, construct a same-shape grid D such that A + D = 0 (the blank sheet), and say what D is called.",
          hint: "For (c), write out what the (i, j) cell of each side computes. For (d), think about what each cell of D must be for the sum to come out zero everywhere.",
          solution: {
            approach:
              "Compute both sides of each identity on real numbers, then inspect any single cell: the grid statements are the number statements (a + b) + c = a + (b + c) and k(a + b) = ka + kb, run in parallel across all cells. The zero partner negates every cell.",
            steps: [
              { do: "Left side of associativity.", math: "A + B = [[3, 4],[3, 3]],   (A + B) + C = [[8, 5],[3, 5]]" },
              { do: "Right side.", math: "B + C = [[6, 5],[2, 2]],   A + (B + C) = [[8, 5],[3, 5]] ✓" },
              { do: "Distributing the dial.", math: "A + B = [[3, 4],[3, 3]],   3·(A + B) = [[9, 12],[9, 9]]" },
              { do: "And the other route.", math: "3·A + 3·B = [[6, 0],[3, 9]] + [[3, 12],[6, 0]] = [[9, 12],[9, 9]] ✓" },
              { do: "Per cell it is just number arithmetic.", math: "(aᵢⱼ + bᵢⱼ) + cᵢⱼ = aᵢⱼ + (bᵢⱼ + cᵢⱼ),   k·(aᵢⱼ + bᵢⱼ) = k·aᵢⱼ + k·bᵢⱼ" },
              { do: "The zero partner negates every cell.", math: "D = [[−2, 0],[−1, −3]],   A + D = [[0, 0],[0, 0]] = 0" },
            ],
            answer:
              "Both identities hold — [[8, 5],[3, 5]] on both sides of (a), [[9, 12],[9, 9]] on both sides of (b) — because entry cell (i, j) of each side is literally the same ordinary-number computation, and numbers associate and distribute. D = [[−2, 0],[−1, −3]] is the additive inverse of A: adding it gives the zero matrix, the blank sheet.",
            check: {
              code: "A = [[2, 0], [1, 3]]\nB = [[1, 4], [2, 0]]\nC = [[5, 1], [0, 2]]\nadd = lambda X, Y: [[a + b for a, b in zip(rx, ry)] for rx, ry in zip(X, Y)]\nscale = lambda k, X: [[k * a for a in row] for row in X]\nprint(\"(A+B)+C:\", add(add(A, B), C))\nprint(\"A+(B+C):\", add(A, add(B, C)))\nprint(\"3(A+B):\", scale(3, add(A, B)))\nprint(\"3A+3B:\", add(scale(3, A), scale(3, B)))\nprint(\"A+D:\", add(A, [[-2, 0], [-1, -3]]))",
              output: "(A+B)+C: [[8, 5], [3, 5]]\nA+(B+C): [[8, 5], [3, 5]]\n3(A+B): [[9, 12], [9, 9]]\n3A+3B: [[9, 12], [9, 9]]\nA+D: [[0, 0], [0, 0]]",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-05-q1",
          prompt: "A is 3 × 4 and B is 4 × 3. What is A + B?",
          options: [
            "Undefined — the shapes differ, even though both grids hold 12 entries",
            "A 3 × 4 grid of entry-wise sums",
            "A 4 × 3 grid of entry-wise sums",
            "A 12 × 12 grid",
          ],
          correctIndex: 0,
          explanation:
            "Same entry count is not same layout: the 3 × 4 sheet has four slots per row, the 4 × 3 sheet has three, so their cells describe different things and cannot pair. Addition demands identical shapes — it refuses, it does not approximate.",
        },
        {
          id: "c-05-q2",
          prompt: "[[1, 2],[3, 4]] + [[10, 20],[30, 40]] = ?",
          options: [
            "[[11, 22],[33, 44]]",
            "[[10, 40],[90, 160]]",
            "[[11, 202],[303, 404]]",
            "[[5, 10],[15, 20]]",
          ],
          correctIndex: 0,
          explanation:
            "Each cell meets its same-position partner: 1+10 = 11, 2+20 = 22, 3+30 = 33, 4+40 = 44. The second option multiplies the entries — that is a different (and here, undefined-in-this-lesson) operation, not addition.",
        },
        {
          id: "c-05-q3",
          prompt: "What is 0.5 · [[10, 4],[6, 8]]?",
          options: [
            "[[5, 2],[3, 4]]",
            "[[10.5, 4.5],[6.5, 8.5]]",
            "[[9.5, 3.5],[5.5, 7.5]]",
            "[[20, 8],[12, 16]]",
          ],
          correctIndex: 0,
          explanation:
            "The dial multiplies every cell: 10→5, 4→2, 6→3, 8→4. The last option divides instead of multiplying (that would be 2 · A), and the middle options add 0.5 to each cell — scaling is multiplication, never addition.",
        },
      ],

      misconceptions: [
        {
          myth: "If two grids have the same number of entries, you can add them.",
          why: "3 × 4 and 4 × 3 both hold twelve numbers, so they feel interchangeable — same size, same everything.",
          reality:
            "Entry count is not layout: 3 × 4 pairs each row with four slots against rows with three, so cells cannot find meaning-matched partners. Addition requires the exact same shape, and is undefined otherwise.",
        },
        {
          myth: "To add grids, you add the first grid's rows to the second grid's columns (or some other cross-pairing).",
          why: "Rows and columns are both 'lines of the grid', so a mixed pairing feels as plausible as the honest one.",
          reality:
            "Addition pairs each cell only with the cell in the same position of the other grid — row i with row i, column j with column j. Cross-pairings are what the NEXT lesson's multiplication does, on purpose, with a different rule.",
        },
        {
          myth: "Entry-wise addition is baby arithmetic that real machine learning never uses.",
          why: "It looks trivial next to the glamorous matrix multiplication everyone name-drops.",
          reality:
            "Ensembles average prediction grids, ResNets add correction grids to their inputs, and every pipeline centers data by subtracting a mean grid. The humble slot-by-slot sum is load-bearing in production models.",
        },
      ],

      takeaways: [
        "Grids add slot by slot — each cell meets only its same-position partner.",
        "Shapes must agree exactly: same entry count is not same layout, and a mismatched sum is refused, not approximated.",
        "Scaling is one dial for the whole sheet: k·A multiplies every cell, keeping the shape.",
        "Both rules are the vector rules, applied to every row at once — brackets move and dials distribute because ordinary numbers do.",
      ],
    },
    // =========================================================================
    // c-06 — MATRIX MULTIPLICATION
    // =========================================================================
    {
      slug: "c-06",
      title: "Matrix Multiplication: Composing Transformations",
      minutes: 40,
      summary:
        "The famous row-times-column rule is not a ritual: it is the single grid that replaces two chained machines. Inner dimensions must agree, each output cell is a dot product, and the order of chaining changes everything.",
      objectives: [
        "Compute each entry of a matrix product as a row·column dot product",
        "Apply the inner-dimensions rule (m×n)·(n×p) = (m×p) to decide if a product exists",
        "Read A·B as composed machines: B acts first, then A",
        "Demonstrate with numbers that A·B ≠ B·A in general — order matters",
      ],
      prerequisites: ["c-05"],

      analogy: {
        scene:
          "The parcel-sorting hall runs two machines in a row on the same conveyor. Machine One reads each incoming parcel's weight and size and stamps a three-digit routing code on it; Machine Two reads any three-digit code and prints the final bay address. The floor manager, tired of walking the whole line for every new parcel type, asks the maintenance team one question: can you build a single machine that, fed the raw weight and size, prints exactly the bay address the pair would have printed? They can. It is a new box, and it is not either of the old ones.",
        bridge:
          "Matrix multiplication is that manufactured replacement box: the one grid that does exactly what two chained grids do, in one step — and its entries are built, cell by cell, by asking which raw input reaches which final output through which middle stop.",
      },

      intuition: [
        "Recall the machine costume: a grid takes a list in and gives a list back, each output slot being one row of the grid dotted against the input — the agreement meter from the dot-product lesson, used as a recipe. Now chain two such machines: the second eats the first's output. Parcel in, code, bay address. The chain itself behaves like one machine with its own grid, and the whole job of this lesson is to work out that grid's entries from the two originals.",
        "Here is the honest way to find any cell of the replacement box. Ask: how does raw input slot j influence final output slot i? Raw slot j first influences the middle stops — through the entries of machine B's column j — and each middle stop k then passes its influence on to final slot i through machine A's row i. Total influence = sum over all middle stops: entry aᵢ₁ times the j-entry of middle stop 1, plus aᵢ₂ times the j-entry of stop 2, and so on. That is nothing but row i of A dotted with column j of B — the famous rule, and now you know where it lives: it is a bookkeeping of influence through the chain.",
        "The shape rule falls out of the plumbing rather than the paperwork. Machine B's outputs must be exactly the list size machine A eats, or the conveyor jams: A's column count has to equal B's row count. Those are the two numbers that touch — the inner dimensions — and they must match. The outer numbers never meet and simply become the replacement box's shape: an m-row A and a p-column B give an m × p product.",
        "Order matters, and the machines make it obvious. The replacement for 'code first, then address' is not the replacement for 'address first, then code' — one of those orderings might not even make physical sense. Standardise a dataset and then rotate it, versus rotate first and then standardise: the same two machines, the same dial settings, different lines and different answers. Chaining is a sequence, and sequences are not symmetric: write the boxes in the order the parcels meet them, and remember that in the product A·B the right-hand machine acts FIRST.",
      ],

      terminology: [
        {
          term: "Matrix multiplication",
          symbol: "A·B",
          plain: "The one-box replacement for two chained machines.",
          formal: "(A·B)ᵢⱼ = row i of A · column j of B, a dot product per entry; defined only when A's columns equal B's rows.",
        },
        {
          term: "Inner dimensions",
          plain: "The two numbers that touch in the shape pair — they must agree or the conveyor jams.",
          formal: "For (m × n)·(n × p): the shared n is the inner pair; the product is m × p.",
        },
        {
          term: "Row-times-column rule",
          plain: "Each output cell pairs one row of the left grid with one column of the right.",
          formal: "(A·B)ᵢⱼ = ∑ₖ aᵢₖ·bₖⱼ = aᵢ₁b₁ⱼ + aᵢ₂b₂ⱼ + … + aᵢₙbₙⱼ.",
        },
        {
          term: "Composition",
          plain: "Chaining machines: the output of one fed straight into the next.",
          formal: "Applying B then A is applying the composition A∘B; in matrix language (A·B)·x = A·(B·x) for every input list x.",
        },
        {
          term: "Non-commutativity",
          plain: "Order matters — swapping the boxes changes the line, sometimes fatally.",
          formal: "In general A·B ≠ B·A: the two products can differ in entries, or in shape, or one can exist while the other is undefined.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "Multiply two grids (A·B) — then swap the order and compare",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -0.5,
              xMax: 4.6,
              yMin: -0.5,
              yMax: 1.8,
              segments: [
                { x1: 0, y1: 0, x2: 1, y2: 0, color: "#7c3aed" },
                { x1: 1, y1: 0, x2: 1, y2: 1, color: "#7c3aed" },
                { x1: 1, y1: 1, x2: 0, y2: 1, color: "#7c3aed" },
                { x1: 0, y1: 1, x2: 0, y2: 0, color: "#7c3aed", label: "unit tile" },
                { x1: 0, y1: 0, x2: 1, y2: 0, color: "#0ea5e9", dashed: true },
                { x1: 1, y1: 0, x2: 2, y2: 1, color: "#0ea5e9", dashed: true },
                { x1: 2, y1: 1, x2: 1, y2: 1, color: "#0ea5e9", dashed: true },
                { x1: 1, y1: 1, x2: 0, y2: 0, color: "#0ea5e9", dashed: true, label: "after B (shear)" },
                { x1: 0, y1: 0, x2: 2, y2: 0, color: "#059669" },
                { x1: 2, y1: 0, x2: 4, y2: 1, color: "#059669" },
                { x1: 4, y1: 1, x2: 2, y2: 1, color: "#059669" },
                { x1: 2, y1: 1, x2: 0, y2: 0, color: "#059669", label: "after A·B (shear, then stretch)" },
              ],
            }),
            caption:
              "Composing machines on the unit tile: the shear B = [[1, 1],[0, 1]] slants the tile sideways (dashed), then the stretch A = [[2, 0],[0, 1]] widens the slanted tile (green). The composed machine A·B does both in one step — and doing them in the other order draws a visibly different picture.",
            alt:
              "A coordinate grid showing a small violet unit square, a dashed sky-blue slanted parallelogram of the same height, and a green parallelogram twice as wide, illustrating a shear followed by a horizontal stretch.",
          },
        },
      ],

      derivation: {
        title: "Building the replacement box, entry by entry",
        intro:
          "Feed a probe through the chain and track where its influence lands — that is all the row-times-column rule is. Two chained machines, one probe, and the entries of the composed grid fall out.",
        steps: [
          {
            do: "Machine B is an n × p grid: it eats p-slot inputs and produces n slots; output slot k is row k of B dotted with the input.",
            math: "yₖ = bₖ₁x₁ + bₖ₂x₂ + … + bₖₚxₚ   (k = 1 … n)",
            why: "The machine costume from the matrices lesson: each output slot is one row used as a recipe against the input.",
          },
          {
            do: "Machine A is m × n: it eats the n slots of y and produces m slots; slot i is row i of A dotted with y.",
            math: "zᵢ = aᵢ₁y₁ + aᵢ₂y₂ + … + aᵢₙyₙ   (i = 1 … m)",
          },
          {
            do: "The chain eats x and produces z — so the replacement box has m outputs per p inputs: shape m × p, whatever happens inside.",
            math: "replacement box: p slots in → m slots out",
          },
          {
            do: "To read entry (i, j) of the replacement box, feed the probe eⱼ — the list with 1 in slot j and 0 elsewhere (a unit vector).",
            math: "x = eⱼ = (0, …, 1, …, 0),   the 1 in slot j",
            why: "Entry (i, j) must answer: what does the chain do to raw slot j? The probe isolates exactly that question.",
          },
          {
            do: "Through machine B, the probe's influence on stop k is bₖⱼ — so the middle list y comes out as column j of B.",
            math: "y = (b₁ⱼ, b₂ⱼ, …, bₙⱼ) = column j of B",
            why: "Dotting a row of B with a single-1 probe keeps only that row's j-th entry — the selection trick from the dot-product lesson.",
          },
          {
            do: "Machine A then turns that middle list into m slots; slot i is row i of A dotted with column j of B.",
            math: "(A·B)ᵢⱼ = aᵢ₁b₁ⱼ + aᵢ₂b₂ⱼ + … + aᵢₙbₙⱼ = row i of A · column j of B",
          },
          {
            do: "The plumbing demands A's rows have n slots (B's output count) — the inner dimensions — and the box's shape is m × p.",
            math: "(m × n)·(n × p) = (m × p)   — inner numbers must agree",
          },
        ],
        result:
          "(A·B)ᵢⱼ = row i of A · column j of B, legal only when the inner dimensions match: (m × n)·(n × p) = m × p. The replacement box runs B first, then A — order preserved, order meaningful.",
      },

      examples: [
        {
          title: "Example 1 — Shear, then stretch — and the swapped order",
          problem:
            "Let A = [[2, 0],[0, 1]] (stretch everything sideways) and B = [[1, 1],[0, 1]] (shear: slide the top edge right). Compute A·B and B·A, and say what each composed machine does to the unit tile.",
          steps: [
            { do: "A·B, entry by entry: rows of A against columns of B.", math: "row 1 of A · col 1 of B: 2×1 + 0×0 = 2;   · col 2: 2×1 + 0×1 = 2" },
            { do: "Second row of A.", math: "row 2 of A · col 1: 0×1 + 1×0 = 0;   · col 2: 0×1 + 1×1 = 1" },
            { do: "So A·B = [[2, 2],[0, 1]] — shear first, then stretch.", math: "A·B = [[2, 2],[0, 1]]" },
            { do: "Now B·A: rows of B against columns of A.", math: "row 1 of B · col 1 of A: 1×2 + 1×0 = 2;   · col 2: 1×0 + 1×1 = 1" },
            { do: "Second row of B.", math: "row 2 of B · col 1: 0×2 + 1×0 = 0;   · col 2: 0×0 + 1×1 = 1" },
            { do: "B·A = [[2, 1],[0, 1]] — stretch first, then shear: a different grid.", math: "B·A = [[2, 1],[0, 1]] ≠ A·B" },
          ],
          answer:
            "A·B = [[2, 2],[0, 1]] (shear, then stretch: the tile ends up 4 wide at the top) while B·A = [[2, 1],[0, 1]] (stretch, then shear: top edge reaches 3). Same two machines, opposite order, different replacement boxes — and the tile pictures differ visibly, which is the whole non-commutativity story in one image.",
          check: {
            code: "A = [[2, 0], [0, 1]]\nB = [[1, 1], [0, 1]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(len(Q))) for j in range(len(Q[0]))] for i in range(len(P))]\nprint(\"A*B (shear, then stretch):\", matmul(A, B))\nprint(\"B*A (stretch, then shear):\", matmul(B, A))",
            output: "A*B (shear, then stretch): [[2, 2], [0, 1]]\nB*A (stretch, then shear): [[2, 1], [0, 1]]",
          },
        },
        {
          title: "Example 2 — The shape rule with rectangular grids",
          problem:
            "C = [[1, 2, 0],[0, 1, 3]] is 2 × 3; D = [[2, 1],[1, 0],[3, 2]] is 3 × 2. Compute C·D and D·C, and give both shapes.",
          steps: [
            { do: "Inner dimensions: 2×3 · 3×2 — the touching 3s agree, so C·D is 2 × 2.", math: "(2 × 3)·(3 × 2) = 2 × 2" },
            { do: "Entry (1,1) of C·D: row 1 of C against column 1 of D.", math: "1×2 + 2×1 + 0×3 = 4" },
            { do: "The rest of C·D.", math: "(1,2): 1×1 + 2×0 + 0×2 = 1;   (2,1): 0×2 + 1×1 + 3×3 = 10;   (2,2): 0×1 + 1×0 + 3×2 = 6" },
            { do: "C·D = [[4, 1],[10, 6]]. Now the other order: 3×2 · 2×3 = 3 × 3.", math: "(3 × 2)·(2 × 3) = 3 × 3" },
            { do: "Row 1 of D against the columns of C.", math: "2×1 + 1×0 = 2,   2×2 + 1×1 = 5,   2×0 + 1×3 = 3" },
            { do: "Rows 2 and 3 of D the same way.", math: "D·C = [[2, 5, 3],[1, 2, 0],[3, 8, 6]]" },
          ],
          answer:
            "C·D = [[4, 1],[10, 6]] (2 × 2) and D·C = [[2, 5, 3],[1, 2, 0],[3, 8, 6]] (3 × 3). Both orders are legal here, and they are not even the same size — nine entries versus four. When the shapes are rectangular, 'which order' changes what kind of object you even get back.",
          check: {
            code: "C = [[1, 2, 0], [0, 1, 3]]\nD = [[2, 1], [1, 0], [3, 2]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(len(Q))) for j in range(len(Q[0]))] for i in range(len(P))]\nCD, DC = matmul(C, D), matmul(D, C)\nprint(\"C*D (2x2):\", CD)\nprint(\"D*C (3x3):\", DC)",
            output: "C*D (2x2): [[4, 1], [10, 6]]\nD*C (3x3): [[2, 5, 3], [1, 2, 0], [3, 8, 6]]",
          },
        },
      ],

      programming: {
        intro:
          "Matrix multiplication in pure Python is three nested loops — one for the output row, one for the output column, and one that walks the middle stops of the chain. Twenty honest lines, and never a numpy in sight.",
        code: "def matmul(A, B):\n    if len(A[0]) != len(B):\n        raise ValueError(\"inner shapes must agree\")\n    return [[sum(A[i][k] * B[k][j] for k in range(len(B)))\n             for j in range(len(B[0]))] for i in range(len(A))]\n\nA = [[2, 0], [0, 1]]   # stretch sideways\nB = [[1, 1], [0, 1]]   # shear\nprint(\"A*B (shear, then stretch):\", matmul(A, B))\nprint(\"B*A (stretch, then shear):\", matmul(B, A))\nC = [[1, 2, 0], [0, 1, 3]]\nD = [[2, 1], [1, 0], [3, 2]]\nprint(\"C*D:\", matmul(C, D), \"  D*C:\", matmul(D, C))",
        output: "A*B (shear, then stretch): [[2, 2], [0, 1]]\nB*A (stretch, then shear): [[2, 1], [0, 1]]\nC*D: [[4, 1], [10, 6]]   D*C: [[2, 5, 3], [1, 2, 0], [3, 8, 6]]",
        explanation: [
          "The guard fires on jammed conveyors: if the left grid's column count is not the right grid's row count, no product exists and the function says so instead of inventing one.",
          "The i loop walks output rows (from A), the j loop walks output columns (from B), and the k loop is the chain's middle stops — the dot product being assembled.",
          "The last two prints show both rectangular products: C·D is 2 × 2 while D·C is 3 × 3 — order changes even the shape.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "A deep neural network is a chain of machines, each layer a weight grid: input list in, layer's grid runs, next layer runs on that output. Forward pass equals a stack of matrix multiplications — which is why GPUs, hardware built to multiply matrices in parallel, are the engines of modern AI, and why 'how many matrix-multiply operations per second' is a real benchmark for training hardware.",
          "Preprocessing pipelines compose the same way. Standardise features (a grid operation), then project onto PCA components (another grid): the composed operation is one matrix product, and the order is a modelling decision — standardise-then-project is standard practice precisely because rotating first would smear the units the standardiser needs. And inside every transformer, the attention scores are computed as the matrix product Q·Kᵀ — queries times keys — one big row-by-column job per attention head.",
        ],
        usedBy: [
          "deep neural networks (chained layer matrices)",
          "transformer attention (the Q·Kᵀ product)",
          "PCA pipelines (standardise, then project)",
          "computer-graphics transforms (rotate · scale chains)",
        ],
      },

      exercises: [
        {
          id: "c-06-e1",
          tier: "beginner",
          title: "A first product, both ways round",
          prompt:
            "Let A = [[1, 2],[3, 4]] and B = [[5, 6],[7, 8]]. Compute A·B entry by entry (rows of A dotted with columns of B), showing each of the four dot products, then compute B·A the same way. Are the two products equal? Verify both in Python.",
          hint: "Entry (i, j) = row i of the left grid · column j of the right grid. Do all four for A·B, then all four for B·A.",
          solution: {
            approach:
              "Compute each of the four entries of each product as a two-slot dot product: first slot times first slot, plus second times second. Then compare the grids entry by entry.",
            steps: [
              { do: "A·B, top row.", math: "row 1 of A · col 1 of B: 1×5 + 2×7 = 19;   · col 2: 1×6 + 2×8 = 22" },
              { do: "A·B, bottom row.", math: "row 2 of A · col 1: 3×5 + 4×7 = 43;   · col 2: 3×6 + 4×8 = 50" },
              { do: "So A·B = [[19, 22],[43, 50]].", math: "A·B = [[19, 22],[43, 50]]" },
              { do: "B·A, top row.", math: "row 1 of B · col 1 of A: 5×1 + 6×3 = 23;   · col 2: 5×2 + 6×4 = 34" },
              { do: "B·A, bottom row.", math: "row 2 of B · col 1: 7×1 + 8×3 = 31;   · col 2: 7×2 + 8×4 = 46" },
              { do: "Compare.", math: "B·A = [[23, 34],[31, 46]] ≠ A·B" },
            ],
            answer:
              "A·B = [[19, 22],[43, 50]] but B·A = [[23, 34],[31, 46]] — not a single entry agrees (19 vs 23, 22 vs 34, 43 vs 31, 50 vs 46). Even with both products legal and both 2 × 2, swapping the order gives a genuinely different machine.",
            check: {
              code: "A = [[1, 2], [3, 4]]\nB = [[5, 6], [7, 8]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\nprint(\"A*B:\", matmul(A, B))\nprint(\"B*A:\", matmul(B, A))",
              output: "A*B: [[19, 22], [43, 50]]\nB*A: [[23, 34], [31, 46]]",
            },
          },
        },
        {
          id: "c-06-e2",
          tier: "intermediate",
          title: "Shape drill, then real numbers",
          prompt:
            "M = [[2, 1],[1, 1],[0, 2]] is 3 × 2 and N = [[1, 3],[2, 0]] is 2 × 2. (a) Is M·N defined? Give its shape. (b) Is N·M defined? Why? (c) Is M·M defined? Why? (d) Compute M·N numerically, showing at least the (1,1) and (3,2) entries as row·column dot products, and verify in Python that M·N comes out while the attempt at N·M is refused by the shape guard.",
          hint: "Write the shape pairs and check the touching numbers: (3×2)·(2×2), (2×2)·(3×2), (3×2)·(3×2).",
          solution: {
            approach:
              "Set out the three shape pairs and read the inner dimensions: a product exists whenever the touching numbers match, with the outer numbers as its shape. Only M·N survives the test, so compute that one with row-times-column dot products and let the guard demonstrate the refusal of N·M.",
            steps: [
              { do: "M·N: (3 × 2)·(2 × 2) — inner 2s agree.", math: "M·N is 3 × 2" },
              { do: "N·M: (2 × 2)·(3 × 2) — N's 2 columns must feed M's 3 rows, and 2 ≠ 3.", math: "N·M undefined (conveyor jams)" },
              { do: "M·M: (3 × 2)·(3 × 2) — M's 2 columns cannot feed M's 3 rows.", math: "M·M undefined" },
              { do: "Entry (1,1) of M·N.", math: "row 1 of M · col 1 of N: 2×1 + 1×2 = 4" },
              { do: "Entry (3,2) of M·N.", math: "row 3 of M · col 2 of N: 0×3 + 2×0 = 0" },
              { do: "The full product.", math: "M·N = [[4, 6],[3, 3],[4, 0]]" },
            ],
            answer:
              "M·N is defined (3 × 2 result) and equals [[4, 6],[3, 3],[4, 0]] — with (1,1) = 4 and (3,2) = 0 as shown. N·M is undefined: N has 2 columns but M has 3 rows, and 2 ≠ 3 jams the conveyor; M·M is undefined for the same reason. Rectangular grids make order matter at the level of existence, before any numbers are computed.",
            check: {
              code: "M = [[2, 1], [1, 1], [0, 2]]\nN = [[1, 3], [2, 0]]\ndef matmul(P, Q):\n    if len(P[0]) != len(Q):\n        raise ValueError(\"shape guard: %dx%d times %dx%d jams\" % (len(P), len(P[0]), len(Q), len(Q[0])))\n    return [[sum(P[i][k] * Q[k][j] for k in range(len(Q))) for j in range(len(Q[0]))] for i in range(len(P))]\nprint(\"M*N:\", matmul(M, N))\ntry:\n    matmul(N, M)\nexcept ValueError as e:\n    print(\"N*M refused:\", e)",
              output: "M*N: [[4, 6], [3, 3], [4, 0]]\nN*M refused: shape guard: 2x2 times 3x2 jams",
            },
          },
        },
        {
          id: "c-06-e3",
          tier: "advanced",
          title: "Rotate and stretch: the same two machines, two different chains",
          prompt:
            "Let R = [[0, −1],[1, 0]] (quarter-turn anti-clockwise) and S = [[2, 0],[0, 3]] (stretch: double sideways, triple up). (a) Compute R·S and S·R. (b) Run R·S on the input (1, 1), showing both stages (S first, then R). (c) Run S·R on (1, 1), again showing both stages (R first, then S). (d) Explain why the two final answers differ, and what that means for a data pipeline that must both standardise and rotate.",
          hint: "R·(x, y) = (−y, x) turns any arrow a quarter circle; S·(x, y) = (2x, 3y) stretches the two axes by different factors.",
          solution: {
            approach:
              "Compute both product grids with row-times-column dots, then run each chain on (1, 1) in two stages: for R·S, apply S then R; for S·R, apply R then S. The stretch multiplies the two slots by different factors, so it matters whether the turn happens before or after the uneven stretch.",
            steps: [
              { do: "R·S: rows of R against columns of S.", math: "row 1 of R · col 1 of S: 0×2 + (−1)×0 = 0;   · col 2: 0×0 + (−1)×3 = −3" },
              { do: "Second row of R.", math: "row 2 of R · col 1: 1×2 + 0×0 = 2;   · col 2: 1×0 + 0×3 = 0" },
              { do: "So R·S = [[0, −3],[2, 0]]; by the same work S·R = [[0, −2],[3, 0]].", math: "R·S = [[0, −3],[2, 0]],   S·R = [[0, −2],[3, 0]]" },
              { do: "Run R·S on (1, 1): stretch first.", math: "S·(1, 1) = (2, 3),   then R·(2, 3) = (−3, 2)" },
              { do: "Run S·R on (1, 1): turn first.", math: "R·(1, 1) = (−1, 1),   then S·(−1, 1) = (−2, 3)" },
              { do: "Different final positions.", math: "(−3, 2) ≠ (−2, 3)" },
            ],
            answer:
              "R·S = [[0, −3],[2, 0]] sends (1, 1) to (−3, 2); S·R = [[0, −2],[3, 0]] sends it to (−2, 3). The stretch is uneven (×2 sideways but ×3 up), so turning after the stretch doubles and triples different slots than turning before it. For data pipelines the moral is exact: standardise-then-rotate and rotate-then-standardise are different pipelines — order is a modelling decision, not a stylistic one.",
            check: {
              code: "R = [[0, -1], [1, 0]]\nS = [[2, 0], [0, 3]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\nrun = lambda M, v: [sum(M[i][k] * v[k] for k in range(2)) for i in range(2)]\nprint(\"R*S:\", matmul(R, S), \" S*R:\", matmul(S, R))\nprint(\"R*S on (1,1):\", run(matmul(R, S), (1, 1)))\nprint(\"stages: S\", run(S, (1, 1)), \"then R\", run(R, run(S, (1, 1))))\nprint(\"S*R on (1,1):\", run(matmul(S, R), (1, 1)))\nprint(\"stages: R\", run(R, (1, 1)), \"then S\", run(S, run(R, (1, 1))))",
              output: "R*S: [[0, -3], [2, 0]]  S*R: [[0, -2], [3, 0]]\nR*S on (1,1): [-3, 2]\nstages: S [2, 3] then R [-3, 2]\nS*R on (1,1): [-2, 3]\nstages: R [-1, 1] then S [-2, 3]",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-06-q1",
          prompt: "A is 2 × 3 and B is 3 × 4. What shape is A·B?",
          options: [
            "2 × 4 — the outer numbers survive",
            "3 × 3 — the inner numbers survive",
            "2 × 3 — the left grid's shape",
            "Undefined — rectangles cannot multiply",
          ],
          correctIndex: 0,
          explanation:
            "The touching numbers are 3 and 3: they agree, so the product exists, and the untouched outer numbers 2 and 4 become its shape. Rectangular grids multiply happily whenever the inner pair matches.",
        },
        {
          id: "c-06-q2",
          prompt: "Entry (i, j) of A·B is:",
          options: [
            "row i of A dotted with column j of B",
            "row i of A dotted with row j of B",
            "aᵢⱼ × bᵢⱼ — the entry-wise product",
            "column i of B dotted with row j of A",
          ],
          correctIndex: 0,
          explanation:
            "Rows from the left grid, columns from the right, paired into dot products: (A·B)ᵢⱼ = aᵢ₁b₁ⱼ + … + aᵢₙbₙⱼ. The entry-wise product (option three) is a different operation some tools offer separately — it is not matrix multiplication.",
        },
        {
          id: "c-06-q3",
          prompt: "In general, how do A·B and B·A compare?",
          options: [
            "They can differ — in entries, or in shape, or one can be undefined while the other exists",
            "They are always equal when both are defined",
            "They are never both defined",
            "They are always equal for square grids",
          ],
          correctIndex: 0,
          explanation:
            "Order matters at every level: [[1,2],[3,4]]·[[5,6],[7,8]] ≠ its reverse (different entries), a 2×3 · 3×2 pair gives a 2×2 one way and 3×3 the other (different shapes), and M·N can exist while N·M jams the conveyor entirely.",
        },
      ],

      misconceptions: [
        {
          myth: "Matrix multiplication is just multiplying the matching entries.",
          why: "Every operation so far — addition, scaling — worked slot by slot, so the pattern feels established.",
          reality:
            "Rows meet columns here: each output entry is a full dot product across the chain's middle stops. Some libraries do offer a separate entry-wise product, but it is a different operation with different results — the matrix product is about composition, not pairing.",
        },
        {
          myth: "If both A·B and B·A are defined, they must be equal — numbers commute, so grids should too.",
          why: "With ordinary numbers, 3 × 7 and 7 × 3 are the same, and no everyday experience contradicts it.",
          reality:
            "A·B is the replacement box for 'B first, then A'; B·A is a different chain. The classic proof by numbers: [[1,2],[3,4]]·[[5,6],[7,8]] = [[19,22],[43,50]] while the reverse is [[23,34],[31,46]] — not one entry agrees.",
        },
        {
          myth: "A·B means 'do A first, then B' — read left to right, like a sentence.",
          why: "Left-to-right is how English reads, and the product is written A then B.",
          reality:
            "The machine nearest the input acts first: (A·B)·x applies B, then A — the right-hand grid runs first, just as the parcel meets Machine One before Machine Two. Pipelines written as products read right to left.",
        },
        {
          myth: "The shape rule is (m × n)·(n × p) = (m × p)… or maybe the outer numbers have to match — something with numbers matching.",
          why: "Two numbers matching is the takeaway; which pair matches is the part that evaporates.",
          reality:
            "INNER numbers must match: the left grid's columns must equal the right grid's rows, because the right grid's outputs are exactly what the left grid eats. Outer numbers never meet — they become the product's shape.",
        },
      ],

      takeaways: [
        "(A·B)ᵢⱼ = row i of A · column j of B — every entry of the product is a dot product.",
        "(m × n)·(n × p) = (m × p): the inner dimensions must agree, or the product does not exist.",
        "A·B replaces the chain 'B first, then A' — the right-hand machine runs first.",
        "Order matters: swapped products differ in entries, or shape, or existence.",
        "A deep network's forward pass is exactly this lesson, stacked: layer after layer of grid-machines chained on the conveyor.",
      ],
    },
    // =========================================================================
    // c-07 — IDENTITY AND TRANSPOSE
    // =========================================================================
    {
      slug: "c-07",
      title: "Identity and Transpose: The Do-Nothing Matrix and the Flip",
      minutes: 30,
      summary:
        "Two special grids every practitioner reaches for daily: the identity, a 1 in matrix form that changes nothing, and the transpose, an honest flip of rows into columns — plus the famous reversal rule (A·B)ᵀ = Bᵀ·Aᵀ.",
      objectives: [
        "Write down identity matrices of any size and verify I·A = A·I = A with row·column dots",
        "Transpose any grid and state how its shape and entries move",
        "Test symmetry with the flip: a grid is symmetric when A = Aᵀ",
        "State and numerically verify the reversal rule (A·B)ᵀ = Bᵀ·Aᵀ",
      ],
      prerequisites: ["c-05", "c-06"],

      analogy: {
        scene:
          "The print shop's new apprentice gets two odd jobs in his first week. Job one: the auditors want a stamp on file that changes nothing — every customer who walks through the stamping booth must come out with exactly the paperwork they brought, and the shop needs the machine-ness of that non-event documented. Job two: the wall planner is being rehung, and the boss wants the week's rota — days as rows, staff as columns — reprinted with staff as rows and days as columns, nothing else altered.",
        bridge:
          "The do-nothing stamp is the identity matrix — the number 1 built as a grid — and the rehung rota is the transpose: rows become columns, columns become rows, and the flip is the whole operation.",
      },

      intuition: [
        "A machine that does nothing still has a grid, and it is worth knowing by heart. To pass every input list straight through, output slot 1 must copy input slot 1, slot 2 copies slot 2, and so on. The grid for that has a 1 wherever a row meets its own column number and a 0 everywhere else — a diagonal stripe of 1s on a field of 0s. Multiply any same-size grid by it, on either side, and nothing happens: it is the number 1 of matrices, wearing a grid costume.",
        "Why does the stripe work? Because of how multiplication pairs things. Row i of the identity is a probe list — 1 in slot i, zero everywhere else — and a dot product with a probe keeps exactly one entry of the column it meets and erases the rest. So each row of the product is just the corresponding row of the original grid, selected cleanly. The zeros are not decoration; they are the erasers that let the 1s do their selecting.",
        "The flip is even simpler to state: rewrite every row as a column, in order. Row 1 of the original becomes column 1 of the flipped grid, row 2 becomes column 2, and entry aᵢⱼ moves to position (j, i). The shape swaps — a 2 × 3 grid flips into a 3 × 2 grid — and two flips in a row return the original, like turning a photo around twice. For data, the flip is the switch between 'one row per customer' and 'one row per feature' — the same table, rehung.",
        "Some grids survive their own flip unchanged — entry (i, j) always equals entry (j, i), like a seating chart that reads the same both ways. These symmetric grids are unusually common in data work: whenever a table records the same measurement between every pair of things — similarity between customers, correlation between features, connection strength between pages — the grid comes out symmetric, because 'A with B' and 'B with A' were the same question. And flips have one rule about order that surprises everyone: flip a chain of machines and the chain reverses — take the outer box off first.",
      ],

      terminology: [
        {
          term: "Identity matrix",
          symbol: "Iₙ",
          plain: "The do-nothing grid: 1s down the diagonal stripe, 0s everywhere else.",
          formal: "The n × n matrix with 1 in every diagonal entry (i = j) and 0 elsewhere; Iₙ·A = A·Iₙ = A for every compatible A.",
        },
        {
          term: "Diagonal",
          plain: "The staircase of cells where the row number equals the column number.",
          formal: "The entries aᵢⱼ with i = j, running from the top-left corner; a diagonal matrix has zeros everywhere off this stripe.",
        },
        {
          term: "Transpose",
          symbol: "Aᵀ",
          plain: "The flip: rows become columns, columns become rows.",
          formal: "(Aᵀ)ᵢⱼ = aⱼᵢ: the entry in row i, column j moves to row j, column i; an m × n grid becomes n × m.",
        },
        {
          term: "Symmetric matrix",
          symbol: "A = Aᵀ",
          plain: "A grid that looks identical after the flip — the mirror across its diagonal.",
          formal: "A square matrix with aᵢⱼ = aⱼᵢ for all i, j; covariance and similarity matrices are always symmetric.",
        },
        {
          term: "Reversal rule",
          symbol: "(A·B)ᵀ = Bᵀ·Aᵀ",
          plain: "Flipping a chain flips its order — the outer machine's flip comes first.",
          formal: "The transpose of a product equals the product of the transposes in reverse order; stated here and verified numerically.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "Flip the grid (Aᵀ) and test the do-nothing identity (I)",
        },
      ],

      derivation: {
        title: "Why the do-nothing grid does nothing",
        intro:
          "The identity is not a decree; it is a consequence of the row-times-column rule. Run the multiplication for one entry of I·A and watch the probe structure do all the work.",
        steps: [
          {
            do: "Build the candidate: the n × n grid I with 1 wherever row number equals column number, 0 elsewhere.",
            math: "Iₙ = the grid with 1s where i = j, 0s everywhere else",
          },
          {
            do: "Multiply I by any grid A with n rows, using the row·column rule entry by entry.",
            math: "(I·A)ᵢⱼ = row i of I · column j of A",
            why: "The rule from the multiplication lesson — every entry is a dot product.",
          },
          {
            do: "Look at row i of I: a probe list with 1 in slot i and 0 in every other slot.",
            math: "row i of I = (0, …, 1, …, 0),   the 1 sitting in slot i",
          },
          {
            do: "Dot the probe with the column: the 1 keeps aᵢⱼ, and every 0 erases the entry it touches.",
            math: "(I·A)ᵢⱼ = 1·aᵢⱼ + 0·a₁ⱼ + … = aᵢⱼ",
            why: "A dot product with a single-1 probe selects exactly one entry — the selection trick again.",
          },
          {
            do: "Every entry of A survives untouched, so the product is A itself.",
            math: "I·A = A",
          },
          {
            do: "The same argument with the columns of I (which are the same probe lists) gives the other side.",
            math: "A·I = A",
          },
        ],
        result:
          "Iₙ·A = A·Iₙ = A: the diagonal stripe of 1s multiplies like the number 1 — the do-nothing grid, proven rather than decreed, working from either side.",
      },

      examples: [
        {
          title: "Example 1 — The rota rehung",
          problem:
            "A rota is stored as the 2 × 3 grid A = [[1, 2, 3],[4, 5, 6]] (rows: Monday, Tuesday; columns: the three staff slots). Compute Aᵀ, state both shapes, verify that entry a₁₂ = 2 travelled to position (2, 1), and check that flipping twice returns the original.",
          steps: [
            { do: "Flip: row 1 becomes column 1, row 2 becomes column 2.", math: "Aᵀ = [[1, 4],[2, 5],[3, 6]]" },
            { do: "Shapes swap.", math: "A is 2 × 3,   Aᵀ is 3 × 2" },
            { do: "Track one entry across the flip.", math: "a₁₂ = 2   →   (Aᵀ)₂₁ = 2 ✓" },
            { do: "Flip the flip.", math: "(Aᵀ)ᵀ = [[1, 2, 3],[4, 5, 6]] = A" },
          ],
          answer:
            "Aᵀ = [[1, 4],[2, 5],[3, 6]], a 3 × 2 grid; the 2 from row 1, column 2 now sits at row 2, column 1; and the second flip lands back on A exactly. The transpose moves entries; it never rewrites them.",
          check: {
            code: "A = [[1, 2, 3], [4, 5, 6]]\nAt = [list(row) for row in zip(*A)]\nprint(\"A^T:\", At)\nprint(\"shapes:\", len(A), \"x\", len(A[0]), \"->\", len(At), \"x\", len(At[0]))\nprint(\"(A^T)^T == A:\", [list(r) for r in zip(*At)] == A)",
            output: "A^T: [[1, 4], [2, 5], [3, 6]]\nshapes: 2 x 3 -> 3 x 2\n(A^T)^T == A: True",
          },
        },
        {
          title: "Example 2 — The reversal rule, verified to the last entry",
          problem:
            "Take A = [[1, 2],[3, 4]] and B = [[0, 1],[2, 0]]. Compute A·B, then (A·B)ᵀ. Then compute Bᵀ·Aᵀ and compare — and also compute Aᵀ·Bᵀ to see what the wrong order gives.",
          steps: [
            { do: "The product first.", math: "A·B = [[1×0+2×2, 1×1+2×0],[3×0+4×2, 3×1+4×0]] = [[4, 1],[8, 3]]" },
            { do: "Flip the product.", math: "(A·B)ᵀ = [[4, 8],[1, 3]]" },
            { do: "The transposes of the ingredients.", math: "Aᵀ = [[1, 3],[2, 4]],   Bᵀ = [[0, 2],[1, 0]]" },
            { do: "Multiply in the reversed order.", math: "Bᵀ·Aᵀ = [[0×1+2×2, 0×3+2×4],[1×1+0×2, 1×3+0×4]] = [[4, 8],[1, 3]] ✓" },
            { do: "And in the wrong order.", math: "Aᵀ·Bᵀ = [[1×0+3×1, 1×2+3×0],[2×0+4×1, 2×2+4×0]] = [[3, 2],[4, 4]] ≠ (A·B)ᵀ" },
          ],
          answer:
            "(A·B)ᵀ = [[4, 8],[1, 3]] and Bᵀ·Aᵀ = [[4, 8],[1, 3]] — identical, to the last entry. But Aᵀ·Bᵀ = [[3, 2],[4, 4]], a different grid: the order genuinely reverses, and keeping the original order is the classic wrong answer, not a harmless variant.",
          check: {
            code: "A = [[1, 2], [3, 4]]\nB = [[0, 1], [2, 0]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\ntp = lambda M: [list(r) for r in zip(*M)]\nprint(\"A*B:\", matmul(A, B))\nprint(\"(A*B)^T:\", tp(matmul(A, B)))\nprint(\"B^T*A^T:\", matmul(tp(B), tp(A)))\nprint(\"A^T*B^T:\", matmul(tp(A), tp(B)))",
            output: "A*B: [[4, 1], [8, 3]]\n(A*B)^T: [[4, 8], [1, 3]]\nB^T*A^T: [[4, 8], [1, 3]]\nA^T*B^T: [[3, 2], [4, 4]]",
          },
        },
      ],

      programming: {
        intro:
          "Transposing data is a daily chore — samples-to-features, features-to-samples — and Python's zip does it in one line. Here is a small sales dataset flipped, plus the identity check run as real matrix multiplications.",
        code: "def transpose(A):\n    return [list(row) for row in zip(*A)]\n\ndef matmul(A, B):\n    return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]\n\nsales = [[120, 34], [95, 22], [140, 41]]   # 3 stores x 2 products\nT = transpose(sales)\nprint(\"shape:\", len(sales), \"x\", len(sales[0]), \"->\", len(T), \"x\", len(T[0]))\nfor row in T:\n    print(row)\nI = [[1, 0], [0, 1]]\nM = [[3, 7], [2, 5]]\nprod = matmul(I, M)\nprint(\"I*M =\", prod, \" unchanged:\", prod == M)",
        output: "shape: 3 x 2 -> 2 x 3\n[120, 95, 140]\n[34, 22, 41]\nI*M = [[3, 7], [2, 5]]  unchanged: True",
        explanation: [
          "zip(*A) unloads the rows side by side, so column 1 of the original becomes row 1 of the result — the rehang in one line.",
          "The shape line shows the swap: 3 × 2 becomes 2 × 3 — the same six numbers, rehung.",
          "The identity check is a genuine matrix multiplication, not a shortcut: I·M reproduces M entry by entry because each probe-row of I selects exactly one row of M.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Symmetric grids are everywhere once you look. The covariance table of a dataset — how much each pair of features moves together — is always symmetric, because 'feature A with feature B' and 'feature B with feature A' are the same question; PCA works by taking that symmetric table apart. Similarity matrices (customer-to-customer, document-to-document) and the adjacency tables of undirected graphs are symmetric for the same reason.",
          "The transpose itself is working machinery. Least-squares regression fits a line by solving with XᵀX — the feature matrix transposed onto itself — and switching a tensor between 'samples first' and 'features first' layouts (PyTorch's .T) is a transpose. ResNets lean on the identity in the most literal way: their skip connection carries the input forward unchanged — an identity path — so each block only has to learn a correction, which is why very deep networks became trainable at all.",
        ],
        usedBy: [
          "least-squares regression (XᵀX in the normal equations)",
          "PCA (symmetric covariance matrices)",
          "ResNet identity (skip) connections",
          "tensor layout switches (PyTorch .T)",
        ],
      },

      exercises: [
        {
          id: "c-07-e1",
          tier: "beginner",
          title: "Flip a sales grid",
          prompt:
            "A sales log is stored as M = [[5, 2],[8, 1],[0, 7]] — three days (rows) × two products (columns). Compute Mᵀ by hand, stating both shapes. Track the entries 8 and 7 across the flip (where does each land?), then verify in Python that (Mᵀ)ᵀ = M.",
          hint: "Row i of the original becomes column i of the transpose: a₃₂ = 7 ends up at (2, 3).",
          solution: {
            approach:
              "Rewrite each row of M as a column, in order, then check that the two tracked entries swapped their row and column indices. The double flip is verified by transposing the result again.",
            steps: [
              { do: "Row 1 becomes column 1: 5 on top, 2 below.", math: "column 1 of Mᵀ = (5, 2)" },
              { do: "Rows 2 and 3 become columns 2 and 3.", math: "Mᵀ = [[5, 8, 0],[2, 1, 7]]" },
              { do: "Shapes swap.", math: "M is 3 × 2,   Mᵀ is 2 × 3" },
              { do: "Track the entries: both swap their indices.", math: "8 at (2, 1) → (1, 2);   7 at (3, 2) → (2, 3)" },
              { do: "Flip twice, land home.", math: "(Mᵀ)ᵀ = M" },
            ],
            answer:
              "Mᵀ = [[5, 8, 0],[2, 1, 7]], a 2 × 3 grid (products × days now). The 8 moved from row 2, column 1 to row 1, column 2; the 7 moved from row 3, column 2 to row 2, column 3 — indices swap, values never change — and flipping again returns M exactly.",
            check: {
              code: "M = [[5, 2], [8, 1], [0, 7]]\nMt = [list(r) for r in zip(*M)]\nprint(\"M^T:\", Mt)\nprint(\"shapes:\", len(M), \"x\", len(M[0]), \"->\", len(Mt), \"x\", len(Mt[0]))\nprint(\"(M^T)^T == M:\", [list(r) for r in zip(*Mt)] == M)",
              output: "M^T: [[5, 8, 0], [2, 1, 7]]\nshapes: 3 x 2 -> 2 x 3\n(M^T)^T == M: True",
            },
          },
        },
        {
          id: "c-07-e2",
          tier: "intermediate",
          title: "The identity at work, from both sides",
          prompt:
            "Let I₃ = [[1, 0, 0],[0, 1, 0],[0, 0, 1]] and A = [[2, 7, 1],[5, 3, 8],[0, 4, 6]]. Compute the first row of I₃·A as three row·column dot products, and the first row of A·I₃ the same way. Then say, in one sentence each, why the remaining rows must also come out unchanged — and why a grid of all 1s would NOT do this job.",
          hint: "Row 1 of I₃ is (1, 0, 0) — a probe. What does an all-1s row do to a column instead of selecting one entry?",
          solution: {
            approach:
              "Compute the first rows of both products with the row-times-column rule, watching the probe structure select single entries. Then generalise: every row of I₃ is a different single-1 probe, and every column of I₃ is the same kind of probe — so nothing can be blended. The all-1s grid fails because its rows blend (sum) the entries instead of selecting them.",
            steps: [
              { do: "Row 1 of I₃·A: the probe (1, 0, 0) against each column of A.", math: "(1,0,0)·(2,5,0) = 2,   (1,0,0)·(7,3,4) = 7,   (1,0,0)·(1,8,6) = 1" },
              { do: "So row 1 of the product is row 1 of A, selected.", math: "row 1 of I₃·A = (2, 7, 1) = row 1 of A" },
              { do: "Row 1 of A·I₃: row 1 of A against the probe columns.", math: "(2,7,1)·(1,0,0) = 2,   (2,7,1)·(0,1,0) = 7,   (2,7,1)·(0,0,1) = 1" },
              { do: "Same result from the other side.", math: "row 1 of A·I₃ = (2, 7, 1)" },
              { do: "Why the rest follows: every row of I₃ is a shifted probe, every column too.", math: "rows 2, 3: probes (0,1,0) and (0,0,1) select rows 2 and 3" },
            ],
            answer:
              "Both products return A: row 1 comes out (2, 7, 1) whichever side the identity sits on, because the probe rows and columns of I₃ each select exactly one entry. An all-1s grid would not work: its rows dot to column SUMS — row 1 of the product would be (7, 14, 15) — it blends instead of selecting, and blends change everything.",
            check: {
              code: "I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]\nA = [[2, 7, 1], [5, 3, 8], [0, 4, 6]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(3)) for j in range(3)] for i in range(3)]\nprint(\"I*A:\", matmul(I3, A))\nprint(\"A*I:\", matmul(A, I3))\nones = [[1, 1, 1], [1, 1, 1], [1, 1, 1]]\nprint(\"all-1s * A, row 1:\", matmul(ones, A)[0])",
              output: "I*A: [[2, 7, 1], [5, 3, 8], [0, 4, 6]]\nA*I: [[2, 7, 1], [5, 3, 8], [0, 4, 6]]\nall-1s * A, row 1: [7, 14, 15]",
            },
          },
        },
        {
          id: "c-07-e3",
          tier: "advanced",
          title: "Reversal rule: verified, and the wrong order exposed",
          prompt:
            "Take A = [[2, 0],[1, 3]] and B = [[1, 1],[0, 2]]. (a) Compute A·B and (A·B)ᵀ. (b) Compute Aᵀ, Bᵀ, and then Bᵀ·Aᵀ — confirm it matches (A·B)ᵀ. (c) Compute Aᵀ·Bᵀ and show it does NOT match. (d) Explain the rule in plain words, using the chain picture: if B runs first and A second, why must the flipped chain start with Aᵀ? Verify everything in Python.",
          hint: "Flipping a chain of two machines reverses the order of the boxes: the machine nearest the output becomes the machine nearest the input.",
          solution: {
            approach:
              "Compute all four grids by hand — product, its flip, both transposes — then multiply the transposes in both orders and compare. For the explanation, follow the chain: the flip turns inputs into outputs everywhere, so the machine that was last (touching the output) must come first (touching the new input).",
            steps: [
              { do: "The product.", math: "A·B = [[2×1+0×0, 2×1+0×2],[1×1+3×0, 1×1+3×2]] = [[2, 2],[1, 7]]" },
              { do: "Its flip.", math: "(A·B)ᵀ = [[2, 1],[2, 7]]" },
              { do: "The ingredient flips.", math: "Aᵀ = [[2, 1],[0, 3]],   Bᵀ = [[1, 0],[1, 2]]" },
              { do: "Reversed order — matches.", math: "Bᵀ·Aᵀ = [[1×2+0×0, 1×1+0×3],[1×2+2×0, 1×1+2×3]] = [[2, 1],[2, 7]] ✓" },
              { do: "Original order — does not.", math: "Aᵀ·Bᵀ = [[2×1+1×1, 2×0+1×2],[0×1+3×1, 0×0+3×2]] = [[3, 2],[3, 6]] ✗" },
              {
                do: "The plain words: flipping the whole line swaps input end and output end, so the box that touched the output now touches the input.",
                math: "(A·B)ᵀ = Bᵀ·Aᵀ   — flip the chain, reverse the boxes",
              },
            ],
            answer:
              "(A·B)ᵀ = [[2, 1],[2, 7]] and Bᵀ·Aᵀ = [[2, 1],[2, 7]] — equal. But Aᵀ·Bᵀ = [[3, 2],[3, 6]]: keeping the original order gives a genuinely different grid. In chain language: A·B means 'B first, then A'; flipping the whole conveyor swaps its two ends, so the machine that fed the output (A) must now be the one the new input meets first (Aᵀ) — the order must reverse.",
            check: {
              code: "A = [[2, 0], [1, 3]]\nB = [[1, 1], [0, 2]]\nmatmul = lambda P, Q: [[sum(P[i][k] * Q[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\ntp = lambda M: [list(r) for r in zip(*M)]\nprint(\"(A*B)^T:\", tp(matmul(A, B)))\nprint(\"B^T*A^T:\", matmul(tp(B), tp(A)))\nprint(\"A^T*B^T:\", matmul(tp(A), tp(B)))\nprint(\"reversed matches:\", tp(matmul(A, B)) == matmul(tp(B), tp(A)))",
              output: "(A*B)^T: [[2, 1], [2, 7]]\nB^T*A^T: [[2, 1], [2, 7]]\nA^T*B^T: [[3, 2], [3, 6]]\nreversed matches: True",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-07-q1",
          prompt: "I₃ is the 3 × 3 identity and A is any 3 × 3 grid. What is I₃·A?",
          options: [
            "A — the identity changes nothing",
            "Aᵀ — it flips the grid",
            "0 — the identity wipes the grid",
            "3·A — it triples every entry",
          ],
          correctIndex: 0,
          explanation:
            "The diagonal stripe of 1s works like the number 1: each probe-row of I selects exactly one row of A, so I₃·A = A (and A·I₃ = A too). The all-1s grid is the one that blends entries — a different animal entirely.",
        },
        {
          id: "c-07-q2",
          prompt: "A is a 4 × 2 grid. What shape is Aᵀ?",
          options: [
            "2 × 4",
            "4 × 2",
            "2 × 2",
            "8 × 1",
          ],
          correctIndex: 0,
          explanation:
            "The flip swaps rows and columns: 4 rows and 2 columns become 2 rows and 4 columns. No entry is added, removed or changed — the same eight numbers, rehung.",
        },
        {
          id: "c-07-q3",
          prompt: "Which formula is the transpose rule for products?",
          options: [
            "(A·B)ᵀ = Bᵀ·Aᵀ — the order reverses",
            "(A·B)ᵀ = Aᵀ·Bᵀ — the order stays",
            "(A·B)ᵀ = A·B — products do not flip",
            "(A·B)ᵀ = (B·A)ᵀ — products commute",
          ],
          correctIndex: 0,
          explanation:
            "Flipping the chain swaps its ends, so the machine nearest the output comes first: (A·B)ᵀ = Bᵀ·Aᵀ. Keeping the order (Aᵀ·Bᵀ) is the classic wrong answer — with A = [[2,0],[1,3]] and B = [[1,1],[0,2]] it gives [[3,2],[3,6]] instead of the true [[2,1],[2,7]].",
        },
      ],

      misconceptions: [
        {
          myth: "The identity matrix is the grid full of 1s.",
          why: "1 is the do-nothing number for multiplication, so filling a grid with 1s sounds like the natural translation.",
          reality:
            "The do-nothing grid has 1s ONLY on the diagonal and 0s everywhere else. An all-1s grid blends: multiplying [[1,1],[1,1]] by [[3,7],[2,5]] gives [[5,12],[5,12]] — every entry replaced by column sums. Probes select; blankets blend.",
        },
        {
          myth: "Transposing changes signs — the T means negation somewhere.",
          why: "Superscript notation is unfamiliar, and a small raised symbol looks like it should tweak the entries.",
          reality:
            "The transpose is a pure rehang: every value moves to the mirrored position unchanged, and no sign is touched. Sign-flipping is negation (−A), a completely different operation that does not even change shape.",
        },
        {
          myth: "Aᵀ·Bᵀ is just a tidier way of writing (A·B)ᵀ.",
          why: "Both sides use the same ingredients and the same flip symbol, so they feel interchangeable.",
          reality:
            "The order must reverse: (A·B)ᵀ = Bᵀ·Aᵀ. Aᵀ·Bᵀ is generally a different grid (and for rectangular matrices, often a different shape, or undefined when the true answer exists).",
        },
        {
          myth: "Symmetric just means the grid is square.",
          why: "Symmetric grids are always square, so the two properties blur together.",
          reality:
            "Symmetric means unchanged by the flip: aᵢⱼ = aⱼᵢ everywhere. A square grid like [[1, 2],[3, 4]] is NOT symmetric — its flip is [[1, 3],[2, 4]]. Covariance tables are the famous genuinely-symmetric family.",
        },
      ],

      takeaways: [
        "The identity Iₙ: 1s on the diagonal stripe, 0s elsewhere — and I·A = A·I = A, the number 1 of grids.",
        "The transpose Aᵀ flips rows and columns: shape m × n becomes n × m, entry aᵢⱼ moves to aⱼᵢ, values untouched.",
        "Flipping twice is the identity move: (Aᵀ)ᵀ = A.",
        "Products flip with their order reversed: (A·B)ᵀ = Bᵀ·Aᵀ — outer box off first.",
        "Symmetric grids (A = Aᵀ) are their own mirror — covariance and similarity tables are always in this family.",
      ],
    },
    // =========================================================================
    // c-08 — DETERMINANTS
    // =========================================================================
    {
      slug: "c-08",
      title: "Determinants: How Much Space Is Preserved",
      minutes: 35,
      summary:
        "One number that says how much a grid's machine grows or shrinks space — and why a determinant of exactly zero is the most important danger sign in linear algebra: the plane has been crushed flat, and no undo will ever exist.",
      objectives: [
        "Compute the determinant of any 2×2 grid with the cross-product recipe ad − bc",
        "Read |det(A)| as the factor every region's area is multiplied by, and det(A) < 0 as a flip of the sheet",
        "Recognise det(A) = 0 as the collapse: columns parallel, plane squashed onto a line, no undo possible",
        "State the 3×3 version as a volume factor and verify the product rule det(A·B) = det(A)·det(B) on live numbers",
      ],
      prerequisites: ["c-07"],

      analogy: {
        scene:
          "Nonna's pasta bench has a hand-cranked sheeting machine with two brass rollers and one brass dial. Before each pass she stamps a small square of food colouring onto the dough, cranks the handle, and watches the stamp come out as a slanted diamond — stretched in one direction, squeezed in the other, but still a clean four-sided patch. Over decades she has learned her machine's habits as one number: whatever she stamps, the patch comes out bigger or smaller by that same so-many-times, so a recipe tuned for one dial setting must be rethought for the next. There is one setting she refuses to use: rollers pressed fully shut. Everything fed in comes out as a paper-thin ribbon, the stamped patch is gone entirely, and parts of the sheet that were separate get welded onto the same line — and no second pass, forwards or backwards, will ever un-weld them.",
        bridge:
          "A grid's determinant is Nonna's dial-reading: one number that says how much the machine grows or shrinks whatever passes through it — and a reading of exactly zero means the machine crushes the whole plane flat.",
      },

      intuition: [
        "Every two-by-two machine bends the flat sheet in a strangely disciplined way. Straight lines stay straight, the little square tile in the corner comes out as a slanted four-sided patch, and — remarkably — every patch of the sheet, whatever its shape, has its size changed by the same so-many-times. One number summarises the whole machine's appetite: bigger than one, and the machine swells whatever passes through; between zero and one, and it shrinks; exactly one, and size survives untouched, as a pure turn does.",
        "Where does the number come from? The machine's two columns are its two driving directions. The corner tile gets dragged along the first column's lean and pushed along the second's, ending up as the four-sided patch those two arrows fence off together. That patch's size, compared with the tile you started with, IS the machine's number — which is why the short recipe coming later reads only the grid's four entries and nothing else. Notice what makes the patch small: columns pointing in nearly the same direction fence off a thin sliver. The number is not about how big the entries are; it is about how much room the two directions fence off between them.",
        "Zero is not just a small reading — it is the cliff. When the two driving directions line up exactly, the patch closes completely and the whole sheet is crushed onto a single line, like dough into a ribbon. The trouble is worse than shrinking: separate points of the sheet land welded on top of each other, and welding destroys news that can never be recovered. Two different inputs now share one output, so no machine run afterwards — no matter how clever — could know which one to send back. That is why practitioners check this reading first: a zero on the dial is the machine's own confession that it destroys information.",
        "And sometimes the number comes out negative. Sizes are never negative, so the minus sign must be reporting something else — and it is: the machine also flipped the sheet over, the way turning a page mirrors your handwriting. The number's size tells you how much room survived the trip; the sign tells you whether the sheet got turned over on the way. When you only care about size — as in 'how many times bigger does this machine make things?' — you ignore the sign and keep the size.",
      ],

      terminology: [
        {
          term: "Determinant",
          symbol: "det(A)",
          plain: "The machine's dial-reading: one number for how much the grid grows or shrinks space.",
          formal: "For A = [[a, b],[c, d]], the number ad − bc; its absolute value is the factor by which A scales every area. Only square grids have one.",
        },
        {
          term: "Signed area",
          plain: "Size with a + or − sticker recording whether the trip also flipped the sheet over.",
          formal: "The value ad − bc itself: positive when the columns keep their counter-clockwise order, negative when the machine reverses it.",
        },
        {
          term: "Singular matrix",
          plain: "A machine that crushes the plane flat — and so can never be undone.",
          formal: "A square grid with det = 0; it squashes the plane onto a line (or a point), so it has no inverse.",
        },
        {
          term: "Parallelogram",
          plain: "A pushed-over rectangle: four sides, opposite sides equal and parallel.",
          formal: "The shape fenced off by two arrows from the same corner: every point s·u + t·v with 0 ≤ s ≤ 1 and 0 ≤ t ≤ 1.",
        },
        {
          term: "Volume (the 3×3 story)",
          symbol: "|det(A)|",
          plain: "The same idea one dimension up: how much room a shape takes up.",
          formal: "For a 3×3 grid, |det| is the factor by which boxes of space grow or shrink — stated here as fact, not derived.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "The det read-out: stretch the tile, squash it, then collapse it",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -2,
              xMax: 4,
              yMin: -1,
              yMax: 5,
              segments: [
                { x1: -1, y1: 0, x2: 3, y2: 0, color: "#0ea5e9", dashed: true },
                { x1: 3, y1: 0, x2: 3, y2: 4, color: "#0ea5e9", dashed: true },
                { x1: 3, y1: 4, x2: -1, y2: 4, color: "#0ea5e9", dashed: true },
                { x1: -1, y1: 4, x2: -1, y2: 0, color: "#0ea5e9", dashed: true, label: "box: 4 × 4 = 16" },
                { x1: 0, y1: 0, x2: 3, y2: 2, color: "#7c3aed", label: "u = (3, 2)" },
                { x1: 3, y1: 2, x2: 2, y2: 4, color: "#7c3aed" },
                { x1: 2, y1: 4, x2: -1, y2: 2, color: "#7c3aed" },
                { x1: -1, y1: 2, x2: 0, y2: 0, color: "#7c3aed", label: "v = (−1, 2)" },
              ],
              points: [
                { x: 0, y: 0, label: "O", color: "#7c3aed" },
                { x: 3, y: 2, label: "U", color: "#7c3aed" },
                { x: 2, y: 4, label: "U + V", color: "#7c3aed" },
                { x: -1, y: 2, label: "V", color: "#7c3aed" },
              ],
            }),
            caption:
              "The derivation's picture, drawn: the grid [[3, −1],[2, 2]] drags the unit square to the parallelogram fenced off by its columns u = (3, 2) and v = (−1, 2). The dashed box holds 16; the four corner triangles hold 6 + 2 = 8 together; the parallelogram holds the remaining 8 — exactly its determinant.",
            alt:
              "A coordinate grid from minus two to four horizontally and minus one to five vertically. A dashed sky-blue box runs from x equals minus one to three and y equals zero to four. Inside it, a solid violet parallelogram with corners at the origin, the point three comma two, the point two comma four, and the point minus one comma two.",
          },
        },
        {
          kind: "lab",
          lab: "eigen",
          title: "Optional playground: bend the plane and slide a column onto the other — watch the collapse",
        },
      ],

      derivation: {
        title: "The area dial, built from a box and four triangles",
        intro:
          "No decrees here: ad − bc is not a spell, it is the area of the patch the two columns fence off, computed by packing that patch into a box and subtracting the corners. Every step below, first with letters, then with numbers.",
        steps: [
          {
            do: "Name the machine's two driving directions: the grid's columns, drawn as arrows from the same corner O.",
            math: "columns of [[a, b],[c, d]]:   u = (a, c)   and   v = (b, d)",
          },
          {
            do: "Draw the tidy case — u slanting up-and-right, v up-and-LEFT — and pack the whole patch into its smallest upright box.",
            math: "box = from x = b to x = a, from y = 0 to y = c + d,   area = (a − b)(c + d)",
            why: "In this picture b < 0, so the box's width is a − b, and the two columns stack to height c + d.",
          },
          {
            do: "The box holds exactly two kinds of thing: the patch itself, and four right-angled corner triangles — two with legs a and c, two with legs −b and d.",
            math: "box = patch + 2·(½·a·c) + 2·(½·(−b)·d)",
          },
          {
            do: "Add up the four triangles.",
            math: "2·(½·a·c) + 2·(½·(−b)·d) = a·c + (−b)·d",
          },
          {
            do: "So the patch is the box minus the triangles — expand the box, and watch the pieces cancel in pairs.",
            math: "patch = (a − b)(c + d) − a·c − (−b)·d = ac + ad − bc − bd − ac + bd = ad − bc",
            why: "Expanding (a − b)(c + d) gives four products; the ac cancels the right-hand triangle pair, the bd cancels the left-hand pair.",
          },
          {
            do: "Check the letters against numbers: u = (3, 2) and v = (−1, 2), the grid of the figure above.",
            math: "box 16 − triangles (6 + 2) = 8 = 3·2 − (−1)·2 = ad − bc ✓",
          },
          {
            do: "The tidy picture assumed b < 0, but the answer is honest everywhere: messier drawings rearrange into these same pieces, and swapping the two columns negates the result — the sign records the flip.",
            math: "det([[a, b],[c, d]]) = ad − bc = signed area of the column patch, for every grid",
          },
        ],
        result:
          "det([[a, b],[c, d]]) = ad − bc: one subtraction of two cross-products, and it is exactly the signed area the grid's columns fence off — |det| is the machine's area factor, and det = 0 is the collapse.",
      },

      examples: [
        {
          title: "Example 1 — The dial in action: grow ×10, collapse ×0",
          problem:
            "Compute the determinant of A = [[3, 1],[2, 4]] and say what it does to areas; then compute det(B) for B = [[2, 4],[1, 2]] and explain the difference. Finally: a 2 × 3 photo (area 6) passes through each machine — what area comes out?",
          steps: [
            { do: "Cross-products for A, down-right diagonal first.", math: "det(A) = 3·4 − 1·2 = 12 − 2 = 10" },
            { do: "Read the dial: every region's area is multiplied by 10.", math: "|det(A)| = 10   →   photo area 6 × 10 = 60" },
            { do: "Cross-products for B.", math: "det(B) = 2·2 − 4·1 = 4 − 4 = 0" },
            {
              do: "Why zero: B's columns (2, 1) and (4, 2) point the same way — the second is exactly twice the first.",
              math: "columns of B: (2, 1) and 2·(2, 1)   →   parallel   →   patch closed, det = 0",
            },
          ],
          answer:
            "A has det = 10: it swells every area tenfold, so the 2 × 3 photo comes out with area 60. B has det = 0: its columns are parallel (the second is twice the first), the corner patch closes completely, and the photo is crushed onto a line — its area is 0, and the crushing cannot be undone by any machine.",
          check: {
            code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\nprint('det([[3,1],[2,4]]) =', det2([[3, 1], [2, 4]]))\nprint('det([[2,4],[1,2]]) =', det2([[2, 4], [1, 2]]))\nprint('area 2x3 under A =', 6 * det2([[3, 1], [2, 4]]))",
            output: "det([[3,1],[2,4]]) = 10\ndet([[2,4],[1,2]]) = 0\narea 2x3 under A = 60",
          },
        },
        {
          title: "Example 2 — The box and the four triangles, by number",
          problem:
            "Verify the derivation's dissection for the grid A = [[3, −1],[2, 2]], whose columns are u = (3, 2) and v = (−1, 2). Compute the bounding box's area, the four corner triangles' total, their difference, and det(A) — and confirm that every road gives the same number.",
          steps: [
            { do: "The box: from x = −1 to x = 3, so width 3 − (−1) = 4; from y = 0 to y = 2 + 2 = 4.", math: "box = (a − b)(c + d) = (3 − (−1))·(2 + 2) = 4·4 = 16" },
            { do: "Two right-hand triangles have legs 3 and 2; two left-hand triangles have legs 1 and 2.", math: "triangles = 2·(½·3·2) + 2·(½·1·2) = 6 + 2 = 8" },
            { do: "Patch = box − triangles.", math: "patch = 16 − 8 = 8" },
            { do: "The recipe, straight.", math: "det(A) = 3·2 − (−1)·2 = 6 + 2 = 8 ✓" },
          ],
          answer:
            "Every road gives 8: the box holds 16, the four corner triangles hold 8 together, and the parallelogram the columns fence off holds the remaining 8 — exactly the cross-product difference ad − bc. The dissection is not a coincidence; it is where the formula comes from.",
          check: {
            code: "a, b, c, d = 3, -1, 2, 2\ndet = a * d - b * c\nbox = (a - b) * (c + d)\ntriangles = 2 * (0.5 * a * c) + 2 * (0.5 * -b * d)\nprint('det =', det, ' box =', box, ' triangles =', triangles, ' box - triangles =', box - triangles)",
            output: "det = 8  box = 16  triangles = 8.0  box - triangles = 8.0",
          },
        },
      ],

      programming: {
        intro:
          "The determinant is a one-line check you will run before trusting any square grid: a zero means collapse, and everything downstream deserves a second look. Here is that check as real code, plus the product rule verified on live numbers.",
        code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\ndef matmul(A, B):\n    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\n\ngrids = {'stretch': [[3, 1], [2, 4]], 'collapse': [[2, 4], [1, 2]], 'quarter-turn': [[0, -1], [1, 0]]}\nfor name, A in grids.items():\n    d = det2(A)\n    fate = 'singular: plane collapses, no undo' if d == 0 else f'area x {abs(d)}'\n    print(f'{name}: det = {d}  ({fate})')\nX, Y = [[3, 1], [2, 4]], [[1, 2], [0, 1]]\nprint('det(X*Y) =', det2(matmul(X, Y)), ' det(X)*det(Y) =', det2(X) * det2(Y))",
        output: "stretch: det = 10  (area x 10)\ncollapse: det = 0  (singular: plane collapses, no undo)\nquarter-turn: det = 1  (area x 1)\ndet(X*Y) = 10  det(X)*det(Y) = 10",
        explanation: [
          "Three fates in one read-out: the stretch swells area tenfold, the collapse reads exactly 0 (its columns are parallel), and the quarter-turn keeps area at ×1 — turning moves things without growing them.",
          "The last line is the product rule, det(X·Y) = det(X)·det(Y), checked on real numbers: chaining machines multiplies their area factors.",
          "The quarter-turn grid [[0, −1],[1, 0]] also scores det = +1, not −1: it turns the sheet without flipping it over — the sign would only appear if the sheet got mirrored.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The zero-determinant reading is a daily diagnostic. If a dataset stores the same fact twice — a price column in dollars and the same prices in cents, or a feature that is exactly the sum of two others — then any square grid built from those columns is singular, and every method that needs to undo the grid stalls. Linear regression meets this head-on: its fitting step needs the grid XᵀX, and when features are perfectly redundant, XᵀX is singular and no unique best fit exists. The technical name is multicollinearity, and the standard cure is to drop or blend the redundant columns before fitting anything.",
          "Deeper in the stack, determinants are load-bearing parts of real models. The multivariate Gaussian — the bell curve generalised to many features — has the determinant of its covariance table sitting in its normalisation constant, |Σ|^−½: a zero determinant there would mean the data lives squashed on a lower-dimensional sheet. And normalizing flows, the generative models that stretch and squash probability space layer by layer, must track the exact volume change of every layer — the log-determinant of each layer's Jacobian — because that logged volume is precisely where probability density concentrates or thins out.",
        ],
        usedBy: [
          "linear regression (multicollinearity: redundant features make XᵀX singular)",
          "multivariate Gaussian models (|Σ| in the density's constant)",
          "normalizing flows (log-determinants of layer Jacobians)",
          "PCA (a zero determinant flags perfectly redundant directions)",
        ],
      },

      exercises: [
        {
          id: "c-08-e1",
          tier: "beginner",
          title: "Read three dials",
          prompt:
            "Compute the determinant of each grid below with the cross-product recipe ad − bc, and say in one short phrase what the machine does to areas: (a) A = [[3, 1],[2, 4]], (b) B = [[1, 2],[2, 4]], (c) C = [[0.5, 0],[0, 0.5]]. For (b), also point at the reason for the zero by comparing the grid's two columns.",
          hint: "For (b): is one column a multiple of the other? What does that do to the patch they fence off?",
          solution: {
            approach:
              "Run ad − bc on each grid, then translate the number into plain words: a size above 1 grows area, between 0 and 1 shrinks it, exactly 0 collapses the plane. For the zero, check whether one column is a multiple of the other — parallel driving directions close the patch completely.",
            steps: [
              { do: "(a) Cross-products.", math: "det(A) = 3·4 − 1·2 = 12 − 2 = 10 — every area × 10" },
              { do: "(b) Cross-products.", math: "det(B) = 1·4 − 2·2 = 4 − 4 = 0 — collapse" },
              { do: "(b) The reason: column 2 is twice column 1.", math: "(2, 4) = 2·(1, 2)   →   columns parallel   →   patch closed" },
              { do: "(c) Cross-products.", math: "det(C) = 0.5·0.5 − 0·0 = 0.25 — every area quartered" },
            ],
            answer:
              "(a) 10 — the machine swells areas tenfold. (b) 0 — the second column (2, 4) is exactly twice the first (1, 2), so the driving directions are parallel, the corner patch closes, and the plane is crushed onto a line with no undo. (c) 0.25 — a uniform shrink to a quarter, the way halving both dials of a copier quarters the paper's area.",
            check: {
              code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\nfor A in [[[3, 1], [2, 4]], [[1, 2], [2, 4]], [[0.5, 0], [0, 0.5]]]:\n    print(A, 'det =', det2(A))",
              output: "[[3, 1], [2, 4]] det = 10\n[[1, 2], [2, 4]] det = 0\n[[0.5, 0], [0, 0.5]] det = 0.25",
            },
          },
        },
        {
          id: "c-08-e2",
          tier: "intermediate",
          title: "Turn the knob to the cliff",
          prompt:
            "A demo machine has a knob k: M(k) = [[3, 1],[6, k]]. (a) Compute det(M(k)) as a formula in k. (b) Find the value of k that makes the machine singular. (c) Explain, in terms of the two columns, why that exact k is the cliff — what is true about the columns there? Finally verify with a sweep of k values in Python.",
          hint: "The columns are (3, 6) and (1, k). Singular means parallel: (1, k) = t·(3, 6) for some stretch t.",
          solution: {
            approach:
              "Write the determinant as a formula in k, set it to zero, and solve. For the explanation, express the singular condition geometrically: the second column must be a scalar multiple of the first, and matching the first entries pins that scalar, which then fixes k exactly.",
            steps: [
              { do: "The formula in k.", math: "det(M(k)) = 3·k − 1·6 = 3k − 6" },
              { do: "Set it to zero.", math: "3k − 6 = 0   →   k = 2" },
              { do: "The geometry: columns (3, 6) and (1, k) are parallel exactly when (1, k) = t·(3, 6).", math: "1 = 3t   →   t = ⅓,   then k = 6t = 6·⅓ = 2 ✓" },
              { do: "A sweep to feel the cliff approach.", math: "k = 1: det = −3    k = 2: det = 0    k = 3: det = 3" },
            ],
            answer:
              "det(M(k)) = 3k − 6, which hits zero at k = 2. At that setting the second column (1, 2) is exactly one third of the first column (3, 6): the driving directions line up, the corner patch closes, and the machine crushes the plane onto the line through (3, 6). Below k = 2 the determinant is negative — the machine also flips the sheet; above it, positive.",
            check: {
              code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\nfor k in (1, 2, 3):\n    print('k =', k, 'det =', det2([[3, 1], [6, k]]))\nprint('column (1, k) parallel to (3, 6) needs k =', 6 * (1 / 3))",
              output: "k = 1 det = -3\nk = 2 det = 0\nk = 3 det = 3\ncolumn (1, k) parallel to (3, 6) needs k = 2.0",
            },
          },
        },
        {
          id: "c-08-e3",
          tier: "advanced",
          title: "Chained machines multiply their dials",
          prompt:
            "The product rule says det(A·B) = det(A)·det(B). (a) Verify it numerically for A = [[3, 1],[2, 4]] and B = [[1, 2],[0, 1]] by computing A·B and its determinant both ways. (b) Now let S = [[2, 4],[1, 2]] (singular) and compute det(A·S) two ways. (c) Explain in plain words why a collapse anywhere in a chain must collapse the whole chain, and why that makes the rule feel inevitable rather than magical.",
          hint: "Compute A·B entry by entry with the row-times-column rule first, then take its determinant; compare with the product of the two separate determinants.",
          solution: {
            approach:
              "Multiply the grids with the row-times-column rule, take the determinant of the product, and compare with the product of the separate determinants. For part (c), argue in terms of what each machine does to area: a chain applies one factor after another, so the factors multiply — and any zero in that product zeroes everything.",
            steps: [
              { do: "(a) The product.", math: "A·B = [[3·1+1·0, 3·2+1·1],[2·1+4·0, 2·2+4·1]] = [[3, 7],[2, 8]]" },
              { do: "(a) Both roads to the dial.", math: "det(A·B) = 3·8 − 7·2 = 24 − 14 = 10;   det(A)·det(B) = 10·1 = 10 ✓" },
              { do: "(b) The singular chain.", math: "A·S = [[3·2+1·1, 3·4+1·2],[2·2+4·1, 2·4+4·2]] = [[7, 14],[8, 16]],   det = 112 − 112 = 0 = 10·0 ✓" },
              { do: "(c) The plain words: each machine multiplies areas by its own factor, so a chain multiplies factors.", math: "det(A·S) = 0 whatever A is:   collapse in the chain, collapse of the chain" },
            ],
            answer:
              "det(A·B) = 10 and det(A)·det(B) = 10·1 = 10 — equal. Chaining A with the singular S gives A·S = [[7, 14],[8, 16]] with det = 0, exactly 10·0. In plain words: every machine multiplies each area by its own dial-reading, so a chain multiplies the readings — and a chain that contains a collapse has a zero in that product. Space crushed onto a line stays crushed, whatever happens next.",
            check: {
              code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\ndef matmul(A, B):\n    return [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]\n\nA, B, S = [[3, 1], [2, 4]], [[1, 2], [0, 1]], [[2, 4], [1, 2]]\nfor name, P, Q in [('A*B', A, B), ('A*S', A, S)]:\n    print(name, 'dets:', det2(P), 'and', det2(Q), '| det(P*Q) =', det2(matmul(P, Q)), '| product of dets:', det2(P) * det2(Q))",
              output: "A*B dets: 10 and 1 | det(P*Q) = 10 | product of dets: 10\nA*S dets: 10 and 0 | det(P*Q) = 0 | product of dets: 0",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-08-q1",
          prompt: "What is the determinant of [[2, 7],[1, 4]]?",
          options: ["15", "1", "−1", "14"],
          correctIndex: 1,
          explanation:
            "Cross-products, down-right diagonal first: 2·4 − 7·1 = 8 − 7 = 1. The tempting 15 is ad + bc (products added instead of subtracted), −1 subtracts in the wrong order, and 14 is just the sum of all four entries.",
        },
        {
          id: "c-08-q2",
          prompt: "A 2×2 grid has det = 0. What does its machine do to the plane?",
          options: [
            "Leaves it unchanged — zero means 'does nothing'",
            "Squashes it flat onto a line — area destroyed, no undo possible",
            "Doubles every area",
            "Rotates it by 90°",
          ],
          correctIndex: 1,
          explanation:
            "Zero is the collapse reading: the two columns point the same way, the corner patch closes completely, and the whole plane is crushed onto a line. The true do-nothing grid is the identity, whose determinant is 1 — the opposite reading.",
        },
        {
          id: "c-08-q3",
          prompt: "A grid has det = −4. A region of area 3 goes in. What area comes out, and what does the minus sign mean?",
          options: [
            "12 comes out — the minus only records a flip of the sheet",
            "−12 comes out — the region lands with negative area",
            "3 comes out — the minus changes nothing",
            "7 comes out — you subtract 4 from 3",
          ],
          correctIndex: 0,
          explanation:
            "Areas are multiplied by the size of the reading: 3 × |−4| = 12. The minus sign never makes area negative — it reports that the machine also flipped the sheet over, the way a turned page mirrors your handwriting.",
        },
      ],

      misconceptions: [
        {
          myth: "A determinant of zero means the grid is full of zeros, or at least that it 'does nothing'.",
          why: "Zero reads like 'nothing happening', and do-nothing machines feel like they should score zero.",
          reality:
            "The true do-nothing grid — the identity — has det = 1, because it keeps area exactly as it was. det = 0 is the opposite of doing nothing: [[2, 4],[1, 2]] has no zero entries at all, yet its columns are parallel and it crushes the plane onto a line.",
        },
        {
          myth: "Determinants can't be negative, because areas can't be negative.",
          why: "The determinant is introduced through area, and area is a size — so a minus sign looks like an error.",
          reality:
            "The determinant is signed area: its size gives the growth factor, its sign records whether the machine also flips the sheet over. det([[0, 1],[1, 0]]) = −1: a pure reflection keeps every area the same but mirrors the plane.",
        },
        {
          myth: "Bigger entries mean a bigger determinant — more 'oomph' in the grid.",
          why: "Each entry feels like it contributes strength, so a grid of large numbers should score high.",
          reality:
            "The columns' directions are what matter: [[100, 200],[50, 100]] has huge entries and det = 0 (the second column is twice the first — a collapse), while [[0, 1],[−1, 0]] has tiny entries and det = 1. The dial reads the patch the columns fence off, not the size of the numbers.",
        },
      ],

      takeaways: [
        "det([[a, b],[c, d]]) = ad − bc — the difference of the two cross-products, one subtraction.",
        "|det| is the machine's area dial: every region, whatever its shape, has its area multiplied by it.",
        "det = 0 is the cliff: columns parallel, plane crushed onto a line, information welded away — no undo, ever.",
        "A negative determinant is a size plus a flip: the sign records the sheet being turned over, never a negative area.",
        "Chains multiply their dials: det(A·B) = det(A)·det(B) — a collapse anywhere collapses the whole chain.",
      ],
    },
    // =========================================================================
    // c-09 — INVERSE MATRICES
    // =========================================================================
    {
      slug: "c-09",
      title: "Inverse Matrices: The Undo Button",
      minutes: 35,
      summary:
        "The inverse is the machine that runs a grid's trip in reverse — for 2×2 grids a three-move recipe (swap the diagonal, negate the off-diagonal, divide by the determinant) — and it exists exactly when the determinant is not zero, because a collapse welds inputs together in a way no machine can un-weld.",
      objectives: [
        "Write down the inverse of any 2×2 grid with the swap-negate-divide recipe, and verify A·A⁻¹ = I by multiplying out",
        "Explain, with a concrete glued pair of inputs, why det = 0 means no undo can exist",
        "Recover inputs from outputs: solve A·x = b as x = A⁻¹·b",
        "Say when practitioners invert, and why library code prefers solving the system to forming the inverse",
      ],
      prerequisites: ["c-08"],

      analogy: {
        scene:
          "The museum's cryptography corner has a brass cipher machine on a walnut desk: three drums, a crank, a paper slot. The guide feeds in a postcard, cranks, and out comes scrambled text; then — the part children wait for — she turns each drum back to its mark, cranks the other way, and the original postcard reappears, letter for letter. Every drum setting on this machine has a reverse setting, and the two together are the whole show. In a locked case beside it sits the machine's one forbidden configuration: a wheel that stamps the letter Q no matter what comes in. The guide feeds in 'HELLO' — out rolls 'QQQQQ'. She feeds in 'WORLD' — out rolls 'QQQQQ' again. She flicks the case shut: no sequence of drum turns, forwards or backwards, will ever turn five Qs back into two different words. The museum keeps it precisely because it cannot be undone.",
        bridge:
          "An invertible matrix is a cipher setting with a clean reverse; a singular matrix is the all-Q wheel — different inputs welded onto the same output, so no undo machine can exist.",
      },

      intuition: [
        "A machine that always does the same thing can often be reversed by a second machine that always does the opposite, run straight afterwards. Feed the sheet through the first, then feed the result through the undo, and the second pass erases the first so completely that it is as if neither happened — the round trip IS the do-nothing machine from the identity lesson. That is the whole contract of an undo: machine, then undo, then nothing. If the pair ever leaves a trace, the second machine was not the true reverse.",
        "But reversibility has one non-negotiable requirement: nothing may be welded. An undo must take each output back to the one input it came from — possible only if no two different inputs ever landed on the same output. The crusher from last lesson fails exactly here: after a collapse, a thousand different stamps sit glued on the same ribbon, and an undo machine would have to send that one ribbon back to a thousand different beginnings at once. Machines take each input to exactly one output; a reverse of a welding machine would need one input with a thousand exits. That is not 'hard to find' — it is impossible, in principle, forever.",
        "For two-by-two grids there is a short recipe, and every piece of it makes sense: the two diagonal entries trade places, the two off-diagonal entries change sign, and everything is divided by the dial-reading. Dividing by the reading undoes the growing — a machine that swells every area tenfold is undone by one that shrinks them tenfold, and the division is exactly that shrink. The same clause tells you when the recipe breaks: dividing by zero. A reading of zero is not a technical hiccup. It is the welding case — the recipe's refusal and the machine's impossibility are one and the same fact.",
        "The payoff is running movies backwards. Suppose you know the machine and you know the output, and you want the input that must have gone in. Push the question backwards through the undo machine, and out falls the answer. That move — from 'what did the machine do' to 'what must have gone in' — is what people mean by solving, and it is the single most common use of inverses in the wild: the machine is the model, the output is the data, and the recovered input is the answer you were after.",
      ],

      terminology: [
        {
          term: "Inverse matrix",
          symbol: "A⁻¹",
          plain: "The undo machine — run it after A and the whole trip vanishes.",
          formal: "The grid with A·A⁻¹ = A⁻¹·A = I; it exists exactly when det(A) ≠ 0.",
        },
        {
          term: "Invertible (nonsingular)",
          plain: "Has an undo.",
          formal: "A square grid with det ≠ 0 — equivalently, one that welds no two different inputs onto the same output.",
        },
        {
          term: "Singular",
          plain: "No undo exists — the machine destroyed information.",
          formal: "det = 0: some pair of different inputs shares one output, so no reverse map can exist.",
        },
        {
          term: "The 2×2 undo recipe",
          symbol: "A⁻¹ = (1/det(A))·[[d, −b],[−c, a]]",
          plain: "Swap the diagonal, negate the off-diagonal, divide by the dial-reading.",
          formal: "For A = [[a, b],[c, d]] with ad − bc ≠ 0: A⁻¹ = (1/(ad − bc))·[[d, −b],[−c, a]].",
        },
        {
          term: "Round trip",
          symbol: "A·A⁻¹ = I",
          plain: "Do the trip, then the undo, and you end exactly where you started.",
          formal: "Multiplying a grid by its inverse yields the identity, on either side — the defining property of the inverse.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "The undo button: ask for A⁻¹ — and watch the singular error when det = 0",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "x — the input",
              "× A — the forward trip",
              "b — the output",
              "× A⁻¹ — the undo",
              "x — home again",
            ]),
            caption:
              "The round trip every inverse promises: forward through A turns x into b; back through A⁻¹ returns b to x exactly. Machine, then undo, is the identity — nothing happened.",
            alt:
              "A vertical flow of five boxes: the input x goes through the machine A and becomes the output b; b then goes through the undo machine A inverse and comes back as the original x.",
          },
        },
      ],

      derivation: {
        title: "Solving for the undo, entry by entry",
        intro:
          "The swap-negate-divide recipe is not handed down on stone — it is the answer to a question you could have asked yourself: which grid B, multiplied by A, gives the identity? Set the unknowns up and solve; the area dial walks in on its own.",
        steps: [
          {
            do: "Name the unknown undo: a grid B = [[p, q],[r, s]] whose whole job is to reverse A = [[a, b],[c, d]].",
            math: "demand:   A·B = I = [[1, 0],[0, 1]]",
          },
          {
            do: "Multiply A·B out with the row-times-column rule — every entry a dot product.",
            math: "A·B = [[a·p + b·r,  a·q + b·s],[c·p + d·r,  c·q + d·s]]",
          },
          {
            do: "Match entries against the identity: the first column of B must satisfy two plain equations.",
            math: "a·p + b·r = 1    and    c·p + d·r = 0",
          },
          {
            do: "Eliminate r: multiply the first equation by d, the second by b, and subtract — the r terms cancel exactly.",
            math: "d·(a·p + b·r) − b·(c·p + d·r) = (a·d − b·c)·p = d·1 − b·0 = d",
            why: "The r-terms are b·d·r and b·d·r — subtracting removes them; only p survives.",
          },
          {
            do: "Divide — and last lesson's dial-reading appears in the denominator, uninvited but inevitable.",
            math: "p = d ÷ (a·d − b·c),   provided a·d − b·c ≠ 0",
          },
          {
            do: "Back-substitute into c·p + d·r = 0 for r; then run the same two-equation game on the second column (against (0, 1)) for q and s.",
            math: "r = −c ÷ (ad − bc);    q = −b ÷ (ad − bc),    s = a ÷ (ad − bc)",
          },
          {
            do: "Assemble the undo grid and read the recipe aloud.",
            math: "A⁻¹ = (1 ÷ (ad − bc))·[[d, −b],[−c, a]]",
          },
        ],
        result:
          "A⁻¹ = (1/det(A))·[[d, −b],[−c, a]]: swap the diagonal, negate the off-diagonal, divide by the determinant. The division is legal only when det(A) ≠ 0 — a zero dial means no undo exists, full stop.",
      },

      examples: [
        {
          title: "Example 1 — Undoing a real grid, both ways",
          problem:
            "Find the inverse of A = [[4, 7],[2, 6]] with the recipe, then verify BOTH round trips — A·A⁻¹ and A⁻¹·A — by multiplying them out entry by entry.",
          steps: [
            { do: "The dial-reading first: it is the divisor.", math: "det(A) = 4·6 − 7·2 = 24 − 14 = 10" },
            {
              do: "The recipe: 4 and 6 trade places, 7 and 2 change sign, divide by 10.",
              math: "A⁻¹ = (1/10)·[[6, −7],[−2, 4]] = [[0.6, −0.7],[−0.2, 0.4]]",
            },
            {
              do: "Forward, then undo.",
              math: "A·A⁻¹ = [[4·0.6 + 7·(−0.2), 4·(−0.7) + 7·0.4],[2·0.6 + 6·(−0.2), 2·(−0.7) + 6·0.4]] = [[1, 0],[0, 1]]",
            },
            {
              do: "Undo, then forward — the same cancellation from the other side.",
              math: "A⁻¹·A = [[0.6·4 + (−0.7)·2, 0.6·7 + (−0.7)·6],[−0.2·4 + 0.4·2, −0.2·7 + 0.4·6]] = [[1, 0],[0, 1]]",
            },
          ],
          answer:
            "det(A) = 10 and A⁻¹ = [[0.6, −0.7],[−0.2, 0.4]]. Both orders of the round trip multiply out to the identity: 2.4 − 1.4 = 1 on the diagonal corners, 4.2 − 4.2 = 0 on the off-corners. This is the grid we will solve a system with in the next lesson — keep it.",
          check: {
            code: "A = [[4, 7], [2, 6]]\nd = A[0][0] * A[1][1] - A[0][1] * A[1][0]\nAinv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\nprint('det =', d, ' A^-1 =', Ainv)\nprod1 = [[round(sum(A[i][k] * Ainv[k][j] for k in range(2)), 10) + 0 for j in range(2)] for i in range(2)]\nprod2 = [[round(sum(Ainv[i][k] * A[k][j] for k in range(2)), 10) + 0 for j in range(2)] for i in range(2)]\nprint('A*A^-1 =', prod1, ' A^-1*A =', prod2)",
            output: "det = 10  A^-1 = [[0.6, -0.7], [-0.2, 0.4]]\nA*A^-1 = [[1.0, 0.0], [0.0, 1.0]]  A^-1*A = [[1.0, 0.0], [0.0, 1.0]]",
          },
        },
        {
          title: "Example 2 — The crusher refuses, and here is the proof",
          problem:
            "Try to invert B = [[2, 4],[1, 2]]: compute det(B), attempt the recipe, and then show — with actual numbers — why no undo can exist, by finding two different inputs that land on the same output.",
          steps: [
            { do: "The dial-reading.", math: "det(B) = 2·2 − 4·1 = 4 − 4 = 0" },
            { do: "The recipe's division is illegal — and not as a technicality.", math: "A⁻¹ would need ÷ det = ÷ 0: undefined" },
            {
              do: "Find the weld: two different inputs, one shared output.",
              math: "B·(1, 0) = (2·1 + 4·0, 1·1 + 2·0) = (2, 1)",
            },
            {
              do: "A second input, the very same output.",
              math: "B·(3, −1) = (2·3 + 4·(−1), 1·3 + 2·(−1)) = (2, 1)",
            },
            {
              do: "The contradiction an undo would face: it must return (2, 1) to both (1, 0) and (3, −1) — one input, two exits.",
              math: "(2, 1) ← (1, 0)  and  (2, 1) ← (3, −1):  impossible",
            },
          ],
          answer:
            "det(B) = 0, so the recipe refuses at the division. The refusal is honest: (1, 0) and (3, −1) both land on (2, 1), and an undo machine would have to send (2, 1) back to two different places at once. Machines give each input exactly one output, so no reverse of B exists — the singular error you will meet in every matrix tool is this fact, automated.",
          check: {
            code: "A = [[2, 4], [1, 2]]\nprint('det =', A[0][0] * A[1][1] - A[0][1] * A[1][0])\nfor v in ([1, 0], [3, -1]):\n    print(v, '->', [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]])",
            output: "det = 0\n[1, 0] -> [2, 1]\n[3, -1] -> [2, 1]",
          },
        },
      ],

      programming: {
        intro:
          "The undo recipe is four lines of code, and the zero-check in front of it is the difference between a program and a crash. Here is both: invert what can be inverted, verify the round trip, and refuse the crusher politely.",
        code: "def det2(A):\n    return A[0][0] * A[1][1] - A[0][1] * A[1][0]\n\ndef inv2(A):\n    d = det2(A)\n    if d == 0:\n        return None\n    return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\n\ndef matmul(A, B):\n    return [[round(sum(A[i][k] * B[k][j] for k in range(2)), 10) + 0 for j in range(2)] for i in range(2)]\n\nfor A in [[[4, 7], [2, 6]], [[2, 4], [1, 2]]]:\n    Ainv = inv2(A)\n    if Ainv is None:\n        print(A, '-> det = 0: no undo exists')\n    else:\n        print(A, '-> A^-1 =', Ainv)\n        print('   A*A^-1 =', matmul(A, Ainv))",
        output: "[[4, 7], [2, 6]] -> A^-1 = [[0.6, -0.7], [-0.2, 0.4]]\n   A*A^-1 = [[1.0, 0.0], [0.0, 1.0]]\n[[2, 4], [1, 2]] -> det = 0: no undo exists",
        explanation: [
          "The zero-check comes first: dividing by a zero determinant is not an error to catch later, it is the mathematical statement that no undo exists — the program reports that instead of crashing.",
          "The undo of [[4, 7],[2, 6]] is [[0.6, −0.7],[−0.2, 0.4]], and the round trip multiplies back to the identity — the round(..., 10) only sweeps up floating-point dust so the identity reads cleanly.",
          "The crusher [[2, 4],[1, 2]] is refused before any division happens: singular grids never reach the formula.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Linear regression's most famous formula is literally an inverse: fit the best weights with w = (XᵀX)⁻¹Xᵀy. On a small dataset you can write exactly that in one line, and it is genuinely how the closed-form solution is taught. Last lesson's warning applies one step later: XᵀX is invertible only when no feature is a copy or combination of the others — the multicollinearity wall, met again at the exact moment you try to undo.",
          "In production, careful code avoids forming the inverse at all. The equation (XᵀX)w = Xᵀy can be solved directly by elimination — the Cholesky and QR factorisations behind NumPy's linalg.solve — which is faster and far more numerically steady than multiplying by an explicit inverse. The rule of thumb in numerical computing: if you catch yourself writing inv(A) @ b, you almost certainly wanted solve(A, b).",
          "Meanwhile, small inverses are computed for real inside running systems: every step of a Kalman filter inverts a small innovation covariance to weigh new measurements against predictions, and ridge regression rescues a singular XᵀX by adding λ along the diagonal — XᵀX + λI — which lifts the dial off zero and makes the undo exist again.",
        ],
        usedBy: [
          "linear regression (the closed form w = (XᵀX)⁻¹Xᵀy)",
          "ridge regression (XᵀX + λI rescues a singular grid)",
          "Kalman filters (small covariance inverses at every step)",
          "NumPy/SciPy solvers (solve, not inv)",
        ],
      },

      exercises: [
        {
          id: "c-09-e1",
          tier: "beginner",
          title: "An undo in whole numbers",
          prompt:
            "The grid A = [[3, 1],[5, 2]] has a pleasant property: its determinant is exactly 1. (a) Compute det(A). (b) Write down A⁻¹ with the swap-negate-divide recipe. (c) Multiply out A·A⁻¹ and confirm the round trip is the identity. (d) Why does det = 1 make the recipe especially tidy here?",
          hint: "The determinant is the divisor. What does dividing by 1 do to the swapped-and-negated grid?",
          solution: {
            approach:
              "Compute the dial-reading first — it is the divisor — then apply the recipe: the diagonal entries swap places, the off-diagonal entries change sign, everything divides by the reading. With det = 1 the division changes nothing, so the undo comes out in whole numbers; finish by multiplying out to confirm.",
            steps: [
              { do: "The divisor.", math: "det(A) = 3·2 − 1·5 = 6 − 5 = 1" },
              { do: "Swap, negate, divide by 1.", math: "A⁻¹ = (1/1)·[[2, −1],[−5, 3]] = [[2, −1],[−5, 3]]" },
              { do: "The round trip, multiplied out.", math: "A·A⁻¹ = [[3·2 + 1·(−5), 3·(−1) + 1·3],[5·2 + 2·(−5), 5·(−1) + 2·3]] = [[1, 0],[0, 1]] ✓" },
            ],
            answer:
              "det(A) = 1, so the divisor is 1 and the undo is pure swap-and-negate: A⁻¹ = [[2, −1],[−5, 3]], whole numbers throughout. The round trip gives the identity — and in general, integer grids with det = 1 always have integer undos, which is why textbook examples hunt for them.",
            check: {
              code: "A = [[3, 1], [5, 2]]\nd = A[0][0] * A[1][1] - A[0][1] * A[1][0]\nAinv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\nprint('det =', d, ' A^-1 =', Ainv)\nprod = [[round(sum(A[i][k] * Ainv[k][j] for k in range(2)), 10) + 0 for j in range(2)] for i in range(2)]\nprint('A*A^-1 =', prod)",
              output: "det = 1  A^-1 = [[2.0, -1.0], [-5.0, 3.0]]\nA*A^-1 = [[1.0, 0.0], [0.0, 1.0]]",
            },
          },
        },
        {
          id: "c-09-e2",
          tier: "intermediate",
          title: "Solve by running the movie backwards",
          prompt:
            "Solve A·x = b for A = [[3, 2],[7, 5]] and b = (1, 2) by computing A⁻¹ and applying it: x = A⁻¹·b. Then push your answer forward through A again and confirm it lands on b. (This grid also has det = 1 — let that save you some arithmetic.)",
          hint: "First the undo: swap the diagonal, negate the off-diagonal. Then multiply that undo onto b.",
          solution: {
            approach:
              "Compute the determinant (the divisor), write the undo with the recipe, and multiply the undo onto the target b to recover the input. The forward check — pushing the recovered input through A — should return b exactly, completing the round trip.",
            steps: [
              { do: "The divisor.", math: "det(A) = 3·5 − 2·7 = 15 − 14 = 1" },
              { do: "The undo.", math: "A⁻¹ = [[5, −2],[−7, 3]]" },
              { do: "Run the target backwards through the undo.", math: "x = A⁻¹·b = (5·1 + (−2)·2, −7·1 + 3·2) = (1, −1)" },
              { do: "Push it forward as the check.", math: "A·x = (3·1 + 2·(−1), 7·1 + 5·(−1)) = (1, 2) = b ✓" },
            ],
            answer:
              "x = (1, −1). Running the output backwards through A⁻¹ recovers it, and pushing it forward through A lands back on b = (1, 2) exactly — the round trip closes, which is the inverse's whole promise.",
            check: {
              code: "A = [[3, 2], [7, 5]]\nd = A[0][0] * A[1][1] - A[0][1] * A[1][0]\nAinv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\nb = [1, 2]\nx = [Ainv[0][0] * b[0] + Ainv[0][1] * b[1], Ainv[1][0] * b[0] + Ainv[1][1] * b[1]]\nprint('A^-1 =', Ainv)\nprint('x = A^-1*b =', x)\nprint('check: A*x =', [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]])",
              output: "A^-1 = [[5.0, -2.0], [-7.0, 3.0]]\nx = A^-1*b = [1.0, -1.0]\ncheck: A*x = [1.0, 2.0]",
            },
          },
        },
        {
          id: "c-09-e3",
          tier: "advanced",
          title: "The crusher's two fates",
          prompt:
            "Let A = [[1, 2],[2, 4]]. (a) Compute det(A). (b) Verify that the inputs (1, 1), (3, 0) and (5, −1) all land on the very same output. (c) Describe the set of ALL outputs of this machine: every result is a multiple of one particular arrow — which one, and why? (d) Explain why that means most targets b can never be reached at all, and connect both facts — welded inputs, unreachable targets — to the impossibility of an undo.",
          hint: "For (c): factor the output. A·(x, y) = (x + 2y, 2x + 4y) — both entries share a common bracket.",
          solution: {
            approach:
              "Compute the determinant, push the three inputs through the machine to expose the weld, then rewrite the machine's output in factored form to see where every output lives: a single line through one arrow. For (d), note that a target off that line has no input mapping to it, while a target on the line has many — over-delivery and under-delivery at once, either of which alone kills the undo.",
            steps: [
              { do: "(a) The dial-reading.", math: "det(A) = 1·4 − 2·2 = 4 − 4 = 0" },
              { do: "(b) Three inputs, one output.", math: "A·(1, 1) = (3, 6),   A·(3, 0) = (3, 6),   A·(5, −1) = (3, 6)" },
              { do: "(c) Factor the output: both entries share (x + 2y).", math: "A·(x, y) = (x + 2y, 2x + 4y) = (x + 2y)·(1, 2)" },
              { do: "(c) So every output lies on the line through (1, 2) — the whole plane is crushed onto it.", math: "outputs = all multiples of (1, 2)" },
              { do: "(d) A target like (1, 1) is not a multiple of (1, 2) — no input reaches it; and every reachable target is reached infinitely often.", math: "(1, 1) ≠ t·(1, 2) for any t: unreachable" },
            ],
            answer:
              "det(A) = 0. The three inputs all land on (3, 6) — the weld made visible. In fact every output is (x + 2y)·(1, 2): the machine crushes the entire plane onto the line through (1, 2). So targets off that line (like (1, 1)) are unreachable — no input ever lands there — while every target on it is hit by infinitely many inputs. Over-reach and under-reach are two faces of the same collapse, and each alone makes an undo impossible: it would need one output with many exits, and inputs for outputs that were never made.",
            check: {
              code: "A = [[1, 2], [2, 4]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nprint('det =', A[0][0] * A[1][1] - A[0][1] * A[1][0])\nfor v in ([1, 1], [3, 0], [5, -1]):\n    print(v, '->', run(v))\nprint('factored: A*(x, y) = (x + 2y) * (1, 2); check (1, 1):', run([1, 1]) == [1 * 3, 2 * 3])",
              output: "det = 0\n[1, 1] -> [3, 6]\n[3, 0] -> [3, 6]\n[5, -1] -> [3, 6]\nfactored: A*(x, y) = (x + 2y) * (1, 2); check (1, 1): True",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-09-q1",
          prompt: "When does a 2×2 grid have NO inverse?",
          options: [
            "When its determinant is 1",
            "When its determinant is 0 — the machine collapses the plane",
            "When its determinant is negative",
            "When its entries are bigger than 1",
          ],
          correctIndex: 1,
          explanation:
            "The undo recipe divides by the determinant, and a zero dial makes that division impossible — not as a technicality: det = 0 means different inputs get welded onto the same output, so no reverse machine could exist. Negative determinants are fine: a det = −4 grid undoes as happily as a det = 4 one.",
        },
        {
          id: "c-09-q2",
          prompt: "A = [[5, 3],[4, 2]]. Which entry lands in the TOP-LEFT of A⁻¹?",
          options: [
            "a ÷ det = 5 ÷ (−2)",
            "d ÷ det = 2 ÷ (−2) = −1 — the diagonal swaps",
            "b ÷ det = 3 ÷ (−2)",
            "1 ÷ a = 0.2",
          ],
          correctIndex: 1,
          explanation:
            "The recipe swaps the diagonal: d (= 2) takes the top-left seat, divided by det = 5·2 − 3·4 = −2, giving −1. The full undo is [[−1, 1.5],[2, −2.5]], and multiplying it with A returns the identity — try it.",
        },
        {
          id: "c-09-q3",
          prompt: "A is invertible and A·x = b. How do you recover x?",
          options: [
            "x = b·A⁻¹",
            "x = A·b",
            "x = A⁻¹·b — apply the undo to both sides",
            "x = b ÷ A, entry by entry",
          ],
          correctIndex: 2,
          explanation:
            "Undo both sides by multiplying with A⁻¹ on the left: the machines cancel (A⁻¹·A·x = I·x = x), leaving x = A⁻¹·b. Multiplying on the right does not even fit the shapes for a column b, and entry-wise division of grids is not a thing.",
        },
      ],

      misconceptions: [
        {
          myth: "Every grid has an undo — you just have to find it.",
          why: "Every rule met early in life (double it, add five) has a reverse, so reversibility feels like the default.",
          reality:
            "Undoability is earned, not given: the grid must weld no two inputs together. det = 0 grids weld — [[2, 4],[1, 2]] sends both (1, 0) and (3, −1) to (2, 1) — and for them no undo exists in any form, only an honest error message.",
        },
        {
          myth: "A⁻¹ means flip every entry — one over each number.",
          why: "A raised to −1 on ordinary numbers means reciprocal, so the notation whispers 'take reciprocals'.",
          reality:
            "The recipe swaps the DIAGONAL and negates the OFF-diagonal, then divides by the determinant — nothing like entry-wise reciprocals. For [[2, 1],[1, 3]] the true undo is [[0.6, −0.2],[−0.2, 0.4]]; the entry-reciprocal grid [[0.5, 1],[1, ⅓]] multiplies with A into a mess, not the identity.",
        },
        {
          myth: "A singular grid's inverse is the zero grid.",
          why: "Zero keeps appearing whenever det = 0 is discussed, so 'zero' feels like it must sneak into the answer.",
          reality:
            "There is no inverse at all — the formula's division by zero is the mathematics refusing, not returning zeros. And the zero grid is itself singular (it crushes everything to a point), so it could hardly undo anything even if it were offered the job.",
        },
        {
          myth: "(A·B)⁻¹ = A⁻¹·B⁻¹ — undo each machine in the order you used it.",
          why: "Undoing a list of chores in the order you did them sounds like the natural bookkeeping.",
          reality:
            "Undone chains reverse their order — take off shoes before socks: (A·B)⁻¹ = B⁻¹·A⁻¹. With A = [[2, 1],[1, 1]] and B = [[1, 1],[0, 1]], the true undo of A·B is [[2, −3],[−1, 2]], which equals B⁻¹·A⁻¹ exactly; the wrong order A⁻¹·B⁻¹ gives a different grid, [[1, −2],[−1, 3]].",
        },
      ],

      takeaways: [
        "A⁻¹ is the reverse trip: A·A⁻¹ = A⁻¹·A = I — machine, then undo, is the same as doing nothing.",
        "The 2×2 recipe: swap the diagonal, negate the off-diagonal, divide by det(A).",
        "det = 0 means no undo — the failed division and the welded inputs are the same fact.",
        "Solve A·x = b by running the movie backwards: x = A⁻¹·b.",
        "In production code, prefer solving to inverting: solve(A, b) beats inv(A)·b for speed and stability.",
      ],
    },
    // =========================================================================
    // c-10 — SYSTEMS OF EQUATIONS
    // =========================================================================
    {
      slug: "c-10",
      title: "Systems of Equations: Many Balances at Once",
      minutes: 40,
      summary:
        "A system is several balances over the same unknowns that must all hold at once, and its solution is the single point where every constraint agrees. Solve it by cancelling row by row, or package it as A·x = b and run the movie backwards through the undo machine — and let the determinant tell you in advance which of three fates (one point, none, endless) awaits.",
      objectives: [
        "Translate between balance language and machine language: equations in, A·x = b out",
        "Solve a 2×2 system by elimination — scale, subtract, back-substitute — and check the answer in the untouched balance",
        "Solve the same system with the undo machine, x = A⁻¹·b, and confirm both roads land on the same point",
        "Predict a system's fate — unique, none, or endless — from det(A) and the right-hand side before solving",
      ],
      prerequisites: ["c-09", "b-05"],

      analogy: {
        scene:
          "The old sweet shop on Bridge Street keeps two brass balance scales on its counter, and the owner uses them to price two unmarked jars from the stockroom: a jar of toffees and a jar of mints. No labels, no price list — only the scales and the till slips. Monday's slip says four scoops from the toffee jar plus seven from the mint jar balanced exactly against her ten-gram brass weight. Tuesday's slip says two toffee scoops and six mint scoops balanced against the six-gram weight. Neither slip alone could price the jars — with only Monday's slip, a whole shelf of price pairs would keep the scale level. But the two slips together, from the same two jars, leave exactly one pair standing. Her granddaughter, visiting for the summer, spends an afternoon with graph paper and a stub of pencil, and by teatime hands over a folded note: a toffee scoop weighs one point eight grams, a mint scoop zero point four. Every other pair of prices, she shows, tips at least one of the two scales.",
        bridge:
          "A system of equations is the shopkeeper's two till slips: several balances over the same unknowns, and the solution is the one point where every balance holds at once.",
      },

      intuition: [
        "One balance on its own pins down almost nothing. A single scale weighing a mix of two mystery items only tells you a combined weight — swap a little of one for a little of the other and the pan stays level. A lone balance rules out a huge herd of possibilities but leaves a whole crowd of survivors. A second balance, mixing the same two items in different proportions, rules out a different herd — and the survivors of both cuts together can shrink to a single pair. That is the whole game: each balance is a cut through the space of possibilities, and enough genuinely different cuts can corner exactly one.",
        "Two balances have exactly three possible relationships. They can genuinely disagree, in the useful way: different mixes, and then exactly one pair of prices keeps both level. They can contradict: one says the mix weighs eight grams while the other insists the very same mix weighs six — no pair can satisfy both, and the honest conclusion is that a slip was copied wrong. Or the second can merely echo the first, scaled: it repeats the same information in different units and corners nothing new, so a whole line of price pairs still works. Disagree usefully, contradict, or echo — there is no fourth option.",
        "Here is the quietly astonishing part: the dial from the area lesson predicts which of the three fates you face before you lift a finger. Pack each balance's mixing numbers into a grid and read the dial. Zero means the rows are echo-shaped — the balances carry no genuinely different cut, so you are in the contradiction or echo case, and only the right-hand numbers decide which. Anything other than zero guarantees the useful disagreement, and therefore exactly one meeting point, every time.",
        "And there is a second road to that meeting point, the one you already own. Stack the mixing numbers into a machine, stack the totals into a list, and the question 'which price pair keeps every scale level?' becomes 'which input, pushed through this machine, produced this output?' — the exact question the undo machine from last lesson answers in one move. Cancelling your way there by hand and running the movie backwards are two bookkeeping styles for one destination; the point where they meet is the solution.",
      ],

      terminology: [
        {
          term: "System of linear equations",
          plain: "Several balances that must all hold at the same time.",
          formal: "A set of linear equations sharing the same unknowns; a solution is a list of values that satisfies every equation simultaneously.",
        },
        {
          term: "Matrix form",
          symbol: "A·x = b",
          plain: "The whole set of balances packed into one machine equation.",
          formal: "The system rewritten as a coefficient grid times an unknown column equals a target column: rows of A hold each balance's mixing numbers, b holds the totals.",
        },
        {
          term: "Elimination",
          plain: "Cancel unknowns row by row: scale one balance, subtract it from another, watch a variable vanish.",
          formal: "Combining equations by constant multiplication and subtraction so that variables disappear one at a time until a single unknown remains.",
        },
        {
          term: "Back-substitution",
          plain: "Once one unknown is pinned, feed it back into a balance to find the next.",
          formal: "Substituting a found value into an earlier equation to recover the remaining unknowns.",
        },
        {
          term: "Singular system",
          symbol: "det(A) = 0",
          plain: "The balances carry no genuinely new information — one row echoes another.",
          formal: "A system whose coefficient grid has determinant zero: no unique solution exists. Either no solution or infinitely many, decided by b.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "linear-system",
          title: "Two balances, one meeting point — drag the lines and hunt down all three fates",
        },
        {
          kind: "lab",
          lab: "matrix-lab",
          title: "Solve mode: enter the grid A and the target b, watch the machine return x",
        },
      ],

      derivation: {
        title: "Two roads to the same point: 4x + 7y = 10, 2x + 6y = 6",
        intro:
          "The sweet shop's two slips are 4x + 7y = 10 and 2x + 6y = 6. Find the one point (x, y) that keeps both balances level — first by cancelling, then by running the machine backwards — and watch the two roads meet.",
        steps: [
          {
            do: "Write both balances over the same two unknowns.",
            math: "4x + 7y = 10    and    2x + 6y = 6",
          },
          {
            do: "Double the second balance so its x-term matches the first — 4x in both.",
            math: "2 × (2x + 6y) = 4x + 12y = 12",
            why: "Scaling a balance by a constant keeps it balanced: both sides grow together, so the claim is unchanged.",
          },
          {
            do: "Subtract the first balance from the doubled second: the x-terms cancel exactly.",
            math: "(4x + 12y) − (4x + 7y) = 12 − 10    →    5y = 2",
          },
          {
            do: "One unknown survives on its own — divide.",
            math: "y = 2 ÷ 5 = 0.4",
          },
          {
            do: "Back-substitute into the second balance and solve for x.",
            math: "2x + 6·0.4 = 6    →    2x = 3.6    →    x = 1.8",
          },
          {
            do: "Check in the first balance — the one never used for back-substitution.",
            math: "4·1.8 + 7·0.4 = 7.2 + 2.8 = 10 ✓",
          },
          {
            do: "Road two: pack the mixes into A = [[4, 7],[2, 6]] and the totals into b = (10, 6); det(A) = 10 ≠ 0, so the undo exists — apply it to b.",
            math: "x = A⁻¹·b = (0.6·10 − 0.7·6, −0.2·10 + 0.4·6) = (1.8, 0.4)",
            why: "A⁻¹ came from last lesson's recipe: swap the diagonal, negate the off-diagonal, divide by det = 10.",
          },
        ],
        result:
          "(x, y) = (1.8, 0.4). Elimination cancels its way there; the inverse runs the movie backwards; both roads land on the same point. The crossing is unique exactly because det(A) = 10 ≠ 0 — the two balances genuinely disagree.",
      },

      examples: [
        {
          title: "Example 1 — Two server logs, one slow endpoint",
          problem:
            "Your monitoring dashboard shows two slow days. Day 1: 4 calls to /report plus 7 calls to /auth totalled 10 seconds. Day 2: 2 calls to /report plus 6 calls to /auth totalled 6 seconds. Let x = seconds per /report call and y = seconds per /auth call. Find both by elimination, then confirm with the inverse.",
          steps: [
            { do: "Write the two balances.", math: "4x + 7y = 10    and    2x + 6y = 6" },
            {
              do: "Double day 2 so the x-terms match, then subtract day 1 — x cancels.",
              math: "(4x + 12y) − (4x + 7y) = 12 − 10    →    5y = 2    →    y = 0.4",
            },
            {
              do: "Back-substitute into day 2.",
              math: "2x + 6·0.4 = 6    →    2x = 3.6    →    x = 1.8",
            },
            {
              do: "Check in day 1, never yet used.",
              math: "4·1.8 + 7·0.4 = 7.2 + 2.8 = 10 ✓",
            },
          ],
          answer:
            "/report costs x = 1.8 seconds per call and /auth costs y = 0.4 — the report endpoint is four and a half times slower, exposed by two ledger rows and no profiler. And this is the same grid A = [[4, 7],[2, 6]] whose undo we computed in c-09: x = A⁻¹·b lands on the identical point.",
          check: {
            code: "A = [[4, 7], [2, 6]]\nd = A[0][0] * A[1][1] - A[0][1] * A[1][0]\nAinv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\nx = [Ainv[0][0] * 10 + Ainv[0][1] * 6, Ainv[1][0] * 10 + Ainv[1][1] * 6]\nprint('det =', d, ' x =', [round(v, 6) for v in x])\nprint('day 1:', round(4 * x[0] + 7 * x[1], 6), ' day 2:', round(2 * x[0] + 6 * x[1], 6))",
            output: "det = 10  x = [1.8, 0.4]\nday 1: 10.0  day 2: 6.0",
          },
        },
        {
          title: "Example 2 — The ledger that refuses, twice",
          problem:
            "A café's weekly ledger records 2 cakes + 4 coffees = 8 pounds, and a second row claims cakes + 2×coffees = b pounds for an unknown total b. (a) Compute the determinant of the coefficient grid. (b) Double the second row and subtract the first — what survives? (c) For b = 4 and for b = 3, say how many price pairs keep both rows true, and why.",
          steps: [
            {
              do: "The dial first — it predicts the fate before any work.",
              math: "det = 2·2 − 4·1 = 0    →    not unique: none or endless",
            },
            {
              do: "Double the second balance so its left side matches the first.",
              math: "2x + 4y = 2b",
            },
            {
              do: "Subtract: the entire left side cancels, leaving a claim about numbers alone.",
              math: "0 = 8 − 2b",
            },
            {
              do: "Read off the two fates.",
              math: "b = 4: 0 = 0 ✓ same balance twice — endless;    b = 3: 0 = 2 ✗ contradiction — none",
            },
          ],
          answer:
            "The grid [[2, 4],[1, 2]] is singular (det = 0), so a unique price pair was never on the table. With b = 4 the second row is exactly half of the first — one balance stated twice, and every point on the line 2x + 4y = 8 works: infinitely many solutions. With b = 3 the rows demand 8 = 6 — the ledger contradicts itself and nothing works. det = 0 announces 'not unique'; only b decides between the two remaining fates.",
          check: {
            code: "print('det =', 2 * 2 - 4 * 1)\nfor b in (3, 4):\n    leftover = 8 - 2 * b\n    if leftover == 0:\n        print(f'b = {b}: 0 = 0 — same balance twice, endless solutions')\n    else:\n        print(f'b = {b}: 0 = {leftover} — contradiction, no solution')",
            output: "det = 0\nb = 3: 0 = 2 — contradiction, no solution\nb = 4: 0 = 0 — same balance twice, endless solutions",
          },
        },
      ],

      programming: {
        intro:
          "Both roads to the solution, side by side in one program: a few lines of cancelling arithmetic for elimination, and the swap-negate-divide recipe for the inversion road. Same grid, same target, and the two functions must agree to six decimals — the round(..., 6) only sweeps up floating-point dust.",
        code: "def solve_elim(a, b, c, d, e, f):\n    # balances: a*x + b*y = e  and  c*x + d*y = f\n    y = (a * f - c * e) / (a * d - c * b)\n    x = (e - b * y) / a\n    return [round(x, 6), round(y, 6)]\n\ndef solve_inv(A, b):\n    det = A[0][0] * A[1][1] - A[0][1] * A[1][0]\n    inv = [[A[1][1] / det, -A[0][1] / det], [-A[1][0] / det, A[0][0] / det]]\n    x = inv[0][0] * b[0] + inv[0][1] * b[1]\n    y = inv[1][0] * b[0] + inv[1][1] * b[1]\n    return [round(x, 6), round(y, 6)]\n\nA = [[4, 7], [2, 6]]\nprint('elimination ->', solve_elim(4, 7, 2, 6, 10, 6))\nprint('inversion   ->', solve_inv(A, [10, 6]))",
        output: "elimination -> [1.8, 0.4]\ninversion   -> [1.8, 0.4]",
        explanation: [
          "solve_elim pre-arranges the cancelling: doubling the second balance and subtracting kills x and leaves y = (af − ce) ÷ (ad − cb) — one line instead of three moves, same arithmetic.",
          "solve_inv is last lesson's recipe verbatim: det, swap the diagonal, negate the off-diagonal, then multiply the undo onto the target.",
          "Both functions print [1.8, 0.4] — two bookkeeping styles, one meeting point, exactly as the derivation promised. A production library takes the elimination road (it never forms the inverse).",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Linear regression is a system solver in disguise. Fitting w to data means satisfying thousands of balances at once — one per data row, each slightly imperfect — and the best compromise folds them into the normal equations XᵀX·w = Xᵀy, a square system solved exactly as this lesson does. Library code reaches for elimination-style factorisations (Cholesky, QR — what NumPy's linalg.solve runs) rather than ever forming an inverse: same destination, stabler road.",
          "PageRank, the algorithm that made Google Google, is one gigantic system of balances: 'a page is important in proportion to the importance of the pages linking to it' is a self-referential balance over billions of unknowns, solved by iterating until the ranks settle. Recommender systems built on alternating least squares do the same trick in miniature: fix the item factors, solve one small system per user, then swap roles and repeat.",
          "The three fates show up in practice too. A singular XᵀX (det = 0 — some feature is a copy of another) is the multicollinearity wall from c-09 met as a system; and when there are fewer informative rows than unknowns, infinitely many solutions is the honest verdict, resolved by regularization choosing among them (Part C's workshop and c-12's rulers return to exactly this).",
        ],
        usedBy: [
          "linear regression (the normal equations XᵀX·w = Xᵀy)",
          "PageRank (a billion-unknown system, solved by iteration)",
          "alternating least squares (ALS) recommenders",
          "NumPy's linalg.solve (Gaussian elimination in production)",
        ],
      },

      exercises: [
        {
          id: "c-10-e1",
          tier: "beginner",
          title: "Adding balances to cancel",
          prompt:
            "Solve the pair x + y = 5 and x − y = 1 by elimination: add the two balances so the y-terms cancel, solve for x, then back-substitute for y. Verify your point satisfies BOTH original balances. Finally, explain in one sentence why adding (rather than subtracting) was the right first move for this particular pair.",
          hint: "The y-terms are +y and −y — adding the rows cancels them instead of doubling them.",
          solution: {
            approach:
              "Add the two balances row to row: the +y from the first and the −y from the second cancel on the spot, x doubles, and the totals add. Solve the surviving single-unknown balance, back-substitute into either original row, then check both rows with the found point.",
            steps: [
              { do: "Add the balances term by term.", math: "(x + y) + (x − y) = 5 + 1    →    2x = 6" },
              { do: "Divide.", math: "x = 3" },
              { do: "Back-substitute into the first balance.", math: "3 + y = 5    →    y = 2" },
              { do: "Check both.", math: "3 + 2 = 5 ✓    3 − 2 = 1 ✓" },
            ],
            answer:
              "x = 3, y = 2. Adding was right because the y-terms were opposites (+y and −y), so addition cancels them; subtraction would have doubled them instead.",
            check: {
              code: "x, y = 3, 2\nprint('x + y =', x + y, '   x - y =', x - y)",
              output: "x + y = 5    x - y = 1",
            },
          },
        },
        {
          id: "c-10-e2",
          tier: "intermediate",
          title: "Both roads, one point",
          prompt:
            "Solve the system 3x + 2y = 12 and x + y = 5 twice. Road one: elimination — scale the second balance by 2 and subtract it from the first. Road two: package it as A·x = b with A = [[3, 2],[1, 1]] and b = (12, 5), compute A⁻¹ (the determinant is 1, which makes the recipe kind), and apply x = A⁻¹·b. Confirm both roads agree, and that your point satisfies both balances.",
          hint: "For the inverse: swap the diagonal, negate the off-diagonal — det is 1, so the divisor changes nothing.",
          solution: {
            approach:
              "Road one cancels: double the second balance so its y-coefficient (2) matches the first's, subtract, and y vanishes. Road two runs the movie backwards through the 2×2 undo recipe. Finish by pushing the point through both original balances.",
            steps: [
              { do: "Double the second balance.", math: "2 × (x + y) = 2x + 2y = 10" },
              { do: "Subtract from the first balance — y cancels.", math: "(3x + 2y) − (2x + 2y) = 12 − 10    →    x = 2" },
              { do: "Back-substitute.", math: "2 + y = 5    →    y = 3" },
              {
                do: "Road two: the undo of A = [[3, 2],[1, 1]].",
                math: "det(A) = 3·1 − 2·1 = 1,    A⁻¹ = [[1, −2],[−1, 3]]",
              },
              {
                do: "Apply the undo to the target.",
                math: "x = A⁻¹·b = (1·12 − 2·5, −1·12 + 3·5) = (2, 3)",
              },
            ],
            answer:
              "Both roads land on (x, y) = (2, 3). Check: 3·2 + 2·3 = 12 ✓ and 2 + 3 = 5 ✓. Elimination cancels; inversion undoes — two bookkeeping styles, one meeting point.",
            check: {
              code: "A = [[3, 2], [1, 1]]\nd = A[0][0] * A[1][1] - A[0][1] * A[1][0]\nAinv = [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]\nb = [12, 5]\nx = [Ainv[0][0] * b[0] + Ainv[0][1] * b[1], Ainv[1][0] * b[0] + Ainv[1][1] * b[1]]\nprint('det =', d, ' x =', x)\nprint('check: 3x + 2y =', 3 * x[0] + 2 * x[1], ' x + y =', x[0] + x[1])",
              output: "det = 1  x = [2.0, 3.0]\ncheck: 3x + 2y = 12.0  x + y = 5.0",
            },
          },
        },
        {
          id: "c-10-e3",
          tier: "advanced",
          title: "Turning the dial: three fates from one knob",
          prompt:
            "A data team models two pipelines with the system x + 2y = 4 and 2x + ky = c, where k and c are knobs. (a) Compute det of the coefficient grid as a function of k. (b) For k = 5, c = 8, solve the system and verify both balances. (c) For k = 4, c = 8, show the second balance is exactly twice the first and state how many solutions exist. (d) For k = 4, c = 9, show the doubling argument now leaves 0 = −1 and state the verdict. (e) Explain why det alone could never decide between (c) and (d).",
          hint: "det = 1·k − 2·2. When det = 0, compare the doubled first row against the second — the left sides match; only the right-hand sides can differ.",
          solution: {
            approach:
              "Compute the dial as a function of the knob: it is k − 4. Whenever it is nonzero, solve with the undo recipe (or by elimination). Whenever it is zero, the second row's left side is exactly double the first's, so the whole system collapses to one question: does the second right-hand side also equal double the first's? Endless if yes, none if no.",
            steps: [
              { do: "(a) The dial as a function of k.", math: "det = 1·k − 2·2 = k − 4" },
              {
                do: "(b) k = 5: det = 1, so the undo exists.",
                math: "A⁻¹ = (1/1)·[[5, −2],[−2, 1]],    x = A⁻¹·(4, 8) = (5·4 − 2·8, −2·4 + 1·8) = (4, 0)",
              },
              {
                do: "(b) Verify both balances.",
                math: "4 + 2·0 = 4 ✓    2·4 + 5·0 = 8 ✓",
              },
              {
                do: "(c) k = 4, c = 8: the second row is the first doubled, right side included.",
                math: "2·(x + 2y) = 2·4 = 8 = c    →    same balance twice: infinitely many solutions",
              },
              {
                do: "(d) k = 4, c = 9: the left sides still match after doubling, but the right sides demand 8 = 9.",
                math: "2·(x + 2y) = 8 ≠ 9    →    0 = −1: no solution",
              },
            ],
            answer:
              "det = k − 4. (b) x = (4, 0), verified. (c) Infinitely many — the rows echo, every point on x + 2y = 4 works. (d) None — the rows contradict by exactly 1. (e) det = 0 only says the rows are echo-shaped; whether the right-hand sides echo too depends on c, which the dial never sees.",
            check: {
              code: "def fate(k, b1, b2):\n    det = 1 * k - 2 * 2\n    if det != 0:\n        x = (k * b1 - 2 * b2) / det\n        y = (b2 - 2 * b1) / det\n        return f'unique: x = {round(x, 6)}, y = {round(y, 6)}'\n    return 'same line: infinitely many' if 2 * b1 == b2 else 'parallel: no solution'\n\nprint(fate(5, 4, 8))\nprint(fate(4, 4, 8))\nprint(fate(4, 4, 9))",
              output: "unique: x = 4.0, y = 0.0\nsame line: infinitely many\nparallel: no solution",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-10-q1",
          prompt: "The system 4x + 7y = 10, 2x + 6y = 6 is packed as A·x = b. Which A and b?",
          options: [
            "A = [[4, 7],[2, 6]], b = (10, 6) — each row of A is one balance's mixing numbers",
            "A = [[4, 2],[7, 6]], b = (10, 6) — rows and columns swapped",
            "A = [[4, 7],[6, 2]], b = (10, 6) — the totals threaded into the grid",
            "A = [[10, 6],[4, 7]], b = (4, 2) — targets first, mixes second",
          ],
          correctIndex: 0,
          explanation:
            "Row i of A holds balance i's coefficients and entry i of b holds its total: A = [[4, 7],[2, 6]], b = (10, 6). The swapped version describes a different pair of balances entirely, and totals never belong inside A — x must be the only unknowns in the equation.",
        },
        {
          id: "c-10-q2",
          prompt: "A system's coefficient grid has det = 0. Which statement is TRUE?",
          options: [
            "The system never has a solution",
            "The system has no UNIQUE solution — either none or infinitely many, depending on b",
            "The only solution is x = 0, y = 0",
            "There is always exactly one solution, just hard to find",
          ],
          correctIndex: 1,
          explanation:
            "det = 0 means the rows are echo-shaped: the balances carry no genuinely different information, so exactly one meeting point is impossible. Which fate remains depends on the right-hand side — 2x + 4y = 8 with x + 2y = 4 has endless solutions; with x + 2y = 3 it has none. Same grid, different b.",
        },
        {
          id: "c-10-q3",
          prompt: "The balances 2x + 4y = 8 and x + 2y = 4 have infinitely many solutions. Why?",
          options: [
            "The second balance is exactly half of the first — one balance stated twice, so every point on that line works",
            "Any two balances always have infinitely many solutions",
            "Because the determinant is negative",
            "Because b = (8, 4) contains even numbers",
          ],
          correctIndex: 0,
          explanation:
            "Doubling x + 2y = 4 gives 2x + 4y = 8 — the second row adds no new cut, and any (x, y) on the line 2x + 4y = 8 keeps both level, from (0, 2) to (4, 0) to (−2, 3). Two balances only pin a point when they genuinely disagree (det ≠ 0); parity of b is irrelevant.",
        },
      ],

      misconceptions: [
        {
          myth: "Two equations always pin down two unknowns.",
          why: "Counting feels sufficient: two constraints, two questions, done.",
          reality:
            "Only if the two balances carry genuinely different information. If one echoes the other (det = 0), a whole line of answers still works — [[2, 4],[1, 2]] never pins anything. Counting is not the same as cutting.",
        },
        {
          myth: "det = 0 means the system has no solution.",
          why: "Zero sounds like 'nothing', so 'zero determinant' reads as 'zero answers'.",
          reality:
            "det = 0 means no UNIQUE answer. The grid [[2, 4],[1, 2]] with b = (8, 4) has infinitely many solutions and with b = (8, 3) has none — the dial flags 'not unique', and only b chooses between the two survivors.",
        },
        {
          myth: "The school way (substitution) and the matrix way are different mathematics.",
          why: "They look nothing alike: one shuffles letters, the other multiplies grids.",
          reality:
            "Both are legal re-arrangements of the same balances, so they must land on the same point — and do: 4x + 7y = 10, 2x + 6y = 6 gives (1.8, 0.4) by elimination and by x = A⁻¹·b alike. The matrix way just packages the bookkeeping so a machine can do it at scale.",
        },
        {
          myth: "More equations than unknowns always means a contradiction.",
          why: "Extra rules sound like extra chances to break something.",
          reality:
            "Extra balances can be consistent — an echo row is satisfied automatically by any answer to the originals. Only contradictory extras kill all solutions, and data folk handle imperfect extras (every real measurement is slightly wrong) by least-squares compromise rather than by demanding exact agreement.",
        },
      ],

      takeaways: [
        "A system is several balances over the same unknowns; its solution is the point where every constraint agrees.",
        "Three fates: one meeting point (det ≠ 0), a contradiction (none), an echo (endless) — det = 0 leaves the choice between the last two to b.",
        "Elimination: scale a balance, subtract, cancel one unknown at a time, then back-substitute.",
        "Pack the system as A·x = b and the undo machine solves it in one move: x = A⁻¹·b.",
        "Both roads — cancelling and undoing — always land on the same point; production code prefers the elimination-style road.",
      ],
    },
    // =========================================================================
    // c-11 — EIGENVALUES AND EIGENVECTORS
    // =========================================================================
    {
      slug: "c-11",
      title: "Eigenvalues and Eigenvectors: The Unrotated Directions",
      minutes: 40,
      summary:
        "A grid's machine tilts nearly every arrow off its line — but a few special arrows refuse to tilt: the machine only stretches them, and the stretch factor is the eigenvalue. The hunt runs through the squash test det(A − λI) = 0, and the reward is the mathematics behind PCA, PageRank, and the stability of training itself.",
      objectives: [
        "Say what A·v = λ·v means in plain words, and verify a claimed eigenvector by multiplying it through",
        "Walk det(A − λI) = 0 for a 2×2 grid to both eigenvalues, then find one eigenvector for each",
        "Explain why the shifted machine must squash (det = 0) for an eigenvector to exist at all",
        "Run power iteration by hand for two rounds and say why repeated application homes in on the top stretch",
        "Name the real algorithms built on eigenvectors: PCA, PageRank, spectral clustering",
      ],
      prerequisites: ["c-10", "c-08"],

      analogy: {
        scene:
          "At the back of a busy bakery, the head pastry chef stretches strudel dough on a long marble slab. A rectangle of soft dough carries the shop's logo, stamped in cocoa powder: a grid of little printed arrows, each showing which way that patch of dough tends to travel as the slab moves. The chef takes hold of the two short ends and pulls — the slab doubles from east to west and stays exactly as wide as it was from north to south. Watching the cocoa arrows, her apprentice notices something odd. Most arrows end up tilted: a diagonal arrow near the corner used to point hill-up towards the north-east, and now it leans noticeably eastwards, dragged by all that sideways stretching. But the arrows lying exactly along the pull don't tilt at all — they simply come out twice as long, still pointing dead ahead. And the arrows lying exactly across the pull don't tilt either; they keep both their direction and their length, because nothing pulls across the slab. Two quiet families of arrows hold their line while everything else swings.",
        bridge:
          "A matrix reshapes space the way the chef stretches dough, and its eigenvectors are the arrows that refuse to tilt — the directions the machine only stretches, never rotates.",
      },

      intuition: [
        "Picture a machine that reshapes a rubber sheet: grip it, stretch it one way, squash it another. Print arrows all over the sheet and run the machine, and nearly every arrow ends up pointing somewhere new — dragged off its old line by the lopsided stretching. But a handful of arrows, lying along just the right directions, come out of the machine still pointing along themselves: longer, shorter, or flipped end-to-end, but never tilted off their line. Those are the quiet ones worth finding, because they tell you what the machine really is underneath its wriggling: a few pure stretches along a few fixed directions.",
        "For each of those loyal arrows, the machine's whole effect boils down to a single number: how far it pulled. Tripled, halved, or flipped through the centre — flipped is just a negative pull, the arrow staying on its line but trading ends — one number per direction tells the entire story. So hunting for a machine's deepest identity means hunting for pairs: a direction that holds its line, and the number it gets stretched by.",
        "The hunt has a clever trick at its centre. Ask: which arrows hold their line? Test a candidate stretch number by shifting the machine's dials down by that amount, and look for arrows that the shifted machine sends to the centre point. An arrow squashed to the centre is an arrow that the original machine only stretched — exactly what we want. And the squash detector already exists: the dial from the area lesson. If the shifted machine flattens the sheet, the dial reads zero, and every arrow on the flattened line gets squashed to the centre. Zero dial on the shifted machine is the fingerprint of a loyal direction.",
        "Why should anyone care? Because when the machine is the spread-pattern of a dataset — how a cloud of customer rows elongates and thickens — its loyal directions are the data's natural axes: the direction of strongest elongation first, then the next, each with its strength. Reading a dataset means finding those axes, and every serious dimension-cutting and ranking technique you will meet later is this trick wearing a suit.",
      ],

      terminology: [
        {
          term: "Eigenvector",
          symbol: "v",
          plain: "An arrow the machine refuses to rotate — it only stretches it.",
          formal: "A nonzero vector v such that A·v = λ·v for some scalar λ: A preserves v's direction (or reverses it).",
        },
        {
          term: "Eigenvalue",
          symbol: "λ",
          plain: "The stretch factor along that loyal arrow.",
          formal: "The scalar λ with A·v = λ·v: the factor by which A scales v. Negative λ means flip while staying on the line.",
        },
        {
          term: "Characteristic equation",
          symbol: "det(A − λI) = 0",
          plain: "The squash test that finds the stretch factors.",
          formal: "The determinant of the machine shifted by λ, set to zero. Its roots are exactly the eigenvalues, because only a squashing machine (det = 0) sends a nonzero arrow to the centre.",
        },
        {
          term: "Symmetric grid",
          symbol: "A = Aᵀ",
          plain: "A machine that mirrors across its own diagonal — covariance grids always are.",
          formal: "A grid equal to its own transpose. Symmetric grids always have real eigenvalues and perpendicular eigenvectors.",
        },
        {
          term: "Power iteration",
          plain: "Repeatedly run the machine on any start arrow; the biggest stretch gradually takes over.",
          formal: "The algorithm v → A·v → normalise, repeated: it converges to the eigenvector of the largest-magnitude eigenvalue (when one strictly dominates).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "eigen",
          title: "The flagship lab: bend the plane and watch the unrotated directions light up",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -1,
              xMax: 4,
              yMin: -1,
              yMax: 4,
              segments: [
                { x1: 0, y1: 0, x2: 1, y2: 0, color: "#94a3b8", label: "u = (1, 0)" },
                { x1: 0, y1: 0, x2: 2, y2: 1, color: "#7c3aed", label: "A·u = (2, 1) — tilted" },
                { x1: 0, y1: 0, x2: 1, y2: 1, color: "#0ea5e9", label: "v = (1, 1)" },
                { x1: 0, y1: 0, x2: 3, y2: 3, color: "#f59e0b", label: "A·v = 3·v = (3, 3) — same line" },
              ],
            }),
            caption:
              "The grid A = [[2, 1],[1, 2]] at work: the grey arrow (1, 0) is dragged to (2, 1), tilted off its line. But the blue arrow (1, 1) lands on (3, 3) — three times itself, same direction. It never tilted: it is an eigenvector with eigenvalue 3.",
            alt:
              "A coordinate grid from minus one to four on both axes. A grey arrow from the origin to (1, 0), and a violet arrow to (2, 1) showing the machine tilting it. A sky-blue arrow to (1, 1) and an amber arrow to (3, 3) on the very same diagonal — the eigenvector stretched by 3.",
          },
        },
      ],

      derivation: {
        title: "Finding the loyal directions of A = [[2, 1],[1, 2]], every step shown",
        intro:
          "The demand is precise: an arrow v ≠ 0 that the machine sends to a multiple of itself. Turn that demand into a squash test, let the dial find the stretch factors, then read off the arrows. Nothing here is handed down — every move is one you have already met.",
        steps: [
          {
            do: "State the demand: the output must be a multiple of the input arrow.",
            math: "A·v = λ·v,   v ≠ 0",
          },
          {
            do: "Bring the stretch term to the left side so the arrow can be factored out (λ·v = λ·I·v lets us bracket it).",
            math: "A·v − λ·I·v = 0    →    (A − λI)·v = 0",
            why: "The identity sneaks in as the do-nothing machine, making the two v-terms share a bracket.",
          },
          {
            do: "So the shifted machine must squash a nonzero arrow to the centre — and squashing is exactly what a zero dial detects.",
            math: "v ≠ 0 with (A − λI)·v = 0    →    det(A − λI) = 0",
            why: "Only a collapsing machine (det = 0, the c-08 crusher) sends a nonzero arrow to the centre; a nonzero dial means only the centre maps to the centre.",
          },
          {
            do: "Write the shifted machine for our grid.",
            math: "A − λI = [[2 − λ, 1],[1, 2 − λ]]",
          },
          {
            do: "Take its dial-reading.",
            math: "det(A − λI) = (2 − λ)² − 1·1 = λ² − 4λ + 3",
          },
          {
            do: "Set it to zero and factor the quadratic.",
            math: "λ² − 4λ + 3 = (λ − 1)(λ − 3) = 0    →    λ₁ = 3,  λ₂ = 1",
          },
          {
            do: "Find the arrow for λ₁ = 3: solve (A − 3I)·v = 0, then check it by pushing it through A.",
            math: "(A − 3I)·v = (−v₁ + v₂, v₁ − v₂) = 0   →   v₁ = v₂   →   v = (1, 1);   A·(1, 1) = (3, 3) = 3·(1, 1) ✓",
          },
          {
            do: "Same ritual for λ₂ = 1.",
            math: "(A − I)·v = (v₁ + v₂, v₁ + v₂) = 0   →   v₁ = −v₂   →   v = (1, −1);   A·(1, −1) = (1, −1) = 1·(1, −1) ✓",
          },
        ],
        result:
          "The grid [[2, 1],[1, 2]] has loyal directions (1, 1) stretched ×3 and (1, −1) stretched ×1 — two perpendicular arrows (the grid is symmetric), each keeping its line. Every 2×2 grid surrenders its eigendata to this same ritual: shift by λ, read the dial, set it to zero, solve.",
      },

      examples: [
        {
          title: "Example 1 — One obvious loyal arrow, one hidden",
          problem:
            "Find the eigenvalues and eigenvectors of A = [[3, 1],[0, 2]] using the characteristic equation, and verify each eigenvector by pushing it through A.",
          steps: [
            {
              do: "The shifted grid and its dial.",
              math: "A − λI = [[3 − λ, 1],[0, 2 − λ]],   det = (3 − λ)(2 − λ) − 1·0 = (3 − λ)(2 − λ)",
            },
            {
              do: "Set to zero — the product vanishes when either factor does.",
              math: "(3 − λ)(2 − λ) = 0    →    λ₁ = 3,  λ₂ = 2",
            },
            {
              do: "λ₁ = 3: solve (A − 3I)·v = 0.",
              math: "([[0, 1],[0, −1]])·v = (v₂, −v₂) = 0   →   v₂ = 0   →   v = (1, 0)",
            },
            {
              do: "Check it, then repeat for λ₂ = 2.",
              math: "A·(1, 0) = (3, 0) = 3·(1, 0) ✓;   (A − 2I)·v = (v₁ + v₂, 0) = 0   →   v = (1, −1),  A·(1, −1) = (2, −2) = 2·(1, −1) ✓",
            },
          ],
          answer:
            "λ₁ = 3 with eigenvector (1, 0) — the east arrow, stretched in place — and λ₂ = 2 with eigenvector (1, −1), the hidden one: it slides along its own south-east line, doubling. Every arrow on those two lines (except the centre) is equally an eigenvector; we name the tidiest one.",
          check: {
            code: "A = [[3, 1], [0, 2]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nfor v in ([1, 0], [1, -1]):\n    out = run(v)\n    lam = out[0] / v[0]\n    print(v, '->', out, '= ', lam, '*', v)",
            output: "[1, 0] -> [3, 0] =  3.0 * [1, 0]\n[1, -1] -> [2, -2] =  2.0 * [1, -1]",
          },
        },
        {
          title: "Example 2 — The mirror: a negative stretch",
          problem:
            "Find the eigenvalues and eigenvectors of A = [[1, 2],[2, 1]], and explain what the negative eigenvalue means geometrically.",
          steps: [
            {
              do: "The dial of the shifted grid.",
              math: "det(A − λI) = (1 − λ)² − 2·2 = λ² − 2λ − 3",
            },
            {
              do: "Factor and read off the stretch factors.",
              math: "λ² − 2λ − 3 = (λ − 3)(λ + 1) = 0    →    λ₁ = 3,  λ₂ = −1",
            },
            {
              do: "λ₁ = 3: the loyal arrow.",
              math: "(A − 3I)·v = (−2v₁ + 2v₂, 2v₁ − 2v₂) = 0   →   v = (1, 1);   A·(1, 1) = (3, 3) ✓",
            },
            {
              do: "λ₂ = −1: a negative stretch is a flip through the centre.",
              math: "(A + I)·v = (2v₁ + 2v₂, 2v₁ + 2v₂) = 0   →   v = (1, −1);   A·(1, −1) = (−1, 1) = −1·(1, −1) ✓",
            },
          ],
          answer:
            "λ₁ = 3 with (1, 1) — stretched in place. λ₂ = −1 with (1, −1): the machine flips it through the centre while keeping it on its own line, which is what a negative stretch factor means. The diagonal (1, 1) grows; the anti-diagonal (1, −1) mirrors. This grid is symmetric, and true to form its two loyal arrows are perpendicular.",
          check: {
            code: "A = [[1, 2], [2, 1]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nfor v in ([1, 1], [1, -1]):\n    out = run(v)\n    print(v, '->', out, ' stretch on its own line:', out[0] / v[0])\nprint('det(A - 1*I) =', (1 - 1) * (1 - 1) - 2 * 2)",
            output: "[1, 1] -> [3, 3]  stretch on its own line: 3.0\n[1, -1] -> [-1, 1]  stretch on its own line: -1.0\ndet(A - 1*I) = -4",
          },
        },
      ],

      programming: {
        intro:
          "Nobody solves the characteristic equation in real code — for a big grid that is hopeless. Instead you let the machine reveal its own favourite direction: apply it repeatedly to any starting arrow, and the biggest stretch quietly takes over. Twelve rounds pin the top direction of our 2×2 grid to four decimals.",
        code: "def apply(A, v):\n    return [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\n\ndef dot(u, v):\n    return u[0] * v[0] + u[1] * v[1]\n\nA = [[2, 1], [1, 2]]\nv = [1.0, 0.0]\nfor i in range(12):\n    w = apply(A, v)\n    lam = dot(v, w) / dot(v, v)\n    n = dot(w, w) ** 0.5\n    v = [w[0] / n, w[1] / n]\n    if i in (0, 1, 11):\n        print(f'step {i + 1}: lambda ~ {lam:.5f}, direction ~ ({v[0]:.4f}, {v[1]:.4f})')",
        output: "step 1: lambda ~ 2.00000, direction ~ (0.8944, 0.4472)\nstep 2: lambda ~ 2.80000, direction ~ (0.7809, 0.6247)\nstep 12: lambda ~ 3.00000, direction ~ (0.7071, 0.7071)",
        explanation: [
          "The start arrow (1, 0) is a mix of both loyal arrows. Every application multiplies the λ = 3 share by 3 and the λ = 1 share by just 1, so the big-stretch share takes over: by step 12 the stretch estimate reads 3.00000 and the direction reads (0.7071, 0.7071) — the diagonal.",
          "lam is the Rayleigh quotient, v·(A·v) ÷ (v·v): the stretch the machine seems to apply along the current arrow. It converges to the true top stretch without ever forming it.",
          "No formula, no quadratic — just the machine applied over and over. Scaled up (with a few clever twists), this is how PageRank was actually computed across the whole web.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "PCA is this lesson, verbatim. The covariance grid of a dataset is symmetric, and its eigenvectors are the principal components: the first is the direction of greatest spread, the second the next, perpendicular to the first. The eigenvalues are the variances along those directions. 'Reduce 300 features to 10' means: rotate the data onto the top 10 eigenvectors of its covariance grid and keep 10 numbers per row — the stretch factors even tell you how much each direction matters before you cut it.",
          "PageRank is the other famous one. The web's importance rule — 'a page matters in proportion to the pages linking to it, weighted by their importance' — settles, after enough clicking around, onto one stationary arrow of the web's link machine: the eigenvector for stretch factor 1. Its entries, one per page, are the ranks — a single eigenvector of a machine with billions of rows, found by power iteration, the very algorithm you just ran on a 2×2 grid.",
          "Eigenvalues also decide whether training behaves. The grid of second derivatives of a loss (its curvature) has stretch factors along every direction: all positive means a bowl (gradient descent settles), mixed signs mean a saddle (some directions climb), and one huge stretch next to one tiny one — an ill-conditioned machine — makes naive descent zigzag. Spectral clustering cuts graphs by the eigenvectors of the Laplacian grid; that name is not an accident.",
        ],
        usedBy: [
          "PCA (principal components are eigenvectors of the covariance grid)",
          "PageRank (the stationary arrow of the link machine)",
          "spectral clustering (eigenvectors of the graph Laplacian)",
          "power iteration (the engine behind both, at scale)",
        ],
      },

      exercises: [
        {
          id: "c-11-e1",
          tier: "beginner",
          title: "Is this arrow loyal?",
          prompt:
            "Consider A = [[2, 1],[1, 2]]. (a) Push v = (1, 1) through A and say whether the result stays on v's line; if it does, name the stretch factor. (b) Repeat for u = (1, 0). (c) In one sentence: what property separates the loyal arrow from the disloyal one?",
          hint: "An arrow is loyal exactly when the output is a multiple of the input — check whether one entry's ratio matches the other's.",
          solution: {
            approach:
              "Multiply each candidate through the machine and compare the output with the input: if the output is a multiple of the input (same ratio in both entries), the arrow held its line and the ratio is the stretch factor. If the two entries' ratios differ, the machine tilted it.",
            steps: [
              { do: "Push (1, 1) through A.", math: "A·(1, 1) = (2 + 1, 1 + 2) = (3, 3) = 3·(1, 1)" },
              { do: "Both entries tripled — it held its line. The stretch factor is 3.", math: "3 ÷ 1 = 3 in both entries: loyal, λ = 3" },
              { do: "Push (1, 0) through A.", math: "A·(1, 0) = (2, 1) — not a multiple of (1, 0)" },
              { do: "The second entry moved 0 → 1, so no single stretch factor exists.", math: "2 ÷ 1 = 2 but 1 ÷ 0 is undefined: tilted, not an eigenvector" },
            ],
            answer:
              "(1, 1) is an eigenvector with eigenvalue 3; (1, 0) is not an eigenvector at all. The separator: for the loyal arrow the machine's output is a multiple of its input — one stretch factor for the whole arrow — while (1, 0) gets tilted onto a new line.",
            check: {
              code: "A = [[2, 1], [1, 2]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nfor v in ([1, 1], [1, 0]):\n    print(v, '->', run(v))",
              output: "[1, 1] -> [3, 3]\n[1, 0] -> [2, 1]",
            },
          },
        },
        {
          id: "c-11-e2",
          tier: "intermediate",
          title: "The full ritual on a lopsided grid",
          prompt:
            "Let A = [[1, 2],[3, 2]]. (a) Compute det(A − λI) as a quadratic in λ and find both eigenvalues. (b) For each eigenvalue, find one eigenvector by solving (A − λI)·v = 0. (c) Verify both pairs by checking A·v = λ·v. (d) Is this grid symmetric? Are its loyal arrows perpendicular?",
          hint: "det(A − λI) = (1 − λ)(2 − λ) − 6. For the eigenvectors, pick tidy whole-number arrows.",
          solution: {
            approach:
              "Run the ritual in order: shift the machine by λ, take its dial, set to zero, factor, and solve the quadratic for the stretch factors. Then for each stretch factor, solve the squashed machine's equation for the arrow that dies at the centre — that arrow is the loyal direction. Verify by pushing each arrow through the original machine.",
            steps: [
              { do: "The shifted grid's dial.", math: "det(A − λI) = (1 − λ)(2 − λ) − 2·3 = λ² − 3λ − 4" },
              { do: "Factor and read off the stretch factors.", math: "λ² − 3λ − 4 = (λ − 4)(λ + 1) = 0    →    λ₁ = 4,  λ₂ = −1" },
              { do: "λ₁ = 4: solve (A − 4I)·v = 0.", math: "(−3v₁ + 2v₂, 3v₁ − 2v₂) = 0   →   3v₁ = 2v₂   →   v = (2, 3)" },
              { do: "Verify λ₁.", math: "A·(2, 3) = (2 + 6, 6 + 6) = (8, 12) = 4·(2, 3) ✓" },
              { do: "λ₂ = −1: solve (A + I)·v = 0 and verify.", math: "(2v₁ + 2v₂, 3v₁ + 3v₂) = 0   →   v = (1, −1);   A·(1, −1) = (−1, 1) = −1·(1, −1) ✓" },
            ],
            answer:
              "λ₁ = 4 with eigenvector (2, 3); λ₂ = −1 with eigenvector (1, −1), flipped through the centre. The grid is NOT symmetric (its off-diagonal entries 2 and 3 differ), and sure enough the loyal arrows are not perpendicular: (2, 3)·(1, −1) = 2 − 3 = −1 ≠ 0. Perpendicular eigenvectors are the symmetric grids' privilege.",
            check: {
              code: "A = [[1, 2], [3, 2]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nprint('det(A - 4I) =', (1 - 4) * (2 - 4) - 2 * 3, ' det(A + 1I) =', (1 + 1) * (2 + 1) - 2 * 3)\nfor lam, v in ((4, [2, 3]), (-1, [1, -1])):\n    print(f'A*{v} = {run(v)} = {lam} * {v}: {run(v) == [lam * x for x in v]}')",
              output: "det(A - 4I) = 0  det(A + 1I) = 0\nA*[2, 3] = [8, 12] = 4 * [2, 3]: True\nA*[1, -1] = [-1, 1] = -1 * [1, -1]: True",
            },
          },
        },
        {
          id: "c-11-e3",
          tier: "advanced",
          title: "Two audit identities: trace and determinant",
          prompt:
            "For any 2×2 grid, the two eigenvalues satisfy two audit identities: they SUM to the trace (sum of the diagonal) and MULTIPLY to the determinant. (a) Verify both identities on [[2, 1],[1, 2]] and on [[1, 2],[3, 2]] using the eigenvalues found in this lesson. (b) Use the identities to find both eigenvalues of [[5, 2],[2, 5]] without expanding any quadratic — then find the eigenvectors and verify everything.",
          hint: "For (b): two numbers that sum to 10 and multiply to 21. The eigenvectors of [[a, b],[b, a]] always include (1, 1) and (1, −1).",
          solution: {
            approach:
              "First audit the two grids whose eigenvalues you already know: add the diagonal entries and multiply a·d − b·c, then compare against the known stretch factors' sum and product. For the new grid, compute trace and determinant, deduce the two stretch factors from 'sums to this, multiplies to that', then run the usual ritual for the arrows and check by direct multiplication.",
            steps: [
              { do: "(a) Audit [[2, 1],[1, 2]]: eigenvalues 3 and 1.", math: "trace = 2 + 2 = 4 = 3 + 1 ✓    det = 4 − 1 = 3 = 3·1 ✓" },
              { do: "(a) Audit [[1, 2],[3, 2]]: eigenvalues 4 and −1.", math: "trace = 1 + 2 = 3 = 4 + (−1) ✓    det = 2 − 6 = −4 = 4·(−1) ✓" },
              { do: "(b) The new grid's books.", math: "trace = 5 + 5 = 10,    det = 25 − 4 = 21" },
              {
                do: "Two numbers summing to 10 and multiplying to 21.",
                math: "λ₁ + λ₂ = 10,  λ₁·λ₂ = 21    →    λ₁ = 7,  λ₂ = 3",
              },
              {
                do: "The arrows: solve (A − λI)·v = 0 for each, then verify.",
                math: "λ = 7: (−2v₁ + 2v₂, 2v₁ − 2v₂) = 0 → v = (1, 1),  A·(1, 1) = (7, 7) ✓;   λ = 3: v = (1, −1),  A·(1, −1) = (3, −3) ✓",
              },
            ],
            answer:
              "Both identities hold on both audited grids. For [[5, 2],[2, 5]]: trace 10 and det 21 force λ = 7 and λ = 3, with eigenvectors (1, 1) and (1, −1) respectively — verified by direct multiplication. The identities are no coincidence: the characteristic equation λ² − (trace)·λ + det = 0 has exactly these roots, always.",
            check: {
              code: "for A in ([[2, 1], [1, 2]], [[1, 2], [3, 2]], [[5, 2], [2, 5]]):\n    print(A, 'trace =', A[0][0] + A[1][1], 'det =', A[0][0] * A[1][1] - A[0][1] * A[1][0])\nA = [[5, 2], [2, 5]]\nrun = lambda v: [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]]\nprint('A*(1, 1) =', run([1, 1]), ' A*(1, -1) =', run([1, -1]))",
              output: "[[2, 1], [1, 2]] trace = 4 det = 3\n[[1, 2], [3, 2]] trace = 3 det = -4\n[[5, 2], [2, 5]] trace = 10 det = 21\nA*(1, 1) = [7, 7]  A*(1, -1) = [3, -3]",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-11-q1",
          prompt: "What makes an arrow v an eigenvector of a grid A?",
          options: [
            "A·v = λ·v — the machine keeps it on its own line, only stretching (or flipping) it",
            "A·v = 0 — the machine squashes it to the centre",
            "v is the longest arrow the machine can produce",
            "A leaves every arrow it touches unchanged",
          ],
          correctIndex: 0,
          explanation:
            "Eigenvectors are the loyal directions: the output is a multiple of the input, so the arrow never leaves its own line — it is stretched by the eigenvalue λ (a negative λ flips it through the centre, still on the line). Being squashed to the centre is a different job entirely.",
        },
        {
          id: "c-11-q2",
          prompt: "For A = [[2, 1],[1, 2]], which of these arrows is an eigenvector?",
          options: [
            "(1, 1) — A sends it to (3, 3), three times itself",
            "(1, 0) — A sends it to (2, 1), a new line",
            "(1, 2) — A sends it to (4, 5), a new line",
            "(2, 0) — A sends it to (4, 2), a new line",
          ],
          correctIndex: 0,
          explanation:
            "Only (1, 1) comes back on its own line: A·(1, 1) = (3, 3) = 3·(1, 1), so it is an eigenvector with λ = 3. Each other option's output visibly leaves the input's line — (2, 1) is not a multiple of (1, 0), (4, 5) not of (1, 2), and (4, 2) not of (2, 0).",
        },
        {
          id: "c-11-q3",
          prompt: "Why does the eigenvalue hunt set det(A − λI) = 0?",
          options: [
            "Because a loyal arrow v ≠ 0 must be squashed to the centre by the shifted machine — and det = 0 is exactly the squash detector",
            "Because the dial-reading of every grid is zero",
            "Because λ itself must always be zero",
            "To make the equation easier to graph",
          ],
          correctIndex: 0,
          explanation:
            "Rearranged, the demand A·v = λ·v becomes (A − λI)·v = 0: the shifted machine must send a nonzero arrow to the centre. Machines that do that are exactly the squashing ones — the crusher from c-08 — and their fingerprint is a zero dial. That is why the stretch factors are the roots of the dial equation.",
        },
      ],

      misconceptions: [
        {
          myth: "Eigenvectors are the arrows a matrix moves the most.",
          why: "'Eigen' sounds exotic and important, so the machine's action feels like it must be about them.",
          reality:
            "They are the arrows the machine does NOT rotate — often the quietest ones. Under [[2, 1],[1, 2]], the plain east arrow (1, 0) is dragged to (2, 1), tilted; the diagonal (1, 1) merely triples in place. The loyal directions are the machine's own axes, not its busiest victims.",
        },
        {
          myth: "Eigenvalues are always positive.",
          why: "A 'stretch factor' sounds like a length, and lengths are positive.",
          reality:
            "A negative eigenvalue is a flip through the centre, staying on the line: [[1, 2],[2, 1]] sends (1, −1) to (−1, 1), a stretch factor of −1. Zero can happen too ([[2, 4],[1, 2]] has λ = 0 and λ = 4) — a whole loyal line squashed flat.",
        },
        {
          myth: "For a symmetric grid, every arrow is an eigenvector.",
          why: "Symmetric grids feel gentle and tidy, so 'everything just stretches' sounds plausible.",
          reality:
            "Only the special directions qualify. Under [[2, 1],[1, 2]], the arrow (1, 0) tilts to (2, 1) — not a multiple. What symmetry guarantees is different: the loyal arrows exist, are real, and come out perpendicular to each other.",
        },
        {
          myth: "You find eigenvectors by solving A·v = λ·v directly.",
          why: "It is the definition, so it looks like the natural thing to solve.",
          reality:
            "That equation is one balance with three unknowns — v's entries and λ — and cannot be solved as it stands. The ritual reorders the hunt: the squash test det(A − λI) = 0 finds λ first, and only then does (A − λI)·v = 0 hand over the arrow.",
        },
      ],

      takeaways: [
        "Eigenvectors are the unrotated directions: A·v = λ·v — the machine only stretches them.",
        "The eigenvalue λ is the stretch factor; negative λ means flip through the centre, still on the line.",
        "The hunt: det(A − λI) = 0 finds the stretch factors, then (A − λI)·v = 0 finds the arrows.",
        "Power iteration finds the top eigenvector by repeated application — no formulas, and it scales to the whole web.",
        "PCA's principal components and PageRank's ranking are both eigenvectors; the stretch factors carry the importance.",
      ],
    },
    // =========================================================================
    // c-12 — VECTOR SPACES AND NORMS
    // =========================================================================
    {
      slug: "c-12",
      title: "Vector Spaces and Norms: Where Vectors Live and How Long They Are",
      minutes: 35,
      summary:
        "A vector space is a playground with closure rules — chaining and scaling never leave it — and a basis is its smallest complete kit of measuring sticks. As for 'how long' a vector is, that depends on the ruler: ‖v‖₁ counts blocks, ‖v‖₂ flies with the crow, ‖v‖∞ takes the longest single leg — and LASSO vs Ridge regularization is literally the choice of ruler.",
      objectives: [
        "State the two closure rules that make a collection a vector space, and check them on data rows",
        "Decide whether a kit of arrows is linearly independent, whether it spans, and whether it is a basis",
        "Compute ‖v‖₁, ‖v‖₂ and ‖v‖∞ for any vector, and match each ruler to the real question it answers",
        "Explain, with numbers, why L1 and L2 penalties crown different winners — sparsity versus shrinkage",
      ],
      prerequisites: ["c-11", "c-03"],

      analogy: {
        scene:
          "The Marlowe & Sons courier depot sits at the corner of a perfectly square old town, and it runs on two house rules. Rule one: the town is the whole world. Any route the dispatch board can name is built from the same moves — so many blocks east or west, so many north or south — and any chain of named routes, or any route run twice, run at half scale, or run in reverse, is still a route the couriers will accept. Nothing on that board can ever send a rider off the map. Rule two is stranger, and it is where the arguments start: the depot bills by three different meters. The tram meter charges per block driven, corner by corner — three blocks east then four blocks north invoices as seven. The crow meter measures the single straight line from depot to doorstep, over the rooftops — five for the very same trip. And the single-leg meter reports only the longest straight stretch of the journey — four. Two clients, the identical delivery, three different invoices; which bill arrives depends entirely on which meter old Marlowe chose to install.",
        bridge:
          "A vector space is the dispatch board's world — a list-world that chaining and scaling can never leave — and a norm is a choice of meter: the same vector reads a different length under each ruler.",
      },

      intuition: [
        "Some collections of journeys are self-contained in a special way: chain any two accepted trips and you are still on an accepted trip; run one trip at double scale, half scale, or backwards, and the dispatch board still recognises it. Nothing you can do with the allowed moves ever falls off the map. That self-containment is what makes a playground a playground — the walls hold no matter how you play. Lists of measurements behave exactly like this: any two customer rows can be blended, any row can be doubled or negated, and the result is always another legal row of the same kind. The playground is bigger than any picture of it — rows with three entries, three hundred entries, three thousand, all play by the same two rules.",
        "Inside such a playground you never need every arrow — a tiny kit of standard trips builds the whole town. 'Three blocks east' and 'four blocks north' together build every address; so, less obviously, do 'north-east diagonal' and 'south-east diagonal'. Two honesty tests decide whether a kit is any good. It must reach everything (no district left unbuildable), and it must contain no echoes — two sticks lying on the very same line waste a slot, because each is just a re-scaled copy of the other. A kit that passes both tests is the smallest complete set of measuring sticks: the natural way to give every point its address.",
        "Then there is the meter question, and it is genuinely a choice, not a fact. The very same trip — three east, four north — honestly reads 7, 5, or 4 depending on whether you count blocks driven, fly with the crow, or report only the longest single leg. None of those numbers is 'the true length'; each one answers a different real question. Fuel per block driven? Seven. How far is the drop, roof to roof? Five. How bad is the worst stretch of straight road? Four. Asking 'how long is this vector?' without naming the meter is like asking 'how much?' without naming a currency.",
        "And meters have consequences, because whoever installs the meter changes what the couriers do. A depot that penalises each rider's invoice will get very different behaviour under the tram meter than under the crow meter: under the tram meter, riders save the most by cutting whole legs (an unimportant stop simply vanishes from the route), while the crow meter is content to shrink every leg a little and never zeroes any of them out. Same town, same penalty in spirit, different metre — different routes. Hold that thought all the way to the machine learning section: it is the entire difference between LASSO and Ridge.",
      ],

      terminology: [
        {
          term: "Vector space",
          plain: "The playground: a world of lists where blending and scaling never fall off the map.",
          formal: "A set closed under addition and scalar multiplication: for members u, v and any number c, both u + v and c·u are members too.",
        },
        {
          term: "Span",
          plain: "Everything a kit of arrows can build.",
          formal: "The set of all linear combinations a₁v₁ + … + aₖvₖ of a given set of vectors.",
        },
        {
          term: "Linear independence",
          plain: "No stick in the kit echoes another — each contributes a genuinely new direction.",
          formal: "The only combination a₁v₁ + … + aₖvₖ = 0 is the all-zero one; no member lies in the span of the others.",
        },
        {
          term: "Basis",
          plain: "The smallest complete kit of measuring sticks.",
          formal: "A linearly independent set whose span is the whole space; every vector is then a unique combination of the basis vectors.",
        },
        {
          term: "Norm",
          symbol: "‖v‖",
          plain: "A chosen meter for length — and the ruler really is a choice.",
          formal: "A rule assigning each vector a nonnegative size that is zero only for the zero vector, scales as ‖c·v‖ = |c|·‖v‖, and obeys the triangle inequality ‖u + v‖ ≤ ‖u‖ + ‖v‖.",
        },
        {
          term: "The three rulers",
          symbol: "‖v‖₁, ‖v‖₂, ‖v‖∞",
          plain: "Blocks driven; the crow line; the longest single leg.",
          formal: "‖v‖₁ = ∑|vᵢ| (Manhattan), ‖v‖₂ = √(∑vᵢ²) (Euclidean), ‖v‖∞ = max|vᵢ| (max norm). For every vector, ‖v‖₁ ≥ ‖v‖₂ ≥ ‖v‖∞.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "vector-board",
          title: "Drag arrows on the board — blending and scaling never leave the playground",
        },
        {
          kind: "graph",
          spec: {
            xMin: -1,
            xMax: 1,
            yMin: -1.35,
            yMax: 1.35,
            curves: [
              { expr: "1 - abs(x)", label: "L1 diamond, top edges (‖v‖₁ = 1)" },
              { expr: "abs(x) - 1", label: "L1 diamond, bottom edges" },
              { expr: "sqrt(1 - x**2)", label: "L2 circle, top half (‖v‖₂ = 1)" },
              { expr: "-sqrt(1 - x**2)", label: "L2 circle, bottom half" },
              { expr: "1", label: "L∞ square, top edge (‖v‖∞ = 1)" },
              { expr: "-1", label: "L∞ square, bottom edge" },
            ],
            caption:
              "Every vector of 'length 1', under each ruler. The L1 diamond |x| + |y| = 1, the L2 circle x² + y² = 1, and the L∞ square (its side edges are this view's left and right borders). Same claimed length, three different shapes — the ruler is a choice, and nothing inside the biggest shape is a unit vector under the smallest one.",
          },
        },
      ],

      derivation: {
        title: "Three rulers, one walk: v = (3, 4)",
        intro:
          "One concrete walk — leave the depot, go 3 blocks east, then 4 blocks north — measured honestly by all three rulers. The crow's ruler, the one school taught you as THE length, gets derived from scratch on the way.",
        steps: [
          {
            do: "Name the walk: 3 blocks east, then 4 blocks north, from the depot.",
            math: "v = (3, 4)",
          },
          {
            do: "Ruler 1 — the tram meter: charge per block driven, corners and all.",
            math: "‖v‖₁ = |3| + |4| = 3 + 4 = 7",
          },
          {
            do: "Ruler 2 — the crow meter: the two legs and the straight line home enclose a right-angled triangle.",
            math: "legs 3 and 4 meet at a right angle; the crow line is the long side",
            why: "East and north are perpendicular directions, so the corner between the legs is exactly 90°.",
          },
          {
            do: "Apply the oldest theorem in geometry to that triangle.",
            math: "‖v‖₂² = 3² + 4² = 9 + 16 = 25",
          },
          {
            do: "Undo the square with a square root.",
            math: "‖v‖₂ = √25 = 5",
          },
          {
            do: "Ruler 3 — the single-leg meter: report only the longest straight stretch.",
            math: "‖v‖∞ = max(|3|, |4|) = 4",
          },
          {
            do: "The same argument for any walk (x, y) gives all three rulers in general.",
            math: "‖(x, y)‖₁ = |x| + |y|,   ‖(x, y)‖₂ = √(x² + y²),   ‖(x, y)‖∞ = max(|x|, |y|)",
          },
        ],
        result:
          "One walk, three honest lengths: ‖(3, 4)‖₁ = 7 blocks driven, ‖(3, 4)‖₂ = 5 as the crow flies, ‖(3, 4)‖∞ = 4 for the longest single leg — and in general ‖v‖₁ ≥ ‖v‖₂ ≥ ‖v‖∞, always. Each ruler answers a different real question; none of them is 'the true length'.",
      },

      examples: [
        {
          title: "Example 1 — A weight vector under all three meters",
          problem:
            "A tiny model has four feature weights w = (1, 2, 2, −1). Compute ‖w‖₁, ‖w‖₂ and ‖w‖∞, and then do the same for the one-weight model u = (0, 0, 0, 5). What do the two answers together say about the three rulers?",
          steps: [
            { do: "The tram meter on w.", math: "‖w‖₁ = |1| + |2| + |2| + |−1| = 6" },
            {
              do: "The crow meter on w.",
              math: "‖w‖₂ = √(1² + 2² + 2² + (−1)²) = √10 ≈ 3.16",
            },
            { do: "The single-leg meter on w.", math: "‖w‖∞ = max(1, 2, 2, 1) = 2" },
            {
              do: "The one-weight model: every weight sits in a single entry.",
              math: "‖u‖₁ = 5,   ‖u‖₂ = √(0 + 0 + 0 + 25) = 5,   ‖u‖∞ = 5",
            },
          ],
          answer:
            "For w = (1, 2, 2, −1): the rulers read 6, ≈3.16 and 2 — three different bills for the same weight vector, with ‖w‖₁ ≥ ‖w‖₂ ≥ ‖w‖∞ as promised. For the one-weight vector u = (0, 0, 0, 5) all three rulers agree on 5: when a walk has only one leg, blocks driven, the crow line and the longest leg are the same thing.",
          check: {
            code: "for v in ([1, 2, 2, -1], [0, 0, 0, 5]):\n    l1 = sum(abs(x) for x in v)\n    l2 = sum(x * x for x in v) ** 0.5\n    linf = max(abs(x) for x in v)\n    print(v, ' L1 =', l1, ' L2 =', round(l2, 4), ' Linf =', linf)",
            output: "[1, 2, 2, -1]  L1 = 6  L2 = 3.1623  Linf = 2\n[0, 0, 0, 5]  L1 = 5  L2 = 5.0  Linf = 5",
          },
        },
        {
          title: "Example 2 — A different kit of measuring sticks",
          problem:
            "The kit K = {(1, 1), (1, −1)} (the two diagonals) is a basis for the plane. (a) Show it is independent — neither stick is a multiple of the other. (b) Express v = (5, 7) in this kit by solving (5, 7) = a·(1, 1) + b·(1, −1), and verify. (c) What are (5, 7)'s coordinates in the standard kit, and what does the difference illustrate?",
          steps: [
            {
              do: "(a) Independence: no multiple of (1, 1) ever lands on (1, −1) — the second entry would have to flip sign while the first holds still.",
              math: "(1, −1) ≠ c·(1, 1) for any c:  independent kit",
            },
            {
              do: "(b) Set up the blend and read off two balances.",
              math: "a + b = 5,   a − b = 7",
            },
            {
              do: "Solve: add the balances to kill b, then back-substitute.",
              math: "2a = 12 → a = 6,   b = 5 − 6 = −1",
            },
            {
              do: "Verify the blend rebuilds the vector.",
              math: "6·(1, 1) + (−1)·(1, −1) = (6 − 1, 6 + 1) = (5, 7) ✓",
            },
          ],
          answer:
            "Independent kit, complete reach: a basis. The vector (5, 7) has coordinates (5, 7) in the standard kit but (6, −1) in the diagonal kit — same arrow, different measuring sticks, different address. Which kit is 'right' is not a mathematical question; PCA's whole job is choosing the kit that makes a dataset's addresses simplest.",
          check: {
            code: "v = [5, 7]\na = (v[0] + v[1]) / 2\nb = (v[0] - v[1]) / 2\nprint('a =', a, ' b =', b)\nprint('check:', [a * 1 + b * 1, a * 1 + b * -1])",
            output: "a = 6.0  b = -1.0\ncheck: [5.0, 7.0]",
          },
        },
      ],

      programming: {
        intro:
          "One table, three rulers, and the whole LASSO-versus-Ridge story in miniature. Hold every candidate weight vector at crow-length exactly 3.00, and watch what each meter says as the weight spreads from one feature to four: the crow meter is indifferent, the tram meter punishes spreading hard.",
        code: "def l1(v):\n    return sum(abs(x) for x in v)\n\ndef l2(v):\n    return sum(x * x for x in v) ** 0.5\n\ncandidates = {\n    'one big weight': [3.0, 0.0, 0.0, 0.0],\n    'two medium': [2.12, 2.12, 0.0, 0.0],\n    'four small': [1.5, 1.5, 1.5, 1.5],\n}\nfor name, w in candidates.items():\n    linf = max(abs(x) for x in w)\n    print(f'{name}: L1 = {l1(w):.2f}  L2 = {l2(w):.2f}  Linf = {linf:.2f}')",
        output: "one big weight: L1 = 3.00  L2 = 3.00  Linf = 3.00\ntwo medium: L1 = 4.24  L2 = 3.00  Linf = 2.12\nfour small: L1 = 6.00  L2 = 3.00  Linf = 1.50",
        explanation: [
          "All three rows have L2 = 3.00 — an L2 budget simply does not care how the weight is spread across features.",
          "The L1 column climbs 3.00 → 4.24 → 6.00 as the weight spreads: an L1 budget is cheapest when the weight sits on ONE feature. That is why L1 penalties drive weak weights to exactly zero (sparse models), while L2 penalties shrink everything a little and zero nothing.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Regularization is choosing your ruler, out loud. Ridge regression penalises the weights by λ·‖w‖₂² — the crow meter squared — and shrinks every weight smoothly towards (but never exactly to) zero. LASSO penalises by λ·‖w‖₁ — the tram meter — and its diamond-shaped budget has corners on the axes, so the best trade-off often lands exactly on a corner: whole features zeroed out, a sparse model. Same idea, different meter, wildly different models; that is the entire L1-versus-L2 debate.",
          "Distance-based learning inherits the choice too. k-nearest-neighbours under the crow meter (Euclidean) picks different neighbours than under the tram meter (Manhattan distance) or the max meter (Chebyshev) — for features that are counts or independent categories, the tram meter is often the more honest one. And c-03's cosine similarity is this lesson in disguise: it takes the dot-product agreement meter and divides by both crow-lengths, so that only direction remains.",
          "The playground itself is where modern ML lives. Word2Vec and every embedding model since place words and users and products inside vector spaces — worlds where blending and scaling stay inside, which is what makes 'king − man + woman ≈ queen' a legal sentence at all. PCA (c-11) picks the best basis for a dataset's span; dimensionality reduction is re-addressing every row in a smaller kit. The vocabulary of this lesson is the plumbing of the whole field.",
        ],
        usedBy: [
          "LASSO (the L1 penalty and its sparse weights)",
          "Ridge regression (the L2 penalty, smooth shrinkage)",
          "k-NN (Manhattan vs Euclidean vs Chebyshev distance)",
          "cosine similarity (the dot product divided by two L2 lengths)",
          "PCA (choosing the best basis for the data's span)",
        ],
      },

      exercises: [
        {
          id: "c-12-e1",
          tier: "beginner",
          title: "Three bills for one trip",
          prompt:
            "For the vector v = (6, 8), compute ‖v‖₁, ‖v‖₂ and ‖v‖∞ by hand, showing one line of arithmetic for each. Verify the ordering ‖v‖₁ ≥ ‖v‖₂ ≥ ‖v‖∞. Then say, in one sentence each, which real question each of the three numbers answers for this trip.",
          hint: "The crow's number here is a whole number — the most famous right triangle in mathematics is hiding in this walk.",
          solution: {
            approach:
              "Apply each ruler's rule in turn: add the absolute entries for the tram meter, square-and-root for the crow meter, take the largest entry size for the single-leg meter. Then compare the three readings and attach each to its real-world question.",
            steps: [
              { do: "The tram meter.", math: "‖v‖₁ = |6| + |8| = 14" },
              { do: "The crow meter.", math: "‖v‖₂ = √(6² + 8²) = √(36 + 64) = √100 = 10" },
              { do: "The single-leg meter.", math: "‖v‖∞ = max(|6|, |8|) = 8" },
              { do: "The ordering holds.", math: "14 ≥ 10 ≥ 8 ✓" },
            ],
            answer:
              "‖v‖₁ = 14, ‖v‖₂ = 10, ‖v‖∞ = 8. The 14 answers 'how many blocks driven?' (fuel per block); the 10 answers 'how far is the drop, rooftop to rooftop?'; the 8 answers 'how long is the worst single straight stretch?'. Same trip, three honest bills.",
            check: {
              code: "v = (6, 8)\nprint('L1 =', abs(v[0]) + abs(v[1]))\nprint('L2 =', (v[0] ** 2 + v[1] ** 2) ** 0.5)\nprint('Linf =', max(abs(v[0]), abs(v[1])))",
              output: "L1 = 14\nL2 = 10.0\nLinf = 8",
            },
          },
        },
        {
          id: "c-12-e2",
          tier: "intermediate",
          title: "An echoing kit",
          prompt:
            "Consider the kit K = {(1, 2), (2, 4)}. (a) Show that the two sticks echo each other — one is a multiple of the other — so the kit is NOT linearly independent. (b) Describe exactly what K can build (its span). (c) Is (3, 4) buildable from K? Is (4, 8)? (d) Add ONE further stick so the enlarged kit becomes a basis for the plane, and justify both tests it must pass.",
          hint: "For (c): everything the kit builds lies on one particular line through the centre — check each candidate against that line. For (d): any stick NOT on that line will do.",
          solution: {
            approach:
              "First expose the echo: check whether one stick is a fixed multiple of the other. Everything the kit builds is then confined to that single line, so buildability of any vector becomes a one-line membership test. For the basis, add any stick off the line: independence comes free (the new stick is on no line the old ones live on), and reach follows because the line plus any off-line stick generates the whole plane.",
            steps: [
              { do: "(a) The echo.", math: "(2, 4) = 2·(1, 2): the second stick adds no new direction" },
              {
                do: "(b) The span is every blend a·(1, 2) + b·(2, 4) = (a + 2b)·(1, 2) — one line.",
                math: "span(K) = all multiples of (1, 2): the line y = 2x",
              },
              {
                do: "(c) Membership tests against the line y = 2x.",
                math: "(3, 4): 2·3 = 6 ≠ 4 → not buildable;   (4, 8): 2·4 = 8 ✓ → (4, 8) = 4·(1, 2)",
              },
              {
                do: "(d) Add (1, 0) — it does not lie on the line.",
                math: "K' = {(1, 2), (2, 4), (1, 0)} spans the plane, but the echo remains — a basis needs K'' = {(1, 2), (1, 0)}",
              },
              {
                do: "Check the basis: independence and reach.",
                math: "any (x, y) = a·(1, 2) + b·(1, 0) with a = y ÷ 2, b = x − y ÷ 2: unique, always possible ✓",
              },
            ],
            answer:
              "(a) (2, 4) = 2·(1, 2) — an echo. (b) The span is the line y = 2x. (c) (3, 4) is not buildable (4 ≠ 6); (4, 8) is — four copies of (1, 2). (d) One clean fix is to keep (1, 2) and add (1, 0): independent (neither is a multiple of the other) and reaching everything, since (x, y) = (y ÷ 2)·(1, 2) + (x − y ÷ 2)·(1, 0). Note the trap: ADDING to an echoing kit never fixes it — you must also drop the echo.",
            check: {
              code: "sticks = ([1, 2], [2, 4])\nprint('echo:', all(2 * a == b for a, b in zip(*sticks)))\nfor v in ([3, 4], [4, 8]):\n    print(v, 'on the line y = 2x:', v[1] == 2 * v[0])\nfor v in ([5, 7], [3, 4]):\n    a, b = v[1] / 2, v[0] - v[1] / 2\n    print(v, '=', a, '*(1, 2) +', b, '*(1, 0)')",
              output: "echo: True\n[3, 4] on the line y = 2x: False\n[4, 8] on the line y = 2x: True\n[5, 7] = 3.5 *(1, 2) + 1.5 *(1, 0)\n[3, 4] = 2.0 *(1, 2) + 1.0 *(1, 0)",
            },
          },
        },
        {
          id: "c-12-e3",
          tier: "advanced",
          title: "Two rulers, two winners",
          prompt:
            "Two candidate weight vectors fit a model's training data equally well: w_A = (2.5, 0, 0) and w_B = (1.5, 1.2, 0.9). (a) Compute ‖w‖₁ and ‖w‖₂ for both. (b) A LASSO (L1) penalty will choose the cheaper one under the tram meter — which wins? (c) A Ridge (L2) penalty chooses under the crow meter — which wins? (d) Say what w_A's zeros mean for the features it drops, and why L1's corners make that outcome routine rather than lucky.",
          hint: "Compute all four numbers first, then compare within each column. For w_B: 1.5² + 1.2² + 0.9² = 4.5.",
          solution: {
            approach:
              "Run both meters over both candidates and compare within each meter. The tram meter adds absolute weights; the crow meter squares, adds, and roots. Each meter crowns its own cheaper candidate — that split is the point of the exercise. Then connect the geometry: the L1 budget is a diamond with corners on the axes, so trading fit for cheapness lands on corners, where entries are exactly zero.",
            steps: [
              { do: "(a) The tram meter on both candidates.", math: "‖w_A‖₁ = 2.5,   ‖w_B‖₁ = 1.5 + 1.2 + 0.9 = 3.6" },
              {
                do: "(a) The crow meter on both candidates.",
                math: "‖w_A‖₂ = 2.5,   ‖w_B‖₂ = √(2.25 + 1.44 + 0.81) = √4.5 ≈ 2.12",
              },
              { do: "(b) LASSO buys with the tram meter: cheaper is smaller L1.", math: "2.5 < 3.6: LASSO prefers w_A" },
              { do: "(c) Ridge buys with the crow meter: cheaper is smaller L2.", math: "2.12 < 2.5: Ridge prefers w_B" },
              {
                do: "(d) The geometry of the corner.",
                math: "L1 budget = diamond with corners (±c, 0), (0, ±c): the fit-vs-cheapness trade-off lands ON an axis — an exact zero",
              },
            ],
            answer:
              "(a) L1: 2.5 vs 3.6; L2: 2.5 vs ≈2.12. (b) LASSO prefers w_A — concentrated, with two features dropped to exactly zero. (c) Ridge prefers w_B — everything kept, everything shrunk. (d) w_A's zeros mean the dropped features cost nothing and contribute nothing: a sparser, more interpretable model. L1 makes this routine because its diamond budget has corners on the axes — the best trade-off keeps landing on them — while L2's round budget has no corners to land on, so its weights shrink towards zero but never arrive.",
            check: {
              code: "for name, w in (('A', (2.5, 0, 0)), ('B', (1.5, 1.2, 0.9))):\n    l1 = sum(abs(x) for x in w)\n    l2 = sum(x * x for x in w) ** 0.5\n    print(name, w, ' L1 =', round(l1, 4), ' L2 =', round(l2, 4))",
              output: "A (2.5, 0, 0)  L1 = 2.5  L2 = 2.5\nB (1.5, 1.2, 0.9)  L1 = 3.6  L2 = 2.1213",
            },
          },
        },
      ],

      quiz: [
        {
          id: "c-12-q1",
          prompt: "For v = (3, 4), what is ‖v‖₂ — the crow meter's reading?",
          options: [
            "7 — the blocks-driven count",
            "5 — the straight line over the rooftops",
            "4 — the longest single leg",
            "12 — the entries added without signs",
          ],
          correctIndex: 1,
          explanation:
            "The Euclidean norm comes from the right triangle the walk draws: √(3² + 4²) = √25 = 5. The 7 belongs to the tram meter (‖v‖₁), the 4 to the single-leg meter (‖v‖∞), and 12 is not any ruler's reading — the entries are already positive, and no meter adds them unsquared to get 12.",
        },
        {
          id: "c-12-q2",
          prompt: "Which ruler counts 'blocks driven, corner by corner'?",
          options: [
            "‖v‖₁ — the tram meter, adding the absolute entries",
            "‖v‖₂ — the crow meter, flying over the rooftops",
            "‖v‖∞ — the single-leg meter, reporting the longest stretch",
            "They all do — length is length",
          ],
          correctIndex: 0,
          explanation:
            "The L1 (Manhattan) norm charges per block driven in each direction: |x| + |y| + …, corners included. The crow meter (‖v‖₂) cuts the corner diagonally, so it always reads less than or equal to the tram meter — 5 against 7 for the (3, 4) walk. 'Length is length' is precisely the misconception this lesson retires.",
        },
        {
          id: "c-12-q3",
          prompt: "You want a penalty that drives unimportant weights to EXACTLY zero. Which meter do you install?",
          options: [
            "The L1 tram meter — its diamond budget has corners on the axes, and the best trade-off lands on them (LASSO)",
            "The L2 crow meter — its round budget shrinks weights smoothly (Ridge)",
            "The L∞ single-leg meter — it only ever sees the biggest weight",
            "Any of them — all meters produce sparse weights eventually",
          ],
          correctIndex: 0,
          explanation:
            "This is the LASSO's whole trick: the L1 budget region is a diamond with sharp corners on the axes, and when the fit-versus-cheapness trade-off pushes the solution to the diamond's edge, it keeps catching a corner — an entry at exactly zero. Ridge's L2 circle has no corners, so weights approach zero but never arrive.",
        },
      ],

      misconceptions: [
        {
          myth: "A vector has ONE length — the number Pythagoras gives you.",
          why: "School showed exactly one ruler, so it masqueraded as the only ruler.",
          reality:
            "Length depends on the meter: (3, 4) reads 7, 5, or 4 under ‖·‖₁, ‖·‖₂, ‖·‖∞, and each answers a different real question. Regularization is literally the act of choosing the ruler — LASSO and Ridge differ only here.",
        },
        {
          myth: "A vector space means arrows drawn on a flat page.",
          why: "Every textbook picture is two or three arrows on a plane.",
          reality:
            "The picture is a costume, not the definition: a vector space is any collection closed under blending and scaling. Rows of a dataset, error lists, 300-entry word embeddings — all vector spaces, no arrows in sight. The two closure rules, not any picture, make it one.",
        },
        {
          myth: "A basis must be the standard axes — (1, 0) and (0, 1) or nothing.",
          why: "The standard kit is the only one school ever hands out.",
          reality:
            "Any independent kit that reaches everything qualifies: the diagonals {(1, 1), (1, −1)} are a fine basis for the plane, in which (5, 7) has address (6, −1). PCA exists precisely to find the kit in which a dataset's addresses become simplest.",
        },
        {
          myth: "L1 and L2 penalties are two spellings of the same idea — 'shrink the weights'.",
          why: "Both are advertised as regularization, and both do shrink weights.",
          reality:
            "They crown different winners: for w_A = (2.5, 0, 0) vs w_B = (1.5, 1.2, 0.9), L1 prefers w_A (2.5 < 3.6) while L2 prefers w_B (≈2.12 < 2.5). L1's corners zero whole features out; L2 shrinks all of them a little and zeroes none. Different meter, different model.",
        },
      ],

      takeaways: [
        "A vector space is a playground: blending and scaling never leave it — that closure, not any picture, is the definition.",
        "A basis is the smallest complete kit of measuring sticks; independence means no stick echoes another.",
        "‖v‖₁ counts blocks, ‖v‖₂ flies with the crow, ‖v‖∞ takes the longest leg — and ‖v‖₁ ≥ ‖v‖₂ ≥ ‖v‖∞ always.",
        "Regularization is choosing your meter: L1 (LASSO) zeroes weak features via its corners; L2 (Ridge) shrinks all and zeroes none.",
        "'How long?' has no answer until you name the ruler — same vector, different meter, different winner.",
      ],
    },
  ],

  // =========================================================================
  // PART C ASSESSMENT
  // =========================================================================
  assessment: {
    questions: [
      {
        id: "c-as-1",
        prompt: "A delivery drone flies 3 km east and 2 km north, then 1 km west and 5 km north. Its total displacement, as an (east, north) pair, is:",
        options: ["(2, 7)", "(4, 7)", "(2, 3)", "(3, 7)"],
        correctIndex: 0,
        explanation:
          "Displacements add component by component: east 3 − 1 = 2, north 2 + 5 = 7, so (2, 7). (4, 7) treats the westward leg as another eastward step; (2, 3) keeps only the second northward leg; (3, 7) forgets the westward leg entirely.",
      },
      {
        id: "c-as-2",
        prompt: "Two nonzero vectors satisfy u·v = 0. What does that tell you?",
        options: [
          "They point in exactly opposite directions",
          "They are perpendicular — the angle between them is 90°",
          "At least one of them must be the zero vector",
          "They have the same length",
        ],
        correctIndex: 1,
        explanation:
          "A zero dot product means zero agreement: the vectors meet at a right angle, like (1, 0) and (0, 1). Opposite directions give a negative dot product; the zero-vector and equal-length claims are misconceptions — orthogonal nonzero vectors of different lengths abound in data (one-hot feature columns, for instance).",
      },
      {
        id: "c-as-3",
        prompt: "Matrix A is 3×2 and matrix B is 2×4. If you compute A·B, the result's shape is:",
        options: ["2×2", "3×4", "undefined — the shapes differ", "4×3"],
        correctIndex: 1,
        explanation:
          "The inner dimensions must agree (both are 2 — they do), and the answer takes the OUTER dimensions: 3×4. Answering 2×2 reads the inner pair off the page; 'undefined' overgeneralizes the rule (only mismatched inner dimensions block multiplication); 4×3 swaps the outer pair.",
      },
      {
        id: "c-as-4",
        prompt: "A 2×2 matrix A has det(A) = 0. The honest consequence is:",
        options: [
          "A scales every area by exactly 1",
          "A squashes the plane flat onto a line — areas become 0 — so no inverse exists",
          "A must be the zero matrix (every entry 0)",
          "A has no eigenvalues",
        ],
        correctIndex: 1,
        explanation:
          "Zero determinant means the transformation destroys all area: the plane collapses onto a line, different inputs start sharing outputs, and the trip cannot be undone — A⁻¹ does not exist. [[1, 1], [1, 1]] shows the collapse needs no zero entries, and 0 is itself an eigenvalue of a singular matrix, so 'no eigenvalues' is backwards.",
      },
      {
        id: "c-as-5",
        prompt: "A nonzero vector v is an eigenvector of matrix A. That means:",
        options: [
          "A maps v to the zero vector",
          "v keeps exactly the same length after A acts on it",
          "A·v stays on v's line — the transformation only stretches it by the eigenvalue",
          "v is perpendicular to every column of A",
        ],
        correctIndex: 2,
        explanation:
          "Eigenvectors are the directions the matrix cannot turn: A·v = λv, so the output points along the same line, stretched (or flipped) by the factor λ. Same length is the special case λ = ±1 only; squashing to zero is the special case λ = 0 (and the zero vector itself is never an eigenvector).",
      },
      {
        id: "c-as-6",
        prompt: "For every nonzero vector v, which inequality ladder always holds?",
        options: [
          "‖v‖∞ ≥ ‖v‖₁ ≥ ‖v‖₂",
          "‖v‖₂ ≥ ‖v‖₁ ≥ ‖v‖∞",
          "‖v‖₁ ≥ ‖v‖₂ ≥ ‖v‖∞",
          "All three norms are always equal",
        ],
        correctIndex: 2,
        explanation:
          "The taxi meter never reads lower than the crow's distance, and the crow never reads lower than the longest single leg: for v = (3, 4), ‖v‖₁ = 7 ≥ ‖v‖₂ = 5 ≥ ‖v‖∞ = 4. Reversing the ladder fails on (1, 1) (2 > √2 > 1), and full equality happens only for one-axis vectors like (5, 0).",
      },
    ],
  },

  // =========================================================================
  // PART C WORKSHOP
  // =========================================================================
  workshop: {
    title: "Workshop C — Tiny Matrix Library",
    brief:
      "You have used matrices as readers all part; now you build them as a maker. In pure Python lists — no numpy anywhere — you will implement a tiny matrix library: shape, add, scale, matmul, transpose, det2, inv2. Then you will put it to work on a real 2×2 system, A·x = b with A = [[4, 7], [2, 6]] and b = [10, 6]: solve it by inversion, and verify your answer by multiplying back — A·x must land exactly on b. Everything is deterministic and every printed number is checked against the machine-computed truth.",
    requirements: [
      "Implement shape(m) returning (rows, cols), and the entrywise operations add(a, b) and scale(k, a)",
      "Implement matmul(a, b) as row-times-column (each entry is a row of a dotted with a column of b) and transpose(a)",
      "Implement det2(a) for 2×2 matrices (ad − bc) and inv2(a) using the swap-and-negate formula divided by the determinant",
      "Solve A·x = b for A = [[4, 7], [2, 6]], b = [[10], [6]] by computing x = A⁻¹·b with your own functions",
      "Verify the solution: compute A·x with your matmul and confirm it reproduces b exactly (print it)",
    ],
    steps: [
      "Write the five list helpers first (shape, add, scale, matmul, transpose) — they take plain nested lists and return new nested lists; never mutate their inputs",
      "Sanity-check matmul on the identity: matmul([[1, 0], [0, 1]], A) must give A back before you trust it",
      "Write det2 and inv2; guard inv2 by computing the determinant first — a zero determinant means no inverse exists (here det(A) = 10, so you are safe)",
      "Compute Ai = inv2(A), then x = matmul(Ai, b); print the solution vector — it should read x = 1.8, y = 0.4",
      "Close the loop: print matmul(A, x) and check your own eyes against b = [10, 6] — the system is solved, and verified",
    ],
    starter:
      "def shape(m):\n    # TODO: return (rows, cols) as a tuple\n    ...\n\ndef add(a, b):\n    # TODO: entrywise sum of two same-shape matrices\n    ...\n\ndef scale(k, a):\n    # TODO: multiply every entry by k\n    ...\n\ndef matmul(a, b):\n    # TODO: each entry (i, j) = row i of a dotted with column j of b\n    # hint: zip(*b) walks the columns of b\n    ...\n\ndef transpose(a):\n    # TODO: flip rows and columns\n    ...\n\ndef det2(a):\n    # TODO: ad - bc for a 2x2 matrix\n    ...\n\ndef inv2(a):\n    # TODO: swap the diagonal, negate the off-diagonal, divide by det2(a)\n    ...\n\nA = [[4, 7], [2, 6]]\nb = [[10], [6]]\n# TODO: print shape and determinant, compute Ai = inv2(A),\n# solve x = matmul(Ai, b), then verify matmul(A, x) gives back b",
    solution:
      "def shape(m): return len(m), len(m[0])\ndef add(a, b): return [[x + y for x, y in zip(ra, rb)] for ra, rb in zip(a, b)]\ndef scale(k, a): return [[k * x for x in row] for row in a]\ndef matmul(a, b): return [[sum(x * y for x, y in zip(row, col)) for col in zip(*b)] for row in a]\ndef transpose(a): return [list(r) for r in zip(*a)]\ndef det2(a): return a[0][0] * a[1][1] - a[0][1] * a[1][0]\ndef inv2(a):\n    d = det2(a)\n    return [[a[1][1] / d, -a[0][1] / d], [-a[1][0] / d, a[0][0] / d]]\n\nA, b = [[4, 7], [2, 6]], [[10], [6]]\nprint(\"shape(A) =\", shape(A), \" det(A) =\", det2(A))\nAi = inv2(A)\nprint(\"A_inv =\", [[round(v, 6) for v in row] for row in Ai])\nx = matmul(Ai, b)\nprint(\"x (by inversion) =\", [[round(v, 6) for v in row] for row in x])\nprint(\"A @ x =\", [[round(v, 6) for v in row] for row in matmul(A, x)])\nprint(\"row of A + row of A =\", add(A, A)[0], \" 2*A[1] =\", scale(2, A)[1])\nprint(\"transpose(A) =\", transpose(A))",
    expectedOutput: "shape(A) = (2, 2)  det(A) = 10\nA_inv = [[0.6, -0.7], [-0.2, 0.4]]\nx (by inversion) = [[1.8], [0.4]]\nA @ x = [[10.0], [6.0]]\nrow of A + row of A = [8, 14]  2*A[1] = [4, 12]\ntranspose(A) = [[4, 2], [7, 6]]",
    concepts: [
      "matrix shapes",
      "entrywise addition and scaling",
      "matrix multiplication as row-times-column",
      "transpose",
      "determinant as signed area",
      "inverse as the undo button",
      "solving linear systems by inversion",
    ],
  },
};
