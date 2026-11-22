/**
 * PART B — ALGEBRA: Letters That Stand for Numbers
 *
 * Nine lessons: variables, expressions, equations, inequalities, linear and
 * quadratic equations, functions, graphs, polynomials — the grammar every
 * model, loss function and formula in data science is written with.
 *
 * Authoring rules (mirrored in scripts/verify-math-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine);
 *     b-01 is pinned to a-09, the last lesson of Part A.
 */
import type { MathPart } from "@/lib/mathcourse/types";
import { numberline, flowDiagram, balanceScale, coordFigure } from "@/lib/mathcourse/svgfig";

export const partB: MathPart = {
  letter: "B",
  title: "Algebra: Letters That Stand for Numbers",
  tagline: "From mystery symbols to the machinery every model is built with",
  description:
    "Somewhere in school, letters invaded your arithmetic and the whole subject stopped making sense. This part " +
    "takes algebra back to what it always was: named boxes, recipes written once, and puzzles you solve by keeping " +
    "a balance level. If you have ever written a line of Python with a variable in it, you already think this way — " +
    "here you learn to read and solve the letter-shaped formulas every model, loss function and metric is built from.",
  outcomes: [
    "Read a formula with letters in it and know exactly what each letter is doing there",
    "Solve and check linear equations and inequalities, including the sign-flip trap",
    "Work confidently with straight lines, parabolas, functions and their graphs",
    "Turn word problems — costs, budgets, break-evens — into equations you can solve",
  ],
  lessons: [
    // =========================================================================
    // b-01 — VARIABLES
    // =========================================================================
    {
      slug: "b-01",
      title: "Variables: Boxes With Unknown Contents",
      minutes: 35,
      summary:
        "Letters in math are just labelled boxes — this lesson rebuilds algebra from that one idea, and shows that anyone who has written a line of code has been doing algebra all along.",
      objectives: [
        "Explain what a letter in a formula actually stands for (a named box, not a mystery)",
        "Write a cost or total as a relationship with letters that works for every input",
        "Evaluate a letter formula for a concrete value by substitution",
        "Recognise variables in code and in spreadsheets as the same idea you meet in algebra",
      ],
      prerequisites: ["a-09"],

      analogy: {
        scene:
          "You are helping a friend pack for a move. Every carton is labelled in thick marker: KITCHEN, BOOKS, WINTER CLOTHES. You have no idea what is inside any of them — but the labels still let you have a full conversation. 'Put BOOKS in the van first, KITCHEN last, and don't stack anything on WINTER CLOTHES.' Nobody needs to open a single box to plan the move. The label is enough, because the label promises the contents stay put until you choose to look.",
        bridge:
          "A letter in algebra is exactly such a label: a named box whose contents you may not know yet, but can talk about, move around, and fill in later. Everything else in this part is just learning the rules for moving labelled boxes around without lying about what is inside them.",
      },

      intuition: [
        "Think about how a spreadsheet tracks your coffee spending. One cell holds today's price of a flat white; another holds how many you bought. The total cell does not hold a number — it holds the relationship 'price times count, plus the tip jar'. Tomorrow the price changes, the count changes, and the total updates itself, because the relationship was written once, in terms of named things, rather than as today's numbers. Algebra is the skill of writing that relationship down once so it stays true every day.",
        "Letters are the names. When a formula says 'take the box called p, take the box called c, and combine them this way', the letters are doing the same job as the words KITCHEN and BOOKS on the moving cartons. Nothing about the letter itself is mathematical — it is a label. The magic is that the relationship you write with labels keeps working no matter what you later discover is inside the boxes. Write it once, use it forever.",
        "Here is the part nobody told you at school: if you have ever written a line of code, you already do this daily. A line that says total = price * count is pure algebra — you just happened to run it on a machine. The frightening alphabet soup of a maths textbook is the same idea with worse typography. And when a letter's contents are fixed but secret, the letter is not 'unknown' in a spooky way: it is a box you are invited to deduce the contents of, using the promise that the relationship holds.",
        "The two moves you will make over and over in this course are exactly the two moves of the moving day. Substitute: open a box, read the contents, and put the number where the label was. Generalise: notice a pattern in today's numbers and write the version with labels so it survives tomorrow. Every model in data science is the second move; every prediction you make with it is the first.",
      ],

      terminology: [
        {
          term: "Variable",
          symbol: "x, p, n…",
          plain: "A labelled box: a name standing for a number that can change, or that you do not know yet.",
          formal: "A named symbol representing a quantity that may take different values in different situations.",
        },
        {
          term: "Constant",
          plain: "A number written straight out, like 12 or 0.75 — it never changes its mind.",
          formal: "A fixed value that does not vary within the problem, written as a literal number.",
        },
        {
          term: "Substitution",
          plain: "Opening the box: replacing a letter with an actual number so you can compute a total.",
          formal: "Replacing a variable with a specific value and carrying out the resulting arithmetic.",
        },
        {
          term: "Unknown",
          plain: "A box whose contents are secret for now — the puzzle is to deduce them.",
          formal: "A variable whose value is constrained by a statement and must be found, not chosen.",
        },
        {
          term: "Algebraic expression",
          plain: "A recipe written with labels and numbers, like 'the price times the count, plus the tip'.",
          formal: "A combination of variables, constants and operations; it has a value once every variable has one.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "number-line",
          title: "Place the unknown between numbers you trust",
        },
        {
          kind: "graph",
          spec: {
            xMin: -5,
            xMax: 5,
            yMin: -6,
            yMax: 6,
            curves: [{ expr: "a * x + b", label: "a·x + b", color: "#7c3aed" }],
            params: [
              { name: "a", label: "a (steepness)", min: -3, max: 3, step: 0.5, initial: 1.5 },
              { name: "b", label: "b (starting height)", min: -5, max: 5, step: 1, initial: 2 },
            ],
            caption:
              "Two letters, one line. a decides how fast it climbs, b decides where it starts. Slide them: the picture changes, the recipe a·x + b stays the same.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: balanceScale("x + 4", "7"),
            caption:
              "The balance x + 4 = 7. The left pan holds a mystery box plus four weights; the right pan holds seven. The scale is level — so the box must contain 3. Same balance as 3 + 4 = 7, one hidden side.",
            alt: "A balanced scale: the left pan holds x plus 4, the right pan holds 7.",
          },
        },
      ],

      derivation: {
        title: "Where the letter comes from: from 3 + 4 = 7 to x + 4 = 7",
        intro:
          "Letters are not a new kind of mathematics — they are arithmetic with one number hidden under a label. Watch the same true statement survive the hiding.",
        steps: [
          {
            do: "Start with arithmetic you can check on your fingers.",
            math: "3 + 4 = 7",
          },
          {
            do: "Hide the 3 inside a labelled box. Nothing else moves, so the statement about the two sides still holds for whatever is in the box.",
            math: "x + 4 = 7      (x is the hidden 3)",
          },
          {
            do: "The balance stays level because it was level before the hiding, and hiding changes nothing about the weights.",
            math: "x + 4 = 7   is the same balance as   3 + 4 = 7",
            why: "Equality is a claim about the two sides, not about whether we can see every number.",
          },
          {
            do: "Ask the honest question: what must be inside the box for the claim to stay true?",
            math: "x = 3   (the only contents that keep both sides equal)",
          },
        ],
        result:
          "A letter is a named box standing where a number used to stand. The statement stays true exactly when the box holds the right number — which is what 'solving' will mean in b-03.",
      },

      examples: [
        {
          title: "Example 1 — The phone plan, written once",
          problem:
            "A phone plan charges a 19 euro base fee each month plus 1.50 euro per gigabyte of data. Write the monthly cost with letters, then compute the bill for a month with 8 GB of data.",
          steps: [
            { do: "Name the boxes: let n be the gigabytes used that month.", math: "n = gigabytes" },
            { do: "Write the relationship once: base fee plus 1.50 for every gigabyte.", math: "cost = 19 + 1.50·n" },
            { do: "Substitute the month's actual usage: open the box, put 8 in its place.", math: "cost = 19 + 1.50 × 8" },
            { do: "Finish the arithmetic.", math: "cost = 19 + 12 = 31.00" },
          ],
          answer: "cost = 19 + 1.50·n euros; for 8 GB the bill is 31.00 euros. Next month you reuse the same formula with a new n.",
          check: {
            code: "base = 19\nper_gb = 1.50\nfor n in (2, 8, 20):\n    print(f'{n} GB -> {base + per_gb * n:.2f} euros')",
            output: "2 GB -> 22.00 euros\n8 GB -> 31.00 euros\n20 GB -> 49.00 euros",
            note: "Same letters, three different box contents — the formula never changes.",
          },
        },
        {
          title: "Example 2 — The cloud bill nobody will quote you",
          problem:
            "A cloud server costs 0.042 euro per hour to run, and hours are the only thing that varies. Write the monthly cost with a letter, then evaluate it for a 31-day month that runs the server non-stop (31 × 24 = 744 hours… use 730, the usual 30-day accounting figure).",
          steps: [
            { do: "Name the box: h is the hours run this month.", math: "h = hours" },
            { do: "The relationship: rate times hours, nothing else.", math: "cost = 0.042·h" },
            { do: "Substitute h = 730.", math: "cost = 0.042 × 730" },
            { do: "Multiply.", math: "cost = 30.66" },
          ],
          answer: "cost = 0.042·h euros, so 730 hours cost 30.66 euros. Change h and the same line of algebra prices any month.",
          check: {
            code: "rate = 0.042\nfor h in (730, 500, 1000):\n    print(f'{h} h -> {rate * h:.2f} euros')",
            output: "730 h -> 30.66 euros\n500 h -> 21.00 euros\n1000 h -> 42.00 euros",
          },
        },
      ],

      programming: {
        intro:
          "Variables in code and variables in algebra are the same species. Here is the coffee-shop till written as a Python program: name the boxes, fill some of them, compute, then refill one box and watch the total update itself — the whole point of writing relationships with letters.",
        code: "price = 3.40      # one flat white, euros\npastries = 2.10   # one croissant\ndrinks = 12       # flat whites sold this morning\nsnacks = 7        # croissants sold\n\ntill = drinks * price + snacks * pastries\nprint('morning till:', till)\n\ndrinks = 15       # a tour bus stops by: same boxes, new contents\ntill = drinks * price + snacks * pastries\nprint('after the bus:', till)",
        output: "morning till: 55.5\nafter the bus: 65.7",
        explanation: [
          "`price`, `pastries`, `drinks`, `snacks` are named boxes — Python calls them variables, algebra calls them variables; the idea is identical.",
          "The formula `drinks * price + snacks * pastries` was written once. Re-filling a single box (`drinks = 15`) recomputes the till without touching the recipe.",
          "Notice the names carry meaning: `drinks` tells you what the box holds. The letter x in a textbook is the same thing with a lazier label.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every dataset column is a variable waiting to be named, and every model is a formula written in those names. A linear regression predicts house prices with a formula like price ≈ w₁ × size + w₂ × age + b, where the w's and b are boxes the training process fills with numbers. The prediction step — feeding a new house's size and age into the formula — is substitution, exactly the move you practised with the phone plan.",
          "The letters also explain why data people obsess over naming and units. If 'n' sometimes means gigabytes and sometimes minutes, the formula is a lie. Feature engineering is the disciplined work of deciding what each box means, how it is measured, and what its allowed range is — before any model is allowed to touch it. The model can only ever be as honest as the boxes it reads.",
        ],
        usedBy: ["linear regression (its w and b are filled-in variables)", "feature engineering (naming the boxes)", "prediction = substitution"],
      },

      exercises: [
        {
          id: "b-01-e1",
          tier: "beginner",
          title: "Gym membership",
          prompt:
            "A gym charges a 25 euro joining fee plus 12 euro per month of membership. (a) Write the total cost with a letter for the number of months. (b) Substitute m = 6 and compute the total. (c) Say, in everyday words, what each letter and each number in your formula means.",
          hint: "One letter for months; the 25 is a constant — it is paid once, not per month.",
          solution: {
            approach:
              "Name the changing quantity with a letter, add the one-off constant, then open the box for six months and finish the arithmetic.",
            steps: [
              { do: "Name the box: m is the number of months.", math: "m = months" },
              { do: "Write the relationship: joining fee once, monthly fee m times.", math: "cost = 25 + 12·m" },
              { do: "Substitute m = 6.", math: "cost = 25 + 12 × 6" },
              { do: "Multiply first, then add — order matters.", math: "cost = 25 + 72 = 97" },
            ],
            answer: "cost = 25 + 12·m euros; for 6 months the total is 97 euros. (c) m counts months, 25 is the one-off joining fee, 12 is the monthly rate.",
            check: {
              code: "print('6 months:', 25 + 12 * 6)\nprint('12 months:', 25 + 12 * 12)",
              output: "6 months: 97\n12 months: 169",
            },
          },
        },
        {
          id: "b-01-e2",
          tier: "intermediate",
          title: "The rented GPU",
          prompt:
            "A rented GPU costs 0.09 euro per hour, with no fixed fee. (a) Write the cost with a letter for hours. (b) Compute the cost of a 730-hour month. (c) You have a 50 euro budget: what is the largest whole number of hours you can pay for, and how much money is left unspent?",
          hint: "For (c), divide the budget by the hourly rate and round DOWN — a partial hour is not yours.",
          solution: {
            approach:
              "The formula is a single multiplication. For the budget question, divide the budget by the rate and take the whole hours that still fit; verify by multiplying back.",
            steps: [
              { do: "Name the box: h is hours rented.", math: "cost = 0.09·h" },
              { do: "Substitute h = 730.", math: "cost = 0.09 × 730 = 65.70" },
              { do: "Budget: 50 euro buys 50 ÷ 0.09 hours.", math: "50 ÷ 0.09 ≈ 555.6" },
              { do: "You can only pay for whole hours: 555.", math: "0.09 × 555 = 49.95   (556 hours would cost 50.04 — over budget)" },
              { do: "Money left unspent.", math: "50 − 49.95 = 0.05" },
            ],
            answer: "cost = 0.09·h; a 730-hour month costs 65.70 euro; a 50 euro budget buys 555 whole hours, leaving 0.05 euro unspent.",
            check: {
              code: "rate = 0.09\nprint('730 h costs:', round(rate * 730, 2))\nhours = int(50 / rate)\nprint('whole hours in 50 euro:', hours)\nprint('spent:', round(rate * hours, 2), ' leftover:', round(50 - rate * hours, 2))",
              output: "730 h costs: 65.7\nwhole hours in 50 euro: 555\nspent: 49.95  leftover: 0.05",
            },
          },
        },
        {
          id: "b-01-e3",
          tier: "advanced",
          title: "The annual streaming audit",
          prompt:
            "A streaming service charges 8.99 euro per month plus 2.49 euro per rented movie. Over one year a household rents 38 movies. (a) Write the annual cost with letters. (b) Compute it for 38 movies. (c) The household caps entertainment at 180 euro per year: what is the largest whole number of movies they can rent, and what do they spend in total then?",
          hint: "The monthly fee is paid 12 times — it is a constant per month, not per year. Build the year fee first, then see what remains for movies.",
          solution: {
            approach:
              "Split the yearly spend into the fixed part (twelve monthly fees) and the per-movie part. The budget question subtracts the fixed part first, then divides what remains by the per-movie price and rounds down.",
            steps: [
              { do: "Name the boxes: n is movies rented in the year.", math: "year cost = 12 × 8.99 + 2.49·n" },
              { do: "Compute the fixed part.", math: "12 × 8.99 = 107.88" },
              { do: "Substitute n = 38.", math: "cost = 107.88 + 2.49 × 38 = 107.88 + 94.62 = 202.50" },
              { do: "Budget: subtract the fixed part.", math: "180 − 107.88 = 72.12" },
              { do: "Divide by the per-movie price and round down.", math: "72.12 ÷ 2.49 ≈ 28.96  →  28 movies" },
              { do: "The total then spent.", math: "107.88 + 2.49 × 28 = 107.88 + 69.72 = 177.60" },
            ],
            answer: "Annual cost = 107.88 + 2.49·n; with 38 movies it is 202.50 euro. Under a 180 euro cap the household can rent at most 28 movies, spending 177.60 euro.",
            check: {
              code: "year_fee = 12 * 8.99\nprint('year with 38 movies:', round(year_fee + 2.49 * 38, 2))\nn = int((180 - year_fee) / 2.49)\nprint('max movies in budget:', n, '-> total', round(year_fee + 2.49 * n, 2))",
              output: "year with 38 movies: 202.5\nmax movies in budget: 28 -> total 177.6",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-01-q1",
          prompt: "A letter like m in a formula such as cost = 19 + 1.50·m is best described as:",
          options: [
            "a number whose value is fixed forever",
            "a labelled box holding a number that can change or be filled in later",
            "a typographical error that should be a digit",
            "an instruction to multiply by m",
          ],
          correctIndex: 1,
          explanation:
            "The letter is a name for a quantity — gigabytes, months, hours — that varies or is not yet known. The formula is the relationship; the letter is the label on the box.",
        },
        {
          id: "b-01-q2",
          prompt: "With cost = 19 + 1.50·n, what is the cost when n = 7?",
          options: ["29.50", "20.50", "27.00", "73.50"],
          correctIndex: 0,
          explanation:
            "Substitute: 19 + 1.50 × 7 = 19 + 10.50 = 29.50. Answering 73.50 comes from computing (19 + 1.50) × 7 — multiplying the whole thing instead of just the per-unit part.",
        },
        {
          id: "b-01-q3",
          prompt: "Why do data workers write formulas with letters instead of just using numbers?",
          options: [
            "To make the formulas harder for outsiders to read",
            "Because a letter formula describes the relationship once, for every possible input",
            "Because software refuses to accept plain numbers",
            "Because letters compute faster",
          ],
          correctIndex: 1,
          explanation:
            "Numbers describe one day; letters describe every day. Writing the relationship once and substituting later is exactly what makes a formula reusable — and what makes a model a model.",
        },
      ],

      misconceptions: [
        {
          myth: "Letters in mathematics are mysterious objects with no meaning.",
          why: "Nobody ever said out loud that x was just a label on a box.",
          reality: "The letter is the label; the mathematics lives in the relationship around it. Whenever a formula confuses you, say it aloud with the labels as words: 'the price times the count, plus the fee'.",
        },
        {
          myth: "A variable is 'unknown', so you can never actually know it.",
          why: "Teachers keep saying 'solve for the unknown', which sounds like chasing a ghost.",
          reality: "Unknown means 'not yet filled in'. You often deduce it in one or two honest moves (that is b-03), and sometimes it is not secret at all — it is a quantity that genuinely varies, like hours or gigabytes.",
        },
        {
          myth: "3 + 4 = 7 and x + 4 = 7 are different kinds of statement.",
          why: "One is full of numbers you can see; the other has a letter in it, so it feels like a different subject.",
          reality: "They are the same balance with one weight hidden. Everything true of the first is true of the second; hiding a number does not create new mathematics.",
        },
      ],

      takeaways: [
        "A letter is a labelled box: a name for a number that varies or is not yet known.",
        "Write the relationship once with letters and it stays true for every input — that is the whole point of algebra.",
        "Substitution is opening the box: put the number where the label was, then finish the arithmetic.",
        "If you have written total = price * count in any language, you have already been doing algebra for years.",
      ],
    },
    // =========================================================================
    // b-02 — EXPRESSIONS
    // =========================================================================
    {
      slug: "b-02",
      title: "Expressions: Recipes Written With Letters",
      minutes: 30,
      summary:
        "Expressions are recipes — combinations of labelled boxes and fixed numbers — and this lesson teaches the two moves that keep them tidy: combining like terms and handing multiplication out through brackets.",
      objectives: [
        "Name the parts of an expression: terms, coefficients, like terms",
        "Simplify expressions by combining like terms and expanding brackets",
        "Evaluate an expression at a value, in the right order, and check the simplification kept the value",
        "Explain the distributive law as a picture (a rectangle cut into patches)",
      ],
      prerequisites: ["b-01"],

      analogy: {
        scene:
          "Your grandmother's pancake recipe is written for one person: one egg, 30 grams of flour, a splash of milk. When nine cousins descend on a Sunday, you do not rewrite the recipe from scratch — you multiply every ingredient by nine, once, in the margin. The card itself still says 'per person'. The recipe is the pattern; the guests decide the scale. A cook who understood that card understands more algebra than they think.",
        bridge:
          "An expression is a recipe card written with letters: it says what to do with each ingredient, once, for any number of guests. Simplifying an expression is reorganising the same recipe into a tidier card that cooks exactly the same meal.",
      },

      intuition: [
        "A recipe lists ingredients and what to do with them. A maths expression does the same: 3·c + 1.40·t reads as 'three euro per coffee times the coffees, plus one-forty per tea times the teas'. The pieces being added or subtracted are called terms; each term is one line of the ingredient list. You do not need to know how many coffees sold to know what the recipe means — the meaning is in the pattern, not in today's numbers.",
        "Some ingredients are the same thing and can be merged. If the morning recipe says 3·c and the afternoon adds 5·c, nobody needs two lines: eight lots of c is one honest line, 8·c. That move — merging terms that hold the same kind of box — is called combining like terms. Three crates of apples plus five crates of apples is eight crates of apples; the crate label has to match, though. Coffees and teas do not merge, and neither do boxes and loose bottles.",
        "The other everyday move is handing things out. If every guest at the table gets a fork AND a knife, then setting seven places means seven forks and seven knives — the 'seven' reaches every item on the per-person list. When a number sits outside a bracket, it is holding out copies to every term inside: 6 × (10 + 3) is six copies of the ten and six copies of the three. Cooks do this when they scale recipes; cashiers do it when they total a round of drinks; the name for it comes in step three.",
        "The discipline that keeps all this honest is checking. A tidied recipe must cook the same meal: evaluate the old card and the new card at a couple of test values, and if the totals disagree, the tidying broke something. In this course you will never trust a simplification you have not checked — and Python will do the checking for you.",
      ],

      terminology: [
        {
          term: "Term",
          plain: "One line of the ingredient list — a piece separated from its neighbours by plus or minus.",
          formal: "A part of an expression added to or subtracted from its neighbours, e.g. 3x, 5, or −2x².",
        },
        {
          term: "Coefficient",
          symbol: "the 3 in 3x",
          plain: "How many copies of the box the term counts — the number stuck to the front of a term.",
          formal: "The constant factor multiplying the variable part of a term.",
        },
        {
          term: "Like terms",
          plain: "Terms with matching boxes (and matching powers): 3x and 5x are like; 3x and 3x² are not.",
          formal: "Terms whose variable factors are identical; only like terms can be combined into a single term.",
        },
        {
          term: "Distributive law",
          symbol: "a·(b + c) = a·b + a·c",
          plain: "The round-of-drinks rule: the multiplier outside reaches every term inside the brackets.",
          formal: "Multiplication distributes over addition: a(b + c) = ab + ac.",
        },
        {
          term: "Simplify",
          plain: "Rewrite the recipe in its tidiest form without changing what it cooks.",
          formal: "Rewrite an expression as an equivalent one with fewer or combined terms, valid for every value of the variables.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -4,
            xMax: 4,
            yMin: -5,
            yMax: 6,
            curves: [{ expr: "a * x**2 + b * x + c", label: "a·x² + b·x + c", color: "#7c3aed" }],
            params: [
              { name: "a", label: "a (curvature)", min: -2, max: 2, step: 0.1, initial: 1 },
              { name: "b", label: "b (tilt)", min: -6, max: 6, step: 0.5, initial: -2 },
              { name: "c", label: "c (height)", min: -6, max: 6, step: 0.5, initial: -3 },
            ],
            caption:
              "One expression, three labelled boxes. Every setting of a, b, c is the same recipe evaluated at every x at once — a whole family of curves from one line of algebra.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Recipe: 2 × (n + 4)",
              "Pour in n = 6",
              "2 × (6 + 4)",
              "Brackets first: 2 × 10",
              "Same meal: 20",
            ]),
            caption:
              "Substitution flows left to right: fill the box, then follow the recipe's order of operations. Brackets first, then multiplication, then addition.",
            alt: "A flow diagram showing the expression 2 times (n plus 4) evaluated at n equals 6, step by step to 20.",
          },
        },
      ],

      derivation: {
        title: "Where the distributive law comes from: a rectangle, cut once",
        intro:
          "The most-used move in algebra — multiplying out brackets — is not a rule to memorise. It is a fact about cutting a rectangle into two pieces and counting the area both ways.",
        steps: [
          {
            do: "Draw a rectangle: height a, total width b + c. Its whole area is height times total width.",
            math: "area = a × (b + c)",
          },
          {
            do: "Cut it once, vertically, into a piece of width b and a piece of width c. Same ink, two patches.",
            math: "piece 1 area = a × b      piece 2 area = a × c",
          },
          {
            do: "Pieces sitting side by side, with no overlap and no gap, add up to the whole.",
            math: "a × b + a × c = the same rectangle",
            why: "Area is additive: slicing a shape never changes its total area.",
          },
          {
            do: "One rectangle, counted two ways — the total cannot depend on how we count it.",
            math: "a × (b + c) = a × b + a × c",
          },
          {
            do: "Try it with numbers so it never feels like a trick: 6 × 13, split the 13.",
            math: "6 × 13 = 78   and   6 × 10 + 6 × 3 = 60 + 18 = 78",
          },
        ],
        result:
          "a·(b + c) = a·b + a·c — the distributive law. Multiplication hands itself out to every piece of a sum; 'expanding the brackets' is just this, repeated.",
      },

      examples: [
        {
          title: "Example 1 — Combining like terms, then checking",
          problem:
            "A kiosk's morning ledger shows 3·c euros of coffee sales and its afternoon shows 5·c more (c is the coffee price — same box all day). Write the day's coffee revenue as one term, and check the simplification at c = 7.",
          steps: [
            { do: "Write the day's total as the two pieces.", math: "day = 3·c + 5·c" },
            { do: "Same box in both terms: eight lots of c.", math: "day = 8·c" },
            { do: "Check at c = 7 the untidy way.", math: "3 × 7 + 5 × 7 = 21 + 35 = 56" },
            { do: "Check the tidied recipe.", math: "8 × 7 = 56 ✓" },
          ],
          answer: "The day's coffee revenue is 8·c; at c = 7 that is 56 euros, and both versions agree — the simplification changed nothing.",
          check: {
            code: "c = 7\nprint(3 * c + 5 * c, '==', 8 * c)",
            output: "56 == 56",
          },
        },
        {
          title: "Example 2 — Expanding a bracket, then checking",
          problem:
            "A delivery service charges 2 euro per parcel plus a 4 euro base, and a courier carries n batches of that exact tariff (think: n clients, each billed the same way). Write the total, expand it, and verify both forms at n = 6.",
          steps: [
            { do: "Write the per-batch tariff inside brackets: n copies of (2 per parcel + 4 base).", math: "total = n × (2 + 4)" },
            { do: "Hand the n out to both pieces — the distributive law.", math: "total = 2·n + 4·n" },
            { do: "Combine the like terms.", math: "total = 6·n" },
            { do: "Check at n = 6.", math: "6 × (2 + 4) = 36   and   6 × 6 = 36 ✓" },
          ],
          answer: "n × (2 + 4) = 6·n; at n = 6 both forms give 36. Expanding and re-combining kept the value at every n.",
          check: {
            code: "n = 6\nprint(2 * (n + 4), '==', 2 * n + 8)",
            output: "20 == 20",
            note: "A second, brisker check of the same move: 2(n + 4) = 2n + 8.",
          },
        },
      ],

      programming: {
        intro:
          "Expressions become most alive when a computer evaluates them at many inputs at once. Here is a shipping-tariff expression evaluated across an order book — one recipe, four order sizes, zero re-typing.",
        code: "def shipping(items):\n    return 4.50 + 2.25 * items   # base plus per item\n\nfor n in (0, 1, 4, 10):\n    print(f'{n} items -> {shipping(n):.2f} euros')",
        output: "0 items -> 4.50 euros\n1 items -> 6.75 euros\n4 items -> 13.50 euros\n10 items -> 27.00 euros",
        explanation: [
          "The expression 4.50 + 2.25 × items is the recipe; the function is its name. Calling it with different box contents is substitution, automated.",
          "The pattern 'one expression, many inputs' is exactly what a spreadsheet column does — and exactly what a model does when it scores a whole dataset.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The workhorse of machine learning is a weighted sum: score = w₁·x₁ + w₂·x₂ + … + wₙ·xₙ + b. That is an expression whose terms are (coefficient, box) pairs — and reading one fluently, term by term, is the skill of this lesson. A logistic-regression credit model is this expression with nine or ninety terms; the coefficients are what training computes.",
          "The distributive law earns its keep the moment features interact. Polynomial feature expansion — feeding a model x and x², or the product of two raw columns — is the deliberate creation of new terms, and expanding products like (a + b)² = a² + 2ab + b² is what makes such features honest rather than magical. Text models do the same when a bigram feature multiplies two word counts into one term.",
        ],
        usedBy: ["linear and logistic regression (weighted-sum expressions)", "polynomial feature expansion", "cosine similarity (a ratio of two expressions)"],
      },

      exercises: [
        {
          id: "b-02-e1",
          tier: "beginner",
          title: "Tidy the ledger",
          prompt:
            "A stall's ledger records ticket revenue as 7·t + 2·t − 4·t across three sessions (t is the ticket price, the same box every time). (a) Combine the like terms into one. (b) Evaluate both the original and the tidied form at t = 12 to prove the tidying changed nothing. (c) Why can these three terms be merged when 7·t and 7·s (a different box) could not?",
          hint: "All three terms count the same box: seven of them, plus two more, minus four.",
          solution: {
            approach:
              "Terms sharing the same box merge by adding their coefficients: 7 + 2 − 4 lots of t. Then substitute a test value into both versions to prove the values match.",
            steps: [
              { do: "Add the coefficients: 7 + 2 − 4.", math: "7·t + 2·t − 4·t = 5·t" },
              { do: "Evaluate the original at t = 12.", math: "7 × 12 + 2 × 12 − 4 × 12 = 84 + 24 − 48 = 60" },
              { do: "Evaluate the tidied form.", math: "5 × 12 = 60 ✓" },
              { do: "Why merging is legal here: every term counts the same box, so the coefficients are just crate counts being regrouped.", math: "(7 + 2 − 4)·t = 5·t" },
            ],
            answer: "5·t; both forms give 60 at t = 12. Different boxes (t versus s) count different things, so their terms never merge — only matching boxes combine.",
            check: {
              code: "t = 12\nprint(7 * t + 2 * t - 4 * t, '==', (7 + 2 - 4) * t)",
              output: "60 == 60",
            },
          },
        },
        {
          id: "b-02-e2",
          tier: "intermediate",
          title: "Expand, then prove it with numbers",
          prompt:
            "A workshop charges a flat 9 euro materials fee per attendee, plus the venue bills 6 euro per attendee for the room. A company books n attendees. (a) Write the total per attendee inside brackets, then the whole booking as n × (that). (b) Expand with the distributive law. (c) Check both forms at n = 15. (d) Which form makes it easier to see the cost per extra attendee?",
          hint: "Per attendee the cost is (6 + 9); the booking is n copies of that.",
          solution: {
            approach:
              "Write the per-person cost as a bracketed sum, multiply the whole booking by n, then hand n out to both pieces. Finish with a numeric check at fifteen attendees.",
            steps: [
              { do: "Per attendee: room plus materials.", math: "per person = 6 + 9" },
              { do: "The booking: n copies of the per-person cost.", math: "total = n × (6 + 9)" },
              { do: "Hand the n out to both pieces.", math: "total = 6·n + 9·n" },
              { do: "Combine the like terms.", math: "total = 15·n" },
              { do: "Check at n = 15.", math: "15 × (6 + 9) = 225   and   15 × 15 = 225 ✓" },
            ],
            answer: "n × (6 + 9) = 15·n; both forms give 225 euro at n = 15. The expanded form shows instantly that each extra attendee costs 15 euro more.",
            check: {
              code: "n = 15\nprint(6 * (n + 9), '==', 6 * n + 54)\nprint(15 * (6 + 9), '==', 15 * 15)",
              output: "144 == 144\n225 == 225",
            },
          },
        },
        {
          id: "b-02-e3",
          tier: "advanced",
          title: "The full café day",
          prompt:
            "A café sells coffees at 3.20 euro and teas at 1.40 euro. In the morning it sells c coffees and t teas. The afternoon sells exactly twice as many of each. (a) Write the day's revenue as one expression in c and t, using a bracket for the afternoon. (b) Expand and simplify to at most two terms. (c) Evaluate at c = 40, t = 25. (d) Explain why the simplified form is safer to type into a calculator.",
          hint: "Day = morning (3.20·c + 1.40·t) + afternoon 2 × (3.20·c + 1.40·t).",
          solution: {
            approach:
              "Write morning and afternoon as two pieces, the afternoon being two copies of the morning pattern. Expand the bracket, then merge the coffee terms together and the tea terms together.",
            steps: [
              { do: "Morning piece.", math: "morning = 3.20·c + 1.40·t" },
              { do: "Afternoon piece: twice the pattern.", math: "afternoon = 2 × (3.20·c + 1.40·t)" },
              { do: "Day total.", math: "day = (3.20·c + 1.40·t) + 2 × (3.20·c + 1.40·t)" },
              { do: "Expand the bracket with the distributive law.", math: "day = 3.20·c + 1.40·t + 6.40·c + 2.80·t" },
              { do: "Merge like terms: coffees with coffees, teas with teas.", math: "day = 9.60·c + 4.20·t" },
              { do: "Evaluate at c = 40, t = 25.", math: "9.60 × 40 + 4.20 × 25 = 384 + 105 = 489" },
            ],
            answer: "The day's revenue is 9.60·c + 4.20·t euros; at 40 coffees and 25 teas that is 489.00 euro. The simplified form has two multiplications instead of six, so there are fewer places to mistype.",
            check: {
              code: "c, t = 40, 25\nlong_way = (3.20 * c + 1.40 * t) + 2 * (3.20 * c + 1.40 * t)\nshort_way = 9.60 * c + 4.20 * t\nprint(round(long_way, 2), '==', round(short_way, 2))",
              output: "489.0 == 489.0",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-02-q1",
          prompt: "Simplify 4x + 9x.",
          options: ["13x", "13x²", "36x", "They cannot be combined"],
          correctIndex: 0,
          explanation:
            "Like terms add their coefficients: four boxes plus nine boxes is thirteen boxes. Answering 13x² multiplies the boxes as well — the power stays what it was, only the count changes.",
        },
        {
          id: "b-02-q2",
          prompt: "In the term 7n, the 7 is called:",
          options: ["the variable", "the coefficient — how many n's the term counts", "the exponent", "a constant term"],
          correctIndex: 1,
          explanation:
            "The coefficient counts copies of the box: 7n is 'seven of n'. The variable is the n itself; a constant term would be a loose number with no box attached.",
        },
        {
          id: "b-02-q3",
          prompt: "Expand 5 × (k + 3).",
          options: ["5k + 3", "5k + 15", "5k + 8", "8k"],
          correctIndex: 1,
          explanation:
            "The 5 hands itself out to every term inside: 5 × k and 5 × 3. Answering 5k + 3 forgets to multiply the second term — the round of drinks where one guest gets no drink.",
        },
      ],

      misconceptions: [
        {
          myth: "3x + 5x = 8x².",
          why: "When two things sit next to each other in algebra, multiplying feels like the safe bet.",
          reality: "Combining like terms adds the counts, not the boxes: 8x. The square would mean each box got multiplied by another box — a different (and bigger) idea entirely.",
        },
        {
          myth: "3x + 4 is unfinished, because you cannot add a number to a letter.",
          why: "It looks like an incomplete sum — a plus sign with nothing resolved.",
          reality: "It is a finished recipe: three boxes plus four loose units. It becomes a single number the moment you substitute a value for the box. Different kinds of terms coexist peacefully; they just never merge.",
        },
        {
          myth: "Simplifying an expression changes its value.",
          why: "The tidied version looks completely different, so it feels like a different thing.",
          reality: "A correct simplification keeps the value at every input — that is its definition. When in doubt, substitute two test values into both versions: matching outputs are the receipt.",
        },
      ],

      takeaways: [
        "An expression is a recipe: terms are its ingredient lines, coefficients count the copies.",
        "Only like terms merge — matching boxes, matching powers; everything else coexists.",
        "a·(b + c) = a·b + a·c: multiplication hands itself out to every piece of a sum, because a sliced rectangle keeps its area.",
        "Never trust a simplification you have not checked at a test value.",
      ],
    },
    // =========================================================================
    // b-03 — EQUATIONS
    // =========================================================================
    {
      slug: "b-03",
      title: "Equations: Puzzles With One Answer",
      minutes: 35,
      summary:
        "An equation is a true statement with a secret inside. Solving means undoing the recipe in reverse order — shoes off before socks — and always ends with the same honest ritual: put the answer back in and check.",
      objectives: [
        "Read an equation as a claim: 'this relationship holds for some secret number'",
        "Solve one- and two-step equations by undoing operations in reverse order",
        "Apply the balance principle: whatever you do to one side, do to the other",
        "Check any solution by substituting it back into the original equation",
      ],
      prerequisites: ["b-02"],

      analogy: {
        scene:
          "At a market stall, three identical unmarked sacks of rice sit on one side of a brass balance; the seller adds a one-kilo tin to their pan, then loads the other pan with a seven-kilo weight. The beam settles level. You never opened a sack — but you now know something exact about every one of them: take away the tin, and the three sacks together weigh six kilos, so each sack is two. The balance told you the contents of boxes you never touched.",
        bridge:
          "An equation is that balanced scale with a secret on one side. Solving is removing weights symmetrically from both pans until a single mystery sack sits alone — at which point the other pan reads off its contents.",
      },

      intuition: [
        "A formula can be a recipe, but an equation is a claim. It says: somewhere out there is a number that, when you do this to it, gives you that. Four copies of the mystery number, plus three, comes to twenty-three — and the equals sign promises this claim is true. Your job is not to compute; it is to un-compute. You are running the recipe backwards to expose what was fed into it.",
        "The one rule that makes everything legal is fairness between the pans. Whatever you remove from one side, remove from the other; whatever you add, double, or halve on one side, do the same on the other. The balance stays level through every move, so when the mystery box finally stands alone on the left, whatever sits on the right must be its contents. Every 'move the number across and flip its sign' shortcut you half-remember from school is this fairness rule wearing a costume.",
        "Order is where people slip, and the fix is a picture you already own: getting undressed. You put your socks on before your shoes, so the shoes come off first. A recipe that says 'double it, then add three' is undone the opposite way round: remove the three first, then halve what is left. Undo the last step first, always, and even fierce-looking equations come apart in two or three gentle moves.",
        "And then — always — the ritual that separates honest solvers from lucky ones: put your answer back into the original claim and see if both sides really match. It takes ten seconds, it catches every arithmetic slip, and in this course a Python check will do it for you so that no solution ever has to be taken on faith.",
      ],

      terminology: [
        {
          term: "Equation",
          symbol: "4x + 3 = 23",
          plain: "A claim that two things balance — one side usually hiding a secret number.",
          formal: "A statement that two expressions are equal, typically constraining an unknown value.",
        },
        {
          term: "Solution",
          plain: "The contents of the mystery box: the number that makes the claim true.",
          formal: "The value of the unknown for which both sides of the equation are equal.",
        },
        {
          term: "Balance principle",
          plain: "Fairness between the pans: do the same thing to both sides and the claim stays true.",
          formal: "Applying the same operation to both sides of an equation preserves all its solutions.",
        },
        {
          term: "Inverse operations",
          plain: "Undo pairs: adding and subtracting, multiplying and dividing.",
          formal: "Operations that cancel each other: a + b − b = a and a × b ÷ b = a (for b ≠ 0).",
        },
        {
          term: "Isolate",
          plain: "Get the mystery box standing alone on one side — socks off, as it were.",
          formal: "Rewrite the equation so the unknown appears exactly once, with coefficient 1.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "linear-system",
          title: "One unknown, two sides: slide the knobs to the crossing point",
        },
        {
          kind: "figure",
          spec: {
            svg: balanceScale("4x + 3", "23"),
            caption:
              "4x + 3 = 23 as a balance. Remove the 3 from the left pan and the 23 becomes 20 on the right; then share the 20 across the four copies of x — each holds 5. Check: 4 × 5 + 3 = 23.",
            alt: "A balanced scale: the left pan holds 4x plus 3, the right pan holds 23.",
          },
        },
      ],

      derivation: {
        title: "Solving the family a·x + b = c once and for all",
        intro:
          "Almost every equation in this course is, at heart, 'some number was multiplied, then something was added, and here is the result'. Solve that shape once, in symbols, and you own a machine for all of them.",
        steps: [
          {
            do: "State the puzzle: a copies of the secret, plus b, comes to c.",
            math: "a·x + b = c",
          },
          {
            do: "Undo the LAST thing first: the adding of b. Remove b from both pans.",
            math: "a·x + b − b = c − b",
            why: "Balance principle: subtracting the same amount from both sides keeps the beam level.",
          },
          {
            do: "Tidy both sides: the + b and − b on the left annihilate each other.",
            math: "a·x = c − b",
          },
          {
            do: "Undo the multiplying: give every copy on the left and every unit on the right an equal share — divide both sides by a.",
            math: "a·x ÷ a = (c − b) ÷ a",
            why: "Dividing both sides by the same non-zero number preserves the balance.",
          },
          {
            do: "On the left, a copies split into a shares of one copy each: the box stands alone.",
            math: "x = (c − b) ÷ a",
          },
          {
            do: "Check it, by substitution, in symbols.",
            math: "a·((c − b) ÷ a) + b = (c − b) + b = c ✓",
          },
        ],
        result:
          "x = (c − b) ÷ a. Two moves — subtract b, divide by a — solve every equation of this shape, in this order, forever.",
      },

      examples: [
        {
          title: "Example 1 — The coffee card",
          problem:
            "A prepaid coffee card was bought for 3 euro and loaded with enough credit for c coffees at 4 euro each; the receipt says the card cost 23 euro in total. How many coffees did the buyer prepay?",
          steps: [
            { do: "Translate the claim: 4 per coffee, times c coffees, plus the 3 euro card fee, is 23.", math: "4·c + 3 = 23" },
            { do: "Undo the +3: remove 3 from both pans.", math: "4·c = 23 − 3 = 20" },
            { do: "Undo the ×4: divide both sides by 4.", math: "c = 20 ÷ 4 = 5" },
            { do: "Check by substitution.", math: "4 × 5 + 3 = 23 ✓" },
          ],
          answer: "The buyer prepaid 5 coffees — and the check confirms it: 4 × 5 + 3 = 23.",
          check: {
            code: "c = (23 - 3) / 4\nprint('c =', c)\nprint('check:', 4 * c + 3)",
            output: "c = 5.0\ncheck: 23.0",
          },
        },
        {
          title: "Example 2 — Undoing in reverse order",
          problem:
            "A number was halved, then 7 was subtracted, and the result was 1. Which number was it? Solve and check.",
          steps: [
            { do: "Translate: half of the number, minus 7, is 1.", math: "x ÷ 2 − 7 = 1" },
            { do: "The recipe's last step was 'subtract 7', so undo THAT first: add 7 to both sides.", math: "x ÷ 2 = 1 + 7 = 8" },
            { do: "Now undo the halving: double both sides.", math: "x = 8 × 2 = 16" },
            { do: "Check by substitution.", math: "16 ÷ 2 − 7 = 8 − 7 = 1 ✓" },
          ],
          answer: "The number was 16. Socks before shoes meant: add 7 first, double second — the exact reverse of the recipe.",
          check: {
            code: "x = 16\nprint(x / 2 - 7)",
            output: "1.0",
          },
        },
      ],

      programming: {
        intro:
          "Solving is arithmetic you can delegate. Here is the two-move recipe from the derivation, wrapped as a function and run over three puzzles — with the never-negotiated substitution check printed after each solve.",
        code: "def solve_linear(a, b, c):\n    \"\"\"Solve a*x + b = c for x (a must not be 0).\"\"\"\n    return (c - b) / a\n\nproblems = [(4, 3, 23), (0.5, -7, 1), (2, 6, 10)]\nfor a, b, c in problems:\n    x = solve_linear(a, b, c)\n    print(f'{a:g}·x + ({b:g}) = {c:g}   ->   x = {x:g}')\n    print(f'   check by substitution: {a:g}·{x:g} + ({b:g}) = {a * x + b:g}')",
        output: "4·x + (3) = 23   ->   x = 5\n   check by substitution: 4·5 + (3) = 23\n0.5·x + (-7) = 1   ->   x = 16\n   check by substitution: 0.5·16 + (-7) = 1\n2·x + (6) = 10   ->   x = 2\n   check by substitution: 2·2 + (6) = 10",
        explanation: [
          "Each puzzle is the (a, b, c) of a·x + b = c: the coffee card, the halve-and-subtract one, and a plain two-stepper.",
          "The check line is the lesson's ritual, automated: substitute the answer back into the ORIGINAL claim and watch both sides meet.",
          "The second puzzle reads 0.5·x − 7 = 1, which is 'halve it, subtract seven' — the same machine as Example 2, confirming x = 16.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Training a model is, at its core, solving an equation: 'find the weights that make the training error as small as possible'. Linear regression does this literally — the famous normal equations are a system like the ones this lesson meets, solved by exactly these undo-moves industrialised (Gaussian elimination is the balance principle applied thousands of times in a fixed order).",
          "You will also solve equations constantly at the model's edges: what threshold makes predicted probability equal 0.5? What batch size makes two server bills equal? What sample size makes the confidence interval exactly ±3 points? Every one of these is a claim with a secret number in it, and every one yields to the same two questions: what was done to the secret, and how do I undo it in reverse?",
        ],
        usedBy: ["least-squares linear regression (normal equations)", "Gaussian elimination", "decision-threshold calibration"],
      },

      exercises: [
        {
          id: "b-03-e1",
          tier: "beginner",
          title: "One honest move",
          prompt:
            "A warehouse's delivery notes say: x + 9 items were scanned on Tuesday, and that matches the 16 items the system expected. (a) Write the equation. (b) Solve it with one balance move. (c) Check by substitution.",
          hint: "Remove the 9 from both pans; nothing else was done to x.",
          solution: {
            approach:
              "The claim is x + 9 = 16: only one thing was done to the secret (nine was added), so one undo-move finishes the puzzle.",
            steps: [
              { do: "Translate the claim.", math: "x + 9 = 16" },
              { do: "Remove 9 from both pans.", math: "x = 16 − 9 = 7" },
              { do: "Check by substitution.", math: "7 + 9 = 16 ✓" },
            ],
            answer: "x = 7 items were scanned on Tuesday; the check confirms 7 + 9 = 16.",
            check: {
              code: "x = 16 - 9\nprint(x, x + 9)",
              output: "7 16",
            },
          },
        },
        {
          id: "b-03-e2",
          tier: "intermediate",
          title: "Two moves, right order",
          prompt:
            "A courier's weekly pay is a 40 euro base plus 15 euro per completed drop-off; one week the pay was 160 euro. (a) Write the equation for the number of drop-offs d. (b) Solve it — name which move must come first and why. (c) Check by substitution.",
          hint: "The pay recipe multiplies d by 15 THEN adds 40. Undo in reverse: the +40 comes off first.",
          solution: {
            approach:
              "Write the claim 15·d + 40 = 160. Because the recipe's last step was adding 40, the first undo is subtracting 40; only then divide by 15. Finish with the substitution check.",
            steps: [
              { do: "Translate: 15 per drop-off times d, plus the 40 base, is 160.", math: "15·d + 40 = 160" },
              { do: "Undo the +40 first (shoes off before socks).", math: "15·d = 160 − 40 = 120" },
              { do: "Undo the ×15: divide both sides by 15.", math: "d = 120 ÷ 15 = 8" },
              { do: "Check by substitution.", math: "15 × 8 + 40 = 120 + 40 = 160 ✓" },
            ],
            answer: "The courier completed 8 drop-offs. Subtract 40 first because it was the recipe's LAST step; the check confirms the answer.",
            check: {
              code: "d = (160 - 40) / 15\nprint('d =', d)\nprint('check:', 15 * d + 40)",
              output: "d = 8.0\ncheck: 160.0",
            },
          },
        },
        {
          id: "b-03-e3",
          tier: "advanced",
          title: "Two puzzles, one receipt",
          prompt:
            "Two separate puzzles. (a) Three friends split a workshop bill: each pays n − 2 euro (a 2 euro discount each), and the organiser additionally chips in 4 euro from the team budget, so the group's total collection came to 19 euro. Solve for n and check. (b) A ride charged a 4 euro base plus 2.50 euro per kilometre and the meter showed 21.50 euro. Solve for the distance k and check.",
          hint: "(a) Write 3 × (n − 2) + 4 = 19: three payments plus the 4 the organiser chipped in. (b) 4 + 2.50·k = 21.50.",
          solution: {
            approach:
              "Both are the same two-undo pattern. For (a) first strip the +4 from outside the bracket, then divide by 3, then undo the −2 inside. For (b) remove the base fare first, then divide by the per-km rate. Both end with a substitution check.",
            steps: [
              { do: "(a) Translate the group claim.", math: "3 × (n − 2) + 4 = 19" },
              { do: "Undo the +4.", math: "3 × (n − 2) = 15" },
              { do: "Undo the ×3.", math: "n − 2 = 5" },
              { do: "Undo the −2.", math: "n = 7" },
              { do: "(a) Check.", math: "3 × (7 − 2) + 4 = 15 + 4 = 19 ✓" },
              { do: "(b) Translate the fare claim.", math: "4 + 2.50·k = 21.50" },
              { do: "Undo the +4, then the ×2.50.", math: "2.50·k = 17.50   →   k = 7" },
              { do: "(b) Check.", math: "4 + 2.50 × 7 = 4 + 17.50 = 21.50 ✓" },
            ],
            answer: "(a) n = 7 euro each; check 3 × (7 − 2) + 4 = 19. (b) k = 7 km; check 4 + 2.50 × 7 = 21.50. Three undo-moves for the first, two for the second — always reverse order.",
            check: {
              code: "n = 7\nprint('a:', 3 * (n - 2) + 4)\nk = 7\nprint('b:', 4 + 2.5 * k)",
              output: "a: 19\nb: 21.5",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-03-q1",
          prompt: "Solve x + 7 = 19.",
          options: ["12", "26", "x cannot be found", "√12"],
          correctIndex: 0,
          explanation:
            "Remove 7 from both pans: x = 19 − 7 = 12. Answering 26 ADDS the 7 — the classic reflex of moving a number without flipping its sign, which is really subtracting it from both sides.",
        },
        {
          id: "b-03-q2",
          prompt: "To solve 3x − 4 = 11, your FIRST move should be:",
          options: [
            "divide both sides by 3",
            "add 4 to both sides",
            "subtract 3 from both sides",
            "multiply both sides by 4",
          ],
          correctIndex: 1,
          explanation:
            "The recipe multiplied by 3 first and subtracted 4 LAST, so the −4 is the shoe that comes off first: add 4 to both sides, THEN divide by 3. Dividing first would drag the 4 along for the ride and wreck the balance.",
        },
        {
          id: "b-03-q3",
          prompt: "What does it mean to CHECK a solution?",
          options: [
            "Substitute it into the original equation and confirm both sides match",
            "Solve the equation a second time and compare answers",
            "Ask someone else whether it looks right",
            "Round it to a friendlier number",
          ],
          correctIndex: 0,
          explanation:
            "The check is the receipt: put the number back into the claim you started with. If both sides match, the answer is right regardless of how messy the middle steps were — and no other check is as cheap or as certain.",
        },
      ],

      misconceptions: [
        {
          myth: "When a number moves across the equals sign it keeps its sign.",
          why: "Teachers perform the move so fast that the invisible operation is never named.",
          reality: "'Move it across' is shorthand for subtracting it from both sides — that is where the sign flip comes from. Do the operation out loud once and the shortcut becomes safe forever.",
        },
        {
          myth: "You undo operations in the order they appear in the equation.",
          why: "We read left to right, so undoing left to right feels natural.",
          reality: "Undo in REVERSE order: whatever was done last is peeled off first. Socks before shoes, shoes off first. The order is the single most common source of wrong answers.",
        },
        {
          myth: "Checking the answer is optional busywork for slow students.",
          why: "It comes after the answer, so it feels like an epilogue.",
          reality: "The check is the only part that proves anything — it catches every sign slip and every mis-order in seconds. In this course every solved equation ends with one, usually run by Python.",
        },
      ],

      takeaways: [
        "An equation is a true claim with a secret number inside; solving is un-computing the recipe.",
        "The balance principle — same operation on both sides — is the only legal move you need.",
        "Undo in reverse order: whatever the recipe did last, you undo first.",
        "A solution is not finished until it has been substituted back and both sides have met.",
      ],
    },
    // =========================================================================
    // b-04 — INEQUALITIES
    // =========================================================================
    {
      slug: "b-04",
      title: "Inequalities: Honest Ranges Instead of Lies",
      minutes: 35,
      summary:
        "Most real questions have a whole range of acceptable answers, not one — budgets, tolerances, delivery windows. Inequalities describe ranges honestly, and have exactly one trap: the sign flip when you mirror the line.",
      objectives: [
        "Read 'at most', 'at least', 'under', 'up to' as mathematical ranges",
        "Solve inequalities with the same undo-moves as equations",
        "Apply the flip rule: multiplying or dividing by a negative reverses the sign",
        "Picture a solution as a shaded stretch of the number line, with open and closed ends",
      ],
      prerequisites: ["b-03"],

      analogy: {
        scene:
          "At the airline check-in desk hangs a sign: 'cabin bag up to 8 kilos'. The agent does not care whether your bag is 5.2 or 7.9 — both fly at the same price. But 8.1 and you are repacking in front of a queue. The rule is not one number; it is every weight on a stretch of the scale, with a wall at one end. Anyone who has queued at that desk already thinks in ranges: the acceptable weights form a zone, and the zone has an edge.",
        bridge:
          "Inequalities are how mathematics writes that sign: a whole stretch of acceptable numbers, with edges you can either touch (up to and including) or only approach (strictly under). Real constraints — budgets, deadlines, capacities — are almost always zones, not points.",
      },

      intuition: [
        "When someone asks 'how many seats can we afford?', there is rarely one answer. Twelve seats fit, eleven fit, so do three. The honest answer is a zone: everything up to some edge. An equation pins down a single number; an inequality names the zone. If you have ever said 'I can stay until about six' or 'the file must be under ten megabytes', you were already speaking in zones, and mathematics just gives that speech a compact spelling.",
        "Zones have edges, and edges come in two flavours: walls you may lean on, and lines you may not cross. 'Up to and including eight kilos' lets your bag weigh exactly eight — the edge itself is allowed. 'Strictly under ten megabytes' rejects a file of exactly ten. On the number line we mark the leaning-on kind with a filled dot and the off-limits kind with a hollow one, and shade everything allowed. Reading which kind of edge you have is half the skill; it usually hides in one word of the original sentence.",
        "Solving a zone-puzzle uses the exact same fairness moves you used for equations: remove the same thing from both sides, divide both sides by the same number, and the zone shifts or stretches but stays honest. There is exactly one new rule, and it is the trap everyone remembers dreading: if you multiply or divide both sides by a negative number, the direction of the inequality flips. Why it flips is not bureaucracy — it is a mirror. Walk left of zero far enough and your reflection walks right.",
        "Here is the picture, because once you have seen it the rule never needs memorising. Standing at 1, you are left of someone standing at 3. Now both of you step through the mirror at zero: you land at −1, they land at −3 — and suddenly you are RIGHT of them. Multiplying by minus one turned 'less than' into 'greater than' because it swapped the roles of left and right. The flip rule is that mirror, nothing more.",
      ],

      terminology: [
        {
          term: "Inequality",
          symbol: "<, >, ≤, ≥",
          plain: "A claim about a zone: one side is smaller or larger than the other (maybe allowing equality).",
          formal: "A statement that two expressions stand in an order relation, strict (<, >) or non-strict (≤, ≥).",
        },
        {
          term: "Solution set",
          plain: "Every number in the allowed zone — usually a whole stretch, not a point.",
          formal: "The set of all values of the unknown that make the inequality true.",
        },
        {
          term: "Strict inequality",
          symbol: "<, >",
          plain: "The edge is off-limits: 'strictly under 10' rejects exactly 10.",
          formal: "An order relation that excludes equality; drawn with an open circle.",
        },
        {
          term: "Non-strict inequality",
          symbol: "≤, ≥",
          plain: "The edge is allowed: 'up to and including 8' accepts exactly 8.",
          formal: "An order relation that includes equality; drawn with a closed circle.",
        },
        {
          term: "Flip rule",
          plain: "Multiply or divide both sides by a negative and the sign must turn around.",
          formal: "If a < b and k < 0, then a·k > b·k; the mirror through zero reverses order.",
        },
      ],

      visuals: [
        {
          kind: "figure",
          spec: {
            svg: numberline({
              min: -2,
              max: 10,
              marks: [
                { at: 3, label: "3 — open edge", color: "#0ea5e9" },
                { at: 7, label: "7 — closed edge", color: "#059669" },
              ],
              shade: { from: 3, to: 7 },
            }),
            caption:
              "The zone 3 < x ≤ 7: everything strictly right of 3 up to and including 7. At the 3 end the edge itself is excluded (strict <); at the 7 end it is included (≤).",
            alt: "A number line from minus two to ten with the stretch from three to seven shaded, an open mark at three and a closed mark at seven.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 40,
            yMin: 0,
            yMax: 1900,
            curves: [
              { expr: "45 * x", label: "revenue 45·q", color: "#059669" },
              { expr: "20 * x + 500", label: "cost 20·q + 500", color: "#dc2626" },
            ],
            points: [{ x: 20, y: 900, label: "break-even (20, 900)" }],
            caption:
              "Profit is positive exactly where the green revenue curve rides above the red cost curve: q > 20. A picture of an inequality: the answer is not the crossing point itself but the whole stretch beyond it.",
          },
        },
      ],

      derivation: {
        title: "Why the flip rule is true: a walk through the mirror",
        intro:
          "The sign flip is the one part of inequalities that feels arbitrary. It is not: it is what a mirror does to left and right, and you can watch it happen in three steps on the line you already own.",
        steps: [
          {
            do: "Take a concrete true claim: standing at 1, you are LEFT of the person at 3.",
            math: "1 < 3",
          },
          {
            do: "Multiply both sides by −1. On the line, multiplying by −1 bounces every point through zero to its mirror image.",
            math: "−1 × 1 = −1      −1 × 3 = −3",
          },
          {
            do: "Where did the pair land? −3 sits LEFT of −1 — the mirror swapped who is on the left.",
            math: "−3 < −1,  i.e.  −1 > −3",
          },
          {
            do: "So the mirrored version of the original claim reads with the sign turned around.",
            math: "if x < 3  then  −x > −3",
            why: "The mirror exchanges left and right, and 'less than' means 'to the left of'.",
          },
          {
            do: "Dividing by a negative is multiplying by a negative in disguise — so the same flip applies.",
            math: "if −2·x > 6  then  x < −3",
          },
        ],
        result:
          "Multiplying or dividing both sides by a negative mirrors the number line and swaps left for right — so the inequality sign must flip. Dividing by a positive never mirrors anything and never flips.",
      },

      examples: [
        {
          title: "Example 1 — The flip in the wild",
          problem:
            "A cooling system's reading satisfies −2·t + 9 > 3 (t is a temperature). Solve for t, then test one value inside and one outside your zone.",
          steps: [
            { do: "Undo the +9: remove 9 from both sides.", math: "−2·t > 3 − 9 = −6" },
            { do: "Undo the ×(−2): divide both sides by −2 — and the sign flips, because dividing by a negative mirrors the line.", math: "t < −6 ÷ (−2) = 3   →   t < 3" },
            { do: "Test inside: t = 2.9.", math: "−2 × 2.9 + 9 = −5.8 + 9 = 3.2 > 3 ✓" },
            { do: "Test outside: t = 3.1.", math: "−2 × 3.1 + 9 = −6.2 + 9 = 2.8, not > 3 ✗" },
          ],
          answer: "t < 3 — every temperature strictly below 3 satisfies the claim, and 3.1 fails it, exactly as the flip predicted.",
          check: {
            code: "for t in (2.9, 3.1):\n    print(f't = {t}: -2*t + 9 = {-2 * t + 9:.1f}  ->', -2 * t + 9 > 3)",
            output: "t = 2.9: -2*t + 9 = 3.2  -> True\nt = 3.1: -2*t + 9 = 2.8  -> False",
          },
        },
        {
          title: "Example 2 — A budget zone",
          problem:
            "A team can spend at most 200 euro on a workshop: the room costs 40 euro and each attendee's materials cost 12 euro. How many whole attendees fit the budget? Give the answer as an inequality and as a number.",
          steps: [
            { do: "Translate 'at most' as ≤: fixed plus 12 per attendee, no more than 200.", math: "40 + 12·n ≤ 200" },
            { do: "Remove 40 from both sides.", math: "12·n ≤ 160" },
            { do: "Divide both sides by 12 — positive, so no flip.", math: "n ≤ 160 ÷ 12 ≈ 13.3" },
            { do: "Attendees come whole: the allowed whole numbers are 0 through 13.", math: "n ≤ 13 whole attendees" },
            { do: "Check the edge: 13 people cost 196; 14 would cost 208.", math: "40 + 12 × 13 = 196 ≤ 200 ✓   40 + 12 × 14 = 208 > 200 ✗" },
          ],
          answer: "n ≤ 13⅓ as a zone, so at most 13 whole attendees fit, costing 196 euro — two euros under the wall.",
          check: {
            code: "budget, setup, per = 200, 40, 12\nfitting = [n for n in range(20) if setup + per * n <= budget]\nprint('whole numbers that fit:', fitting)\nprint('edge check:', setup + per * 13, 'and', setup + per * 14)",
            output: "whole numbers that fit: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]\nedge check: 196 and 208",
          },
        },
      ],

      programming: {
        intro:
          "Computers love zones: filtering a dataset is keeping the rows inside one. Here is the budget question from Example 2 as a program — enumerate the candidates, keep those satisfying the inequality, and then watch the flip rule confirm itself on real numbers.",
        code: "budget = 200\nsetup = 40\nper_seat = 12\n\nfitting = [n for n in range(20) if setup + per_seat * n <= budget]\nprint('seat counts that fit the budget:', fitting)\nprint('largest whole number of seats:', max(fitting))\n\nn = max(fitting)\nprint(f'{n} <= 13 is', n <= 13)\nprint(f'-{n} >= -13 is', -n >= -13)",
        output: "seat counts that fit the budget: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]\nlargest whole number of seats: 13\n13 <= 13 is True\n-13 >= -13 is True",
        explanation: [
          "The list comprehension IS the inequality: it keeps every candidate that satisfies the claim, which is what 'solution set' means, executed.",
          "The last two lines are the mirror from the derivation: 13 ≤ 13 is true, and multiplying both sides by −1 flips it to −13 ≥ −13 — still true, with the sign turned around.",
          "Filtering rows by a condition is the single most common data operation there is — this is its skeleton.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Machine learning is full of walls and zones. A support vector machine builds its whole decision on inequalities: the margin is the zone where y·(w·x + b) ≥ 1 must hold for training points — 'stay at least this far on the right side of the line'. Early stopping is an inequality in a loop: keep training while validation loss keeps improving, freeze the moment it does not.",
          "On the reporting side, every confidence statement is a zone. 'The A/B lift is between +1.2% and +4.8% (95% confidence)' tells you the acceptable range of truths consistent with your data — and the decision 'is the lower edge above zero?' is an inequality comparison, the exact check this lesson teaches. Production dashboards are the same idea wearing a lanyard: alert when error rate exceeds 2%, when latency exceeds 300 ms, when memory exceeds 80% of capacity.",
        ],
        usedBy: ["support vector machines (margin inequalities)", "A/B test confidence bounds", "early stopping and alert thresholds"],
      },

      exercises: [
        {
          id: "b-04-e1",
          tier: "beginner",
          title: "A gentle zone",
          prompt:
            "A lift's safety notice reads: 'load x plus 4 kilograms of trolley must stay under or at 11 kilograms' — write the inequality, solve it, and say which of the values 5, 7, 8 satisfy it. Is the edge value itself allowed?",
          hint: "'Under or at' is ≤ — the edge is included.",
          solution: {
            approach:
              "Translate the sentence into an inequality, undo the single addition, then test each candidate value by substitution. The phrase 'under or at' makes it non-strict, so the edge value itself is allowed.",
            steps: [
              { do: "Translate the notice.", math: "x + 4 ≤ 11" },
              { do: "Remove 4 from both sides.", math: "x ≤ 7" },
              { do: "Test the candidates.", math: "5 ≤ 7 ✓    7 ≤ 7 ✓ (the edge itself)    8 ≤ 7 ✗" },
              { do: "Confirm by substitution for the suspicious ones.", math: "7 + 4 = 11 ≤ 11 ✓    8 + 4 = 12 > 11 ✗" },
            ],
            answer: "x ≤ 7; of the candidates 5 and 7 satisfy it and 8 does not. The edge value 7 IS allowed because the claim was non-strict (≤).",
            check: {
              code: "print([x for x in (5, 7, 8) if x + 4 <= 11])",
              output: "[5, 7]",
            },
          },
        },
        {
          id: "b-04-e2",
          tier: "intermediate",
          title: "The flip, twice-checked",
          prompt:
            "A simulation's memory use obeys −4·g ≥ 24, where g is a growth factor setting. (a) Solve for g. (b) Test g = −7 and g = −5 in the ORIGINAL inequality. (c) Explain, using the mirror picture, why the sign had to flip.",
          hint: "Divide both sides by −4 and remember what a mirror does to left and right.",
          solution: {
            approach:
              "Undo the multiplication by dividing by −4 — a negative divisor, so the inequality direction flips. Then trust nothing: substitute one value on each side of the claimed edge into the original claim.",
            steps: [
              { do: "Start from the claim.", math: "−4·g ≥ 24" },
              { do: "Divide both sides by −4; mirror through zero flips the sign.", math: "g ≤ 24 ÷ (−4) = −6   →   g ≤ −6" },
              { do: "Test inside the zone: g = −7.", math: "−4 × (−7) = 28 ≥ 24 ✓" },
              { do: "Test outside: g = −5.", math: "−4 × (−5) = 20, not ≥ 24 ✗" },
              { do: "The mirror, in words: multiplying by −4 maps both sides through zero; −6 sits right of −24's mirror image, so '≥' between the originals becomes '≤' between the images.", math: "g ≤ −6  matches  −4·g ≥ 24" },
            ],
            answer: "g ≤ −6; the test values confirm it (−7 works, −5 fails). The flip is the mirror through zero swapping left and right.",
            check: {
              code: "print(-4 * -7 >= 24, -4 * -5 >= 24)",
              output: "True False",
            },
          },
        },
        {
          id: "b-04-e3",
          tier: "advanced",
          title: "The experiment budget",
          prompt:
            "A research pipeline keeps a 3 GB baseline of stored data, and each experiment adds 0.8 GB. The storage quota is 30 GB. (a) Write the inequality for the number of experiments n that fit. (b) Solve it exactly. (c) How many WHOLE experiments fit? (d) Verify the edge: show the numbers for your answer and for one more experiment.",
          hint: "Whole experiments means rounding DOWN — a half-run experiment still stores nothing less than its full 0.8 GB.",
          solution: {
            approach:
              "Translate the quota into 'baseline plus per-experiment storage at most 30', solve with one undo-move, then round down because experiments are indivisible. Finish by checking both edges numerically.",
            steps: [
              { do: "Translate the quota.", math: "3 + 0.8·n ≤ 30" },
              { do: "Remove the 3 from both sides.", math: "0.8·n ≤ 27" },
              { do: "Divide by 0.8 (positive — no flip).", math: "n ≤ 27 ÷ 0.8 = 33.75" },
              { do: "Whole experiments only: round down.", math: "n = 33" },
              { do: "Check both edges.", math: "3 + 0.8 × 33 = 29.4 ≤ 30 ✓    3 + 0.8 × 34 = 30.2 > 30 ✗" },
            ],
            answer: "The zone is n ≤ 33.75, so 33 whole experiments fit, using 29.4 GB of the 30 GB quota; a 34th would overrun it.",
            check: {
              code: "n = int(27 / 0.8)\nprint('whole experiments:', n)\nprint('storage at n:', round(3 + 0.8 * n, 1), ' at n+1:', round(3 + 0.8 * (n + 1), 1))",
              output: "whole experiments: 33\nstorage at n: 29.4  at n+1: 30.2",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-04-q1",
          prompt: "Solve x − 2 < 5.",
          options: ["x < 7", "x < 3", "x > 7", "x ≤ 7"],
          correctIndex: 0,
          explanation:
            "Add 2 to both sides: x < 7. No negative was involved, so no flip. Choosing x ≤ 7 quietly widens the zone to include the edge — but the claim was strict.",
        },
        {
          id: "b-04-q2",
          prompt: "Solve −2x < 8.",
          options: ["x < −4", "x > −4", "x < 4", "x > 4"],
          correctIndex: 1,
          explanation:
            "Divide both sides by −2: the mirror flips the sign, so x > −4. Test x = 0: −2 × 0 = 0 < 8 ✓ — and 0 is indeed greater than −4, confirming the flip.",
        },
        {
          id: "b-04-q3",
          prompt: "An equation usually has one solution; an inequality usually has:",
          options: [
            "also exactly one solution",
            "a whole range (a zone) of solutions",
            "no solutions ever",
            "two solutions, one on each side of zero",
          ],
          correctIndex: 1,
          explanation:
            "Inequalities describe zones: every number on a shaded stretch of the line satisfies the claim. That is why they are the honest tool for budgets, quotas and tolerances.",
        },
      ],

      misconceptions: [
        {
          myth: "Solving −2x > 6 gives x > −3 — just divide and carry on.",
          why: "Division feels like a harmless move; the sign has never bit you when dividing by positives.",
          reality: "Dividing by a negative mirrors the line: x < −3. If your teacher only ever said 'flip the sign when you see a minus', the mirror picture from this lesson is the cure — you can now derive the rule instead of remembering it.",
        },
        {
          myth: "x > 3 means 3 is basically a solution — it's the edge.",
          why: "On a picture, the edge sits right next to the shaded zone, and 'basically' feels true.",
          reality: "In a STRICT inequality the edge is excluded: 3.0001 is in, 3 is out. 'At least 3' (≥) would include it. One word of the original sentence decides — read it twice.",
        },
        {
          myth: "Inequalities are sloppy versions of equations.",
          why: "They give a whole range instead of one crisp number, which feels less precise.",
          reality: "They answer a different question — and often the more honest one. 'Exactly 33 experiments fit' would be a lie; 'at most 33 fit' is the truth. Zones are precision about uncertainty, not the absence of it.",
        },
      ],

      takeaways: [
        "Real constraints are zones, not points: inequalities are how mathematics spells them.",
        "Solve them exactly like equations — same undo-moves, same balance fairness.",
        "One new rule: multiplying or dividing by a negative mirrors the line and flips the sign.",
        "Read the edge carefully: ≤ includes it, < excludes it — one word decides.",
      ],
    },
    // =========================================================================
    // b-05 — LINEAR EQUATIONS
    // =========================================================================
    {
      slug: "b-05",
      title: "Linear Equations: The Straight Truth",
      minutes: 35,
      summary:
        "y = m·x + b is the most important formula in data science: a starting value plus a constant rate. This lesson names every piece, builds the line from two points, and finds where two lines cross — the break-even question.",
      objectives: [
        "Read y = m·x + b as 'start at b, gain m per step' — with units",
        "Compute slope from two points and build the line's equation from it",
        "Explain why parallel lines never meet (same slope) and what 'no solution' means",
        "Solve two-line systems by setting them equal — supply vs demand, cost vs revenue",
      ],
      prerequisites: ["b-03", "b-04"],

      analogy: {
        scene:
          "A taxi pulls away from the kerb with the meter already reading 4.50 — the flag-fall, charged the instant you sit down. From there it ticks up in identical little jumps: 1.80 per kilometre, every kilometre, whether you are heading to the airport or around the corner. Ten minutes into the ride you could close your eyes and predict the meter exactly, because it never hurries, never rests, never changes its mind. The meter is a machine with two numbers in it: where it started, and how fast it climbs.",
        bridge:
          "That is a linear equation: a starting value plus a constant, unchanging rate. This lesson is about seeing those two numbers everywhere — bills, growth, download speeds — and learning to read them off data, or to pin them down from just two observations.",
      },

      intuition: [
        "Nature is full of steady climbing: the meter adds the same amount every kilometre, the subscription adds the same amount every month, the faucet fills the tank by the same amount every minute. Mathematics calls any such story linear, and writes it with exactly two numbers. One number says where the story starts — what is already true at zero kilometres, zero months, zero minutes. The other says how much is added per single step. Start plus rate per step: that is the whole formula, and once you can say it in those words you can read any straight-line equation ever printed.",
        "The rate has a direction as well as a size. A meter that climbs 1.80 per kilometre and a phone plan that falls 0.30 per minute past your quota are the same kind of object, one rising and one sinking. If the rate is bigger, the line is steeper; if it is zero, the story never moves — a flat line is still a line, the tale of a value that refuses to change. And the rate always wears units: euros per kilometre, listeners per month, degrees per hour. Saying the units out loud is how you know you have understood the story rather than memorised its costume.",
        "Two straight-line stories can be set against each other, and where they cross is where they momentarily agree. Cost climbs from a big start with a small rate; revenue starts at zero but climbs faster. Early on, cost is ahead. Later, revenue wins. Exactly one quantity exists where the two meters read the same — and that quantity is the famous break-even point, the answer to 'how many do we need to sell to stop losing money?'. Finding it is not a new skill: set the two stories equal and solve with the two undo-moves you already own.",
        "One more gift of straight lines: two observations are enough to rebuild the entire story. If you know the meter read 190 after 2 kilometres and 550 after 6, you can deduce the flag-fall and the per-kilometre rate exactly — no third observation needed, because a straight line has only those two numbers in it. This is why linear models are the first tool data people reach for: they are the cheapest honest description of steady change, and two honest points pin them down.",
      ],

      terminology: [
        {
          term: "Slope",
          symbol: "m",
          plain: "The constant rate: how much the value changes for each single step of the input.",
          formal: "The change in y divided by the change in x between any two points on the line: m = (y₂ − y₁)/(x₂ − x₁).",
        },
        {
          term: "Intercept",
          symbol: "b",
          plain: "The starting value — where the story begins when nothing has happened yet.",
          formal: "The y-intercept: the value of y when x = 0, i.e. the point (0, b) on the line.",
        },
        {
          term: "Linear equation",
          symbol: "y = m·x + b",
          plain: "The meter formula: start at b, gain m per step — the recipe of every constant-rate story.",
          formal: "An equation whose graph is a straight line; the highest power of the variable is 1.",
        },
        {
          term: "Parallel lines",
          plain: "Lines with the same rate but different starts — they never meet.",
          formal: "Two lines with equal slopes and unequal intercepts; their equations have no common solution.",
        },
        {
          term: "System of equations",
          plain: "Two (or more) claims that must hold at once — the crossing point, if it exists.",
          formal: "A set of equations solved simultaneously; for two lines, the intersection point or a verdict of parallel.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "linear-system",
          title: "Two meters, one crossing point — slide the rates and starts",
        },
        {
          kind: "graph",
          spec: {
            xMin: -5,
            xMax: 5,
            yMin: -6,
            yMax: 6,
            curves: [
              { expr: "m * x + b", label: "y = m·x + b", color: "#7c3aed" },
              { expr: "m * x + b + 3", label: "same slope, start +3", color: "#0ea5e9", dashed: true },
            ],
            params: [
              { name: "m", label: "m (slope / rate)", min: -3, max: 3, step: 0.25, initial: 1.5 },
              { name: "b", label: "b (intercept / start)", min: -4, max: 4, step: 0.5, initial: 1 },
            ],
            caption:
              "Both lines share the slider m — change it and they tilt together, always staying parallel. Only the start differs, by exactly 3. Parallel lines are the same rate with different starting points; they never cross.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -1,
              xMax: 5,
              yMin: -2,
              yMax: 8,
              segments: [
                { x1: 0, y1: -1, x2: 4, y2: 7, label: "y = 2x − 1", color: "#7c3aed" },
                { x1: 1, y1: 1, x2: 3, y2: 1, label: "run 2", color: "#0ea5e9" },
                { x1: 3, y1: 1, x2: 3, y2: 5, label: "rise 4", color: "#059669" },
              ],
              points: [
                { x: 0, y: -1, label: "b = −1", color: "#dc2626" },
                { x: 1, y: 1, label: "(1, 1)" },
                { x: 3, y: 5, label: "(3, 5)" },
              ],
            }),
            caption:
              "The slope triangle of y = 2x − 1: from (1, 1) run 2 steps right, then rise 4 — slope = 4 ÷ 2 = 2, exactly the m in the formula. The red point at (0, −1) is the starting value b.",
            alt: "A coordinate plane showing the line y equals 2x minus 1 with a slope triangle between the points one-one and three-five, and the intercept at zero minus one.",
          },
        },
      ],

      derivation: {
        title: "Two points build the line: from data to y = m·x + b",
        intro:
          "You will constantly be handed two observations — two meter readings, two months of sales — and asked for the whole story. Here is the honest construction, one move at a time.",
        steps: [
          {
            do: "Start with two honest measurements: at x₁ the value was y₁, later at x₂ it was y₂.",
            math: "points (x₁, y₁)  and  (x₂, y₂),  x₂ ≠ x₁",
          },
          {
            do: "A straight line changes at one constant rate — that is what 'straight' means.",
            math: "rate = climb ÷ run",
          },
          {
            do: "Measure the climb and the run between your two points.",
            math: "climb = y₂ − y₁      run = x₂ − x₁",
          },
          {
            do: "That constant rate is the slope; give it its name.",
            math: "m = (y₂ − y₁) ÷ (x₂ − x₁)",
          },
          {
            do: "Take any other point (x, y) on the same line. Its slope measured from the first point must be the same m — same line, same rate.",
            math: "(y − y₁) ÷ (x − x₁) = m",
          },
          {
            do: "Multiply both sides by (x − x₁) — the balance move you already own.",
            math: "y − y₁ = m·(x − x₁)",
          },
          {
            do: "Solve for y and collect the constants: the leftover is the starting value.",
            math: "y = m·x + (y₁ − m·x₁)      so  b = y₁ − m·x₁",
          },
        ],
        result:
          "m = (y₂ − y₁)/(x₂ − x₁) and y = m·x + b with b = y₁ − m·x₁. Two points fix one line, completely — the whole story from two observations.",
      },

      examples: [
        {
          title: "Example 1 — Two meter readings, one story",
          problem:
            "A data-transfer service charged 190 euro for 2 TB of traffic and 550 euro for 6 TB. Assuming a linear pricing model, find the per-TB rate and the base fee, then predict the bill for 10 TB.",
          steps: [
            { do: "Compute the slope from the two points (2, 190) and (6, 550).", math: "m = (550 − 190) ÷ (6 − 2) = 360 ÷ 4 = 90 euro per TB" },
            { do: "Recover the intercept from either point.", math: "b = 190 − 90 × 2 = 10 euro base fee" },
            { do: "Write the story.", math: "cost = 90·x + 10" },
            { do: "Predict at 10 TB.", math: "cost = 90 × 10 + 10 = 910 euro" },
            { do: "Sanity check with the other point: at 6 TB the formula gives 550 ✓.", math: "90 × 6 + 10 = 550 ✓" },
          ],
          answer: "Rate 90 euro per TB, base fee 10 euro; 10 TB should cost 910 euro. Two readings rebuilt the entire price list.",
          check: {
            code: "m = (550 - 190) / (6 - 2)\nb = 190 - m * 2\nprint(f'm = {m:g}, b = {b:g}')\nfor x in (6, 10):\n    print(f'{x} TB -> {m * x + b:g} euro')",
            output: "m = 90, b = 10\n6 TB -> 550 euro\n10 TB -> 910 euro",
          },
        },
        {
          title: "Example 2 — Where cost meets revenue",
          problem:
            "A workshop costs 500 euro to set up plus 20 euro per attendee, and each attendee pays a 45 euro ticket. How many attendees make the event break even — cost exactly equal to revenue?",
          steps: [
            { do: "Write both stories.", math: "cost = 500 + 20·q      revenue = 45·q" },
            { do: "Break-even means the two meters read the same: set them equal.", math: "500 + 20·q = 45·q" },
            { do: "Undo-moves: subtract 20·q from both sides.", math: "500 = 25·q" },
            { do: "Divide by 25.", math: "q = 20" },
            { do: "Check both sides at q = 20.", math: "cost = 500 + 400 = 900   revenue = 45 × 20 = 900 ✓" },
          ],
          answer: "20 attendees break even (900 euro both ways). Fewer than 20 loses money; more than 20 — the inequality from b-04 — makes profit.",
          check: {
            code: "q = 500 / (45 - 20)\nprint('break-even q =', q)\nprint('cost:', 500 + 20 * q, ' revenue:', 45 * q)",
            output: "break-even q = 20.0\ncost: 900.0  revenue: 900.0",
          },
        },
      ],

      programming: {
        intro:
          "Two little functions — one that builds a line from two points, one that finds where two lines cross — and the two examples of this lesson run themselves, checks included. This is the exact skeleton of a break-even calculator, and Workshop B will grow from it.",
        code: "def line_through(x1, y1, x2, y2):\n    m = (y2 - y1) / (x2 - x1)\n    b = y1 - m * x1\n    return m, b\n\ndef intersect(m1, b1, m2, b2):\n    x = (b2 - b1) / (m1 - m2)\n    y = m1 * x + b1\n    return x, y\n\nm, b = line_through(2, 190, 6, 550)\nprint(f'cost line: y = {m:g}x + {b:g}')\nfor tb in (0, 4, 10):\n    print(f'  at {tb} TB -> {m * tb + b:g} euros')\nx, y = intersect(45, 0, 20, 500)\nprint(f'break-even where revenue meets cost: x = {x:g}, y = {y:g}')",
        output: "cost line: y = 90x + 10\n  at 0 TB -> 10 euros\n  at 4 TB -> 370 euros\n  at 10 TB -> 910 euros\nbreak-even where revenue meets cost: x = 20, y = 900",
        explanation: [
          "`line_through` is the derivation, executed: slope from the two points, then the intercept from either one.",
          "`intersect` sets the two meters equal and solves — subtracting the b's and dividing by the difference of slopes; equal slopes would divide by zero, which is Python's way of saying 'parallel: no crossing point'.",
          "The revenue line has intercept 0 (no sales, no money) — a nice example of the starting value telling a story by itself.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Linear regression is this lesson, industrialised. Given a cloud of points — house sizes against prices, ad spend against clicks — it finds the one straight line that misses them least badly, and reports it as exactly the two numbers you now know: a slope ('price rises 1,402 euro per square metre') and an intercept ('the baseline the market starts from'). When a stakeholder asks what the model learned, the honest first answer is those two numbers, spoken with their units.",
          "Straight lines are also the standard of comparison everything else is measured against. Before any fancy model earns its keep, data people fit a line: month-over-month growth as a rate, error reduction per epoch, requests per server. Learning-rate schedules in neural network training are often literally linear — start high, decay by a fixed amount per step. And the idea that two parameters completely determine a line is why simple models are auditable: a regulator can hold two numbers in their head.",
        ],
        usedBy: ["linear regression (slope + intercept IS the model)", "baseline trend models", "linear learning-rate schedules"],
      },

      exercises: [
        {
          id: "b-05-e1",
          tier: "beginner",
          title: "Reading the meter formula",
          prompt:
            "A storage service's bill follows the formula C = 40 + 25·q, where q is the number of stored terabytes. (a) Compute the bill at q = 6. (b) What does the 25 mean, in everyday words, with units? (c) What does the 40 mean? (d) What does the bill become if q doubles from 6 to 12 — and which part of the formula changed, which did not?",
          hint: "The formula is a meter: 40 is the flag-fall, 25 is the per-terabyte tick.",
          solution: {
            approach:
              "Read each piece of the formula as part of the story, compute by substitution, and observe what happens to each piece when the quantity doubles.",
            steps: [
              { do: "Substitute q = 6.", math: "C = 40 + 25 × 6 = 40 + 150 = 190" },
              { do: "The 25 is the rate: 25 euro per extra terabyte stored.", math: "slope = 25 euro per TB" },
              { do: "The 40 is the starting value: the bill before anything is stored at all.", math: "intercept = 40 euro" },
              { do: "Double the quantity to 12.", math: "C = 40 + 25 × 12 = 340" },
              { do: "What changed: the per-terabyte part doubled (150 → 300); the 40 did not move — the base fee is paid once.", math: "340 − 190 = 150 = the 6 extra terabytes' worth" },
            ],
            answer: "At 6 TB the bill is 190 euro; the 25 is the per-terabyte rate, the 40 the base fee. Doubling storage to 12 TB gives 340 euro: the rate-driven part doubled, the 40 never moved.",
            check: {
              code: "print('at 6:', 40 + 25 * 6)\nprint('at 12:', 40 + 25 * 12)",
              output: "at 6: 190\nat 12: 340",
            },
          },
        },
        {
          id: "b-05-e2",
          tier: "intermediate",
          title: "Two observations, whole story",
          prompt:
            "A podcast's sponsor revenue was 55 euro in month 1 and 135 euro in month 5. (a) Assuming a linear model, compute the monthly growth rate. (b) Find the starting value (month 0). (c) Write the model. (d) Predict month 9's revenue. (e) Check the model against BOTH given months.",
          hint: "Slope between (1, 55) and (5, 135); then recover the intercept from either point.",
          solution: {
            approach:
              "Compute the slope from the two monthly observations, use either point to recover the intercept, assemble the model, and verify it reproduces both original observations before trusting the prediction.",
            steps: [
              { do: "Slope from (1, 55) and (5, 135).", math: "m = (135 − 55) ÷ (5 − 1) = 80 ÷ 4 = 20 euro per month" },
              { do: "Intercept from month 1.", math: "b = 55 − 20 × 1 = 35 euro" },
              { do: "The model.", math: "revenue = 20·x + 35   (x = months since launch)" },
              { do: "Predict month 9.", math: "20 × 9 + 35 = 215 euro" },
              { do: "Check both given months.", math: "20 × 1 + 35 = 55 ✓    20 × 5 + 35 = 135 ✓" },
            ],
            answer: "Growth 20 euro per month, starting value 35 euro: revenue = 20·x + 35. Month 9 predicts 215 euro, and the model reproduces both observations exactly.",
            check: {
              code: "m = (135 - 55) / (5 - 1)\nb = 55 - m * 1\nprint(f'm = {m:g}, b = {b:g}, month 9: {m * 9 + b:g}')\nprint('check:', m * 1 + b, m * 5 + b)",
              output: "m = 20, b = 35, month 9: 215\ncheck: 55.0 135.0",
            },
          },
        },
        {
          id: "b-05-e3",
          tier: "advanced",
          title: "Two plans, one crossing point",
          prompt:
            "A studio can edit on plan A: 120 euro per month plus 15 euro per finished video; or plan B: 60 euro per month plus 25 euro per video. (a) Find the monthly video count at which both plans cost the same. (b) Which plan is cheaper BELOW that count? (c) Which is cheaper ABOVE it? (d) Verify at 3 videos and at 10 videos.",
          hint: "Set 120 + 15·v = 60 + 25·v. For (b) and (c), remember which plan has the lower start and which has the lower rate.",
          solution: {
            approach:
              "Write both cost stories, set them equal, and solve with the usual undo-moves. Then compare the two plans at one small and one large quantity — the plan with the lower start wins early, the plan with the lower rate wins late.",
            steps: [
              { do: "Both stories.", math: "A = 120 + 15·v      B = 60 + 25·v" },
              { do: "Set them equal and solve.", math: "120 + 15·v = 60 + 25·v   →   60 = 10·v   →   v = 6" },
              { do: "At v = 6 both cost the same.", math: "A = 120 + 90 = 210 = B ✓" },
              { do: "Below 6 videos, the LOWER START wins: plan B.", math: "at v = 3:  A = 165   B = 135   → B cheaper ✓" },
              { do: "Above 6 videos, the LOWER RATE wins: plan A.", math: "at v = 10:  A = 270   B = 310   → A cheaper ✓" },
            ],
            answer: "The plans cost the same at 6 videos per month (210 euro). Below 6, plan B's smaller base wins; above 6, plan A's smaller rate wins. The crossing point is where the story changes protagonist.",
            check: {
              code: "for v in (3, 6, 10):\n    print(v, 'plan A:', 120 + 15 * v, ' plan B:', 60 + 25 * v)",
              output: "3 plan A: 165  plan B: 135\n6 plan A: 210  plan B: 210\n10 plan A: 270  plan B: 310",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-05-q1",
          prompt: "In the model P = 300 + 15·h (h = tutoring hours), the number 15 is:",
          options: [
            "the pay before any tutoring happens",
            "the extra pay each additional hour brings",
            "the number of hours worked",
            "15 percent of the pay",
          ],
          correctIndex: 1,
          explanation:
            "The coefficient of the input is the rate — every extra hour adds 15 euro. The 300 is the starting value (the intercept). Rates always come with units: here, euro per hour.",
        },
        {
          id: "b-05-q2",
          prompt: "A line passes through (1, 30) and (3, 90). Its slope is:",
          options: ["60", "30", "120", "−30"],
          correctIndex: 1,
          explanation:
            "Slope = (90 − 30) ÷ (3 − 1) = 60 ÷ 2 = 30. Answering 60 stops at the climb and forgets the run; slope is a rate — climb PER step — not a climb alone.",
        },
        {
          id: "b-05-q3",
          prompt: "Two lines have the same slope but different intercepts. How many solutions does their system have?",
          options: ["exactly one", "none — the lines are parallel", "infinitely many", "two"],
          correctIndex: 1,
          explanation:
            "Same rate, different starts: they climb in lockstep forever and never agree — the 'no solution' case. Identical lines (same slope AND same intercept) would give infinitely many; different slopes give exactly one crossing.",
        },
      ],

      misconceptions: [
        {
          myth: "Slope is 'the number in front of x' — a piece of notation.",
          why: "Symbol-pushing gets you through the exam question without ever needing the meaning.",
          reality: "Slope is a rate with units: euro per terabyte, listeners per month, degrees per hour. If you can't say the units, you haven't read the line yet — you have only parsed it.",
        },
        {
          myth: "The b in y = m·x + b is where the line crosses the horizontal axis.",
          why: "'Intercept' gets used for both crossings and nobody slows down to say which.",
          reality: "b is where x = 0 — the STARTING value, on the vertical axis. The horizontal crossing (where y = 0) is a different number, and usually needs a small solve to find.",
        },
        {
          myth: "Any two lines must cross somewhere, eventually.",
          why: "On the small window of a page or screen, everything that isn't obviously parallel looks like it will meet.",
          reality: "Same slope, different intercept: never. They climb at the same rate forever, keeping a constant distance. In systems of equations this is the honest 'no solution' verdict — and it happens in real data (two servers priced to never match).",
        },
      ],

      takeaways: [
        "A linear equation is a starting value plus a constant rate: b is where the story begins, m is what each step adds.",
        "Two points rebuild the whole line: m = (y₂ − y₁)/(x₂ − x₁), then b = y₁ − m·x₁.",
        "Break-even (and every 'when do these two stories agree?') is one equation: set them equal, undo twice.",
        "Same slope means parallel — never meeting, no solution; different slopes meet exactly once.",
      ],
    },
    // =========================================================================
    // b-06 — QUADRATIC EQUATIONS
    // =========================================================================
    {
      slug: "b-06",
      title: "Quadratic Equations: Where Curves Cross Zero",
      minutes: 40,
      summary:
        "Let the input multiply itself and straight lines bend into parabolas — the shape of anything thrown, and of every squared-error loss. This lesson finds where curves cross zero, by factoring when we are lucky and by the quadratic formula, derived once, kindly, in full.",
      objectives: [
        "Recognise a quadratic and sketch its parabola: cup or cap, vertex, two ends rising/falling",
        "Find roots by factoring when the numbers are kind (x² − 5x + 6)",
        "Use the quadratic formula and its discriminant to know how many roots exist",
        "Follow completing the square — the derivation of the formula, move by move",
      ],
      prerequisites: ["b-05"],

      analogy: {
        scene:
          "A park fountain throws a single jet of water upward. It leaves the nozzle fast, slows, hangs for an instant at the top, and falls — the same quiet arc every time, whether you watch at dawn or noon. Stand at the fountain long enough and you notice the two questions everyone asks: how high does it reach, and where does it land? The arc always answers both, and the landing spots are where the water crosses the rim of the basin — the height of the water is nothing, right there, twice: rising past it and falling back through it.",
        bridge:
          "Whenever a quantity multiplies itself — height thrown against gravity, error squared to punish big misses — the story bends into that fountain arc. The two landing spots are the roots: the two places where the curve passes through zero. Finding them is this lesson.",
      },

      intuition: [
        "Squaring is a fierce operation. Between 2 and 3 the numbers are close, but between 2² and 3² there is a whole gulf — squaring stretches big numbers apart and squeezes small ones toward zero. So the moment a formula contains a quantity multiplied by itself, its graph stops being a straight line and bends: one end sweeps up, the other end sweeps up too (or both sweep down), with a single turning point in the middle. That shape — the fountain arc — is called a parabola, and it appears the instant anyone squares anything.",
        "The two most-asked questions about an arc are the fountain visitor's questions: where is the top, and where does it cross zero? The crossing points are the roots, and they are the answers to very practical asks: at which prices does profit equal zero, at which speeds does the drone touch the ground, at which settings does the model's error vanish. A quadratic equation is precisely that question: set the squared story equal to zero and hunt for its crossings.",
        "When the numbers are kind, hunting is easy: you look for two numbers that multiply to the last term and add to the middle one. x² − 5x + 6 has roots 2 and 3 because 2 × 3 = 6 and 2 + 3 = 5 — meaning the curve passes through zero exactly at 2 and at 3. Factoring is this search. It is a party trick when it works; nobody should have to rely on luck.",
        "So this lesson does what school often skipped: it derives the formula that always works, by a method called completing the square, and it does so in eight small honest moves with no leaps. The reward is double. You get a tool that factors every quadratic ever — and you get to see that even the most feared formula in school mathematics is just a line of algebra you could have built yourself. The small number under the square root sign even tells you in advance how many crossings exist: two, one (a kiss), or none (the fountain overshoots the basin entirely).",
      ],

      terminology: [
        {
          term: "Quadratic",
          symbol: "a·x² + b·x + c",
          plain: "A recipe whose fiercest ingredient is the input multiplied by itself once.",
          formal: "A polynomial of degree 2; its graph is a parabola.",
        },
        {
          term: "Parabola",
          plain: "The fountain arc: one turning point, both ends sweeping the same way.",
          formal: "The graph of a quadratic; a symmetric curve with a single vertex.",
        },
        {
          term: "Root",
          symbol: "x where a·x² + b·x + c = 0",
          plain: "A landing spot: an input where the curve passes through zero.",
          formal: "A value of x for which the quadratic equals zero; also called a zero.",
        },
        {
          term: "Factoring",
          symbol: "x² − 5x + 6 = (x − 2)(x − 3)",
          plain: "Rewriting the recipe as a product of two brackets whose roots you can read off.",
          formal: "Expressing the quadratic as a product of linear factors; each factor's zero is a root.",
        },
        {
          term: "Discriminant",
          symbol: "D = b² − 4·a·c",
          plain: "The fortune-teller under the square root sign: positive means two crossings, zero means one, negative means none.",
          formal: "The quantity whose sign determines the number of real roots of a·x² + b·x + c = 0.",
        },
        {
          term: "Vertex",
          plain: "The top of the fountain: the turning point of the arc.",
          formal: "The extreme point of the parabola, at x = −b ÷ (2a); a minimum if a > 0, a maximum if a < 0.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -1,
            xMax: 5,
            yMin: -4,
            yMax: 8,
            curves: [{ expr: "a * x**2 + b * x + c", label: "a·x² + b·x + c", color: "#7c3aed" }],
            params: [
              { name: "a", label: "a (curvature: cup or cap)", min: -2, max: 2, step: 0.25, initial: 1 },
              { name: "b", label: "b (tilt)", min: -8, max: 8, step: 0.5, initial: -4 },
              { name: "c", label: "c (height)", min: -8, max: 8, step: 0.5, initial: 3 },
            ],
            points: [
              { x: 1, y: 0, label: "root (start values)" },
              { x: 3, y: 0, label: "root (start values)" },
            ],
            caption:
              "Start values x² − 4x + 3 cross zero at x = 1 and x = 3 (marked). Slide a through zero and watch the cup flip into a cap; slide c and watch the crossings appear, merge, or vanish — that is the discriminant talking.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "x² + p·x + q = 0",
              "move q:  x² + p·x = −q",
              "add (p/2)² to BOTH sides",
              "(x + p/2)² = (p/2)² − q",
              "x = −p/2 ± √((p/2)² − q)",
            ]),
            caption:
              "Completing the square as a pipeline: relocate the loose number, patch the left side into a perfect square, then take square roots — both signs. Eight moves, no leaps; the full derivation is below.",
            alt: "A flow diagram of completing the square from x squared plus p x plus q equals zero to the root formula.",
          },
        },
      ],

      derivation: {
        title: "Completing the square, once, kindly — the quadratic formula earned",
        intro:
          "The formula is not a gift from the sky; it is eight honest moves applied to any quadratic whose leading number is 1. Watch every step land, because afterwards you never have to take it on authority again.",
        steps: [
          {
            do: "Start with the friendliest dress of the general quadratic (leading number 1 — for a·x² + b·x + c, divide everything by a first).",
            math: "x² + p·x + q = 0",
          },
          {
            do: "Move the loose number to the right, as you have done since b-03.",
            math: "x² + p·x = −q",
          },
          {
            do: "Ask what perfect square starts like the left side. Squaring (x + d) gives x² + 2d·x + d² — for the middle term to be p·x we need d = p/2.",
            math: "(x + p/2)² = x² + p·x + (p/2)²",
            why: "A perfect square always ends with the square of its own half-middle-term.",
          },
          {
            do: "Our left side is missing that last patch, (p/2)². Add it — and to keep the balance, add the same to the right.",
            math: "x² + p·x + (p/2)² = (p/2)² − q",
          },
          {
            do: "The left side is now exactly the perfect square from the previous step.",
            math: "(x + p/2)² = (p/2)² − q",
          },
          {
            do: "Take square roots — and remember BOTH signs, because 3² = 9 and (−3)² = 9: two numbers square to the same thing.",
            math: "x + p/2 = ±√((p/2)² − q)",
            why: "Square-rooting an equation always forks into two cases.",
          },
          {
            do: "Move p/2 across — one balance move.",
            math: "x = −p/2 ± √((p/2)² − q)",
          },
          {
            do: "Fold the two halves over a common denominator to reach the famous form (multiply the square root by 2 = √4 inside).",
            math: "x = (−p ± √(p² − 4·q)) ÷ 2",
          },
        ],
        result:
          "x = (−p ± √(p² − 4q))/2 — and for a·x² + b·x + c = 0 (divide by a first): x = (−b ± √(b² − 4ac))/(2a). Every factoring shortcut is this formula in lucky clothes.",
      },

      examples: [
        {
          title: "Example 1 — Lucky numbers, factored",
          problem:
            "A drone's height above the runway is h = x² − 5x + 6 (x in seconds). At which times is its height exactly zero — the landings?",
          steps: [
            { do: "Set the story to zero.", math: "x² − 5x + 6 = 0" },
            { do: "Hunt for two numbers that multiply to 6 and add to 5: that is 2 and 3.", math: "2 × 3 = 6    2 + 3 = 5" },
            { do: "Write the recipe as two brackets.", math: "(x − 2)(x − 3) = 0" },
            { do: "A product is zero when either factor is zero — two landings.", math: "x = 2  or  x = 3" },
            { do: "Check both by substitution.", math: "4 − 10 + 6 = 0 ✓    9 − 15 + 6 = 0 ✓" },
          ],
          answer: "The drone is at height zero at 2 seconds and again at 3 seconds — rising through zero at 2, landing back at 3.",
          check: {
            code: "for x in (2, 3):\n    print(x, '->', x * x - 5 * x + 6)",
            output: "2 -> 0\n3 -> 0",
          },
        },
        {
          title: "Example 2 — The formula, unfazed",
          problem:
            "A pricing experiment's profit follows P = 2x² + 3x − 2 (x in hundreds of units). At which quantities does profit equal zero? Solve with the formula and check both roots.",
          steps: [
            { do: "Identify the cast: a = 2, b = 3, c = −2.", math: "2x² + 3x − 2 = 0" },
            { do: "Compute the fortune-teller.", math: "D = 3² − 4 × 2 × (−2) = 9 + 16 = 25" },
            { do: "D > 0 — two crossings exist; take its square root.", math: "√25 = 5" },
            { do: "Apply the formula.", math: "x = (−3 ± 5) ÷ (2 × 2) = (−3 ± 5) ÷ 4" },
            { do: "The two landings.", math: "x = 2 ÷ 4 = 0.5   or   x = −8 ÷ 4 = −2" },
            { do: "Check both by substitution.", math: "2(0.5)² + 3(0.5) − 2 = 0.5 + 1.5 − 2 = 0 ✓    2(−2)² + 3(−2) − 2 = 8 − 6 − 2 = 0 ✓" },
          ],
          answer: "Profit crosses zero at x = 0.5 (50 units — the break-even on the way up) and x = −2 (outside the meaningful range of quantities). The formula hands you every crossing; the context then chooses which ones make sense.",
          check: {
            code: "for x in (0.5, -2):\n    print(x, '->', 2 * x * x + 3 * x - 2)",
            output: "0.5 -> 0.0\n-2 -> 0",
          },
        },
      ],

      programming: {
        intro:
          "A quadratic solver is the first genuinely general tool you will meet in this course: three numbers in, every root out, plus the substitution check after each. The discriminant branch is the fortune-teller doing its job in code.",
        code: "from math import sqrt\n\ndef roots(a, b, c):\n    disc = b * b - 4 * a * c\n    if disc < 0:\n        return []\n    r = sqrt(disc)\n    return [(-b - r) / (2 * a), (-b + r) / (2 * a)]\n\nproblems = [('x² − 5x + 6 = 0', 1, -5, 6), ('2x² + 3x − 2 = 0', 2, 3, -2), ('x² + 4 = 0', 1, 0, 4)]\nfor label, a, b, c in problems:\n    rs = roots(a, b, c)\n    found = ', '.join(f'{r:g}' for r in rs) or 'none (never crosses zero)'\n    print(f'{label}   roots: {found}')\n    for r in rs:\n        print(f'   put x = {r:g} back: {a * r * r + b * r + c:g}')",
        output: "x² − 5x + 6 = 0   roots: 2, 3\n   put x = 2 back: 0\n   put x = 3 back: 0\n2x² + 3x − 2 = 0   roots: -2, 0.5\n   put x = -2 back: 0\n   put x = 0.5 back: 0\nx² + 4 = 0   roots: none (never crosses zero)",
        explanation: [
          "The discriminant branch returns an empty list for x² + 4 = 0: a parabola that floats above zero and never lands — 'no real roots' is a result, not an error.",
          "The check loop is the b-03 ritual, applied to every root the formula produces: substitute back into the ORIGINAL expression and watch it land on 0.",
          "`:g` formatting prints 0.5 as 0.5 and −2.0 as −2 — keeping the report readable.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The most-trained curve in machine learning is a parabola. Mean squared error — square every miss and average — makes the loss a quadratic in each parameter of a linear model, and training means rolling to the bottom of that cup. That is why a linear regression with squared loss has a single best answer findable in one shot: a parabola has exactly one lowest point, and calculus (Part D) will hand you its coordinates directly.",
          "The discriminant's verdict — two crossings, one kiss, none — becomes a routine diagnostic. Does this loss surface touch zero anywhere (can the model fit perfectly)? Does this profit curve ever reach zero (is there a break-even)? And gradient descent, the engine of modern deep learning, is iterative precisely because real loss surfaces are bumpy quadratics with many cups — but every local analysis, every 'which way is downhill', is this lesson's single parabola examined under a magnifying glass.",
        ],
        usedBy: ["mean squared error (a quadratic in the weights)", "closed-form least squares", "gradient descent (rolling to the vertex of a local parabola)"],
      },

      exercises: [
        {
          id: "b-06-e1",
          tier: "beginner",
          title: "Two numbers square to it",
          prompt:
            "Solve x² = 49. List every solution, explain why there must be more than one, and verify each by substitution.",
          hint: "Ask: which numbers, multiplied by themselves, give 49? There are two — one on each side of zero.",
          solution: {
            approach:
              "The question is 'which numbers square to 49?' Both 7 and −7 do, because squaring discards the sign. Verify both by substitution.",
            steps: [
              { do: "Rewrite as a quadratic.", math: "x² − 49 = 0" },
              { do: "Two candidates: 7 and −7.", math: "7² = 49 ✓    (−7)² = 49 ✓" },
              { do: "As brackets: a difference of squares.", math: "(x − 7)(x + 7) = 0" },
              { do: "Both crossings.", math: "x = 7  or  x = −7" },
            ],
            answer: "x = 7 or x = −7. There must be two because squaring hides the sign: both a positive and its mirror square to 49 — the calculator's √ button shows only the positive one.",
            check: {
              code: "print(7 * 7, (-7) * (-7))",
              output: "49 49",
            },
          },
        },
        {
          id: "b-06-e2",
          tier: "intermediate",
          title: "Lucky numbers hunt",
          prompt:
            "A fence's area follows A = x² − 5x + 6 (x = metres of one side). (a) Factor the expression by finding two numbers that multiply to 6 and add to −5. (b) At which side lengths is the area zero? (c) Verify both roots by substitution. (d) Between the roots, is the area positive or negative? Test x = 2.5.",
          hint: "For two numbers multiplying to +6 and adding to −5, both must be negative. For (d), test any value between the roots.",
          solution: {
            approach:
              "Hunt the factor pair first, read the roots off the brackets, verify by substitution, and probe between the roots to learn the sign of a parabola's interior.",
            steps: [
              { do: "Two numbers: multiply to 6, add to −5 — both negative: −2 and −3.", math: "(−2) × (−3) = 6    (−2) + (−3) = −5" },
              { do: "Factor.", math: "x² − 5x + 6 = (x − 2)(x − 3)" },
              { do: "Roots: where each bracket is zero.", math: "x = 2  or  x = 3" },
              { do: "Verify both.", math: "2² − 10 + 6 = 0 ✓    3² − 15 + 6 = 0 ✓" },
              { do: "Probe between the roots.", math: "2.5² − 5 × 2.5 + 6 = 6.25 − 12.5 + 6 = −0.25 < 0" },
            ],
            answer: "(x − 2)(x − 3); area is zero at 2 m and 3 m. Between the roots the cup dips below zero (−0.25 at 2.5 m) — a parabola with a > 0 is negative exactly between its roots.",
            check: {
              code: "for x in (2, 3, 2.5):\n    print(x, '->', x * x - 5 * x + 6)",
              output: "2 -> 0\n3 -> 0\n2.5 -> -0.25",
            },
          },
        },
        {
          id: "b-06-e3",
          tier: "advanced",
          title: "A garden with a rejected root",
          prompt:
            "A rectangular garden's length exceeds its width by 3 metres, and its area is 40 m². (a) Write the area equation with w for width. (b) Solve it — by factoring or by the formula — and find BOTH roots. (c) Which root must be rejected, and why? (d) State the garden's dimensions and verify the area.",
          hint: "w × (w + 3) = 40. Expand first; one of the two roots is negative.",
          solution: {
            approach:
              "Translate the geometry into a quadratic in the width, solve it fully (both roots), then let the real world — widths cannot be negative — pick the meaningful one. Verify by computing the area.",
            steps: [
              { do: "Translate: width w, length w + 3, area 40.", math: "w × (w + 3) = 40" },
              { do: "Expand to standard form.", math: "w² + 3w − 40 = 0" },
              { do: "Hunt factors of −40 that add to 3: +8 and −5.", math: "(w + 8)(w − 5) = 0" },
              { do: "Both roots.", math: "w = 5  or  w = −8" },
              { do: "The real world votes: a width of −8 metres is meaningless — reject it.", math: "w = 5" },
              { do: "Dimensions and check.", math: "5 × (5 + 3) = 5 × 8 = 40 ✓" },
            ],
            answer: "w² + 3w − 40 = 0, roots 5 and −8; the negative root is rejected because a width cannot be negative. The garden is 5 m wide and 8 m long, area 40 m² — verified.",
            check: {
              code: "w = 5\nprint('area:', w * (w + 3))\nprint('rejected root would give:', -8 * (-8 + 3))",
              output: "area: 40\nrejected root would give: 40",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-06-q1",
          prompt: "The roots of a quadratic are the inputs where:",
          options: [
            "the curve crosses zero — its landing spots",
            "the curve reaches its turning point",
            "the input is zero",
            "the coefficient a equals 1",
          ],
          correctIndex: 0,
          explanation:
            "Roots answer 'for which inputs does the story equal nothing at all?' — the zero crossings. The turning point is the vertex (a different question), and x = 0 is the intercept, not a root in general.",
        },
        {
          id: "b-06-q2",
          prompt: "x² − 5x + 6 = 0 factors as:",
          options: ["(x − 2)(x − 3)", "(x + 2)(x + 3)", "(x − 1)(x − 6)", "(x − 5)(x + 6)"],
          correctIndex: 0,
          explanation:
            "−2 and −3 multiply to +6 and add to −5. Check by expanding: (x − 2)(x − 3) = x² − 3x − 2x + 6 = x² − 5x + 6 ✓. (x + 2)(x + 3) gives +5x — the classic sign slip.",
        },
        {
          id: "b-06-q3",
          prompt: "The discriminant b² − 4ac is NEGATIVE. What does that tell you?",
          options: [
            "the equation has two real roots",
            "the equation has exactly one root",
            "the equation has no real roots — the curve never reaches zero",
            "you made an arithmetic mistake",
          ],
          correctIndex: 2,
          explanation:
            "A negative discriminant means the square root has nothing real to say: the parabola floats entirely above (or below) zero and never lands. That is a perfectly good answer — profit that never touches zero, for instance.",
        },
      ],

      misconceptions: [
        {
          myth: "x² = 49 has one solution: 7.",
          why: "The calculator's square-root button only ever shows the positive answer.",
          reality: "Two numbers square to 49: 7 and −7. Equations ask 'which numbers work?', and the negative twin always works too. Forgetting it is the most-missed root in school mathematics.",
        },
        {
          myth: "The quadratic formula is magic to be memorised, never understood.",
          why: "It is usually presented as a finished incantation, with completing the square skipped for time.",
          reality: "It is eight honest moves — move the loose number, patch a perfect square, take both square roots. This lesson built it in front of you; you could rebuild it on a napkin.",
        },
        {
          myth: "A negative discriminant means you did something wrong.",
          why: "School exercises are rigged to have nice answers, so 'no real roots' feels like breaking the rules.",
          reality: "It is a verdict, not an error: this parabola never crosses zero. 'No price makes profit exactly zero' is a perfectly good, actionable finding.",
        },
        {
          myth: "Every root of an equation is a valid answer to the word problem.",
          why: "Solving produces numbers, and all numbers look equally mathematical.",
          reality: "The context votes: widths cannot be negative, times cannot be before the start. Solve fully, then let the real world reject the meaningless root — and say so in your answer.",
        },
      ],

      takeaways: [
        "Squaring bends lines into parabolas: one turning point, both ends sweeping the same way.",
        "Roots are the zero crossings — the landing spots where the story equals nothing.",
        "Lucky numbers first (factor pairs), the formula always: x = (−b ± √(b² − 4ac))/(2a).",
        "The discriminant announces the count in advance: two crossings, one kiss, or none.",
        "Solve fully, then let the context reject impossible roots.",
      ],
    },
    // =========================================================================
    // b-07 — FUNCTIONS
    // =========================================================================
    {
      slug: "b-07",
      title: "Functions: Machines That Turn Input Into Output",
      minutes: 35,
      summary:
        "Functions are one-for-one machines: feed the slot an accepted number and exactly one answer comes back. Learn to read f(x) without flinching, discover which feedings a machine accepts, and chain machines into pipelines — the exact skeleton of every neural network.",
      objectives: [
        "Read and evaluate f(x) notation with confidence — feed the slot, follow the order",
        "State the one-for-one deal that separates functions from mere relations (the vertical line test)",
        "Find a machine's accepted feedings and possible answers for square-root and division machines",
        "Chain machines with (f∘g)(x) = f(g(x)) and evaluate chains step by step, inner machine first",
      ],
      prerequisites: ["b-02", "b-06"],

      analogy: {
        scene:
          "A corner café keeps a jukebox from 1962, all chrome buttons and warm glass. The regulars know its single law: press K-9 and out comes the same Sam Cooke song — every time, for everyone, whether the café is empty or packed on a Friday night. Press two buttons at once and it sulks and plays nothing until you start over with one clean choice. The staff stopped arguing with it decades ago: the machine is honest, just stubborn — one button, one song, forever.",
        bridge:
          "A function is that jukebox with numbers instead of songs: feed the slot one input and it hands back exactly one output, the same output every time. This lesson is about those machines — and about what happens when you chain two of them together.",
      },

      intuition: [
        "Some machines take one thing and hand back one thing. The jukebox takes a button press and hands back a song. A thermometer takes a moment and hands back a reading. What makes such a machine trustworthy is its stubbornness: the same press always buys the same song. Press K-9 on Monday and again on Friday and you get the same answer both times — never two different songs from one press, and never a shrug where an answer should be.",
        "That one-for-one deal is what lets you plan ahead. If the machine could hand back two different songs for the same press, arguing would be pointless — which song comes out? But a stubborn machine can be written into a manual: one row per button, the answer promised in advance. Whole manuals of such rows are just tables, and mathematicians write the same promise as a short recipe with a slot in it — the slot being where your feeding goes.",
        "Cafés chain machines all day without noticing. The grinder takes beans and hands back grounds; the espresso machine takes grounds and hands back a shot; the steamer takes milk and hands back foam. Each machine does one job, and the chain does all three — but notice the order. Grind, then brew, then steam is a cappuccino; steam the beans first and you have a mess. Swap two machines in a chain and the drink changes: order is part of the pipeline, not decoration.",
        "One more honesty lesson from real machines: their slots are picky. A bottle return accepts one shape of bottle and refuses the rest — not rudely, it just stays silent. Number machines get silent too. Ask for the side of a garden whose area is less than nothing and the square-root machine has nothing to say. Knowing which feedings a machine accepts is part of knowing the machine, and a manual that skips this is lying by omission.",
      ],

      terminology: [
        {
          term: "Function",
          symbol: "f, g, h",
          plain: "A named machine: each accepted feeding hands back exactly one answer, every time.",
          formal: "A rule assigning to each input in its domain exactly one output.",
        },
        {
          term: "Function notation",
          symbol: "f(x)",
          plain: "The machine's label with your feeding written in the slot — 'f of x', never f times x.",
          formal: "f(x) denotes the output of f when fed x; f names the machine and is not a number.",
        },
        {
          term: "Domain",
          plain: "The list of feedings the machine accepts.",
          formal: "The set of all inputs for which the function is defined.",
        },
        {
          term: "Range",
          plain: "The collection of answers the machine can ever hand back.",
          formal: "The set of all outputs f(x) as x runs over the whole domain.",
        },
        {
          term: "Composition",
          symbol: "f∘g",
          plain: "Two machines chained: g first, then f. The chain's answer is f(g(x)).",
          formal: "The function (f∘g)(x) = f(g(x)): apply g, then feed g's output to f.",
        },
        {
          term: "Vertical line test",
          plain: "The picture test: no upright line may cut the graph twice — one feeding cannot buy two answers.",
          formal: "A curve is a function's graph exactly when every vertical line meets it at most once.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 4.4,
            yMin: 0,
            yMax: 4.4,
            curves: [
              { expr: "x**2", label: "f(x) = x²", color: "#7c3aed" },
              { expr: "sqrt(x)", label: "g(x) = √x", color: "#0d9488" },
            ],
            points: [
              { x: 2, y: 4, label: "f(2) = 4" },
              { x: 4, y: 2, label: "g(4) = 2" },
            ],
            caption:
              "Two machines on one stage. The squarer f(x) = x² races off the top of the picture; the root-maker g(x) = √x stays humble and accepts no feeding below 0. The marked points show f(2) = 4 and g(4) = 2 — on this stretch each machine undoes the other, which is why the two curves mirror each other.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["input x", "machine f", "output f(x)"]),
            caption:
              "The whole notation in one picture: x goes IN the slot, the machine f does its one job, and f(x) comes OUT. The brackets on the left are a feeding slot — not multiplication.",
            alt: "Flow diagram of three boxes: input x flows into machine f, which produces output f of x.",
          },
        },
      ],

      derivation: {
        title: "Two machines, one chain — (f∘g)(x) evaluated with numbers",
        intro:
          "Composition looks frightening only in symbols. Build one chain of two small machines, feed it a number, and follow that number through each machine in order — after this, the notation f∘g will never intimidate you again.",
        steps: [
          {
            do: "Name the two machines: g doubles then adds one; f squares whatever it is fed.",
            math: "g(x) = 2x + 1    f(x) = x²",
          },
          {
            do: "Chain them: feed x to g first, then feed g's answer to f. The chain is written f∘g — the machine written on the RIGHT runs FIRST.",
            math: "(f∘g)(x) = f(g(x))",
            why: "The notation copies brackets: the innermost machine is the one that runs first.",
          },
          {
            do: "Feed the chain x = 3. The inner machine g does its work first: double the 3, then add 1.",
            math: "g(3) = 2 × 3 + 1 = 7",
            why: "Inner brackets before outer work — the order rule you have used since b-02.",
          },
          {
            do: "g's answer, 7, now becomes the feeding of the outer machine f, which squares.",
            math: "f(7) = 7² = 49",
          },
          {
            do: "Run the chain the other way round to learn respect for order: f first, then g.",
            math: "(g∘f)(3) = g(3²) = g(9) = 2 × 9 + 1 = 19",
          },
        ],
        result:
          "(f∘g)(3) = 49 while (g∘f)(3) = 19 — from the same feeding. A chain runs its inner machine first, and the order of a chain is part of the chain: f∘g and g∘f are different machines.",
      },

      examples: [
        {
          title: "Example 1 — Feeding the temperature machine",
          problem:
            "A weather app stores readings in Fahrenheit, but you think in Celsius. The machine C(F) = (F − 32) × 5 ÷ 9 converts one into the other. What is C(98.6) — body temperature, retold in Celsius?",
          steps: [
            { do: "Feed the machine 98.6 and follow the recipe's order: brackets first.", math: "C(98.6) = (98.6 − 32) × 5 ÷ 9" },
            { do: "Subtract inside the brackets.", math: "98.6 − 32 = 66.6" },
            { do: "Multiply, then divide.", math: "66.6 × 5 = 333    333 ÷ 9 = 37" },
          ],
          answer:
            "C(98.6) = 37 — body temperature is the same fact told in two units, and the machine just retells it. The road home is a different machine, F(C) = C × 9 ÷ 5 + 32: F(37) = 66.6 + 32 = 98.6. Undoing a machine is itself a machine, not running it backwards by accident.",
          check: {
            code: "F = 98.6\nC = (F - 32) * 5 / 9\nprint('C(98.6) =', C)\nprint('F(37) =', 37 * 9 / 5 + 32)",
            output: "C(98.6) = 37.0\nF(37) = 98.6",
          },
        },
        {
          title: "Example 2 — Discount, then tax: order matters in euro",
          problem:
            "A shop's checkout runs two machines over a 60 euro jumper: the discount machine d(p) = p − 10 (winter sale) and the tax machine t(p) = 1.2 × p (20% VAT). Compute the final price both ways: discount-then-tax, (t∘d)(60), and tax-then-discount, (d∘t)(60).",
          steps: [
            { do: "Discount first: feed 60 to d.", math: "d(60) = 60 − 10 = 50" },
            { do: "Then tax: feed d's answer to t.", math: "(t∘d)(60) = t(50) = 1.2 × 50 = 60" },
            { do: "Now the other order: tax first.", math: "t(60) = 1.2 × 60 = 72" },
            { do: "Then discount.", math: "(d∘t)(60) = d(72) = 72 − 10 = 62" },
          ],
          answer:
            "Discount-then-tax lands at 60.0 euro; tax-then-discount at 62.0 euro. Same machines, same jumper, two euro apart — order is part of the pipeline. Ask a cashier which order the register actually uses.",
          check: {
            code: "def d(p):\n    return p - 10\n\ndef t(p):\n    return 1.2 * p\n\nprint('discount then tax:', t(d(60)))\nprint('tax then discount:', d(t(60)))",
            output: "discount then tax: 60.0\ntax then discount: 62.0",
          },
        },
      ],

      programming: {
        intro:
          "Python functions and mathematical functions are the same idea wearing different clothes. Define the two machines from the derivation, add a compose helper that chains any two machines, and print a table of both chains side by side — the 49-versus-19 surprise becomes a column you can see with your eyes.",
        code: "def g(x):\n    return 2 * x + 1\n\ndef f(x):\n    return x * x\n\ndef compose(outer, inner, x):\n    return outer(inner(x))\n\nprint(' x    g(x)   f(g(x))   g(f(x))')\nfor x in (0, 1, 2, 3, 4):\n    print(f'{x:>2} {g(x):>6} {compose(f, g, x):>9} {compose(g, f, x):>9}')",
        output: " x    g(x)   f(g(x))   g(f(x))\n 0      1         1         1\n 1      3         9         3\n 2      5        25         9\n 3      7        49        19\n 4      9        81        33",
        explanation: [
          "compose(outer, inner, x) is (outer∘inner)(x) in code: the inner machine runs first because it is the innermost call — brackets before names, the order rule since b-02.",
          "Row x = 3 is the derivation's row: f(g(3)) = 49 and g(f(3)) = 19. The two right-hand columns disagree on every row except x = 0 — order is part of the chain.",
          "compose takes machines as values, passes them around and reuses them — which is exactly what the notation f∘g is bragging about: chains are things you can name.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every neuron in a neural network is a tiny machine: a weighted sum of its inputs goes in, one number comes out — squashed by an activation function such as ReLU (fold negatives to zero) or the sigmoid (squash everything into the gap between 0 and 1). And a whole network is nothing but composition: layer after layer chained together, each layer's output becoming the next layer's feeding. Deep learning is literally this lesson's f∘g, chained dozens of layers deeper.",
          "The outermost machine of all is the loss function: it eats a prediction and the truth and hands back a single number — the penalty. Mean squared error and cross-entropy are both machines in exactly this lesson's sense, and training a model means tuning the inner machines of the chain until the outermost one starts handing back small numbers. Even the way training walks back through the chain machine by machine is named after this lesson: Part D calls it the chain rule.",
        ],
        usedBy: [
          "ReLU and sigmoid activation functions",
          "neural networks as chained layers (composition)",
          "loss functions such as mean squared error and cross-entropy",
          "linear regression's prediction machine ŷ = w·x + b",
        ],
      },

      exercises: [
        {
          id: "b-07-e1",
          tier: "beginner",
          title: "Feeding the parking machine",
          prompt:
            "A car park's pricing machine is f(x) = 4x + 3, where x is hours parked: 3 euro to enter, then 4 euro per hour. Compute f(0), f(5) and f(−2) by hand, say what f(0) means in the story, and state what the machine does to the bill for each extra hour parked.",
          hint: "Feed each number into the slot and keep the recipe's order: multiply by 4 first, then add 3.",
          solution: {
            approach:
              "Feed each value into the slot one at a time and follow the recipe in order — multiply by 4, then add 3. Then reread the story to say what each number means, including the feeding the story itself rejects.",
            steps: [
              { do: "Feed 0.", math: "f(0) = 4 × 0 + 3 = 3" },
              { do: "Feed 5.", math: "f(5) = 4 × 5 + 3 = 23" },
              { do: "Feed −2.", math: "f(−2) = 4 × (−2) + 3 = −8 + 3 = −5" },
            ],
            answer:
              "f(0) = 3 — the entry fee before any hour is parked. f(5) = 23 euro for five hours. f(−2) = −5: the machine computes it happily, but a negative duration is a feeding the story rejects — the arithmetic works, the car park does not. Each extra hour adds exactly 4 euro to the bill.",
            check: {
              code: "def price(hours):\n    return 4 * hours + 3\n\nfor h in (0, 5, -2):\n    print(h, 'hours ->', price(h), 'euro')",
              output: "0 hours -> 3 euro\n5 hours -> 23 euro\n-2 hours -> -5 euro",
            },
          },
        },
        {
          id: "b-07-e2",
          tier: "intermediate",
          title: "A machine with a picky slot",
          prompt:
            "A storage service bills by the square root of the gigabytes kept after compression, using the machine g(x) = √(3x − 6), where x is raw gigabytes uploaded. (a) Which raw sizes does the machine accept — find the smallest legal feeding x. (b) Compute g(5) and g(2). (c) Explain in one sentence why g(1) is not a number.",
          hint: "The square-root machine goes silent whenever its feeding is negative. Look at 3x − 6 and ask when it is negative.",
          solution: {
            approach:
              "First find which feedings keep the inner recipe 3x − 6 from going negative — that set is the machine's accepted feedings. Then evaluate the machine on legal feedings, and explain the refusal of the illegal one.",
            steps: [
              { do: "The root-maker refuses negative feedings: demand 3x − 6 ≥ 0.", math: "3x − 6 ≥ 0   ⟺   x ≥ 2" },
              { do: "Feed 5.", math: "g(5) = √(3 × 5 − 6) = √9 = 3" },
              { do: "Feed 2 — the smallest legal feeding.", math: "g(2) = √(3 × 2 − 6) = √0 = 0" },
              { do: "Feed 1: the inner recipe goes negative and the machine stays silent.", math: "3 × 1 − 6 = −3   →   √(−3) is no real number" },
            ],
            answer:
              "The machine accepts x ≥ 2 (the smallest legal feeding is 2), g(5) = 3, g(2) = 0, and g(1) is not a number because 3 × 1 − 6 = −3 and no real number squares to a negative — the slot rejects it, exactly like the bottle return refusing the wrong shape of bottle.",
            check: {
              code: "from math import sqrt\n\nfor x in (5, 2, 1):\n    inner = 3 * x - 6\n    print(x, '-> inner', inner, '-> g:', sqrt(inner) if inner >= 0 else 'refused')",
              output: "5 -> inner 9 -> g: 3.0\n2 -> inner 0 -> g: 0.0\n1 -> inner -3 -> g: refused",
            },
          },
        },
        {
          id: "b-07-e3",
          tier: "advanced",
          title: "Two machines, two orders, two recipes",
          prompt:
            "Take the machines f(x) = x + 3 (shipping adds 3 euro) and g(x) = x² (a marketplace squares the price in its loyalty formula). (a) Compute (f∘g)(2) and (g∘f)(2). (b) Write both chains as single recipes in x. (c) Verify both recipes at x = 2 and x = 5 — the chains must disagree at both feedings.",
          hint: "Inner machine first. For (b), feed g's whole recipe into f's slot (and the other way round), then expand with b-06's skills.",
          solution: {
            approach:
              "Evaluate each chain numerically first, inner machine first. Then build each chain's single recipe by substituting one machine's whole formula into the other's slot, expanding with the distributive law, and finally check both recipes against the numbers.",
            steps: [
              { do: "Chain f∘g at 2: square first.", math: "g(2) = 2² = 4    f(4) = 4 + 3 = 7" },
              { do: "Chain g∘f at 2: add 3 first.", math: "f(2) = 2 + 3 = 5    g(5) = 5² = 25" },
              { do: "Recipe for f∘g: feed g's whole formula into f's slot.", math: "(f∘g)(x) = f(x²) = x² + 3" },
              { do: "Recipe for g∘f: feed f's whole formula into g's slot and expand.", math: "(g∘f)(x) = g(x + 3) = (x + 3)² = x² + 6x + 9" },
              { do: "Check both recipes at 2 and 5.", math: "2² + 3 = 7 ✓    25 + 3 = 28 ✓    (2+3)² = 25 ✓    (5+3)² = 64 ✓" },
            ],
            answer:
              "(f∘g)(2) = 7 while (g∘f)(2) = 25. As recipes: (f∘g)(x) = x² + 3 and (g∘f)(x) = (x + 3)² = x² + 6x + 9. At x = 5 the chains give 28 and 64 — different machines, different answers at every feeding except x = −1, where both happen to give 4.",
            check: {
              code: "def f(x):\n    return x + 3\n\ndef g(x):\n    return x * x\n\nfor x in (2, 5):\n    print(x, 'f(g(x)) =', f(g(x)), 'recipe x**2+3 ->', x * x + 3, '| g(f(x)) =', g(f(x)), 'recipe (x+3)**2 ->', (x + 3) ** 2)",
              output: "2 f(g(x)) = 7 recipe x**2+3 -> 7 | g(f(x)) = 25 recipe (x+3)**2 -> 25\n5 f(g(x)) = 28 recipe x**2+3 -> 28 | g(f(x)) = 64 recipe (x+3)**2 -> 64",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-07-q1",
          prompt: "If f(x) = 5x − 8, what is f(3)?",
          options: ["7", "15", "23", "−23"],
          correctIndex: 0,
          explanation:
            "Feed the 3 into the slot and keep the recipe's order: 5 × 3 = 15, then 15 − 8 = 7. The 15 stops halfway and forgets the subtraction; the 23 does 5 × 3 + 8 — a sign slip; the −23 subtracts twice as if the minus were hungry.",
        },
        {
          id: "b-07-q2",
          prompt: "The notation f(x) means:",
          options: [
            "f multiplied by x",
            "the output of the machine f when fed x",
            "a fixed point named 'f of x'",
            "the formula f, written for every x at once",
          ],
          correctIndex: 1,
          explanation:
            "The brackets are a feeding slot, not multiplication: f names the machine and x is what goes in. Reading it as 'f times x' is the most damaging habit school leaves behind — it makes f(3) look like 3f, and chains like f(g(x)) unreadable.",
        },
        {
          id: "b-07-q3",
          prompt:
            "A curve fails the vertical line test at x = 2: an upright line there cuts the curve twice. This tells you:",
          options: [
            "the machine hands back two answers for the feeding 2 — so it is not a function",
            "the machine refuses the feeding 2",
            "the curve has no zero crossings",
            "the curve must be a straight line in disguise",
          ],
          correctIndex: 0,
          explanation:
            "One feeding, two answers breaks the one-for-one deal, so the curve is a relation but not a function. Refusing a feeding is different: that would be a hole in the accepted feedings, not a double answer at one feeding.",
        },
      ],

      misconceptions: [
        {
          myth: "f(x) means f times x.",
          why: "Everywhere else in algebra two letters side by side multiply, so the habit imports itself for free.",
          reality:
            "The brackets are a feeding slot: f is the machine's name and x is what you feed it. f(3) is read 'f of 3' — one number, the answer, never 3f.",
        },
        {
          myth: "A machine can hand back two answers when the question has two solutions.",
          why: "Square-rooting 9 seems to give +3 and −3, and both get called 'answers'.",
          reality:
            "A function returns exactly ONE answer per feeding. The ± situation is two machines (or two branches) sharing one button — only one branch at a time is a function.",
        },
        {
          myth: "Chaining machines works like multiplying, so the order is decoration.",
          why: "Multiplication commutes — 2 × 3 = 3 × 2 — and composition is written like a product.",
          reality:
            "Composition is a pipeline, not a product, and the inner machine runs first. With f(x) = x² and g(x) = 2x + 1: (f∘g)(3) = 49 but (g∘f)(3) = 19.",
        },
        {
          myth: "Every machine accepts every number.",
          why: "School examples are chosen so that everything works, so refusals never make an appearance.",
          reality:
            "Root-makers refuse negative feedings; division machines refuse zero. Knowing a machine's accepted feedings — its domain — is part of knowing the machine.",
        },
      ],

      takeaways: [
        "A function is a one-for-one machine: each accepted feeding hands back exactly one answer.",
        "f(x) is 'f of x' — a named machine with a slot. Never f times x.",
        "Accepted feedings are the domain; the answers it can ever give are the range.",
        "Composition is a chain: inner machine first, and f∘g ≠ g∘f in general.",
        "The vertical line test is the one-for-one deal seen in a picture: no upright line cuts the graph twice.",
      ],
    },
    // =========================================================================
    // b-08 — GRAPHS
    // =========================================================================
    {
      slug: "b-08",
      title: "Graphs: The Picture Worth a Thousand Equations",
      minutes: 35,
      summary:
        "A graph is a machine's whole story drawn as one line: where it starts, where it climbs, where it turns, where it lands — and the ceilings it approaches forever without touching. Learn to read crossings, turns and directions off a picture, and to rebuild a whole straight line from just two of its points.",
      objectives: [
        "Plot points and read a machine's story off its picture: crossings, turns, climbs, falls",
        "Find both kinds of intercept and say what each one means in the story",
        "Rebuild a whole straight line y = m·x + b from just two of its points",
        "Explain asymptotes in plain words and recognise them in levelling-off curves",
      ],
      prerequisites: ["b-07"],

      analogy: {
        scene:
          "The night guard in an old office building watches one screen: the building's electricity trace, a single line crawling left to right across the monitor. She has never met the bakers, but she knows their shift starts at 04:30 because the line kinks upward then; she knows the ovens all switch off at 20:00 because the line dives; she knows the cleaning crew's vacuum on Fridays from the small stutter at 22:00. The whole building's day is written in one line, and she reads it like a diary.",
        bridge:
          "A graph is that trace for any recipe: the entire story — where it starts, where it climbs, where it turns, where it settles — drawn as a single line you can read without touching an equation. This lesson teaches the reading.",
      },

      intuition: [
        "Take a machine you trust. For every feeding, note its answer and mark a dot: so far along for the feeding, so high for the answer. Feed it again, mark again. After a few dots the marks start queuing into a shape, and the shape is the machine's character: one machine draws a flat road, another a hill, another a slide that never quite reaches the ground. The picture is not decoration — it is exactly the same information as the recipe, arranged so your eyes can drink it in seconds.",
        "Once the line is drawn, the questions you actually care about answer themselves by looking. Where does the story cross the floor? — find the landings. Where does it turn around? — find the peak of the hill or the bottom of the valley. Is it climbing or falling right here? — walk the picture left to right, the way the story unfolds in time, and watch whether your eye travels up or down. Climbing and falling are directions of travel, not signs of values: a line can fall while staying high, like an oven cooling from 200 degrees.",
        "Pictures also keep honest secrets. A line drawn through the dots is a promise the dots never made: between one dot and the next, the real story could jump, spike or dip invisibly. The guard's electricity trace is drawn as a smooth line, but the vacuum's stutter is only there because the meter sampled it. Whenever you read a curve, remember to ask how many dots are underneath it — the smoothest line in a sales report may be built on four Fridays.",
        "And some stories flatten without ever finishing. A savings pot creeps toward its cap: each month it gains a little less than the month before, closer and closer, forever short. The curve squeezes toward the cap's line like a cat toward a wall it will never cross. That behaviour — levelling off toward a line it can approach but never reach — shows up wherever growth has a ceiling or a floor, and recognising it in a picture saves you from waiting for a day that will never arrive.",
      ],

      terminology: [
        {
          term: "Graph",
          plain: "The picture of a machine: every feeding on one axis, its answer on the other, one dot per pair.",
          formal: "The set of points (x, f(x)) for every x in the domain, drawn in the coordinate plane.",
        },
        {
          term: "Axes",
          plain: "The two reference lines: the horizontal one carries the feedings, the upright one carries the answers.",
          formal: "The horizontal x-axis carries inputs; the vertical y-axis carries outputs.",
        },
        {
          term: "Intercept",
          plain: "Where the curve crosses an axis — the story's landing spots.",
          formal: "A point where the graph meets the x-axis (found from y = 0) or the y-axis (found from x = 0).",
        },
        {
          term: "Increasing / decreasing",
          plain: "Climbing or falling as you walk the picture left to right.",
          formal: "Increasing on a stretch when x₁ < x₂ gives f(x₁) < f(x₂) there; decreasing when the inequality flips.",
        },
        {
          term: "Maximum / minimum",
          plain: "The top or bottom of a turn — higher (or lower) than both of its neighbours.",
          formal: "A local maximum at c when f(c) ≥ f(x) for all x near c; a local minimum likewise with ≤.",
        },
        {
          term: "Asymptote",
          plain: "A line the curve snuggles ever closer to without ever reaching — a ceiling or floor it cannot cross.",
          formal: "A line the graph approaches arbitrarily closely as x grows or shrinks without bound.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 10,
            yMin: -4,
            yMax: 24,
            curves: [
              { expr: "k * x - x**2", label: "monthly profit (thousand €)", color: "#7c3aed" },
              { expr: "20 - 20 * exp(-0.5 * x)", label: "grant-matched savings (thousand €)", color: "#0d9488" },
              { expr: "20", label: "the 20 k€ cap (asymptote)", color: "#dc2626", dashed: true },
            ],
            params: [
              { name: "k", label: "k (market size — moves the peak)", min: 6, max: 10, step: 0.5, initial: 8 },
            ],
            points: [
              { x: 0, y: 0, label: "start (zero crossing)" },
              { x: 4, y: 16, label: "peak (start values)" },
              { x: 8, y: 0, label: "second zero (start values)" },
            ],
            vLines: [
              { x: 4, label: "turning point", dashed: true },
              { x: 8, label: "profit's last zero", dashed: true },
            ],
            caption:
              "One picture, two stories. Violet: monthly profit k·x − x², climbing to the marked peak at month 4 and sliding back to zero by month 8 (slide k and watch the turning point move). Teal: a savings pot on a decaying grant match, creeping toward the dashed 20 k€ cap forever without ever touching it — an asymptote in the wild.",
          },
        },
      ],

      derivation: {
        title: "Reading y = m·x + b off the picture: why b is the intercept and m is the slope",
        intro:
          "A straight-line recipe holds two fixed numbers, and the picture tells you exactly what each is doing. Two small arguments — one substitution and one subtraction — pin both down for good, and you will never wonder which letter does which job again.",
        steps: [
          {
            do: "Start with the line's recipe: m and b are fixed numbers, x is the free feeding.",
            math: "y = m·x + b",
          },
          {
            do: "The crossing with the upright axis happens where the feeding is 0 — substitute x = 0.",
            math: "y = m × 0 + b = b",
            why: "Any number times 0 is 0, so the m-term vanishes exactly at the axis.",
          },
          {
            do: "So the crossing point is (0, b): the loose number b IS the height where the line meets the upright axis.",
            math: "y-intercept = (0, b)",
          },
          {
            do: "Now take any two points of the line, P₁ = (x₁, y₁) and P₂ = (x₂, y₂). Both obey the recipe.",
            math: "y₁ = m·x₁ + b    y₂ = m·x₂ + b",
          },
          {
            do: "Subtract the first equation from the second — b eliminates itself.",
            math: "y₂ − y₁ = m·x₂ − m·x₁ = m·(x₂ − x₁)",
            why: "Subtracting equals from equals keeps the balance (b − b = 0), and m factors out by the distributive law.",
          },
          {
            do: "Divide by the run (x₂ − x₁) — legal whenever the two points differ.",
            math: "m = (y₂ − y₁) ÷ (x₂ − x₁)",
          },
        ],
        result:
          "In y = m·x + b: b is the height where the line meets the upright axis (set x = 0), and m = (y₂ − y₁)/(x₂ − x₁) is rise ÷ run, computable from ANY two points of the line — two measurements rebuild the whole road.",
      },

      examples: [
        {
          title: "Example 1 — A profit story, read off the picture",
          problem:
            "A food truck's monthly profit follows P(x) = 8x − x², with x the month since launch (0 through 8) and profit in thousand euro. Read the story: where does profit cross zero, where does it turn, and on which stretches is it climbing or falling?",
          steps: [
            { do: "Zeros: set the story to nothing and factor out the x.", math: "8x − x² = 0   ⟺   x(8 − x) = 0   ⟺   x = 0  or  x = 8" },
            { do: "The turn sits midway between the zeros — the curve is symmetric.", math: "x = (0 + 8) ÷ 2 = 4" },
            { do: "Height of the peak.", math: "P(4) = 8 × 4 − 4² = 32 − 16 = 16" },
            { do: "Test either side to name the climbs and the falls.", math: "P(2) = 12 < 16    P(6) = 12 < 16" },
          ],
          answer:
            "The story: zero profit at launch, climbing for months 0–4, a peak of 16 thousand euro at month 4, falling for months 4–8, back to zero at month 8. Both landings, the turn and the two directions are all readable straight off the graph — which is exactly what the course graph above shows in violet.",
          check: {
            code: "for m in (0, 2, 4, 6, 8):\n    print('month', m, '->', 8 * m - m * m, 'k')",
            output: "month 0 -> 0 k\nmonth 2 -> 12 k\nmonth 4 -> 16 k\nmonth 6 -> 12 k\nmonth 8 -> 0 k",
          },
        },
        {
          title: "Example 2 — Two points rebuild a battery line",
          problem:
            "A delivery drone's battery meter drains evenly: after 2 minutes it reads 84%, after 6 minutes it reads 60%. Rebuild the whole line y = m·x + b, then say what the meter read at launch and when it will hit zero.",
          steps: [
            { do: "Slope from the two points: rise over run.", math: "m = (60 − 84) ÷ (6 − 2) = −24 ÷ 4 = −6" },
            { do: "Intercept: feed a known point into y = −6x + b.", math: "84 = −6 × 2 + b   →   b = 84 + 12 = 96" },
            { do: "The whole recipe.", math: "y = 96 − 6x" },
            { do: "Check with the other point, then find the zero.", math: "96 − 6 × 6 = 60 ✓    0 = 96 − 6x   →   x = 16" },
          ],
          answer:
            "y = 96 − 6x: the meter started at 96% and loses 6 percentage points per minute, hitting zero at minute 16 — the drone's honest flight ceiling, rebuilt from two measurements.",
          check: {
            code: "m = (60 - 84) / (6 - 2)\nb = 84 - m * 2\nprint('slope', m, 'intercept', b)\nprint('at launch:', b, ' zero at minute:', -b / m)\nprint('check minute 6:', m * 6 + b)",
            output: "slope -6.0 intercept 96.0\nat launch: 96.0  zero at minute: 16.0\ncheck minute 6: 60.0",
          },
        },
      ],

      programming: {
        intro:
          "Graphs are pictures of machines, and code can read those pictures back. Sample the profit machine at every whole month, compare each answer with the previous one, and the program narrates the story the picture tells: climbing, turning, falling — and the peak in between, remembered as it goes.",
        code: "def profit(month):\n    return 8 * month - month * month\n\nprev = None\npeak = (0, 0)\nprint('month  profit   trend')\nfor m in range(9):\n    p = profit(m)\n    trend = '' if prev is None else ('rising' if p > prev else ('falling' if p < prev else 'flat'))\n    if p > peak[1]:\n        peak = (m, p)\n    print(f'{m:>5} {p:>7}   {trend}')\n    prev = p\nprint(f'peak: month {peak[0]} at {peak[1]} thousand')",
        output: "month  profit   trend\n    0       0   \n    1       7   rising\n    2      12   rising\n    3      15   rising\n    4      16   rising\n    5      15   falling\n    6      12   falling\n    7       7   falling\n    8       0   falling\npeak: month 4 at 16 thousand",
        explanation: [
          "The trend column is what Part D will make precise with derivatives: compare each sample with the one before, and the picture's climbing/falling story falls out of two lines of code.",
          "The peak is found by remembering the best-so-far while walking the months — a maximum is a local fact (higher than both neighbours), not 'the tallest thing on the page'.",
          "Sampling only whole months can miss a turn that happens between samples: pictures — and programs — only ever see where they look.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Training a model IS this lesson, watched live. The loss curve — penalty on the upright axis, training step on the other — is the single most-studied graph in machine learning, and everything here applies: a falling curve means the model is improving, a flattening curve means it is running out of things to learn, and a curve that turns upward is the classic signature of overfitting. Early stopping is a machine reading that graph for you: watch the validation curve, halt at its minimum, and never let the turn happen.",
          "The other reading skills appear everywhere. The elbow method in k-means plots total within-cluster spread against the number of clusters and asks you to read the turning point — the elbow — off the picture. Learning-rate schedules are designed by thinking about how steeply the loss curve descends. And asymptote-thinking governs accuracy curves that creep toward a ceiling without ever touching it: when validation accuracy flattens near 92%, more epochs are patience, not progress.",
        ],
        usedBy: [
          "training and validation loss curves",
          "early stopping",
          "the elbow method in k-means",
          "learning-rate schedules",
        ],
      },

      exercises: [
        {
          id: "b-08-e1",
          tier: "beginner",
          title: "Line, meet axes",
          prompt:
            "The line y = 3x − 6 passes through a town's delivery data. (a) Find where it crosses the upright axis — which feeding do you set to zero, and what is the crossing point? (b) Find where it crosses the horizontal axis. (c) Does the line climb or fall as you walk it left to right, and how can you tell from the recipe alone without any picture?",
          hint: "The upright-axis crossing comes from setting the feeding to 0; the horizontal-axis crossing comes from setting the answer to 0.",
          solution: {
            approach:
              "Use the two substitution tricks from the derivation: set x = 0 to land on the upright axis, set y = 0 to land on the horizontal axis. For direction, look at the number multiplying x — the slope.",
            steps: [
              { do: "Upright-axis crossing: set the feeding to zero.", math: "y = 3 × 0 − 6 = −6   →   (0, −6)" },
              { do: "Horizontal-axis crossing: set the answer to zero.", math: "0 = 3x − 6   →   x = 6 ÷ 3 = 2   →   (2, 0)" },
              { do: "Direction: the slope is 3, and positive slope means climbing.", math: "m = 3 > 0   →   the line climbs" },
            ],
            answer:
              "The line crosses the upright axis at (0, −6) and the horizontal axis at (2, 0), and it climbs left to right because its slope m = 3 is positive — every step right buys 3 steps up, no picture needed.",
            check: {
              code: "print('x=0 ->', 3 * 0 - 6)\nprint('y=0 -> x =', 6 / 3)",
              output: "x=0 -> -6\ny=0 -> x = 2.0",
            },
          },
        },
        {
          id: "b-08-e2",
          tier: "intermediate",
          title: "A bakery's rise and fall",
          prompt:
            "A bakery's weekly profit follows P(x) = −2x² + 20x − 18 (x in weeks, profit in thousand euro). (a) Find both zeros. (b) Find the turning point — its week and its height. (c) On which stretches does profit climb, and on which does it fall? (d) What should the bakery's owner mark on her calendar from this picture?",
          hint: "Divide everything by −2 to make the hunt kind, then find two numbers multiplying to 9 and adding to 10. The turn sits midway between the zeros.",
          solution: {
            approach:
              "Find the zeros by the b-06 lucky-numbers hunt (after dividing out the −2), place the turning point midway between them, compute its height, and read the climbs and falls from either side of the turn.",
            steps: [
              { do: "Hunt: two numbers multiplying to 9 and adding to 10 — that is 1 and 9.", math: "−2x² + 20x − 18 = 0   ⟺   x² − 10x + 9 = 0   ⟺   (x − 1)(x − 9) = 0" },
              { do: "Both zeros.", math: "x = 1   or   x = 9" },
              { do: "The turn sits midway between the zeros.", math: "x = (1 + 9) ÷ 2 = 5" },
              { do: "Height of the turn.", math: "P(5) = −2 × 25 + 100 − 18 = 32" },
              { do: "Probe either side to name the directions.", math: "P(3) = 24 < 32    P(7) = 24 < 32" },
            ],
            answer:
              "Zeros at week 1 and week 9; the turn is a peak of 32 thousand euro at week 5; profit climbs on weeks 1–5 and falls on weeks 5–9. The owner should circle week 5 — the top of the arc — and treat week 9 as the expiry date of this menu.",
            check: {
              code: "for w in (1, 3, 5, 7, 9):\n    print('week', w, '->', -2 * w * w + 20 * w - 18)",
              output: "week 1 -> 0\nweek 3 -> 24\nweek 5 -> 32\nweek 7 -> 24\nweek 9 -> 0",
            },
          },
        },
        {
          id: "b-08-e3",
          tier: "advanced",
          title: "The asymptote that runs the churn report",
          prompt:
            "A retention team models churn as C(m) = 8 + 40 ÷ (m + 1), in percent, where m is full months since launch. (a) What value does C creep toward as the months pile up, and why can it never actually get there? (b) Compute C(0), C(9) and C(99). (c) How close is the model to its floor by month 99, and which part of the recipe is doing the shrinking?",
          hint: "Ask what happens to 40 ÷ (m + 1) as m grows without bound. The gap to the floor IS that piece.",
          solution: {
            approach:
              "Watch the shrinking piece 40 ÷ (m + 1): as the months grow it melts toward zero without ever reaching it, so the whole story melts toward 8. Evaluate at the three months, then read off the remaining gap.",
            steps: [
              { do: "The shrinking piece.", math: "40 ÷ (m + 1) → 0  as  m grows   (1 ÷ 1000, 1 ÷ 1000000, …)" },
              { do: "So the whole story creeps toward its floor.", math: "C(m) = 8 + (shrinking piece) → 8" },
              { do: "Evaluate the three months.", math: "C(0) = 8 + 40 = 48    C(9) = 8 + 4 = 12    C(99) = 8 + 0.4 = 8.4" },
              { do: "The gap at month 99 is the shrinking piece itself.", math: "C(99) − 8 = 0.4 percentage points" },
            ],
            answer:
              "Churn creeps toward a floor of 8% but never reaches it, because the piece 40 ÷ (m + 1) shrinks forever toward zero without arriving. C(0) = 48%, C(9) = 12%, C(99) = 8.4% — by month 99 the model sits 0.4 points above its floor, and the entire gap is that one shrinking piece. The dashed-cap idea from the lesson's graph, now writing a retention report.",
            check: {
              code: "for m in (0, 9, 99):\n    c = 8 + 40 / (m + 1)\n    print(f'month {m}: churn {c:.4f}%  gap to floor {c - 8:.4f}')",
              output: "month 0: churn 48.0000%  gap to floor 40.0000\nmonth 9: churn 12.0000%  gap to floor 4.0000\nmonth 99: churn 8.4000%  gap to floor 0.4000",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-08-q1",
          prompt: "Where a graph crosses the VERTICAL axis is found by:",
          options: [
            "setting x = 0 and reading off y",
            "setting y = 0 and solving for x",
            "finding the highest point nearby",
            "dividing the rise by the run",
          ],
          correctIndex: 0,
          explanation:
            "The upright axis is where the feeding is zero, so substitute x = 0 — in y = m·x + b that leaves y = b, the loose number. Setting y = 0 finds the other crossing, on the horizontal axis; rise over run is the slope's job.",
        },
        {
          id: "b-08-q2",
          prompt: "A curve is called decreasing on a stretch when:",
          options: [
            "walking left to right, the height keeps falling",
            "its values there are all negative",
            "it approaches a line it never reaches",
            "it crosses the horizontal axis twice",
          ],
          correctIndex: 0,
          explanation:
            "Increasing and decreasing are directions of travel, not signs of values. A curve can decrease while staying high and positive — an oven cooling from 200°C, a loss shrinking toward zero — and it can increase while entirely below zero.",
        },
        {
          id: "b-08-q3",
          prompt: "An asymptote is best described as:",
          options: [
            "a line the curve approaches ever more closely but never reaches",
            "a line the curve crosses exactly twice",
            "the straight line through the curve's two zeros",
            "the steepest straight piece of the curve",
          ],
          correctIndex: 0,
          explanation:
            "An asymptote is a ceiling or floor the curve squeezes toward forever — like savings creeping at a 20 k€ cap — without ever landing on it. Crossings belong to intercepts, and steepness belongs to slope.",
        },
      ],

      misconceptions: [
        {
          myth: "A maximum is the highest point anywhere on the picture.",
          why: "Your eyes go to the top edge of the frame and declare a winner.",
          reality:
            "A maximum is a TURN: higher than both of its neighbours. Near the picture's right edge you only know 'highest so far' — the curve could climb again outside the frame, and endpoint highs are not turning points.",
        },
        {
          myth: "A smoothly connected curve means the quantity moved smoothly between the plotted points.",
          why: "The line is drawn through the dots, so continuity looks guaranteed.",
          reality:
            "Between sampled points the picture is a promise the data never made — the truth could jump, spike or dip invisibly. Always ask how many dots sit under the curve before trusting its smoothest bend.",
        },
        {
          myth: "Crossing zero means the quantity failed.",
          why: "Zero reads as 'nothing', and nothing reads as bad news.",
          reality:
            "Intercepts are answers to 'when does it equal nothing?' — break-even, touchdown, battery-empty — often the most useful points on the graph. A profit curve crossing zero at month 8 is not a failure; it is the expiry date of the story.",
        },
        {
          myth: "A falling curve means things are getting worse.",
          why: "Down looks bad on every dashboard you have ever seen.",
          reality:
            "Read the label, not the vibe: a falling loss curve is the model improving; falling churn is the product healing. Direction only becomes good or bad once you know what is being plotted.",
        },
      ],

      takeaways: [
        "A graph is a machine's whole story: feedings on the horizontal axis, answers on the upright one.",
        "Intercepts are the landings: x = 0 gives the upright-axis crossing, y = 0 gives the zeros.",
        "Increasing and decreasing are directions of travel, not the signs of the values.",
        "Maxima and minima are turns — higher (or lower) than both neighbours — not 'tallest thing on the page'.",
        "An asymptote is a line the curve approaches forever without touching: the ceilings and floors that shape the story.",
      ],
    },
    // =========================================================================
    // b-09 — POLYNOMIALS
    // =========================================================================
    {
      slug: "b-09",
      title: "Polynomials: Sums of Powers, Big and Small",
      minutes: 40,
      summary:
        "Polynomials are piles of power-terms — the all-purpose curves of data work. Degree sets the rank of the pile, the area grid multiplies them, roots are the landings again, and the far ends belong to the biggest power, always. This is also where polynomial regression comes from: flexible curves, built from the columns you already have.",
      objectives: [
        "Name a polynomial's degree, terms and coefficients, and evaluate it at any feeding",
        "Add polynomials term by term and multiply them with the every-term-times-every-term grid",
        "Explain why the highest power owns the far ends, and what odd versus even degree means there",
        "Find roots of friendly polynomials by factoring, and connect them to the picture's landings",
      ],
      prerequisites: ["b-08", "b-06"],

      analogy: {
        scene:
          "Every summer the beach pubs run a tug-of-war league, and one team is famous: three dockworkers, two teenagers and a very determined labrador. For the first seconds of any pull the teenagers and the labrador matter — they dig in, they lean back, and the rope trembles their way. But the dockworkers are the engine, and every pull ends the same way: the strongest pullers decide it, and the little helpers only chose how long the fun lasted. Regulars learned to call the winner by looking at the engine, not at the extras.",
        bridge:
          "A polynomial is that team built from powers: the gentler ingredients steer the story near home, but the biggest power is the engine — give the rope long enough and it alone decides where the whole thing ends up. Degree is team strength, and this lesson teaches you to read it off any recipe.",
      },

      intuition: [
        "A polynomial is a pile of ingredients added together, where every ingredient is a number times a feeding that has been multiplied by itself some whole number of times. One ingredient squares the feeding, another cubes it, another leaves it alone, and one is just a loose number standing by itself. The pile's rank is its biggest ingredient: a first-rank pile draws a straight road (b-05), a second-rank pile draws a single hill (b-06), and a third-rank pile adds a twist — a hill followed by a valley, one smooth S of a curve.",
        "Near home, every ingredient gets a say: the loose number plants the starting point, and the gentler ingredients shape the first steps of the story. But feed the pile something huge and the hierarchy turns brutal. Square a feeding and it grows fast; cube it and it grows absurdly fast — and the biggest ingredient swallows every smaller one. That is why a picture's two far ends are owned entirely by the top ingredient, and why you can name both ends of the story without doing any arithmetic at all: count the top rank, look at its number, done.",
        "The ends also keep a family habit. Even-rank piles end with both arms up or both arms down — the hill family you know from b-06. Odd-rank piles end with one arm up and one arm down — the S family. And the rank caps the bendiness: a third-rank curve can turn at most twice, a fourth-rank one at most three times. More rank means more possible bends, which is exactly why data people reach for higher ranks when a straight road cannot tell their story.",
        "That last move deserves its own paragraph because it is secretly a machine-learning workhorse. When a straight road cannot follow your data — a learning curve that dips before it rises, a cost that falls then climbs — you do not need a new kind of model. You keep the same trusted machinery and quietly feed it extra columns built by squaring and cubing the column you already have. The fit can now bend, dip and turn. That trick is called polynomial regression, and its brake is honesty about wiggle: past the true shape, extra rank starts fitting the noise instead of the story — memorising rather than learning.",
      ],

      terminology: [
        {
          term: "Polynomial",
          plain: "A recipe that is a pile of power-terms added together.",
          formal: "A sum of terms of the form a·xⁿ with whole-number powers n ≥ 0.",
        },
        {
          term: "Term",
          symbol: "a·xⁿ",
          plain: "One ingredient of the pile: a number times a power of the feeding.",
          formal: "A coefficient times a power of x; the coefficient is the number in front.",
        },
        {
          term: "Degree",
          symbol: "n",
          plain: "The biggest power in the pile — the recipe's rank on the growth ladder.",
          formal: "The largest exponent that appears with a non-zero coefficient.",
        },
        {
          term: "Leading term",
          plain: "The ingredient with the biggest power: the one that owns both far ends.",
          formal: "The term of highest degree; its coefficient decides the end behaviour.",
        },
        {
          term: "End behaviour",
          plain: "What the curve does at the far left and far right, where the engine takes over.",
          formal: "The direction of the graph as x grows or shrinks without bound.",
        },
        {
          term: "Root",
          symbol: "p(r) = 0",
          plain: "A landing: a feeding where the whole pile equals nothing.",
          formal: "A value r for which the polynomial evaluates to zero; also called a zero.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -0.4,
            xMax: 4.4,
            yMin: -3,
            yMax: 3,
            curves: [
              { expr: "a * x**3 + b * x**2 + c * x + d", label: "a·x³ + b·x² + c·x + d", color: "#7c3aed" },
            ],
            params: [
              { name: "a", label: "a (cubic engine — 0 unbends the S)", min: -2, max: 2, step: 0.25, initial: 1 },
              { name: "b", label: "b (square term)", min: -8, max: 8, step: 0.5, initial: -6 },
              { name: "c", label: "c (straight term)", min: -12, max: 12, step: 0.5, initial: 11 },
              { name: "d", label: "d (loose number)", min: -8, max: 8, step: 0.5, initial: -6 },
            ],
            points: [
              { x: 1, y: 0, label: "root (start values)" },
              { x: 2, y: 0, label: "root (start values)" },
              { x: 3, y: 0, label: "root (start values)" },
            ],
            caption:
              "Start values: (x − 1)(x − 2)(x − 3) = x³ − 6x² + 11x − 6 — three landings at 1, 2 and 3, two bends between them, and far ends pointing opposite ways (odd degree). Slide a toward 0 and watch the two bends straighten into b-06's parabola; slide d and the landings slide off the floor.",
          },
        },
        {
          kind: "lab",
          lab: "sequence-terms",
          title: "Growth showdown: the powers as a ladder",
        },
      ],

      derivation: {
        title: "Every term times every term — (x + 2)(x + 3) from the area grid",
        intro:
          "b-02 proved the distributive law with a rectangle. Rebuild that argument with a letter for one side, and the rule for multiplying brackets falls out complete: no term gets left behind, and the picture counts the pieces for you.",
        steps: [
          {
            do: "Read (x + 2)(x + 3) as the area of a rectangle whose sides measure x + 2 and x + 3.",
            math: "(x + 2) × (x + 3) = area of a rectangle",
            why: "A rectangle's area is side times side — the distributive law in disguise, exactly as in b-02.",
          },
          {
            do: "Cut the first side into two patches (x and 2) — the area splits accordingly.",
            math: "(x + 2)(x + 3) = (x + 2)·x + (x + 2)·3",
            why: "Splitting one side splits the whole into parts that add back — the distributive law, first use.",
          },
          {
            do: "Distribute over each patch: every term of the first bracket meets every term of the second.",
            math: "(x + 2)·x = x² + 2x    (x + 2)·3 = 3x + 6",
            why: "The distributive law again, once per patch — the same move as b-02, now with a letter side.",
          },
          {
            do: "Add the four patch areas: x by x, x by 3, 2 by x, and 2 by 3.",
            math: "x² + 3x + 2x + 6",
          },
          {
            do: "Merge the two same-shaped patches, 3x and 2x — combining like terms.",
            math: "x² + 5x + 6",
          },
          {
            do: "Check at x = 4: the sides are 6 and 7, and the expanded pile must agree.",
            math: "(4 + 2)(4 + 3) = 6 × 7 = 42    4² + 5 × 4 + 6 = 16 + 20 + 6 = 42 ✓",
          },
        ],
        result:
          "(x + 2)(x + 3) = x² + 5x + 6. Multiplying brackets is EVERY term of one times EVERY term of the other, once each: a 2-by-2 grid gives four patches, like patches merge — FOIL is just this grid wearing a nickname.",
      },

      examples: [
        {
          title: "Example 1 — Adding piles, term by term",
          problem:
            "Two suppliers quote monthly costs as C₁(x) = 2x² − x + 3 and C₂(x) = x² + 4x − 5, with x in hundred units. Write the combined cost (C₁ + C₂)(x), evaluate it at x = 3, and check that it equals C₁(3) + C₂(3).",
          steps: [
            { do: "Add the piles column by column: match powers with powers.", math: "(2x² − x + 3) + (x² + 4x − 5)" },
            { do: "Gather like powers.", math: "2x² + x² = 3x²    −x + 4x = 3x    3 − 5 = −2" },
            { do: "The combined recipe.", math: "(C₁ + C₂)(x) = 3x² + 3x − 2" },
            { do: "Feed 3 into the combined machine.", math: "3 × 9 + 3 × 3 − 2 = 27 + 9 − 2 = 34" },
            { do: "Check the other way: separately, then add.", math: "C₁(3) = 18    C₂(3) = 16    18 + 16 = 34 ✓" },
          ],
          answer:
            "(C₁ + C₂)(x) = 3x² + 3x − 2, and (C₁ + C₂)(3) = 34 = C₁(3) + C₂(3). Adding machines adds their answers at every single feeding — that is what adding the piles term by term means.",
          check: {
            code: "def c1(x):\n    return 2 * x * x - x + 3\n\ndef c2(x):\n    return x * x + 4 * x - 5\n\nprint('c1(3) =', c1(3), ' c2(3) =', c2(3))\nprint('combined(3) =', c1(3) + c2(3))",
            output: "c1(3) = 18  c2(3) = 16\ncombined(3) = 34",
          },
        },
        {
          title: "Example 2 — Multiplying piles: building a cube",
          problem:
            "A packaging formula is built as (x + 1)(x² + 2x + 1). Expand it into a single pile with the every-term-times-every-term rule, verify at x = 2 — and recognise what you built.",
          steps: [
            { do: "Multiply the x of the first bracket by every term of the second.", math: "x·(x² + 2x + 1) = x³ + 2x² + x" },
            { do: "Multiply the 1 by every term of the second.", math: "1·(x² + 2x + 1) = x² + 2x + 1" },
            { do: "Add the six pieces and combine likes.", math: "x³ + 2x² + x + x² + 2x + 1 = x³ + 3x² + 3x + 1" },
            { do: "Verify at x = 2.", math: "(2 + 1)(4 + 4 + 1) = 3 × 9 = 27    8 + 12 + 6 + 1 = 27 ✓" },
            { do: "Recognise the pile: it is the cube of side x + 1.", math: "(x + 1)³ = x³ + 3x² + 3x + 1" },
          ],
          answer:
            "(x + 1)(x² + 2x + 1) = x³ + 3x² + 3x + 1 = (x + 1)³. A bracket of two terms times a bracket of three gives 2 × 3 = 6 pieces before combining — and this particular pile happens to be a perfect cube, complete with a check that agrees at every feeding.",
          check: {
            code: "for x in (2, 5):\n    left = (x + 1) * (x * x + 2 * x + 1)\n    right = x**3 + 3 * x**2 + 3 * x + 1\n    print(x, left, right, left == right)",
            output: "2 27 27 True\n5 216 216 True",
          },
        },
      ],

      programming: {
        intro:
          "One recipe, two regimes. Near home the gentle ingredients boss the values around; far away the cubic engine owns everything. A tiny evaluator prints both regimes for the start-values cubic with landings at 1, 2 and 3 — and finds those landings by watching the sign flip between samples.",
        code: "def poly(x):\n    return x**3 - 6 * x**2 + 11 * x - 6\n\nprint('  x   poly(x)  verdict')\nfor x in (-3, 0, 1, 2, 3, 4, 6):\n    v = poly(x)\n    verdict = 'root' if v == 0 else ('positive' if v > 0 else 'negative')\n    print(f'{x:>3} {v:>9}   {verdict}')\nprint('far right, x = 50 :', poly(50))\nprint('far left,  x = -50:', poly(-50))",
        output: "  x   poly(x)  verdict\n -3      -120   negative\n  0        -6   negative\n  1         0   root\n  2         0   root\n  3         0   root\n  4         6   positive\n  6        60   positive\nfar right, x = 50 : 110544\nfar left,  x = -50: -140556",
        explanation: [
          "The verdict column flips negative → root → positive and back: a sign flip between two sample points means a landing hides between them — the b-08 zero-crossing reading skill, now in code.",
          "At x = 50 the engine piece x³ = 125 000 swamps −6x² = −15 000, 11x = 550 and the −6: the biggest power owns the far ends, which is why degree decides the shape.",
          "poly(50) = 110544 and poly(−50) = −140556 — opposite signs at the two horizons, the signature of odd degree: one end up, one end down.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Linear regression fits straight roads — but real data often bends. The fix is this lesson's trick: keep every piece of the linear-regression machinery, and quietly add extra columns built by squaring and cubing the column you already have. The model is still linear in its coefficients (that is why the machinery still works), yet the curve it fits can now hill, valley and turn. That is polynomial regression — one of the oldest and most honest flexible models in existence, and the standard first demonstration that 'linear models' can fit beautifully curved stories.",
          "The same idea powers polynomial kernels in support vector machines, which let the classifier build curved boundaries without ever explicitly writing down the power columns; and statisticians extend it into splines and basis expansions — polynomials stitched together piecewise for smooth, controllable flexibility. The warning travels with the power: raise the degree too far and the curve starts threading through every training point, fitting the noise instead of the story. The degree dial is turned by validation error, not enthusiasm.",
        ],
        usedBy: [
          "polynomial regression",
          "polynomial kernels in support vector machines",
          "feature engineering (adding x² and x³ as columns)",
          "splines and basis expansions in statistics",
        ],
      },

      exercises: [
        {
          id: "b-09-e1",
          tier: "beginner",
          title: "Rank the recipe",
          prompt:
            "A server-load model is p(x) = 5x³ − 2x + 7, where x is thousands of requests. (a) State the polynomial's degree. (b) List every coefficient by power — including the one that is missing in the recipe. (c) Evaluate p(2). (d) Which single term will own the model's two far ends, and why?",
          hint: "Degree is the biggest power, not the count of terms. The missing power still has a coefficient — zero.",
          solution: {
            approach:
              "Read the pile ingredient by ingredient: the biggest power gives the degree, each power has a coefficient (a missing power has coefficient 0), and evaluation is substitution as in b-01. The far ends belong to the biggest power.",
            steps: [
              { do: "The biggest power in the pile.", math: "degree = 3" },
              { do: "Coefficients by power, from x³ down to the loose number.", math: "x³: 5    x²: 0    x: −2    loose: 7" },
              { do: "Feed 2.", math: "p(2) = 5 × 8 − 2 × 2 + 7 = 40 − 4 + 7 = 43" },
              { do: "The engine is the x³ ingredient — powers outrank coefficients far out.", math: "5x³ owns both far ends" },
            ],
            answer:
              "Degree 3; coefficients (x³: 5, x²: 0, x: −2, loose: 7); p(2) = 43; and 5x³ owns both far ends, because for huge feedings the cubed piece grows so much faster than every other ingredient that they become rounding errors.",
            check: {
              code: "def p(x):\n    return 5 * x**3 - 2 * x + 7\n\nprint('p(2) =', p(2))\nprint('far out:', p(100), p(-100))",
              output: "p(2) = 43\nfar out: 4999807 -4999793",
            },
          },
        },
        {
          id: "b-09-e2",
          tier: "intermediate",
          title: "Multiply, then hunt the landings",
          prompt:
            "A demand model is built as the product (x + 4)(x − 5). (a) Expand it into a single pile using the every-term-times-every-term grid. (b) Verify your expansion at x = 2. (c) Find both roots of the expanded pile. (d) Which term owns the far ends, and do the two ends point the same way or opposite ways?",
          hint: "Four patches: x·x, x·(−5), 4·x, 4·(−5). For the ends, look at the degree and the leading sign.",
          solution: {
            approach:
              "Multiply with the b-02 area grid — every term of the first bracket times every term of the second — then verify by substitution, read the roots off the original brackets (a product is zero when a factor is zero), and settle the ends with the degree.",
            steps: [
              { do: "The four patches.", math: "x·x = x²    x·(−5) = −5x    4·x = 4x    4·(−5) = −20" },
              { do: "Add and combine likes.", math: "(x + 4)(x − 5) = x² − 5x + 4x − 20 = x² − x − 20" },
              { do: "Verify at x = 2.", math: "(2 + 4)(2 − 5) = 6 × (−3) = −18    4 − 2 − 20 = −18 ✓" },
              { do: "Roots: a product is nothing when a factor is nothing.", math: "x + 4 = 0   →   x = −4        x − 5 = 0   →   x = 5" },
              { do: "The ends: degree 2 with leading term +x² — both arms up.", math: "x² − x − 20 → both far ends point UP" },
            ],
            answer:
              "(x + 4)(x − 5) = x² − x − 20, verified at x = 2 (−18 both ways). The roots are x = −4 and x = 5 — b-06's landings, readable straight off the brackets. The far ends are owned by x²: even degree with a positive leading coefficient, so both arms point up.",
            check: {
              code: "def left(x):\n    return (x + 4) * (x - 5)\n\ndef right(x):\n    return x * x - x - 20\n\nfor x in (2, 0):\n    print(x, left(x), right(x))\nprint('roots:', -4, 5, '->', right(-4), right(5))",
              output: "2 -18 -18\n0 -20 -20\nroots: -4 5 -> 0 0",
            },
          },
        },
        {
          id: "b-09-e3",
          tier: "advanced",
          title: "A growth model with three landings",
          prompt:
            "A population model is q(x) = x³ − 4x. (a) Which term wins far out, and what does the model do at each far end? (b) Factor the recipe completely (the x is itself a factor) and find all three roots. (c) Evaluate q(10) and q(−10) and confirm the two ends disagree. (d) Is the model above or below zero between the roots −2 and 0? Test x = −1.",
          hint: "Factor out x first, then recognise the difference of squares. For (d), any test feeding between −2 and 0 settles it.",
          solution: {
            approach:
              "The far ends belong to the cubic engine, so settle them first by rank and sign. Then factor — pull out the shared x and finish with the difference of squares — read the three landings, verify the ends with two big feedings, and probe the stretch between roots with one test value.",
            steps: [
              { do: "The engine is x³: odd degree, positive leading coefficient.", math: "far left → DOWN,  far right → UP" },
              { do: "Factor out the shared x.", math: "x³ − 4x = x(x² − 4)" },
              { do: "Recognise the difference of squares from b-06.", math: "x(x − 2)(x + 2)" },
              { do: "All three landings.", math: "x = 0    x = 2    x = −2" },
              { do: "Confirm the ends with two big feedings.", math: "q(10) = 1000 − 40 = 960    q(−10) = −1000 + 40 = −960" },
              { do: "Probe between −2 and 0.", math: "q(−1) = −1 + 4 = 3 > 0 — above zero" },
            ],
            answer:
              "The x³ engine owns the far ends: down on the left, up on the right, confirmed by q(10) = 960 versus q(−10) = −960. Fully factored: x(x − 2)(x + 2), so the landings are −2, 0 and 2. Between −2 and 0 the model sits above zero (q(−1) = 3) — three landings cut the story into four stretches with alternating signs.",
            check: {
              code: "def q(x):\n    return x**3 - 4 * x\n\nfor x in (-2, -1, 0, 2, 10, -10):\n    print(x, '->', q(x))",
              output: "-2 -> 0\n-1 -> 3\n0 -> 0\n2 -> 0\n10 -> 960\n-10 -> -960",
            },
          },
        },
      ],

      quiz: [
        {
          id: "b-09-q1",
          prompt: "The degree of 4x³ − x + 9 is:",
          options: ["3", "4", "9", "1"],
          correctIndex: 0,
          explanation:
            "Degree is the biggest power with a non-zero coefficient — here 3, from 4x³. The 4 is a coefficient, the 9 is a constant, and the number of terms (three of them) has nothing to do with degree.",
        },
        {
          id: "b-09-q2",
          prompt:
            "Multiplying (x + 2)(x + 3) with the area grid, how many patch products appear BEFORE combining like terms?",
          options: [
            "4 — every term of one bracket times every term of the other",
            "2 — matching terms only: x·x and 2·3",
            "3 — the number of terms in the final answer",
            "6 — all pairs, counted with repeats",
          ],
          correctIndex: 0,
          explanation:
            "The grid is 2 by 2: x², 3x, 2x and 6 — four patches, and then 3x + 2x merge into 5x. The 'matching terms only' habit is addition's rule smuggled into multiplication: it gives x² + 6, which is wrong at every feeding except 0.",
        },
        {
          id: "b-09-q3",
          prompt:
            "As x grows huge and positive, which term of −2x³ + 500x² + 7 decides the sign of the whole pile?",
          options: [
            "−2x³ — the highest power eventually beats every lower one",
            "500x² — its coefficient is far bigger",
            "7 — constants never change, so they win",
            "they stay perfectly balanced forever",
          ],
          correctIndex: 0,
          explanation:
            "Powers outrank coefficients: once x passes 250, the −2x³ piece outweighs 500x² — and the gap only widens from there. Near home the 500x² term dominates, which is exactly why end behaviour is about the far horizon, not the neighbourhood.",
        },
      ],

      misconceptions: [
        {
          myth: "The biggest coefficient owns the far ends.",
          why: "500 looks mightier than 2, and near home it genuinely is.",
          reality:
            "Powers outrank coefficients. In −2x³ + 500x², once x passes 250 the cubic piece outweighs the square piece, and the gap only widens. Degree, not coefficient size, owns the ends.",
        },
        {
          myth: "Degree counts the terms in the recipe.",
          why: "Both notions feel like 'how big is this expression', and school examples often have degree equal to the term count.",
          reality:
            "Degree is the single biggest power: 4x³ − x + 9 has degree 3 with three terms, and x³ alone has degree 3 with one term. Counting terms tells you nothing about rank.",
        },
        {
          myth: "More degree means a better fit — crank it up.",
          why: "A higher-degree curve can pass through every training point, and passing through points looks like success.",
          reality:
            "Past the true shape, the extra wiggle starts fitting noise — memorising, not learning. Validation error picks the degree, and the winner is often embarrassingly small.",
        },
        {
          myth: "You multiply brackets by multiplying matching terms, like adding.",
          why: "Addition works column by column, and every operation that resembles it inherits the habit.",
          reality:
            "Multiplication is the area grid: EVERY term times EVERY term. (x + 2)(x + 3) has four patches, not two — the matching-terms shortcut gives x² + 6, which disagrees with the truth at every feeding except 0.",
        },
      ],

      takeaways: [
        "A polynomial is a pile of power-terms; its degree is the biggest power in the pile.",
        "Multiplying brackets is the area grid: every term times every term, once each.",
        "Roots are the landings again — b-06's skill, now for piles of any rank.",
        "Degree owns the far ends: even rank ends both ways alike, odd rank ends one up and one down.",
        "Polynomial regression is linear regression plus power-columns — flexible curves, with validation as the wiggle brake.",
      ],
    },
    // __PART_B_CONTINUE__
  ],

  // =========================================================================
  // PART B ASSESSMENT
  // =========================================================================
  assessment: {
    questions: [
      {
        id: "b-as-1",
        prompt: "A streaming plan costs 9 + 2·n euro per month, where n is the number of rented movies. What is the bill for a month with n = 7?",
        options: ["77", "23", "25", "16"],
        correctIndex: 1,
        explanation:
          "Substitute: 9 + 2 × 7 = 9 + 14 = 23. Answering 77 computes (9 + 2) × 7 — multiplying the base fee too; 25 does 9 × 2 + 7; 16 quietly drops the coefficient.",
      },
      {
        id: "b-as-2",
        prompt: "Solve 4x + 3 = 23.",
        options: ["5", "6.5", "20", "16"],
        correctIndex: 0,
        explanation:
          "Subtract 3 from both sides (4x = 20), then divide by 4 (x = 5). The 6.5 comes from adding 3 instead of subtracting; 20 forgets to divide; 16 subtracts the 4 as well.",
      },
      {
        id: "b-as-3",
        prompt: "Solve −3x ≥ 12.",
        options: ["x ≥ −4", "x ≤ −4", "x ≥ 4", "x ≤ 4"],
        correctIndex: 1,
        explanation:
          "Divide both sides by −3 and FLIP the sign: dividing by a negative mirrors the number line, so left and right swap. x ≤ −4 — check x = −5: −3 × (−5) = 15 ≥ 12 ✓.",
      },
      {
        id: "b-as-4",
        prompt: "A tutor's monthly pay is modelled by P = 300 + 15·h, where h is tutoring hours. What does the 15 mean?",
        options: [
          "Her pay before any tutoring happens",
          "The extra pay each additional hour brings",
          "The total number of hours she works",
          "Her hourly pay after 15 months",
        ],
        correctIndex: 1,
        explanation:
          "The coefficient of h is the rate: every extra hour adds 15 euro. The 300 is the intercept — the pay before any hours; the letters count hours, not months.",
      },
      {
        id: "b-as-5",
        prompt: "Solve x² − 9 = 0.",
        options: ["x = 3 only", "x = −3 only", "x = 3 or x = −3", "x = 9 or x = −9"],
        correctIndex: 2,
        explanation:
          "x² = 9, and TWO numbers square to 9: 3 and −3. Both check: 3² = 9 and (−3)² = 9. Forgetting the negative root is the classic calculator habit (√9 = 3) carried into equations.",
      },
      {
        id: "b-as-6",
        prompt: "If f(x) = 2x + 1, what is f(5)?",
        options: ["11", "10", "26", "7"],
        correctIndex: 0,
        explanation:
          "f(5) feeds 5 into the machine: 2 × 5 + 1 = 11. The 10 forgets the +1; the 26 reads 2x as x² (25 + 1); the 7 adds 2 + 5. f(5) is 'f of 5', never 'f times 5'.",
      },
    ],
  },

  // =========================================================================
  // PART B WORKSHOP
  // =========================================================================
  workshop: {
    title: "Workshop B — The Break-Even Machine",
    brief:
      "You are the analyst for a small product launch. The numbers are simple: a fixed cost (rent, licences — paid once " +
      "no matter what), a cost per unit (materials), and a selling price. Your program must find the break-even point — " +
      "the quantity where revenue finally catches up with cost, which is one linear equation — print an honest profit " +
      "table for quantities 0 through N, and report the first quantity that is strictly profitable, which is an " +
      "inequality doing real work. Part B in one program: variables, substitution, a linear equation, and an inequality.",
    requirements: [
      "Compute the per-unit margin (price minus unit cost) and print it",
      "Solve the break-even equation PRICE·q = UNIT_COST·q + FIXED for q and print the result",
      "Print a table of revenue, cost and profit for every whole quantity from 0 to N inclusive",
      "Find and print the first quantity whose profit is strictly greater than zero — the inequality in action",
      "Match the expected output exactly: q right-aligned in 3 columns, the money columns in 8, exactly as in the reference format",
    ],
    steps: [
      "Write the three money facts as constants — FIXED, UNIT_COST, PRICE — using the starter's values, plus N for the table length",
      "Compute the margin and the break-even quantity: the whole linear equation collapses to FIXED ÷ margin",
      "Loop q from 0 to N; for each q compute revenue = PRICE·q, cost = UNIT_COST·q + FIXED, profit = revenue − cost, and print the row",
      "While looping, remember the first q where profit > 0 (strictly — break-even itself does not count as profit)",
      "After the table, print the first strictly profitable quantity and the profit at q = N, then check yourself against the expected output",
    ],
    starter:
      "FIXED = 500        # rent and licences: paid once, whatever happens\nUNIT_COST = 20     # materials for one unit\nPRICE = 45         # what one unit sells for\nN = 25             # print the table up to this quantity\n\n# TODO: compute the per-unit margin (price minus unit cost) and print it\n\n# TODO: break-even is where revenue equals cost: PRICE*q = UNIT_COST*q + FIXED\n#       solve that linear equation for q and print it\n\n# TODO: print the header line, then loop q from 0 to N inclusive:\n#       revenue = PRICE*q, cost = UNIT_COST*q + FIXED, profit = revenue - cost\n#       print each row with q in a 3-wide column and the money in 8-wide columns\n\n# TODO: remember the FIRST q whose profit is strictly greater than zero\n\n# TODO: after the table, print the first strictly profitable quantity\n#       and the profit at q = N\n",
    solution:
      "FIXED = 500        # rent and licences: paid once, whatever happens\nUNIT_COST = 20     # materials for one unit\nPRICE = 45         # what one unit sells for\nN = 25             # print the table up to this quantity\n\nmargin = PRICE - UNIT_COST\n\n# Break-even: revenue equals cost.  PRICE*q = UNIT_COST*q + FIXED\nbreak_even = FIXED / margin\nprint(f'Margin per unit: {margin}')\nprint(f'Break-even at q = {break_even:g} units')\n\nprint(f'{\"q\":>3} {\"revenue\":>8} {\"cost\":>8} {\"profit\":>8}')\nfirst_profitable = None\nfor q in range(N + 1):\n    revenue = PRICE * q\n    cost = UNIT_COST * q + FIXED\n    profit = revenue - cost\n    if profit > 0 and first_profitable is None:\n        first_profitable = q\n    print(f'{q:>3} {revenue:>8} {cost:>8} {profit:>8}')\n\nprint(f'First strictly profitable quantity: {first_profitable}')\nprint(f'Profit at q = {N}: {PRICE * N - (UNIT_COST * N + FIXED)}')\n",
    expectedOutput: "Margin per unit: 25\nBreak-even at q = 20 units\n  q  revenue     cost   profit\n  0        0      500     -500\n  1       45      520     -475\n  2       90      540     -450\n  3      135      560     -425\n  4      180      580     -400\n  5      225      600     -375\n  6      270      620     -350\n  7      315      640     -325\n  8      360      660     -300\n  9      405      680     -275\n 10      450      700     -250\n 11      495      720     -225\n 12      540      740     -200\n 13      585      760     -175\n 14      630      780     -150\n 15      675      800     -125\n 16      720      820     -100\n 17      765      840      -75\n 18      810      860      -50\n 19      855      880      -25\n 20      900      900        0\n 21      945      920       25\n 22      990      940       50\n 23     1035      960       75\n 24     1080      980      100\n 25     1125     1000      125\nFirst strictly profitable quantity: 21\nProfit at q = 25: 125",
    concepts: ["variables and substitution", "linear equations", "inequalities", "reading a break-even point"],
  },
};
