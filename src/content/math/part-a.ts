/**
 * PART A — FOUNDATIONS: Numbers and How They Behave
 *
 * Nine lessons, zero assumptions: numbers, fractions, decimals, percentages,
 * ratios, proportions, powers, roots, logarithms. The part everything else
 * in data science quietly stands on.
 *
 * Authoring rules (mirrored in scripts/verify-math-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine).
 */
import type { MathPart } from "@/lib/mathcourse/types";
import { areaGrid, barModel, flowDiagram, fractionPie, numberline } from "@/lib/mathcourse/svgfig";

export const partA: MathPart = {
  letter: "A",
  title: "Foundations: Numbers and How They Behave",
  tagline: "The number sense data work quietly assumes — rebuilt from zero",
  description:
    "Fractions you last met at age twelve. Percentages that always felt like traps. Logarithms you " +
    "have been pretending to understand. This part takes all of it back to the number line, where every " +
    "rule becomes something you can see and touch — and shows where each one hides inside data work.",
  outcomes: [
    "Move around the number line with confidence — negatives, fractions, decimals, all of it",
    "Compute percentages, ratios and proportional splits without the classic traps",
    "See powers, roots and logarithms as one single family of ideas",
    "Verify every arithmetic claim in Python instead of trusting anyone's mental math",
  ],
  lessons: [
    // =========================================================================
    // a-01 — NUMBERS
    // =========================================================================
    {
      slug: "a-01",
      title: "Numbers: The Line You Already Know How to Walk",
      minutes: 30,
      summary:
        "The number line — the one picture that makes negatives, order, and distance obvious — and the families of numbers data work actually uses.",
      objectives: [
        "Place any number — negative, fraction, or decimal — on the number line",
        "Add and subtract signed numbers by walking, not by memorizing sign rules",
        "Use absolute value as distance, not as 'chop off the minus'",
        "Name the number families (integers, rationals, irrationals) and say why data people care",
      ],
      prerequisites: [],

      analogy: {
        scene:
          "You are in a hotel. The lobby is floor 0. You ride up to floor 3 to visit a friend, then discover the gym is in the basement, three floors below the lobby. The elevator never asks whether '3' is a scary number — it just counts floors up from the lobby, and floors below the lobby get a minus sign. Nobody in that elevator is bad at math. Everybody in that elevator reads floor −2 without blinking, because the building gave them a picture: a vertical line of floors with the lobby in the middle.",
        bridge:
          "Mathematicians use exactly that picture — rotated to horizontal — for all numbers. It is called the number line, and once you see every number as a position on it, subtraction, negatives, and distance stop being rules to memorize and start being walks you already know how to take.",
      },

      intuition: [
        "Draw a horizontal line, pick any point on it, and call that point zero. Pick a direction (right) and a step size, and mark off 1, 2, 3… going right. The same marks going left get minus signs: −1, −2, −3. That is the whole machine. Every number is just a place on this line, and 'bigger' always means 'further right' — which settles every ordering argument instantly: −7 is smaller than −2 for the same reason floor −7 is lower than floor −2. Nothing about seven being 'bigger' than two matters; position beats size.",
        "Addition is walking. To compute 3 + (−8), stand at 3 and walk 8 steps in the direction the second number points — left, because it is negative. You pass 0 and land at −5. Subtraction is the same walk in reverse: 3 − 8 means stand at 3, then walk 8 steps against the direction of 8 — against right means left — so you also land at −5. This is why every 'two negatives make a plus' rule is really just a statement about walking directions, and why −(−5) is 5: reversing a reversal points you back the original way.",
        "Distance is the last gift of the line. The distance between two numbers does not care which is bigger, so we measure it with absolute value: |a − b| is 'how far apart', always zero or positive. |−4| = 4 because −4 lives four steps from 0. Data science leans on this constantly: an error of −4 and an error of +4 are equally wrong, and 'how wrong' is a distance. The families of numbers — counting numbers, integers, fractions, and the endless-decimal numbers like π that no fraction can ever capture — are just progressively larger guest lists for who gets to stand on the line.",
      ],

      terminology: [
        {
          term: "Number line",
          symbol: "ℝ",
          plain: "The infinite ruler every number lives on; right means bigger.",
          formal: "A straight line in which every real number corresponds to exactly one point, ordered by position.",
        },
        {
          term: "Integer",
          symbol: "ℤ",
          plain: "Whole numbers and their negatives: … −2, −1, 0, 1, 2 …",
          formal: "The set {…, −2, −1, 0, 1, 2, …}; counts with direction, no fractions in between.",
        },
        {
          term: "Negative number",
          plain: "A position left of zero; a quantity owed or a direction reversed.",
          formal: "A real number x with x < 0; on the line, every point left of 0.",
        },
        {
          term: "Absolute value",
          symbol: "|x|",
          plain: "How far a number is from zero, ignoring direction.",
          formal: "|x| = x if x ≥ 0, and −x if x < 0; the distance from x to 0.",
        },
        {
          term: "Rational number",
          symbol: "ℚ",
          plain: "Any number you can write as a fraction of two integers.",
          formal: "Any p/q with p, q integers and q ≠ 0; its decimal expansion repeats or terminates.",
        },
        {
          term: "Irrational number",
          plain: "Numbers no fraction can ever pin down — decimals that run forever without repeating.",
          formal: "A real number that is not rational, e.g. √2 or π; its decimal expansion is infinite and non-repeating.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "number-line",
          title: "Drag two numbers, then zoom in",
        },
        {
          kind: "figure",
          spec: {
            svg: numberline({
              min: -8,
              max: 8,
              marks: [
                { at: -5, label: "−5", color: "#dc2626" },
                { at: 0, label: "0 (the lobby)", color: "#059669" },
                { at: 3, label: "3", color: "#0ea5e9" },
              ],
              shade: { from: -5, to: 3 },
            }),
            caption: "From −5 to 3: the shaded walk is 8 steps — that is |3 − (−5)|, the distance between them.",
            alt: "A number line from minus eight to eight with the points minus five, zero and three marked and the interval between minus five and three shaded.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["Counting 1, 2, 3…", "…plus zero & negatives: ℤ", "…plus all fractions: ℚ", "…plus √2, π and friends: ℝ"]),
            caption: "Each number family is the previous one plus more residents — every new member still gets a spot on the same line.",
            alt: "A flow diagram showing nested number families from counting numbers through integers and rationals to the reals.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: subtracting by walking backwards",
        intro:
          "School teaches 'minus minus makes plus' as a law from the sky. The line shows it is just walking directions — in three honest steps.",
        steps: [
          {
            do: "Say what subtraction means: from the first number, walk in the direction opposite to the second number.",
            math: "3 − 5   means: start at 3, walk 5 steps LEFT (against 5's direction)",
            why: "Subtracting a number undoes adding it — an anti-walk.",
          },
          {
            do: "Now subtract a negative: 3 − (−5). The second number points LEFT, so walking against it means walking RIGHT.",
            math: "3 − (−5)   means: start at 3, walk 5 steps RIGHT",
            why: "The opposite of the opposite is the original direction.",
          },
          {
            do: "But 'walk 5 steps right' is exactly what adding +5 does. So removing a debt of 5 lands you where a gift of 5 would.",
            math: "3 − (−5) = 3 + 5 = 8",
          },
          {
            do: "Run the same logic on double negatives: −(−5) is 'the opposite of the opposite of 5', which points right again.",
            math: "−(−5) = +5      and in general   a − b = a + (−b)",
          },
        ],
        result: "Subtracting is adding the opposite: a − b = a + (−b), and −(−b) = b. Every sign rule is a walking direction.",
      },

      examples: [
        {
          title: "Example 1 — The cold front",
          problem: "At 9 a.m. the temperature is 4°C. Over six hours it drops 11 degrees, then rises 3. What is the final temperature?",
          steps: [
            { do: "Start at 4 on the line.", math: "position = 4" },
            { do: "A drop of 11 is a walk of −11: pass 0, keep going 7 more steps left.", math: "4 + (−11) = −7" },
            { do: "A rise of 3 walks right from −7.", math: "−7 + 3 = −4" },
          ],
          answer: "−4°C (four below zero).",
          check: {
            code: "temp = 4\nfor change in (-11, 3):\n    temp = temp + change\nprint(temp)\nprint(abs(temp), 'degrees from zero')",
            output: "-4\n4 degrees from zero",
            note: "Python's abs() is exactly our |·|: distance from zero.",
          },
        },
        {
          title: "Example 2 — Who is closer?",
          problem: "Two predictions miss a target of 0: model A lands at −4.2, model B at +3.9. Which prediction is closer to the truth, and by how much?",
          steps: [
            { do: "Closeness to 0 is distance: absolute value.", math: "|−4.2| = 4.2      |3.9| = 3.9" },
            { do: "Compare distances: 3.9 < 4.2, so model B sits nearer zero.", math: "3.9 − 3.9 = 0? no — compare: 4.2 − 3.9 = 0.3" },
            { do: "Model B wins by 0.3 units of error.", math: "|−4.2| − |3.9| = 0.3" },
          ],
          answer: "Model B is closer to the target by 0.3 — and notice the sign of each error told us direction (too low vs too high), while the absolute value told us how wrong.",
        },
      ],

      programming: {
        intro:
          "The number line is a mental model; Python is where you stop doing it in your head. Signed arithmetic, ordering, and distance all have direct built-ins, and sorting a mixed list of positives and negatives is the number line doing your bidding.",
        code: "readings = [-2.5, 3, 0, -7.25, 1.5, -0.5]\n\nprint('sorted (left to right on the line):', sorted(readings))\nprint('smallest:', min(readings), ' largest:', max(readings))\nprint('range they span:', max(readings) - min(readings))\n\nfor r in readings:\n    print(f'{r:+.2f} is {abs(r):.2f} from zero')",
        output: "sorted (left to right on the line): [-7.25, -2.5, -0.5, 0, 1.5, 3]\nsmallest: -7.25  largest: 3\nrange they span: 10.25\n-2.50 is 2.50 from zero\n+3.00 is 3.00 from zero\n+0.00 is 0.00 from zero\n-7.25 is 7.25 from zero\n+1.50 is 1.50 from zero\n-0.50 is 0.50 from zero",
        explanation: [
          "`sorted()` lays the values left to right on the number line — no sign rules needed, position decides.",
          "`min` and `max` are the two ends of the walk; their difference is the span, exactly the |max − min| distance.",
          "The `f'{r:+.2f}'` format forces the sign to appear (even +), which makes direction explicit in reports.",
          "`abs()` is the absolute value: the distance reading that treats −7.25 and +7.25 as equally far from the truth.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every dataset is a table of numbers, and before any model sees them, someone asks: where is zero, and what does one step mean? Feature scaling — moving and stretching columns so they sit in comparable ranges — is literally arithmetic on number-line positions: subtract the mean (slide the line so the center is 0) and divide by the spread (choose the step size). A model comparing 'salary: 0 to 200,000' with 'age: 0 to 90' is comparing walks measured with wildly different rulers, and it gets dizzy in exactly the way you would.",
          "Signed numbers also carry direction in every error signal. A prediction of −4 versus +4 points tells a regression model which way to push its next guess, while the absolute value |error| tells it how much to care. When you later meet gradient descent, you will find it is nothing but this: read the sign, feel the distance, take a step.",
        ],
        usedBy: ["feature standardization", "error metrics (MAE)", "gradient directions", "temperature/offset features"],
      },

      exercises: [
        {
          id: "a-01-e1",
          tier: "beginner",
          title: "Ordering and walking",
          prompt:
            "A diver starts at depth 2 metres below the surface (position −2 on a vertical line, where 0 is the surface). She descends 5 more metres, then rises 8 metres, then descends 1 metre. (a) Where does she end up? (b) How far is that from the surface? (c) What single number describes her total descent below the start?",
          hint: "Track position as a running total; 'descends 5' means add −5.",
          solution: {
            approach:
              "Keep one running position, updating it with a signed step for each move; then read distances off the line with absolute value.",
            steps: [
              { do: "Start at −2 and descend 5 (add −5).", math: "−2 + (−5) = −7" },
              { do: "Rise 8 (add +8).", math: "−7 + 8 = +1" },
              { do: "Descend 1 (add −1).", math: "1 + (−1) = 0" },
              { do: "Distance from surface (position 0):", math: "|0 − 0| = 0 — she ends exactly at the surface." },
              { do: "Total descent below the START (−2) is measured by how far the lowest point, −7, sat below −2:", math: "|−7 − (−2)| = 5 metres at the deepest." },
            ],
            answer: "Ends at 0 (the surface); distance to surface 0 m; deepest point 5 m below her start.",
            check: {
              code: "pos = -2\nfor step in (-5, 8, -1):\n    pos += step\nprint('final position:', pos)\nprint('distance from surface:', abs(pos - 0))",
              output: "final position: 0\ndistance from surface: 0",
            },
          },
        },
        {
          id: "a-01-e2",
          tier: "intermediate",
          title: "Errors as signed distances",
          prompt:
            "Five temperature forecasts (in °C) are compared against the actual value, 2.0. The predictions are: 5.5, −1.0, 2.0, −4.5, 3.5. For each, compute the signed error (prediction minus actual) and the absolute error. Which forecast was best? What is the mean signed error, and why is it smaller in size than the mean absolute error?",
          hint: "Signed error = prediction − actual (keeps direction); absolute error = |signed error| (keeps only size).",
          solution: {
            approach:
              "Compute each error as a signed number, then take absolute values for the 'how wrong' column; average both columns and compare what each average means.",
            steps: [
              { do: "Signed errors (prediction − 2.0):", math: "+3.5,  −3.0,  0.0,  −6.5,  +1.5" },
              { do: "Absolute errors:", math: "3.5,  3.0,  0.0,  6.5,  1.5" },
              { do: "Best forecast: smallest absolute error — the third one (exactly right).", math: "min |error| = 0.0" },
              { do: "Mean signed error (bias — does the forecaster run hot or cold?):", math: "(3.5 − 3.0 + 0.0 − 6.5 + 1.5) / 5 = −4.5/5 = −0.9" },
              { do: "Mean absolute error (typical miss size):", math: "(3.5 + 3.0 + 0.0 + 6.5 + 1.5) / 5 = 14.5/5 = 2.9" },
              { do: "The bias is smaller because opposite signs cancel; the MAE has nowhere to hide.", math: "|−0.9| < 2.9" },
            ],
            answer: "Best: the 2.0 forecast (zero error). Mean signed error −0.9°C (runs slightly cold on average); mean absolute error 2.9°C. Signed errors cancel; distances don't — that's why we track both.",
            check: {
              code: "actual = 2.0\npreds = [5.5, -1.0, 2.0, -4.5, 3.5]\nerrs = [p - actual for p in preds]\nprint('signed:', [round(e, 2) for e in errs])\nprint('absolute:', [abs(e) for e in errs])\nprint('bias:', sum(errs) / len(errs))\nprint('MAE:', sum(abs(e) for e in errs) / len(errs))",
              output: "signed: [3.5, -3.0, 0.0, -6.5, 1.5]\nabsolute: [3.5, 3.0, 0.0, 6.5, 1.5]\nbias: -0.9\nMAE: 2.9",
            },
          },
        },
        {
          id: "a-01-e3",
          tier: "advanced",
          title: "The number line as a data story",
          prompt:
            "A small store's daily profit (in hundreds) over a week is [−3, −1, 2, −2, 5, 4, −5]. Compute: (a) the total for the week; (b) the number of profitable days (position > 0); (c) the biggest single-day swing between consecutive days; (d) the day index (0-based) of the worst day. Verify each answer in Python with the exact numbers above.",
          hint: "Consecutive swings are differences between neighbours: swing_i = day[i+1] − day[i]; the biggest swing is the max absolute value of those.",
          solution: {
            approach:
              "Translate each question into one number-line operation: total = sum (a walk), profitable days = count of positives, swings = consecutive differences, worst day = position of the minimum.",
            steps: [
              { do: "Total: add all seven signed numbers.", math: "−3 −1 +2 −2 +5 +4 −5 = 0 — the week breaks even." },
              { do: "Profitable days: count positions right of 0.", math: "days > 0: 2, 5, 4 → 3 days" },
              { do: "Consecutive swings: differences between neighbours.", math: "swings: +2, +3, −4, +7, −1, −9" },
              { do: "Biggest swing by absolute value:", math: "|−9| = 9 (from +4 on day 5 down to −5 on day 6)" },
              { do: "Worst day: minimum position.", math: "min = −5 at index 6" },
            ],
            answer: "Week total 0 (break-even); 3 profitable days; biggest swing 9 (hundreds) between Friday's +4 and Saturday's −5; worst day is index 6 (−500).",
            check: {
              code: "week = [-3, -1, 2, -2, 5, 4, -5]\nprint('total:', sum(week))\nprint('profitable days:', sum(1 for d in week if d > 0))\nswings = [week[i+1] - week[i] for i in range(len(week) - 1)]\nprint('swings:', swings)\nprint('biggest swing:', max(abs(s) for s in swings))\nprint('worst day index:', week.index(min(week)), 'with', min(week))",
              output: "total: 0\nprofitable days: 3\nswings: [2, 3, -4, 7, -1, -9]\nbiggest swing: 9\nworst day index: 6 with -5",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-01-q1",
          prompt: "Which list is in order from smallest to largest?",
          options: ["−3, −7, 0, 2", "−7, −3, 0, 2", "0, −3, −7, 2", "2, 0, −3, −7"],
          correctIndex: 1,
          explanation:
            "On the line, 'smaller' means further left: −7 < −3 < 0 < 2. The common error is ranking by 'size with the minus ignored' (−3 before −7), which is exactly backwards for negatives.",
        },
        {
          id: "a-01-q2",
          prompt: "What is 5 − 12?",
          options: ["7", "−7", "17", "−17"],
          correctIndex: 1,
          explanation: "Stand at 5 and walk 12 left — you cross 0 after 5 steps and continue 7 more: −7. Or see it as 5 + (−12) = −7.",
        },
        {
          id: "a-01-q3",
          prompt: "The distance between −5 and 3 on the number line is:",
          options: ["2", "8", "−8", "15"],
          correctIndex: 1,
          explanation: "Distance is |3 − (−5)| = |3 + 5| = 8. It can never be negative, and it counts the whole walk from one point to the other — 5 steps to reach 0, then 3 more.",
        },
      ],

      misconceptions: [
        {
          myth: "−7 is bigger than −2 because 7 is bigger than 2.",
          why: "We learn 'bigger number wins' before we ever meet negatives, and the habit sticks.",
          reality: "On the line, bigger always means further RIGHT. −7 sits left of −2, so −7 < −2 — floor −7 is lower than floor −2.",
        },
        {
          myth: "Absolute value means 'delete the minus sign'.",
          why: "That is literally what it looks like it does, most of the time.",
          reality: "It measures distance from zero. |x| = 4 asks 'which numbers live exactly 4 steps from 0?' and has TWO answers: 4 and −4. Deleting minus signs is a side effect, not the meaning.",
        },
        {
          myth: "Subtracting makes things smaller.",
          why: "With two positive numbers it always did, all through childhood.",
          reality: "Subtracting a negative ADDS: 3 − (−5) = 8. What shrinks a number is subtracting something to its right; direction is what matters, not the operation's name.",
        },
      ],

      takeaways: [
        "Every number is a position; 'bigger' means 'further right' — position beats habit.",
        "Addition is a walk, subtraction is the anti-walk; a − b = a + (−b) explains every sign rule at once.",
        "|a − b| is the distance between a and b — the birthplace of every 'how wrong were we?' metric.",
        "Integers, rationals and irrationals are guest lists on the same line; data brings all of them.",
      ],
    },
    // =========================================================================
    // a-02 — FRACTIONS
    // =========================================================================
    {
      slug: "a-02",
      title: "Fractions: Counting Pieces, Not Guessing",
      minutes: 35,
      summary:
        "Fractions as a count of same-size pieces — why adding demands a common piece size, why multiplying is an overlapping area that shrinks, and how to compute them exactly in Python.",
      objectives: [
        "Read any fraction as 'how many pieces, of what size' — never as two unrelated numbers",
        "Re-cut fractions to a common denominator and add, subtract and compare them without the classic traps",
        "Multiply fractions as overlapping area, and predict that answers land smaller than the inputs",
        "Move between mixed numbers and improper fractions, and let Python's Fraction do the arithmetic exactly",
      ],
      prerequisites: ["a-01"],

      analogy: {
        scene:
          "You are baking brownies with a niece on a Sunday afternoon. The recipe card is greasy and half-illegible, so you work with scoops: one big scoop, one small scoop. She reads 'three small scoops of flour' and dumps in three — then proudly announces she also added three scoops of cocoa. You look at her bowl: she used the big scoop for the flour and the small one for the cocoa, and now the batter is a sludge. Nobody in that kitchen doubts that she can count to three. The count was never the problem; the size of the scoop was.",
        bridge:
          "A fraction is a way of writing exactly that pair of facts — how many scoops you took, and which scoop you used. The top number counts the pieces, the bottom number names the size of each piece. Once you refuse to talk about one without the other, every fraction rule stops being a mystery and becomes kitchen common sense.",
      },

      intuition: [
        "Every fraction you will ever meet is a two-part label: a count of pieces, and the size of those pieces. The bottom number names the piece size — it tells you the whole was cut into that many equal parts. The top number tells you how many of those parts you are holding. So when someone asks which is bigger, two thirds or three fifths, they are really asking: two somewhat-larger pieces, or three somewhat-smaller ones? You cannot answer by staring at the numbers, because the two labels use different piece sizes. First make the pieces the same size; then, and only then, counting settles the question.",
        "Adding pieces only makes sense when they are the same size. You would happily add three dimes to two dimes — five dimes. But three dimes plus two nickels is not 'five' anything until you convert one of them. Same with fractions: one half plus one sixth cannot be added as written, because halves and sixths are different piece sizes. The trick that never fails is to re-cut both fractions into a shared piece size — a size that both old sizes can be chopped into evenly. And here is the part schools rush past: re-cutting changes the label, never the amount. Cut every piece in half and you hold twice as many pieces, each half as big. One half, two quarters, four eighths: same amount of tray, three different price tags.",
        "Multiplying fractions looks terrifying in symbols and is embarrassingly physical in pictures. What is two thirds of three quarters? Take a tray, cut it into four columns and shade three of them — that is your three quarters. Now cut the tray into three rows and shade two of them — that is your two thirds. Where do the shadings overlap? In a grid of twelve equal cells, six of them are double-shaded. So two thirds of three quarters is six twelfths, which is one half. Notice what your hand did: two of this, three of that, six cells, twelve total. And notice the answer is smaller than both numbers you started with — taking a part of a part must leave you with less. Any time a multiplication of fractions comes out bigger than its inputs, a scoop error happened.",
        "A fraction is also, secretly, a division in disguise. Three quarters means three ÷ four: three trays shared fairly between four people, each getting three quarters of one. That is why every fraction has a decimal address on the number line from the last lesson, and why 'how many quarter-cup scoops fit into two and a half cups' is a fraction division: two and a half is five halves, and five halves divided by one quarter is ten scoops. Mixed numbers — two whole trays plus three leftover quarters — are just a shorthand. Count every piece in quarters and you find eleven of them: two and three quarters is eleven quarters wearing its weekend clothes.",
      ],

      terminology: [
        {
          term: "Numerator",
          plain: "The top number: how many pieces you are holding.",
          formal: "The integer counting how many parts of the unit are taken; the count in a⁄b is a.",
        },
        {
          term: "Denominator",
          plain: "The bottom number: how big each piece is — the whole was cut into this many equal parts.",
          formal: "The positive integer naming the part size in a⁄b; the unit is divided into b equal parts, each of size 1⁄b.",
        },
        {
          term: "Common denominator",
          plain: "A shared piece size, chosen so both fractions count pieces of the same size.",
          formal: "A denominator shared by two or more fractions, enabling direct addition, subtraction and comparison.",
        },
        {
          term: "Equivalent fraction",
          plain: "The same amount, cut differently — twice as many pieces, each half the size.",
          formal: "A fraction obtained by multiplying or dividing numerator and denominator by the same non-zero integer; equal in value to the original.",
        },
        {
          term: "Improper fraction",
          plain: "More pieces than a whole tray holds — the top number beats the bottom.",
          formal: "A fraction whose numerator is greater than or equal to its denominator, e.g. 11⁄4; its value is at least 1.",
        },
        {
          term: "Mixed number",
          plain: "Whole trays plus leftover pieces, written together: 2¾.",
          formal: "A whole-number part plus a proper fraction part, e.g. 2¾ = 2 + 3⁄4 = 11⁄4.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "fraction-studio",
          title: "Slice the pie, read the fraction, its decimal and its percent",
        },
        {
          kind: "figure",
          spec: {
            svg: fractionPie(3, 4),
            caption:
              "Three quarters, as a picture: the tray is cut into 4 equal parts and we hold 3 of them. Every 3⁄4 you will ever write is this picture in shorthand.",
            alt: "A circle divided into four equal sectors with three of them shaded, illustrating three quarters.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: areaGrid(1, 8, 1, 4, { labels: ["whole tray", "eighths"] }),
            caption:
              "Equivalent fractions on one strip: 4 of 8 equal cells are shaded — the same ink as 1 of 2 or 2 of 4. Cut finer and the count rises while the amount holds still: 4⁄8 = 2⁄4 = 1⁄2.",
            alt: "A strip divided into eight cells with four shaded, showing that four eighths equals one half.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: adding fractions by re-cutting",
        intro:
          "The add-tops-and-bottoms ritual is wrong, and the honest formula a⁄b + c⁄d = (ad + cb)⁄bd is not a rule from the sky — it is a re-cutting walk, step by step.",
        steps: [
          {
            do: "Say what a fraction counts: a pieces, each of size one-b-th of the whole.",
            math: "a⁄b = a × (1⁄b) — 'a scoops, each a b-th of the tray'",
            why: "The bottom names the piece size; the top counts pieces.",
          },
          {
            do: "Pieces of different sizes cannot be counted together, so choose a size both convert into: pieces of size 1⁄(b·d). Each old b-th splits evenly into d of them, and each old d-th splits evenly into b of them.",
            math: "1⁄b = d⁄(b·d)      1⁄d = b⁄(b·d)",
            why: "Cut every old piece into d equal smaller pieces: same amount, d times as many pieces — an equivalent fraction.",
          },
          {
            do: "Re-count the first fraction: you held a pieces; each became d smaller pieces, so you hold a·d of them.",
            math: "a⁄b = a·d⁄(b·d)",
          },
          {
            do: "Re-count the second fraction the same way: c pieces, each now b smaller pieces.",
            math: "c⁄d = c·b⁄(d·b)",
          },
          {
            do: "Both counts are now in the same piece size, so add the counts like dimes and dimes.",
            math: "a·d⁄(b·d) + c·b⁄(b·d) = (a·d + c·b)⁄(b·d)",
            why: "Identical denominators mean identical piece sizes — counting is finally legal.",
          },
          {
            do: "Touch it with numbers: 3⁄4 + 1⁄6 in twenty-fourths, which reduces.",
            math: "3⁄4 + 1⁄6 = (3·6 + 1·4)⁄24 = 22⁄24 = 11⁄12",
          },
        ],
        result:
          "a⁄b + c⁄d = (a·d + c·b)⁄(b·d): re-cut to a shared piece size, then count. The shared size b·d is always safe, though not always the smallest workable one (12ths would have served above) — a smaller common denominator just means less cancelling afterwards.",
      },

      examples: [
        {
          title: "Example 1 — Same-size pieces first",
          problem: "A data pipeline has processed 3⁄4 of a batch, then a second pass handles 1⁄6 of the batch. What fraction of the batch is now done?",
          steps: [
            { do: "The pieces differ in size (fourths vs sixths) — re-cut both into 12ths, a size both convert into evenly.", math: "3⁄4 = 9⁄12      1⁄6 = 2⁄12" },
            { do: "Now count twelvehs: 9 + 2 = 11 of them.", math: "9⁄12 + 2⁄12 = 11⁄12" },
            { do: "Sanity check the size: the answer must sit between the two inputs — and 3⁄4 < 11⁄12 < 1.", math: "0.75 < 0.917 < 1  ✓" },
          ],
          answer: "11⁄12 of the batch is done (about 0.917 — and 1⁄12 is left, not 2⁄10 as add-tops-and-bottoms would claim).",
          check: {
            code: "from fractions import Fraction as F\n\ntotal = F(3, 4) + F(1, 6)\nprint(total, '=', float(total))\nprint('left over:', 1 - total)",
            output: "11/12 = 0.9166666666666666\nleft over: 1/12",
            note: "Python's Fraction keeps exact piece arithmetic — no decimal dust ever.",
          },
        },
        {
          title: "Example 2 — Multiplying is area, dividing is 'how many fit'",
          problem: "Two quick jobs. (a) A model flags 2⁄3 of the rows; of those, 3⁄4 turn out to be genuine fraud. What fraction of all rows are genuine fraud? (b) A recipe needs 2½ cups of flour but you only have a 1⁄4-cup scoop. How many scoops?",
          steps: [
            { do: "(a) Take 2⁄3 of 3⁄4: picture a 3-row by 4-column grid — 2 shaded rows, 3 shaded columns overlap in 2·3 = 6 of 12 cells.", math: "2⁄3 × 3⁄4 = 6⁄12 = 1⁄2" },
            { do: "Size check: a part of a part is smaller than both parts, and indeed 1⁄2 < 2⁄3 and 1⁄2 < 3⁄4.", math: "1⁄2 = 0.5  ✓" },
            { do: "(b) Convert the mixed number to pieces: 2½ cups is 5 half-cups.", math: "2½ = 5⁄2" },
            { do: "Ask how many quarter-scoops fit into five half-cups: that is division.", math: "5⁄2 ÷ 1⁄4 = 5⁄2 × 4⁄1 = 20⁄2 = 10" },
          ],
          answer: "(a) 1⁄2 of all rows are genuine fraud. (b) 10 quarter-cup scoops of flour.",
          check: {
            code: "from fractions import Fraction as F\n\nprint('2/3 of 3/4 =', F(2, 3) * F(3, 4))\nprint('scoops:', F(5, 2) / F(1, 4))",
            output: "2/3 of 3/4 = 1/2\nscoops: 10",
          },
        },
      ],

      programming: {
        intro:
          "Floats will betray you on fraction arithmetic (0.1 + 0.2 next lesson), so Python ships an exact type: fractions.Fraction. It always keeps answers as reduced counts of pieces, and it refuses to lose a single crumb of the tray.",
        code: "from fractions import Fraction as F\n\nprint('3/4 + 1/6 =', F(3, 4) + F(1, 6))\nprint('2/3 x 3/4  =', F(2, 3) * F(3, 4))\nprint('1/2 + 1/3  =', F(1, 2) + F(1, 3), ' (never 2/5!)')\n\nflour = F(5, 2) / F(1, 4)\nprint('2 1/2 cups with a 1/4 scoop:', flour, 'scoops')\nmixed = F(11, 4)\nprint(f'{mixed} = {mixed.numerator // mixed.denominator} and {mixed % 1}')",
        output: "3/4 + 1/6 = 11/12\n2/3 x 3/4  = 1/2\n1/2 + 1/3  = 5/6  (never 2/5!)\n2 1/2 cups with a 1/4 scoop: 10 scoops\n11/4 = 2 and 3/4",
        explanation: [
          "Fraction(a, b) is a pieces of size 1⁄b, stored exactly; +, −, ×, ÷ all work and answers print fully reduced (22⁄24 comes back as 11⁄12).",
          "mixed % 1 is the leftover proper-fraction part, and numerator // denominator is the whole-tray count — that pair converts an improper fraction to a mixed number.",
          "The 'never 2/5' line is a permanent vaccine: Python computes 1⁄2 + 1⁄3 = 5⁄6, and now you know the add-tops-and-bottoms answer is impossible because it is SMALLER than 1⁄2.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Machine learning people quote fractions all day and call them rates: precision is 'of the rows the model flagged, what fraction was right?', recall is 'of the truly fraudulent rows, what fraction did we catch?'. Both are counts over a base, and both break your heart if you read them as decimals without their denominators: a 1-in-100 fraud rate and a 1-in-10 rate both print as small decimals, but they are ten times apart — the difference between a serious problem and a catastrophe. Class-imbalance weighting in libraries like scikit-learn literally takes class weights written as fractions, so the model pays 1⁄100-class mistakes a hundred times more attention.",
          "Fractions also keep probability arithmetic honest. A Naive Bayes classifier multiplies many small probabilities together; done in decimals the product can shrink until it underflows to zero, but done with exact fractions the tiny answer survives as 1⁄2432 or whatever it truly is. And every train/validation/test split you will ever run is a set of fractions that must sum to exactly 1 — 3⁄5 + 1⁄10 + 3⁄10 — which Fraction proves instead of trusting that three decimals happen to add to 1.0000000.",
        ],
        usedBy: [
          "precision and recall (part-of-whole rates)",
          "class-imbalance weights in scikit-learn",
          "Naive Bayes probability products",
          "train/validation/test splits",
        ],
      },

      exercises: [
        {
          id: "a-02-e1",
          tier: "beginner",
          title: "Re-cut, then count",
          prompt:
            "A log audit covered 2⁄3 of the files on Monday and 1⁄4 of the files on Tuesday (disjoint chunks, no overlap). Using a common denominator of 12ths, work out what fraction of all files has now been audited, and what fraction remains. Verify with Python's Fraction.",
          hint: "Convert both fractions to 12ths first — 12 is divisible by both 3 and 4.",
          solution: {
            approach:
              "Make the piece sizes agree by converting both fractions into 12ths, then add the counts; whatever is missing from a full tray of 12ths is what remains.",
            steps: [
              { do: "Re-cut thirds and quarters into 12ths (12 = 3·4 works for both).", math: "2⁄3 = 8⁄12      1⁄4 = 3⁄12" },
              { do: "Same size now — count the pieces.", math: "8⁄12 + 3⁄12 = 11⁄12" },
              { do: "What is missing from the full tray of 12 twelvehs?", math: "1 − 11⁄12 = 1⁄12" },
            ],
            answer: "11⁄12 audited, 1⁄12 still to go. (The add-tops-and-bottoms answer, 3⁄7, is absurd on its face: it is smaller than the 2⁄3 you had already finished.)",
            check: {
              code: "from fractions import Fraction as F\n\ndone = F(2, 3) + F(1, 4)\nprint('done:', done, ' remaining:', 1 - done)",
              output: "done: 11/12  remaining: 1/12",
            },
          },
        },
        {
          id: "a-02-e2",
          tier: "intermediate",
          title: "Splitting a dataset in fractions that sum to one",
          prompt:
            "You are preparing a dataset of 2,500 rows for a machine learning course project. The plan: 3⁄5 of the rows for training, 1⁄10 for validation, and the rest for testing. Compute the test share as a fraction, then the exact row count in each of the three splits, and confirm the three shares sum to exactly 1.",
          hint: "Rest = 1 − 3⁄5 − 1⁄10; convert everything to 10ths before subtracting.",
          solution: {
            approach:
              "First find the test share by subtracting the other two shares from a whole (converting to 10ths), then multiply each share by the row total; finish by checking the shares add to 1 and the rows add to 2,500.",
            steps: [
              { do: "Put all shares over 10ths.", math: "3⁄5 = 6⁄10      1⁄10 = 1⁄10" },
              { do: "The remainder is the test share.", math: "1 − 6⁄10 − 1⁄10 = 3⁄10" },
              { do: "Scale each share to 2,500 rows.", math: "3⁄5 × 2500 = 1500      1⁄10 × 2500 = 250      3⁄10 × 2500 = 750" },
              { do: "Confirm the parts rebuild the whole.", math: "1500 + 250 + 750 = 2500  ✓" },
            ],
            answer: "Test share is 3⁄10; the split is 1,500 train / 250 validation / 750 test rows — and 3⁄5 + 1⁄10 + 3⁄10 = 1 exactly.",
            check: {
              code: "from fractions import Fraction as F\n\nrows = 2500\ntrain = F(3, 5) * rows\nval = F(1, 10) * rows\ntest = rows - train - val\nprint('train:', train, ' validation:', val, ' test:', test)\nprint('shares add to 1:', F(3, 5) + F(1, 10) + F(3, 10) == 1)",
              output: "train: 1500  validation: 250  test: 750\nshares add to 1: True",
            },
          },
        },
        {
          id: "a-02-e3",
          tier: "advanced",
          title: "Storage shares with two different piece sizes",
          prompt:
            "A project's 780 GB data lake is described this way: 2⁄5 of the storage holds images, 1⁄4 holds text, and the remainder holds tabular data. (a) What fraction of the storage is tabular? (b) How many GB is each of the three kinds? (c) Verify all three GB figures and the fraction in Python with exact fractions.",
          hint: "Convert 2⁄5 and 1⁄4 to 20ths — 20 is divisible by both 5 and 4 — before subtracting from 1.",
          solution: {
            approach:
              "Convert both shares to 20ths so they can be subtracted from the whole in one piece size; the remainder is the tabular share. Then multiply each share by 780 GB and verify the parts rebuild the total.",
            steps: [
              { do: "Re-cut both shares into 20ths.", math: "2⁄5 = 8⁄20      1⁄4 = 5⁄20" },
              { do: "Subtract both from the whole to get the tabular share.", math: "20⁄20 − 8⁄20 − 5⁄20 = 7⁄20" },
              { do: "Scale to 780 GB.", math: "8⁄20 × 780 = 312      5⁄20 × 780 = 195      7⁄20 × 780 = 273" },
              { do: "Rebuild the lake and confirm nothing was lost.", math: "312 + 195 + 273 = 780  ✓" },
            ],
            answer: "Tabular is 7⁄20 of the lake: images 312 GB, text 195 GB, tabular 273 GB — verified exactly by Fraction (no decimal dust in the shares).",
            check: {
              code: "from fractions import Fraction as F\n\ntotal_gb = 780\nimages, text = F(2, 5) * total_gb, F(1, 4) * total_gb\ntabular = total_gb - images - text\nprint('images:', images, 'GB  text:', text, 'GB  tabular:', tabular, 'GB')\nprint('check:', images + text + tabular == total_gb, ' tabular share:', tabular / total_gb)",
              output: "images: 312 GB  text: 195 GB  tabular: 273 GB\ncheck: True  tabular share: 7/20",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-02-q1",
          prompt: "What is 1⁄2 + 1⁄4?",
          options: ["3⁄4", "2⁄6", "2⁄8", "1⁄2"],
          correctIndex: 0,
          explanation:
            "Halves and quarters are different piece sizes, so re-cut: 1⁄2 = 2⁄4, and 2⁄4 + 1⁄4 = 3⁄4. The trap answer 2⁄6 adds tops and bottoms — but 2⁄6 is SMALLER than the 1⁄2 you started with, which adding a positive amount can never produce.",
        },
        {
          id: "a-02-q2",
          prompt: "Which fraction is larger: 2⁄3 or 3⁄5?",
          options: ["2⁄3", "3⁄5", "they are equal", "it depends on the whole"],
          correctIndex: 0,
          explanation:
            "Re-cut both to 15ths: 2⁄3 = 10⁄15 and 3⁄5 = 9⁄15. Ten pieces beats nine when the pieces are the same size, so 2⁄3 wins. Guessing from raw digits ('3 is more than 2') is exactly the scoop-size error.",
        },
        {
          id: "a-02-q3",
          prompt: "What is 2⁄3 × 3⁄4?",
          options: ["1⁄2", "5⁄7", "6⁄7", "2"],
          correctIndex: 0,
          explanation:
            "Tops times tops, bottoms times bottoms: 2·3 = 6 over 3·4 = 12, giving 6⁄12 = 1⁄2. In the grid picture, 6 of 12 cells are double-shaded. The trap 5⁄7 (or 2⁄7) adds tops and bottoms — but taking two thirds OF three quarters must leave less than three quarters, and 5⁄7 fails that size check.",
        },
      ],

      misconceptions: [
        {
          myth: "To add fractions, add the tops and add the bottoms.",
          why: "It resembles the multiplication rule (which does combine tops and bottoms separately), and addition feels like it should work component-wise.",
          reality: "1⁄2 + 1⁄3 = 5⁄6, not 2⁄5: the false answer is smaller than one of the inputs, which is impossible when adding a positive amount. Pieces must be re-cut to a common size first — then the counts add.",
        },
        {
          myth: "Multiplying two numbers always makes a bigger number.",
          why: "Times tables from childhood: 3 × 4 is bigger than both 3 and 4, every single time you ever checked.",
          reality: "That is true when both numbers exceed 1. Multiplying by a fraction below 1 SHRINKS: 2⁄3 × 3⁄4 = 1⁄2, smaller than both inputs. A part of a part is less than a part.",
        },
        {
          myth: "A bigger bottom number means a bigger fraction.",
          why: "Bigger digits feel like bigger amounts, and 1⁄8 looks 'fuller' than 1⁄2 because 8 beats 2.",
          reality: "The bottom number is the piece SIZE, and cutting into more pieces makes each piece smaller: 1⁄8 < 1⁄5 < 1⁄2. More cuts, tinier pieces, same tray.",
        },
      ],

      takeaways: [
        "A fraction is a count of pieces (top) of a stated piece size (bottom) — never two unrelated numbers.",
        "Addition needs a shared piece size; finding a common denominator is re-cutting the tray, not a ritual.",
        "Multiplying fractions is overlapping area — and a part of a part always lands smaller than both parts.",
        "A fraction is division in disguise: 3⁄4 means 3 ÷ 4, and mixed numbers are just shorthand for improper fractions.",
        "Python's Fraction does all of this exactly, with zero decimal dust.",
      ],
    },

    // =========================================================================
    // a-03 — DECIMALS
    // =========================================================================
    {
      slug: "a-03",
      title: "Decimals: Fractions in a Tidy Uniform",
      minutes: 30,
      summary:
        "Decimals as fractions wearing denominators of 10, 100, 1000 — why some fractions never land on the grid, why multiplying parts makes smaller parts, and why computers lie to you about 0.1.",
      objectives: [
        "Read any decimal as a fraction: 0.375 means 375 pieces of size one thousandth",
        "Predict when a fraction terminates (2s and 5s downstairs) and when it repeats forever (1⁄3, 1⁄7)",
        "Multiply decimals with size intuition — 0.3 × 0.2 must come out smaller than both",
        "Round to a chosen place value by choosing the nearest allowed position",
        "Explain, with Python proof, why 0.1 + 0.2 ≠ 0.3 in binary computers",
      ],
      prerequisites: ["a-02"],

      analogy: {
        scene:
          "You land a closing shift at a busy café, and the owner shows you the till tray before handing over the keys. Every coin has a home: a long pocket for the notes, a smaller one for the big silver coins, a shallower one for the ten-cent pieces, a narrow groove at the front for the pennies. She taps each pocket in turn and says the rule of the tray: every pocket holds exactly ten of the pocket to its right. During the rush you don't count money, you sort it — the tray does the arithmetic for you, because everything is already in its place.",
        bridge:
          "A decimal number is that till tray written in one line. Each digit after the point sits in its own pocket, and every pocket holds ten of the next smaller one: tenths, hundredths, thousandths. That is all a decimal is — a fraction whose pieces come pre-cut in tens.",
      },

      intuition: [
        "The digits after the point are a count of pieces, and the position names the piece size. 0.3 holds three pieces of size one tenth. 0.25 holds twenty-five pieces of size one hundredth. 0.375 holds three hundred seventy-five thousandths. So every decimal is just a fraction from last lesson with a power of ten downstairs — 0.375 is 375⁄1000 — and reading it aloud in pieces ('three hundred seventy-five thousandths') keeps you from ever being intimidated by one. It also explains why trailing zeros are free: 0.5 and 0.50 are five tenths and fifty hundredths, the same amount of money in the same tray.",
        "Some fractions fit the tens-tray exactly and some never will. One eighth is 0.125 — it lands on the grid and stops (a terminating decimal). One third is 0.3333… forever; one seventh is 0.142857142857… with its six-digit block marching on repeat. There is nothing broken about those fractions — they simply cannot be built from tenths, hundredths and thousandths, the way one seventh of a pizza cannot be made from pieces that each cut cleanly into ten. Whether a fraction terminates is fully decided by its bottom number in lowest terms: only factors of 2 and 5 can ever divide a power of ten, so those are the only bottoms that land.",
        "Multiplying decimals is multiplying fractions, and the size intuition from last lesson still rules. What is 0.3 × 0.2? Three tenths of two tenths. A tenth of a tenth is a hundredth — a small piece of a small piece is smaller still — so the answer is six hundredths, 0.06. The most common wrong answer, 0.6, is bigger than both inputs, which a 'part of a part' can never be. Whenever both numbers are below 1, the product must sink below both. This one habit — checking whether an answer's SIZE makes sense — will catch more errors in your data career than any formula.",
        "Two last habits. Rounding means choosing the nearest allowed position on a coarser tray: 23.486 to the nearest tenth is 23.5 because it sits 0.014 away from 23.5 but 0.086 away from 23.4. And a warning you will thank me for: computers do not store decimals in tens. They store them in halves, quarters, eighths — a tray where every pocket holds two, not ten. One tenth does not exist cleanly there, so the machine stores something microscopically off, and 0.1 + 0.2 comes back as 0.30000000000000004. That is not a bug. That is an honest report of a fraction that does not fit the tray.",
      ],

      terminology: [
        {
          term: "Place value",
          plain: "Each digit's slot names the size of piece it counts; every slot right of the point is ten times smaller.",
          formal: "The value a digit carries from its position relative to the decimal point; each step right divides the piece size by 10.",
        },
        {
          term: "Terminating decimal",
          plain: "A fraction that lands exactly on the tens-grid and stops.",
          formal: "A finite decimal expansion; occurs exactly when the reduced denominator has no prime factors besides 2 and 5.",
        },
        {
          term: "Repeating decimal",
          plain: "Digits fall into a loop and march forever, like 1⁄3 = 0.333…",
          formal: "A decimal expansion whose digit block repeats forever; every rational number is either terminating or repeating.",
        },
        {
          term: "Rounding",
          plain: "Picking the nearest allowed slot on a coarser tray.",
          formal: "Replacing a value by the nearest number expressible at a chosen place value, with half-way cases rounding up by convention.",
        },
        {
          term: "Binary (base two)",
          plain: "The computer's tray: every pocket holds two of the next smaller — halves, quarters, eighths.",
          formal: "The base-2 positional system; a number stores exactly only if it is a sum of powers of 1⁄2.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "number-line",
          title: "Zoom from whole numbers to tenths to hundredths",
        },
        {
          kind: "graph",
          spec: {
            xMin: -8,
            xMax: 8,
            yMin: -1.25,
            yMax: 1.25,
            curves: [
              { expr: "x/8", label: "x ÷ 8 (the fraction 1⁄8)" },
              { expr: "0.125*x", label: "0.125 × x (the decimal)", dashed: true },
            ],
            caption:
              "Divide by 8, or multiply by 0.125 — the same number in two uniforms. The dashed decimal line hides the fraction line perfectly; no experiment can tell them apart.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: numberline({
              min: 0,
              max: 1,
              ticks: [0, 0.25, 0.5, 0.75, 1],
              marks: [
                { at: 0.375, label: "0.375", color: "#7c3aed" },
                { at: 0.7, label: "0.7", color: "#0ea5e9" },
              ],
            }),
            caption:
              "Between any two whole numbers there is a whole suburb of decimals. The quarter marks 0.25, 0.5, 0.75 are just familiar addresses; 0.375 (three eighths) lives between 0.25 and 0.5, a little left of the middle.",
            alt: "A number line from zero to one with quarter marks and the points 0.375 and 0.7 marked.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: why 0.1 + 0.2 ≠ 0.3 in a computer",
        intro:
          "You will meet 0.30000000000000004 in your first week of data work, and the reason is not a bug — it is fractions meeting the wrong tray. Five honest steps.",
        steps: [
          {
            do: "Computers store numbers in base two: a tray where every pocket holds two of the next smaller — halves, quarters, eighths, sixteenths…",
            math: "binary pockets: 1⁄2, 1⁄4, 1⁄8, 1⁄16, …",
          },
          {
            do: "A number stores exactly only if it can be built from those pockets. One tenth needs fifths (10 = 2 × 5), and no amount of halving ever produces a fifth.",
            math: "1⁄10 = 1⁄(2·5) — the 5 can never divide a power of 2",
            why: "Powers of ten are 2ⁿ·5ⁿ; base two owns the 2s and has no access to the 5s.",
          },
          {
            do: "So 0.1 in binary runs forever: 0.0001100110011… repeating. The machine keeps about 16 significant digits (53 bits) and chops the rest.",
            math: "0.1₂ = 0.000110011… (repeating)  →  stored ≈ 0.1 + dust",
          },
          {
            do: "The stored 0.2 is off by its own dust. Adding two slightly-off values gives a slightly-off sum, and there is no reason the dust should cancel against 0.3's own, different dust.",
            math: "0.1 + 0.2 = 0.30000000000000004 ≠ 0.3",
          },
          {
            do: "Ask Python to testify — it prints the honest stored value, and the equality check fails.",
            math: "0.1 + 0.2 == 0.3   →   False",
          },
        ],
        result:
          "In binary, only numbers made of halves, quarters, eighths… store exactly (0.5, 0.25, 0.375 are safe; 0.1, 0.2, 0.3 are not). Never compare computed decimals with == — compare with a tolerance: abs(a − b) < 1e-9.",
      },

      examples: [
        {
          title: "Example 1 — Tenths of tenths are hundredths",
          problem: "A model's false-positive rate on one slice of data is 0.3 and on a sub-slice it is 0.2 of that again. What is 0.3 × 0.2, and what should its size tell you?",
          steps: [
            { do: "Read both as fractions: three tenths and two tenths.", math: "0.3 × 0.2 = 3⁄10 × 2⁄10" },
            { do: "A tenth of a tenth is a hundredth — the grid is 10 × 10 = 100 cells and the overlap covers 3 × 2 = 6 of them.", math: "3⁄10 × 2⁄10 = 6⁄100 = 0.06" },
            { do: "Size check: a part of a part must sink below both parts.", math: "0.06 < 0.2 < 0.3  ✓" },
          ],
          answer: "0.3 × 0.2 = 0.06 — never 0.6, which would be bigger than both inputs and physically impossible for 'part of a part'.",
          check: {
            code: "print(0.3 * 0.2)\nprint(3 / 10 * 2 / 10)",
            output: "0.06\n0.06",
            note: "Both routes agree: the fraction route (3⁄10 × 2⁄10) and the direct decimal multiplication.",
          },
        },
        {
          title: "Example 2 — Rounding to the nearest allowed position",
          problem: "A temperature sensor reports 23.486 °C. Round it to one decimal place and to two decimal places, showing the distances that justify each answer.",
          steps: [
            { do: "One decimal place means 'tenths only allowed': the candidates are 23.4 and 23.5.", math: "23.486 → nearest tenth: 23.4 or 23.5" },
            { do: "Measure both distances: 23.486 − 23.4 = 0.086, but 23.5 − 23.486 = 0.014 — far closer to 23.5.", math: "0.014 < 0.086  →  23.5" },
            { do: "Two places: candidates 23.48 and 23.49; distances 0.006 and 0.004 — closer to 23.49.", math: "23.486 → 23.49 (two places)" },
          ],
          answer: "23.5 to one place, 23.49 to two places — each is the nearest allowed address, chosen by distance, not by a digit ritual.",
          check: {
            code: "reading = 23.486\nprint(round(reading, 1), round(reading, 2))",
            output: "23.5 23.49",
          },
        },
      ],

      programming: {
        intro:
          "Fractions become decimals the moment they meet a computer, so you need to see both the honest expansions and the famous dust — in one program. This one divides with long division, the way you did at school, and then lets Python confess what it really stores.",
        code: "for den in (8, 3, 7):\n    print(f'1/{den} = {1/den!r}')\n\nr, digits = 1, ''\nfor _ in range(15):\n    r *= 10\n    digits += str(r // 7)\n    r %= 7\nprint('long division digits of 1/7:', digits)\n\nprint('0.3 * 0.2 =', 0.3 * 0.2)\nprint('0.1 + 0.2 == 0.3:', 0.1 + 0.2 == 0.3)\nprint('0.1 + 0.2 =', repr(0.1 + 0.2))\nprint('near enough:', abs(0.1 + 0.2 - 0.3) < 1e-12)",
        output: "1/8 = 0.125\n1/3 = 0.3333333333333333\n1/7 = 0.14285714285714285\nlong division digits of 1/7: 142857142857142\n0.3 * 0.2 = 0.06\n0.1 + 0.2 == 0.3: False\n0.1 + 0.2 = 0.30000000000000004\nnear enough: True",
        explanation: [
          "repr() (spelled !r in the f-string) prints the value exactly as stored, with no cosmetics — that is why 1⁄3 shows all seventeen digits it holds.",
          "The little loop IS long division: multiply the remainder by ten, the whole part is the next digit, keep the remainder. You can watch 1⁄7 print its 142857 block.",
          "The last three lines are the professional habit: == fails on dust, so data code compares with a tolerance — abs(a − b) < 1e-12 — and this check passes.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every column of every dataset you will ever load is stored as binary floating point, so the dust is always with you. Metrics that 'should' be equal — two ways of computing accuracy, a percentage that should sum to 100 — come back as 0.9999999999999999, and any test written with == fails for reasons that have nothing to do with your model. That is why test suites for ML code compare numbers with tolerances, and why reports round metrics to a few decimal places before a human ever sees them.",
          "Place value is also a safety skill. Learning rates come written as 0.1, 0.01, 0.001 — each step right is ten times weaker — and mixing up 0.001 with 0.01 is a classic way to make a model's training explode or stall. The same skill reads probabilities: a classifier that outputs 0.5 is not 'kind of sure' versus 0.05 in the way raw digits suggest; it is ten times further from the 0.5 decision boundary. Reading digit positions fluently is reading the model's language.",
        ],
        usedBy: [
          "tolerance-based comparisons in every metric test",
          "learning-rate settings (0.001 vs 0.01 — ten-fold apart)",
          "probability thresholds (0.5 for binary classifiers)",
          "rounding for reports and dashboards",
        ],
      },

      exercises: [
        {
          id: "a-03-e1",
          tier: "beginner",
          title: "Decimals are fractions — convert and order",
          prompt:
            "Write each of these as a fraction in lowest terms, then order the four numbers from smallest to largest: 0.7, 0.68, 0.075, 0.375. Verify both the fractions and the order in Python.",
          hint: "0.68 means 68 hundredths; 0.075 means 75 thousandths. Then compare piece by piece, left to right.",
          solution: {
            approach:
              "Read each decimal as a count of pieces (tenths, hundredths, thousandths), reduce the fraction, then order by comparing place by place — the leftmost differing digit decides.",
            steps: [
              { do: "Convert to fractions over a power of ten, then reduce.", math: "0.7 = 7⁄10      0.68 = 68⁄100 = 17⁄25      0.075 = 75⁄1000 = 3⁄40      0.375 = 375⁄1000 = 3⁄8" },
              { do: "Order by place value: compare tenths first (0.0 vs 0.3 vs 0.6 vs 0.7).", math: "0.075 < 0.375 < 0.68 < 0.7" },
              { do: "Notice the trap: 0.075 has three digits and is still the smallest — digit count means nothing, position means everything.", math: "0.075 < 0.375  ✓" },
            ],
            answer: "0.075 < 0.375 < 0.68 < 0.7, with fractions 3⁄40 < 3⁄8 < 17⁄25 < 7⁄10.",
            check: {
              code: "from fractions import Fraction as F\n\nvals = [F('0.7'), F('0.68'), F('0.075'), F('0.375')]\nprint(vals)\nprint('sorted:', sorted([0.075, 0.375, 0.68, 0.7]))",
              output: "[Fraction(7, 10), Fraction(17, 25), Fraction(3, 40), Fraction(3, 8)]\nsorted: [0.075, 0.375, 0.68, 0.7]",
            },
          },
        },
        {
          id: "a-03-e2",
          tier: "intermediate",
          title: "Multiply with size intuition, then round",
          prompt:
            "Compute 0.3 × 0.2 and 2.5 × 0.4, explaining the size of each answer before you calculate (which products should shrink, which should not?). Then round 23.486 to one and to two decimal places and justify each with distances.",
          hint: "A part of a part shrinks below both; taking a part (0.4) of something bigger (2.5) can land anywhere the numbers say — compute, then sanity-check.",
          solution: {
            approach:
              "Predict the size of each product first (parts of parts shrink below both factors when both are below 1), then compute as fractions over powers of ten, and finish by rounding via nearest-distance.",
            steps: [
              { do: "Predict: 0.3 × 0.2 is a part of a part — must land below 0.2.", math: "0.3 × 0.2 = 3⁄10 × 2⁄10 = 6⁄100 = 0.06  ✓ (< 0.2)" },
              { do: "Predict: 2.5 × 0.4 takes a part of something bigger — no shrink guarantee; compute.", math: "2.5 × 0.4 = 25⁄10 × 4⁄10 = 100⁄100 = 1" },
              { do: "Round 23.486 to tenths: distances 0.086 (to 23.4) and 0.014 (to 23.5) — 23.5 is nearer.", math: "23.486 → 23.5" },
              { do: "Round to hundredths: distances 0.006 (to 23.48) and 0.004 (to 23.49) — 23.49 is nearer.", math: "23.486 → 23.49" },
            ],
            answer: "0.06 (shrinks below both), 1 (a part of a bigger number — no rule violated), rounded readings 23.5 and 23.49.",
            check: {
              code: "print(0.3 * 0.2, 2.5 * 0.4)\nprint(round(23.486, 1), round(23.486, 2))",
              output: "0.06 1.0\n23.5 23.49",
            },
          },
        },
        {
          id: "a-03-e3",
          tier: "advanced",
          title: "Meet the float dust in person",
          prompt:
            "In Python, evaluate (a) 0.1 + 0.2 == 0.3, (b) 0.1 + 0.1 + 0.1 == 0.3, printing the exact stored sums with repr(). Explain in one sentence why both fail even though the displayed values look like 0.3. Then write the tolerance check that a data engineer would use instead, and show it passes for both.",
          hint: "The printed value rounds; repr() does not. The fix is a distance test, not an equality test.",
          solution: {
            approach:
              "Print the honest stored values with repr(), observe that both sums carry dust past the visible 0.3, and replace equality by a distance-below-tolerance check — the standard pattern in numerical code.",
            steps: [
              { do: "Compute both sums and print exactly what is stored.", math: "repr(0.1 + 0.2) = '0.30000000000000004'" },
              { do: "Triple 0.1 accumulates its own dust on a different path — it fails too.", math: "repr(0.1 + 0.1 + 0.1) = '0.30000000000000004'" },
              { do: "Why: binary cannot store 0.1 exactly (it needs fifths), so every stored value is microscopically off, and the print function rounds to hide it.", math: "1⁄10 = 1⁄(2·5)  — 5 never divides a power of 2" },
              { do: "Professional fix: demand closeness, not equality.", math: "abs(a − b) < 1e-9  →  True for both sums" },
            ],
            answer: "Both equalities are False; both stored sums are 0.30000000000000004; the tolerance check abs(sum − 0.3) < 1e-9 passes for both — never use == on computed decimals.",
            check: {
              code: "s = 0.1 + 0.2\nprint(repr(s), s == 0.3)\nthree = 0.1 + 0.1 + 0.1\nprint(repr(three), three == 0.3)\nprint(abs(s - 0.3) < 1e-9, abs(three - 0.3) < 1e-9)",
              output: "0.30000000000000004 False\n0.30000000000000004 False\nTrue True",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-03-q1",
          prompt: "What is 0.3 × 0.2?",
          options: ["0.6", "0.06", "0.006", "0.5"],
          correctIndex: 1,
          explanation:
            "Tenths of tenths are hundredths: 3⁄10 × 2⁄10 = 6⁄100 = 0.06. The popular trap 0.6 forgets that a part of a part must come out smaller than both starts — 0.6 is bigger than both, which is impossible.",
        },
        {
          id: "a-03-q2",
          prompt: "Which of these fractions has a terminating decimal?",
          options: ["1⁄8", "1⁄3", "1⁄7", "1⁄6"],
          correctIndex: 0,
          explanation:
            "Only bottoms made of 2s and 5s can divide a power of ten. 8 = 2³ does, so 1⁄8 = 0.125 stops cleanly. 3 and 7 never divide any power of ten, and 6 = 2 × 3 carries a 3 — those all repeat forever.",
        },
        {
          id: "a-03-q3",
          prompt: "Why does Python report that 0.1 + 0.2 == 0.3 is False?",
          options: [
            "Binary cannot store 0.1 or 0.2 exactly, and the tiny dust survives the addition",
            "Python rounds every result to four decimal places for speed",
            "0.1 + 0.2 is exactly 0.30000000000000004 in all mathematics, even on paper",
            "Addition of decimals is undefined for computers",
          ],
          correctIndex: 0,
          explanation:
            "One tenth needs fifths, and binary only owns halves, quarters, eighths… so both stored values are microscopically off and their sum lands 4 × 10⁻¹⁷ away from the stored 0.3. On paper 0.1 + 0.2 IS 0.3 — the error is the tray, not the arithmetic.",
        },
      ],

      misconceptions: [
        {
          myth: "0.3 × 0.2 = 0.6 — you multiply the digits and shift the point once.",
          why: "It copies the look of 3 × 2 = 6 with 'one decimal place each', a half-remembered rule.",
          reality: "The answer is 0.06: tenths of tenths are hundredths. And the size check kills 0.6 instantly — a part of a part cannot exceed its parts.",
        },
        {
          myth: "0.45 is bigger than 0.5 because 45 is bigger than 5.",
          why: "Whole-number habit: more digits means a bigger number.",
          reality: "Compare pocket by pocket: 0.5 is five tenths, 0.45 is four tenths plus five hundredths — four tenths beats none. Extra digits live in smaller pockets and can never rescue a smaller leading digit.",
        },
        {
          myth: "The trailing zero in 0.50 adds precision or changes the value.",
          why: "It looks like an extra significant digit, so it feels meaningful.",
          reality: "0.5 = 0.50 = 0.500 as values — fifty hundredths is five tenths. What the trailing zero CAN signal is how finely something was measured (a balance reporting 0.50 g), but the number on the line is unchanged.",
        },
      ],

      takeaways: [
        "Every decimal is a fraction over a power of ten: 0.375 = 375⁄1000 — read it as a count of pieces.",
        "A fraction terminates only when its reduced bottom is made of 2s and 5s; otherwise digits repeat forever (1⁄3, 1⁄7).",
        "Parts of parts shrink: whenever both factors are below 1, the product lands below both — use that as a free error check.",
        "Rounding is choosing the nearest allowed position on a coarser tray — distances decide, not digit rituals.",
        "Computers store decimals in binary; 0.1 does not fit, so compare with a tolerance, never ==.",
      ],
    },

    // =========================================================================
    // a-04 — PERCENTAGES
    // =========================================================================
    {
      slug: "a-04",
      title: "Percentages: The Per-Hundred Language of Change",
      minutes: 35,
      summary:
        "Percent as a fraction with a hundred downstairs — finding, increasing and decreasing by a percent, the up-then-down trap, percentage points versus percent, and compound growth.",
      objectives: [
        "Translate any percentage into a fraction and a decimal — one number, three costumes",
        "Compute percentage change with the right base: change ÷ original × 100",
        "Explain why +x% then −x% never returns to the start, and compute the loss factor 1 − (x⁄100)²",
        "Distinguish percentage points from relative percent when comparing two percentages",
        "Model compound growth as repeated multiplication and see it bend away from simple growth",
      ],
      prerequisites: ["a-03"],

      analogy: {
        scene:
          "Your neighbourhood café runs its tips as a pool. There is a glass jar by the till with a hand-written card taped to it: 'for every hundred that lands in the till, twenty goes in the jar for the evening crew.' On a slow Tuesday the till sees two hundred, and the jar gets forty. On a busy Saturday the till sees nine hundred, and the jar fills with one hundred eighty. Nobody in that café finds this confusing, because the rule names its terms plainly: out of every hundred, twenty. The bigger the day, the bigger both numbers — the rule itself never wavers.",
        bridge:
          "That taped card is exactly what a percentage is: per cent, literally 'per hundred'. Twenty percent means twenty out of every hundred — a fraction with a hundred downstairs, applied to whatever base is sitting in front of it. Master the base and you have mastered the entire subject.",
      },

      intuition: [
        "A percentage is a fraction that has put on a uniform with a hundred stamped on it. Twenty percent is twenty hundredths — one fifth — or 0.2 as a decimal. Three costumes, one number. Finding twenty percent OF something means multiplying by that number: twenty percent of eighty is sixteen. The word 'of' is doing the work of 'multiply', and the base — the thing after the 'of' — is the whole being shared. Whenever a percentage surprises you, the very first question to ask is: per hundred of WHAT? A percentage without a named base is a sentence without a subject.",
        "Percentage change compares a new value against an original, per hundred of the original. The rule: take the change, divide by the ORIGINAL, scale to hundreds. A price rising from 200 to 250 changed by 50, which is 25 per hundred of the original 200 — a 25% increase. Notice that going back down from 250 to 200 is the same 50 of change, but now the original is 250, so it is only a 20% decrease. Same distance, different ruler: the rise and the fall of the same size are different percentages, because each measures against its own starting line.",
        "That asymmetry creates the most famous trap in the subject. Take 80, increase by 25%, then decrease by 25%: you land on 75, not 80. The increase added twenty-five percent of 80, which is 20 — landing on 100. The decrease subtracted twenty-five percent of 100, which is 25 — landing on 75. Both moves used '25%', but each multiplied a different base. The honest way to see the ending is a formula-shaped sentence: going up by x percent multiplies by one-plus, coming down multiplies by one-minus, and multiplying those two factors together always leaves a number slightly below one. You always lose. The only question is how much.",
        "Two more habits and you are fluent. First, percentage points versus percent: when a loan rate moves from 4% to 5%, it gained one percentage point — but its relative jump is a full twenty-five percent (1 on a base of 4). News headlines blur this constantly, and data people do not get to. Second, compound growth: each year's percent acts on the NEW balance, not the original. One hundred at eight percent becomes 108, then 116.64 — because the second year's 8% was charged on 108, not 100. Repeated multiplication builds a curve that starts flat and then bends upward, quietly at first and then unmistakably. That bend is what 'compounding' means.",
      ],

      terminology: [
        {
          term: "Percent",
          symbol: "%",
          plain: "Out of every hundred: 20% means 20 of each 100.",
          formal: "A ratio normalized to a denominator of 100; x% = x⁄100.",
        },
        {
          term: "Base",
          plain: "The whole that the percentage is taken OF — the 'of what'.",
          formal: "The reference quantity a percentage is computed against; the divisor in rate calculations.",
        },
        {
          term: "Percentage change",
          plain: "How much it grew or shrank, measured per hundred of the original.",
          formal: "(new − old)⁄old × 100%, with the original as the base.",
        },
        {
          term: "Percentage point",
          plain: "One step on the 0-to-100 scale — the honest unit for comparing two percentages.",
          formal: "The arithmetic difference between two percentage values; 5% − 4% = 1 percentage point.",
        },
        {
          term: "Compound growth",
          plain: "Gain on gain: each period's percent acts on the new balance.",
          formal: "Repeated multiplication by (1 + r) per period; after n periods the factor is (1 + r)ⁿ.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "fraction-studio",
          title: "The percent readout: every fraction is some number out of 100",
        },
        {
          kind: "figure",
          spec: {
            svg: barModel([
              { value: 27, label: "resolved", color: "#059669", caption: "27 of 36" },
              { value: 36, label: "all tickets", caption: "36 (the base)" },
            ]),
            caption:
              "Part-to-whole as bars: 27 resolved out of 36 tickets is 27⁄36 = 0.75 = 75% — the green bar fills exactly three quarters of the base's length.",
            alt: "Two horizontal bars, one 27 units long and one 36 units long, showing 27 of 36 as a part-to-whole relationship.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 30,
            yMin: 0,
            yMax: 1100,
            curves: [
              { expr: "100*(1+0.08)**x", label: "compound: 100 × 1.08ˣ" },
              { expr: "100 + 8*x", label: "simple: 100 + 8 per year", dashed: true },
            ],
            points: [
              { x: 10, y: 215.9, label: "year 10 ≈ 216" },
              { x: 30, y: 1006.3, label: "year 30 ≈ 1006" },
            ],
            caption:
              "Eight percent, compounded: the solid curve multiplies by 1.08 every year; the dashed line just adds 8. For the first years they are near-twins — then the compounding bends away and by year 30 it is 1006 against 340.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: why up-then-down always loses",
        intro:
          "Grow a number by x percent, then shrink it by the same x percent — school intuition says you are back where you started. The algebra, in five steps, says otherwise and tells you exactly how much you lost.",
        steps: [
          {
            do: "Say what growing by x percent does: the whole (100%) plus x hundredths of it — one multiplication.",
            math: "grown = A × (1 + x⁄100)",
            why: "Adding x⁄100 of a thing to the thing is multiplying it by 1 + x⁄100.",
          },
          {
            do: "Shrink the RESULT by x percent: the same move with a minus — but the base is now the grown amount, not A.",
            math: "final = A × (1 + x⁄100) × (1 − x⁄100)",
          },
          {
            do: "Multiply out the bracket pair — the pattern (1 + r)(1 − r) with r = x⁄100.",
            math: "(1 + r)(1 − r) = 1 + r − r − r² = 1 − r²",
            why: "Expand honestly: the +r and the −r cancel, leaving only the double product r².",
          },
          {
            do: "So the final amount is the original times a factor strictly below one (whenever x ≠ 0).",
            math: "final = A × (1 − (x⁄100)²) < A",
          },
          {
            do: "Touch it: A = 80, x = 25 — the factor is 1 − 0.0625 = 0.9375.",
            math: "80 → ×1.25 → 100 → ×0.75 → 75",
          },
        ],
        result:
          "+x% then −x% lands at A × (1 − (x⁄100)²), always below the start — the two percentages acted on different bases. The loss factor is the square of the percent written as a decimal, which is why small swings lose almost nothing (±1% loses 0.01%) and big swings lose a lot (±50% loses 25%).",
      },

      examples: [
        {
          title: "Example 1 — The up-then-down trap, bases on the table",
          problem: "A file is 80 MB after cleanup. A program bloats it by 25%, then a compressor shrinks it by 25%. What is the final size, and why is it not 80 MB?",
          steps: [
            { do: "Grow: 25% of the base 80 is 20 — land on 100.", math: "80 × 1.25 = 100" },
            { do: "Shrink: 25% of the NEW base 100 is 25 — land on 75.", math: "100 × 0.75 = 75" },
            { do: "The two 25-percents were different amounts of stuff: 20 MB versus 25 MB.", math: "25% of 80 = 20 ≠ 25 = 25% of 100" },
          ],
          answer: "75 MB — a net loss of 5 MB, matching the formula: 80 × (1 − 0.25²) = 80 × 0.9375 = 75.",
          check: {
            code: "start = 80\nup = start * 1.25\nback = up * 0.75\nprint('after +25%:', up)\nprint('after -25%:', back)\nprint('factor:', (1 + 0.25) * (1 - 0.25))",
            output: "after +25%: 100.0\nafter -25%: 75.0\nfactor: 0.9375",
            note: "The factor 0.9375 is 1 − 0.25², exactly as derived.",
          },
        },
        {
          title: "Example 2 — Compound versus simple growth",
          problem: "€100 is invested at 8% per year. Compute the balance after 3 years with compound growth (each year's 8% acts on the current balance) and with simple growth (8 per year, always on the original 100). What is the gap?",
          steps: [
            { do: "Compound: multiply by 1.08, three times over.", math: "100 × 1.08³ = 125.9712" },
            { do: "Simple: add 8 per year, never on interest.", math: "100 + 3 × 8 = 124" },
            { do: "The gap is interest earned on interest.", math: "125.9712 − 124 = 1.9712" },
          ],
          answer: "Compound €125.97 versus simple €124.00 — a €1.97 gap after just 3 years; by year 30 the gap is 1006.27 − 340 = 666.27. Compounding starts as a whisper and ends as a shout.",
          check: {
            code: "compound = 100 * 1.08 ** 3\nsimple = 100 + 3 * 8\nprint(f'compound: {compound:.4f}')\nprint(f'simple:   {simple}')\nprint(f'30 years: compound {100 * 1.08 ** 30:.0f} vs simple {100 + 8 * 30}')",
            output: "compound: 125.9712\nsimple:   124\n30 years: compound 1006 vs simple 340",
          },
        },
      ],

      programming: {
        intro:
          "The percentage-change report is the 'hello world' of data analysis: a ledger of before/after prices and a line of prose per product. One loop, one formula, and the up-then-down trap printed as a confession.",
        code: "LEDGER = [\n    ('keyboard', 50.00, 40.00),\n    ('monitor', 200.00, 250.00),\n    ('dock', 90.00, 90.00),\n]\n\nfor name, old, new in LEDGER:\n    change = (new - old) / old * 100\n    print(f'{name}: {old:.2f} -> {new:.2f}  ({change:+.1f}%)')\n\nstart = 80\nup = start * 1.25\nback = up * 0.75\nprint(f'{start} +25% -> {up:.0f}; -25% -> {back:.0f}')\n\ncompound = 100 * 1.08 ** 30\nsimple = 100 + 8 * 30\nprint(f'30 years: compound {compound:.0f} vs simple {simple:.0f}')",
        output: "keyboard: 50.00 -> 40.00  (-20.0%)\nmonitor: 200.00 -> 250.00  (+25.0%)\ndock: 90.00 -> 90.00  (+0.0%)\n80 +25% -> 100; -25% -> 75\n30 years: compound 1006 vs simple 340",
        explanation: [
          "The formula (new − old) ⁄ old × 100 always divides by the ORIGINAL — that base is the whole trick of percentage change.",
          "The +.1f format prints the sign explicitly (+25.0% / −20.0%), which makes direction impossible to misread in a report.",
          "The last two lines quantify the two traps of the lesson: the up-then-down loss (100 → 75) and compounding's runaway lead (1006 vs 340 after 30 years).",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Model quality is spoken in percents: '86% accuracy' means the model is right on 86 of every 100 predictions. But percentages without their base are how bad models hide. If only 1% of transactions are fraud, a lazy model that answers 'not fraud' every single time scores 99% accuracy — spectacular on paper, useless in production. That 99% has a base of 'all transactions'; recall for fraud (base: only the fraud transactions) is the number that exposes it. Every imbalanced-data problem — fraud, disease screening, churn — is a story about asking which hundred the percent is counting.",
          "Percent change and compound growth run the operational side. A/B tests report 'conversion improved 12%' (relative) — which on a base rate of 2.5% is a move to 2.8%, or 0.3 percentage points, and stakeholders deserve both numbers. Training curves are read in percent improvements per epoch, and infrastructure cost grows compound-style as datasets multiply: storage growing 8% per month is a 1.08ⁿ curve, which is why 'a modest monthly increase' is never modest for long.",
        ],
        usedBy: [
          "accuracy, precision and recall reporting",
          "A/B test uplift (relative vs percentage points)",
          "class-imbalance baselines (the 99% trap)",
          "feature-importance scores (summing to 100%)",
        ],
      },

      exercises: [
        {
          id: "a-04-e1",
          tier: "beginner",
          title: "A tip, computed three ways",
          prompt:
            "A group dinner costs €84 and they leave 15% for service. (a) How many euros is the tip? (b) What is the total paid? (c) Express the tip rate as a fraction in lowest terms and as a decimal. Verify all three answers in Python.",
          hint: "15% of 84 means 0.15 × 84; as a fraction, 15⁄100 reduces.",
          solution: {
            approach:
              "Translate the percent into its decimal costume, multiply by the base for the tip, add it back for the total, and reduce 15⁄100 for the fraction costume.",
            steps: [
              { do: "Tip = 15% of the base 84.", math: "0.15 × 84 = 12.6" },
              { do: "Total = base + tip.", math: "84 + 12.6 = 96.6" },
              { do: "Fraction costume: reduce 15⁄100 by 5.", math: "15⁄100 = 3⁄20 = 0.15" },
            ],
            answer: "Tip €12.60, total €96.60, rate = 3⁄20 = 0.15 — one number in three costumes.",
            check: {
              code: "tip = 84 * 15 / 100\nprint('tip:', tip)\nprint('total:', 84 + tip)\nprint('tip / base:', tip / 84)",
              output: "tip: 12.6\ntotal: 96.6\ntip / base: 0.15",
            },
          },
        },
        {
          id: "a-04-e2",
          tier: "intermediate",
          title: "A €250 monitor, up 20% then down 20%",
          prompt:
            "A monitor priced €250 is increased by 20%, then the new price is discounted by 20%. Work out each step (naming the base each time), the final price, and confirm it equals 250 × (1 − 0.2²). Why is the final price exactly 96% of the original?",
          hint: "Each percentage acts on the amount in front of it at that moment — name that base in every line.",
          solution: {
            approach:
              "Apply the two multipliers in order, naming the base at each step; then multiply the two factors together to expose the net factor 1 − r², which explains the 96% landing.",
            steps: [
              { do: "Increase: 20% of the base 250 is 50 — land on 300.", math: "250 × 1.20 = 300" },
              { do: "Discount: 20% of the NEW base 300 is 60 — land on 240.", math: "300 × 0.80 = 240" },
              { do: "Net factor: (1 + 0.2)(1 − 0.2) = 1 − 0.2² = 0.96.", math: "250 × 0.96 = 240  ✓" },
              { do: "The loss is the square of the swing written as a decimal: 0.2² = 0.04, so 4% gone.", math: "1 − 0.04 = 0.96" },
            ],
            answer: "€300 after the increase, €240 after the discount — 96% of the original, exactly as the formula predicts.",
            check: {
              code: "up = 250 * 1.2\ndown = up * 0.8\nprint(up, down)\nprint('net factor:', (1 + 0.2) * (1 - 0.2))\nprint('formula:', 250 * (1 - 0.2 ** 2))",
              output: "300.0 240.0\nnet factor: 0.96\nformula: 240.0",
            },
          },
        },
        {
          id: "a-04-e3",
          tier: "advanced",
          title: "Percentage points, relative percent, and compounding",
          prompt:
            "A finance blog writes: 'mortgage rates jumped from 4% to 5% — a 25% surge.' (a) How many percentage points did the rate move? (b) Is the '25% surge' claim right as a relative change? (c) Separately: €1,000 at 8% compound yearly interest for 3 years versus 8% simple — compute both balances and the gap, and verify in Python.",
          hint: "Percentage points subtract directly (5 − 4); relative change divides by the original rate (1⁄4). For part (c) compound multiplies by 1.08³, simple adds 80 per year.",
          solution: {
            approach:
              "First separate the two percentage languages: points subtract, relative change divides by the original. Then compute compound (repeated multiplication) and simple (repeated addition) balances and measure the compounding gap.",
            steps: [
              { do: "Percentage points: the honest unit for comparing two percentages.", math: "5% − 4% = 1 percentage point" },
              { do: "Relative change: the move measured per hundred of the ORIGINAL rate.", math: "(5 − 4)⁄4 × 100% = 25%  — the blog is right in this language" },
              { do: "Compound: each year's 8% acts on the current balance.", math: "1000 × 1.08³ = 1259.71" },
              { do: "Simple: 80 per year, always on the original 1000.", math: "1000 + 3 × 80 = 1240" },
              { do: "Gap = interest on interest.", math: "1259.71 − 1240 = 19.71" },
            ],
            answer: "+1 percentage point, which is indeed a 25% relative surge (both statements are true and both are needed); compound €1259.71 vs simple €1240.00, a €19.71 gap after 3 years.",
            check: {
              code: "print('percentage points:', 5 - 4)\nprint('relative %:', (5 - 4) / 4 * 100)\nc = 1000 * 1.08 ** 3\ns = 1000 + 3 * 80\nprint(f'compound {c:.2f} vs simple {s:.2f}')\nprint(f'gap: {c - s:.2f}')",
              output: "percentage points: 1\nrelative %: 25.0\ncompound 1259.71 vs simple 1240.00\ngap: 19.71",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-04-q1",
          prompt: "A file of 120 MB grows by 25%, then shrinks by 25%. What is its final size?",
          options: ["112.5 MB", "120 MB", "127.5 MB", "100 MB"],
          correctIndex: 0,
          explanation:
            "Up: 120 × 1.25 = 150. Down: 150 × 0.75 = 112.5. The net factor is 1 − 0.25² = 0.9375, and 120 × 0.9375 = 112.5 — up-then-down always loses, because the second percent acted on a bigger base.",
        },
        {
          id: "a-04-q2",
          prompt: "What is 20% of 150?",
          options: ["30", "20", "7.5", "150.2"],
          correctIndex: 0,
          explanation:
            "20% = 0.2, and 'of' means multiply: 0.2 × 150 = 30. Written as a fraction it is 1⁄5 of 150 — same answer. The distractor 7.5 is 5% of 150 (confusing 20% with a twentieth).",
        },
        {
          id: "a-04-q3",
          prompt: "An interest rate rises from 4% to 5%. Which statement is honest and complete?",
          options: [
            "+1 percentage point, which is a 25% relative increase",
            "+1%, which means the same thing",
            "+25 percentage points",
            "no meaningful change",
          ],
          correctIndex: 0,
          explanation:
            "Points subtract: 5 − 4 = 1 point. Relative change divides by the original: 1⁄4 = 25%. Both are true, neither alone is complete — a '1% rise' understates it and '25%' without the word relative would terrify a borrower.",
        },
      ],

      misconceptions: [
        {
          myth: "Going up x% and then down x% returns you to the start.",
          why: "The two moves feel symmetric — same x, opposite directions.",
          reality: "You land at A × (1 − (x⁄100)²), always a loss: each percent multiplies a different base. 80 → +25% → 100 → −25% → 75.",
        },
        {
          myth: "A percentage means the same thing no matter what it is taken of.",
          why: "Headlines quote percentages without naming bases, so the habit forms early.",
          reality: "The base is everything: 50% of 10 rows is 5 rows, while 10% of 10,000 rows is 1,000. Any percent quoted without 'of what' is a sentence without a subject — always ask for the base.",
        },
        {
          myth: "Percent, fraction and decimal are three different kinds of number.",
          why: "They look different, are taught in different chapters, and even live on different calculator buttons.",
          reality: "They are three costumes of one number: 20% = 20⁄100 = 1⁄5 = 0.2. Switching costume is often the fastest way to make a percentage problem easy.",
        },
      ],

      takeaways: [
        "Percent means per hundred: x% = x⁄100, and finding x% OF a number is multiplying by it.",
        "Percentage change always divides by the ORIGINAL — the same 50-step is 25% up but only 20% back down.",
        "Up x% then down x% lands at A × (1 − (x⁄100)²): a guaranteed, computable loss.",
        "Percentage points compare two percentages honestly; relative percent describes the jump — report both.",
        "Compound growth multiplies (1 + r) every period; the curve bends away from simple addition, quietly at first.",
      ],
    },
    // =========================================================================
    // a-05 — RATIOS
    // =========================================================================
    {
      slug: "a-05",
      title: "Ratios: Recipes, Not Amounts",
      minutes: 30,
      summary:
        "Ratios as shared recipes — a fixed mix that survives scaling, simplified with gcd, split via 'one part is worth this much', and the vital difference between part-to-part and part-to-whole.",
      objectives: [
        "Read a ratio as a recipe (a fixed mix), never as two specific amounts",
        "Simplify ratios with the greatest common divisor and scale them up and down",
        "Split a total into shares with the 'one part is worth T⁄(a+b)' method",
        "Convert between part-to-part ratios and part-to-whole fractions without the classic 1:4 vs 1⁄4 mix-up",
      ],
      prerequisites: ["a-04"],

      analogy: {
        scene:
          "You learn to make pancakes at a friend's flat, and her recipe is not written down anywhere — it is a rhythm. Two scoops of flour, one pour of milk, a pinch of salt, and the batter is right. Months later you are cooking for a housewarming of eleven people, and you panic for a second before your hands remember: keep the rhythm, change the batch. You scoop flour six times and pour milk three times, and the batter tastes exactly the same. The recipe never told you how much to make. It told you how the amounts must relate.",
        bridge:
          "A ratio is that rhythm written down: two numbers that describe a mix, with no commitment to any total amount. Keep the numbers in the same relationship and the outcome stays identical — whether you are batching pancake batter, splitting a budget, or comparing the load on two servers.",
      },

      intuition: [
        "A ratio is a recipe, not an amount. When a café writes its espresso recipe as 2:1 — two grams of coffee for every one gram of water — it is telling you the mix, not the size of the cup. That single difference explains everything about how ratios behave. Double both numbers and you have the same drink in a bigger cup; halve both and it is the same drink in a smaller one. This is also why a ratio alone can never tell you the total: 'we split the work 3:2' says how it was shared, and nothing whatsoever about how much work there was.",
        "Because ratios only fix the mix, comparing two of them means putting them on a common scale. Is a 3:2 split of a team bigger, smaller, or the same as a 8:5 split? Simplify each one first: divide every number by the largest whole number that fits into both of them (36:24 collapses to 3:2 because 12 goes into all of 36, 24 — and 3:2 is the same recipe spoken in smaller scoops). Now 3:2 sits next to 8:5 in simplest dress, and you can make them comparable by scaling one of them to match the other's first number: 3:2 is 3:2, while 8:5 is more lopsided than 6:4 would be — so 8:5 is the more unequal mix. Simplifying is not decoration; it is how ratios become readable.",
        "The deepest habit is telling apart the two questions a ratio can answer. A team split 3:2 senior-to-junior is three parts senior and two parts junior — five parts of people in total. 'For every three seniors there are two juniors' is part-to-part talk; 'seniors make up three fifths of the team' is part-to-whole talk. Both statements describe the same team, and mixing them up is one of the most common errors in all of data work. The giveaway is the arithmetic: to move from ratio to share-of-total, count the total parts first (3 + 2 = 5), and only then read the share (3 of those 5 parts).",
        "That counting move is also the whole method for splitting an amount. If €650 of costs are shared in the ratio 9:4, then the money comes in 9 + 4 = 13 equal parts, so one part is €650 ÷ 13 = €50, and the shares are 9 parts (€450) and 4 parts (€200). You will use this shape constantly: splitting a budget across teams, splitting a dataset across servers, splitting attention across classes. Find the size of one part; then count parts. That is the entire technique.",
      ],

      terminology: [
        {
          term: "Ratio",
          plain: "A recipe: a fixed mix between quantities, with no total attached.",
          formal: "A comparison of two or more quantities by their relative sizes, written a:b; invariant under multiplying all terms by the same positive number.",
        },
        {
          term: "Part-to-part ratio",
          plain: "How the pieces compare to each other: 3:2 means 3 of one for 2 of the other.",
          formal: "A ratio comparing one component to another component of a whole, rather than to the total.",
        },
        {
          term: "Part-to-whole (share)",
          plain: "One piece's slice of the total: in a 3:2 split, the first piece is 3⁄5 of everything.",
          formal: "The fraction a⁄(a+b) of the total contributed by the part a; a ratio of part to sum.",
        },
        {
          term: "Simplest form",
          plain: "The same recipe spoken in the smallest whole numbers.",
          formal: "The equivalent ratio obtained by dividing all terms by their greatest common divisor, e.g. 36:24 = 3:2.",
        },
        {
          term: "Unit value (one part)",
          plain: "What a single part is worth: the total divided by the number of parts.",
          formal: "T⁄(a+b) for a two-term ratio and total T; the common building block of every share.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "ratio-bars",
          title: "Keep the ratio, change the total — every share scales together",
        },
        {
          kind: "figure",
          spec: {
            svg: barModel([
              { value: 9, label: "server A", color: "#7c3aed", caption: "9 parts → 450" },
              { value: 4, label: "server B", color: "#0ea5e9", caption: "4 parts → 200" },
            ]),
            caption:
              "A 9:4 traffic split of a 650-request total: 13 parts, one part = 50 requests, so server A takes 9 × 50 = 450 and server B takes 4 × 50 = 200. The bars keep the 9:4 shape no matter the total.",
            alt: "Two horizontal bars in a 9 to 4 length ratio, labelled server A with 450 requests and server B with 200.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: splitting a total in a ratio",
        intro:
          "If a mix is a:b and the whole amount is T, the shares are a⁄(a+b)·T and b⁄(a+b)·T. This is not a formula to memorise — it is the 'one part is worth this much' walk, in five steps.",
        steps: [
          {
            do: "Say what the recipe means: the whole amount T is made of a equal parts of one kind plus b equal parts of the other — and every part is the same size.",
            math: "total parts = a + b",
            why: "That is what a ratio claims: equal-sized parts, a of one kind, b of the other.",
          },
          {
            do: "Since a + b equal parts make up the whole amount T, one part is worth the total divided by the number of parts.",
            math: "one part = T ⁄ (a + b)",
          },
          {
            do: "The first share is a of those parts — multiply the unit part by a.",
            math: "share₁ = a × T⁄(a+b) = aT⁄(a+b)",
          },
          {
            do: "The second share is b parts of the same size.",
            math: "share₂ = b × T⁄(a+b) = bT⁄(a+b)",
          },
          {
            do: "Check that the shares rebuild the total — a ratio split must never lose money.",
            math: "aT⁄(a+b) + bT⁄(a+b) = (a+b)T⁄(a+b) = T  ✓",
          },
        ],
        result:
          "shares are a⁄(a+b) × T and b⁄(a+b) × T — count the parts (a + b), price one part (T ÷ parts), then count out each share. The part-to-whole fraction a⁄(a+b) falls out of the same walk.",
      },

      examples: [
        {
          title: "Example 1 — Splitting a total",
          problem: "Two cache servers share an 840-request load in the ratio 4:3. How many requests does each server handle?",
          steps: [
            { do: "Count the parts: 4 + 3 = 7 equal parts of traffic.", math: "parts = 7" },
            { do: "Price one part: 840 requests ÷ 7 parts = 120 per part.", math: "one part = 840⁄7 = 120" },
            { do: "Count out each share.", math: "server A: 4 × 120 = 480      server B: 3 × 120 = 360" },
            { do: "Rebuild the total as a guard against slips.", math: "480 + 360 = 840  ✓" },
          ],
          answer: "Server A handles 480 requests, server B handles 360 — and the shares as fractions of the load are 4⁄7 and 3⁄7.",
          check: {
            code: "total = 840\nunit = total // (4 + 3)\nprint('one part:', unit, ' cache A:', 4 * unit, ' cache B:', 3 * unit)\nprint('check:', 4 * unit + 3 * unit == total)",
            output: "one part: 120  cache A: 480  cache B: 360\ncheck: True",
          },
        },
        {
          title: "Example 2 — Part-to-part is not part-to-whole",
          problem: "A support queue holds 36 tickets, of which 27 are resolved. Express resolved:unresolved as a ratio, simplify it, and state what fraction of ALL tickets are resolved.",
          steps: [
            { do: "Part-to-part: resolved 27, unresolved 36 − 27 = 9 — a 27:9 mix.", math: "resolved : unresolved = 27 : 9" },
            { do: "Simplify: the largest number dividing both 27 and 9 is 9 — the same recipe in smaller scoops.", math: "27:9 = 3:1" },
            { do: "Part-to-whole: resolved share of all 36 tickets is 27⁄36, which reduces to 3⁄4 — not 3⁄1 and not 3⁄4 of the unresolved.", math: "27⁄36 = 3⁄4 = 0.75 = 75%" },
          ],
          answer: "Resolved to unresolved is 27:9, simplest form 3:1; and resolved tickets are 3⁄4 (75%) of the whole queue — the two statements answer different questions.",
          check: {
            code: "from fractions import Fraction as F\n\nresolved, total = 27, 36\nprint('resolved : unresolved =', resolved, ':', total - resolved)\nprint('simplest form:', 27 // 9, ':', (total - resolved) // 9)\nprint('resolved share:', F(resolved, total), '=', float(F(resolved, total)))",
            output: "resolved : unresolved = 27 : 9\nsimplest form: 3 : 1\nresolved share: 3/4 = 0.75",
            note: "3⁄4 = 75% — the percentage language from last lesson, arrived at through a ratio.",
          },
        },
      ],

      programming: {
        intro:
          "Ratios in code are three moves: simplify with math.gcd, split a total with the unit-part formula, and report each share as a fraction of the whole. This program does all three for a budget and a traffic ledger.",
        code: "from math import gcd\n\ndef simplify(a, b):\n    g = gcd(a, b)\n    return f'{a // g}:{b // g}'\n\nprint('36:24 ->', simplify(36, 24))\nprint('18:24 ->', simplify(18, 24))\n\nbudget = 2600\nteams = {'data': 5, 'platform': 3, 'ml': 2}\nparts = sum(teams.values())\nfor team, share in teams.items():\n    print(f'{team}: {share}/{parts} of {budget} = {share * budget // parts}')\n\ntotal = 650\ntraffic = {'server A': 9, 'server B': 4}\nunit = total // sum(traffic.values())\nprint('one part:', unit, ' -> A:', 9 * unit, ' B:', 4 * unit)",
        output: "36:24 -> 3:2\n18:24 -> 3:4\ndata: 5/10 of 2600 = 1300\nplatform: 3/10 of 2600 = 780\nml: 2/10 of 2600 = 520\none part: 50  -> A: 450  B: 200",
        explanation: [
          "gcd(a, b) finds the largest whole number dividing both terms — dividing through by it leaves the recipe untouched and the ratio in simplest form.",
          "The budget loop is the unit-part formula three times over: parts = 5 + 3 + 2 = 10, one part = 2600 ⁄ 10 = 260, so each team's share is its term × 260.",
          "Integer division (//) keeps the shares whole when the total divides evenly; with 650 requests over 13 parts, one part is exactly 50.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Real datasets are lopsided, and the lopsidedness is always spoken as a ratio: in fraud detection, fraudulent to honest transactions can sit near 1:500; in medical screening, positive to negative tests might be 1:100. That ratio drives everything downstream — it decides what 'baseline accuracy' a lazy model gets for free (99.8% by always guessing the majority class), how you should split your evaluation, and whether you must rebalance. Techniques like SMOTE and class weighting exist precisely to push on that ratio: oversampling the rare class or charging its mistakes more changes the effective mix the model trains on.",
          "Ratios also run the plumbing of experiments. The train/validation/test split is written 8:1:1 — nine parts, one to each validation and test — and every k-NN classifier is a ratio machine at heart: it finds the k nearest examples and lets their class labels vote, and 3 votes to 2 is a 3:2 ratio deciding the prediction. Reading a confusion matrix is ratio reading: 'for every 3 real fraud cases, we caught 2' is a part-to-part statement, and '2⁄3 recall' is the same information wearing a part-to-whole costume.",
        ],
        usedBy: [
          "class-imbalance handling (SMOTE, class weights)",
          "train/validation/test splits (8:1:1)",
          "k-NN majority votes",
          "confusion-matrix reading (recall as a share)",
        ],
      },

      exercises: [
        {
          id: "a-05-e1",
          tier: "beginner",
          title: "Simplify, then split",
          prompt:
            "A deployment pipeline writes logs to two stores in the ratio 45:60 (gigabytes this week). (a) Simplify the ratio using the greatest common divisor. (b) The ratio is expected to hold next week too, when 84 GB in total will be written — how many GB goes to each store? Verify both parts in Python.",
          hint: "gcd(45, 60) = 15; then count the parts in the simplified ratio and price one part of 84 GB.",
          solution: {
            approach:
              "First collapse the recipe to smallest whole numbers with the gcd, then use the simplified ratio to split the new total: count parts, price one part, count out shares.",
            steps: [
              { do: "The largest whole number dividing both 45 and 60 is 15.", math: "45:60 = 3:4" },
              { do: "Count the parts in the simplified recipe.", math: "parts = 3 + 4 = 7" },
              { do: "Price one part of next week's 84 GB.", math: "one part = 84⁄7 = 12 GB" },
              { do: "Count out each share.", math: "store A: 3 × 12 = 36      store B: 4 × 12 = 48" },
            ],
            answer: "45:60 simplifies to 3:4; next week store A receives 36 GB and store B 48 GB (36 + 48 = 84 ✓).",
            check: {
              code: "from math import gcd\n\ng = gcd(45, 60)\nprint(f'45:60 = {45 // g}:{60 // g}')\ntotal = 84\nparts = 3 + 4\nunit = total / parts\nprint('store A:', 3 * unit, 'GB  store B:', 4 * unit, 'GB')",
              output: "45:60 = 3:4\nstore A: 36.0 GB  store B: 48.0 GB",
            },
          },
        },
        {
          id: "a-05-e2",
          tier: "intermediate",
          title: "A three-way split with shares as fractions",
          prompt:
            "A 480 GB disk is partitioned between data, code and scratch space in the ratio 3:2:1. Compute each partition's size in GB, and express each as a fraction of the whole disk (as a decimal to three places). Verify everything in Python and confirm the three sizes rebuild 480 GB.",
          hint: "Six parts in total (3 + 2 + 1); one part is 480 ÷ 6. Each share's fraction is parts⁄6.",
          solution: {
            approach:
              "Count the total parts across all three terms, price one part of the disk, count out each partition, then convert each term over the total parts for the fractions; finish by rebuilding the total.",
            steps: [
              { do: "Count the parts.", math: "parts = 3 + 2 + 1 = 6" },
              { do: "Price one part.", math: "one part = 480⁄6 = 80 GB" },
              { do: "Count out the partitions.", math: "data: 240      code: 160      scratch: 80" },
              { do: "Shares as fractions of the disk: 3⁄6, 2⁄6, 1⁄6.", math: "data: 0.500      code: 0.333      scratch: 0.167" },
              { do: "Rebuild the disk.", math: "240 + 160 + 80 = 480  ✓" },
            ],
            answer: "data 240 GB (0.500 of the disk), code 160 GB (0.333), scratch 80 GB (0.167) — one part is 80 GB and the six parts rebuild 480 GB exactly.",
            check: {
              code: "total = 480\nratio = {'data': 3, 'code': 2, 'scratch': 1}\nparts = sum(ratio.values())\nfor name, p in ratio.items():\n    print(f'{name}: {p}/{parts} = {p / parts:.3f} = {p * total // parts} GB')",
              output: "data: 3/6 = 0.500 = 240 GB\ncode: 2/6 = 0.333 = 160 GB\nscratch: 1/6 = 0.167 = 80 GB",
            },
          },
        },
        {
          id: "a-05-e3",
          tier: "advanced",
          title: "A ratio told through a difference",
          prompt:
            "Two servers split traffic in the ratio 7:5. On Monday, server A received 312 more requests than server B. How many requests did each server handle, and what was the combined total? Finally, express A's share of all traffic as a fraction. Verify all four numbers in Python.",
          hint: "The extra 312 requests came from A's two extra parts: 7 parts minus 5 parts = 2 parts is 312. Price one part from that, then count out everything.",
          solution: {
            approach:
              "Use the difference to price one part instead of the total: the gap between the shares is the gap between the parts, so one part is the difference divided by the part-gap. Then count out both shares, add for the total, and read A's share as parts over total parts.",
            steps: [
              { do: "The difference in parts: A has 7 parts, B has 5 — A's advantage is 2 parts.", math: "7 − 5 = 2 parts ahead" },
              { do: "Those 2 parts are the observed 312 extra requests, so one part is 156.", math: "one part = 312⁄2 = 156" },
              { do: "Count out the shares.", math: "A: 7 × 156 = 1092      B: 5 × 156 = 780" },
              { do: "Total, and A's share of it.", math: "total = 1872      A's share = 7⁄12 ≈ 0.583" },
            ],
            answer: "Server A handled 1,092 requests, server B 780, total 1,872 — and A carried 7⁄12 (about 58.3%) of all traffic.",
            check: {
              code: "diff, gap = 312, 7 - 5\nunit = diff / gap\na, b = 7 * unit, 5 * unit\nprint('one part:', unit, ' A:', a, ' B:', b, ' total:', a + b)\nprint('A share of all:', 7 / 12)",
              output: "one part: 156.0  A: 1092.0  B: 780.0  total: 1872.0\nA share of all: 0.5833333333333334",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-05-q1",
          prompt: "A 60-minute on-call rotation is split 3:2 between senior and junior engineers. How many minutes does the senior take?",
          options: ["36 minutes", "30 minutes", "40 minutes", "24 minutes"],
          correctIndex: 0,
          explanation:
            "Five parts of 12 minutes each: 60 ÷ (3 + 2) = 12, and the senior takes 3 of those parts — 36 minutes. Answering 30 treats 3:2 as '3⁄5 of 50' or splits 60 in half; the ratio demands you price one part first.",
        },
        {
          id: "a-05-q2",
          prompt: "What is 18:24 in simplest form?",
          options: ["3:4", "6:8", "2:3", "9:12"],
          correctIndex: 0,
          explanation:
            "The largest number dividing both terms is 6: 18 ÷ 6 = 3 and 24 ÷ 6 = 4, giving 3:4. The distractors 6:8 and 9:12 divide by smaller numbers and are equivalent but not simplest — 3:4 is the same recipe in its smallest scoops.",
        },
        {
          id: "a-05-q3",
          prompt: "In a dataset, fraudulent rows to honest rows are in the ratio 1:4. What fraction of ALL rows are fraudulent?",
          options: ["1⁄5 (20%)", "1⁄4 (25%)", "4⁄5 (80%)", "1⁄20 (5%)"],
          correctIndex: 0,
          explanation:
            "The ratio is part-to-part: 1 part fraud plus 4 parts honest makes 5 parts in total, and the fraud share of the whole is 1⁄5. Answering 1⁄4 is the classic mix-up — it quotes the part-to-part number as if it were the share of everything.",
        },
      ],

      misconceptions: [
        {
          myth: "A ratio tells you the amounts: 2:1 means 2 litres.",
          why: "Ratios are written with two numbers like measurements, so they read as amounts.",
          reality: "A ratio is a recipe with no total attached — 2:1 could be 2 mL and 1 mL or 2,000 L and 1,000 L. You need a total (or one actual amount) before any litres exist.",
        },
        {
          myth: "The ratio 1:4 means the small part is a quarter of the whole.",
          why: "It looks exactly like the fraction 1⁄4 with a different punctuation mark.",
          reality: "1:4 is part-to-part: 1 part of one thing for 4 of another, 5 parts in total — so the small part is 1⁄5 of the whole, not 1⁄4. Count the total parts before quoting any share.",
        },
        {
          myth: "Simplifying a ratio changes the mix.",
          why: "Changing the numbers feels like changing the recipe.",
          reality: "Dividing every term by the same number leaves the mix untouched — 36:24 and 3:2 are the identical recipe in different scoop sizes. Simplifying is translation, not transformation.",
        },
      ],

      takeaways: [
        "A ratio is a recipe (a fixed mix) with no total attached — scale both sides and nothing changes.",
        "Simplify with the gcd to read a ratio at a glance: 36:24 is really 3:2.",
        "To split a total: count the parts (a + b), price one part (T ÷ parts), then count out each share.",
        "Part-to-part (1:4) and part-to-whole (1⁄5) are different statements — count the total parts before quoting any share.",
        "A difference between shares prices a part too: gap ÷ (difference in parts) = one part.",
      ],
    },

    // =========================================================================
    // a-06 — PROPORTIONS
    // =========================================================================
    {
      slug: "a-06",
      title: "Proportions: When Two Things Scale Together",
      minutes: 30,
      summary:
        "Direct proportion as a fixed exchange rate (y = k·x), the unitary method as 'find one, then find many', inverse proportion (worker-days), and cross-multiplication unmasked as clearing denominators.",
      objectives: [
        "Recognise direct proportion: a fixed exchange rate k, so doubling one side doubles the other",
        "Solve any direct-proportion problem with the unitary method — find one, then find many",
        "Spot inverse proportion (worker-days, machines and hours) and handle it by keeping the product constant",
        "Solve a⁄b = c⁄d for an unknown by cross-multiplication, and explain why the move is legal",
      ],
      prerequisites: ["a-05"],

      analogy: {
        scene:
          "You land at an airport with a pocket of euros and a phone at two percent battery. The exchange booth has a board of rates, and while you wait in line you check the receipt you got last month: one euro bought you one hundred and sixty yen then, and this month's board says the same. Your friend traded at the same booth on a different day, for a different amount, and got a different pile of yen — but when you both divide your yen by your euros, you get the same number. Different amounts, same rate. The booth never sells you a price; it sells you a rate, and every trade obeys it.",
        bridge:
          "That rate is what mathematicians call a constant of proportionality, and two quantities that keep a fixed rate between them are in proportion. Every proportional problem — currency, recipes, servers, workers — is the airport booth in disguise: find the rate once, and any amount follows.",
      },

      intuition: [
        "Two quantities are in direct proportion when they keep a fixed exchange rate. Five servers handle four thousand requests a minute, and — so long as nothing else changes — ten servers handle eight thousand. The rate never moved: eight hundred requests per minute per server. That rate is the whole relationship, usually called k. When you write y = k·x you are writing the booth's rule: the rate k times whatever amount x you bring. This is why doubling one side doubles the other, tripling triples it, and zero on one side forces zero on the other — a proportion never produces something from nothing.",
        "The oldest method for using a proportion is embarrassingly practical: price one, then price many. If 3 kilogrammes of coffee beans cost €18, then one kilogramme costs €18 ÷ 3 = €6, and therefore 7 kilogrammes cost 7 × €6 = €42. Textbooks call this the unitary method; it is just 'find the rate, then apply it'. The reason it works — and the reason it fails when it fails — is that it assumes the exchange rate is truly constant. Buy in bulk and the per-unit price might drop; that is a different relationship wearing a proportional costume.",
        "Some pairs scale the opposite way: more of one means less of the other. If three workers paint a room in four days, the job needs twelve worker-days of labour — a fixed pool. Six workers finish in two days (12 ÷ 6), two workers need six days (12 ÷ 2). Double the workforce, halve the time. This is inverse proportion, and its signature is that the product stays constant: workers × days is always 12 here. It is worth noticing that direct and inverse proportion are not two unrelated mysteries — in both cases one number stays fixed (the rate k for direct, the product for inverse) and everything else has to move around it.",
        "When a proportion is written as two equal fractions — 3⁄4 = x⁄100 — the standard solving move is cross-multiplication: 3 × 100 = 4 × x, so x = 75. School teaches it as a pattern to copy, but it is not a trick at all: you are multiplying both sides by both denominators so the fractions disappear, which is exactly what clearing denominators means. Because every step multiplies both sides by the same thing, the move is legal and reversible. Two fractions stand equal precisely when their cross-products are equal — and that gives you a solve-for-anything machine: multiply the two numbers on one diagonal, divide by the third.",
      ],

      terminology: [
        {
          term: "Direct proportion",
          plain: "Two things that scale together at a fixed exchange rate: double one, double the other.",
          formal: "A relationship y = k·x with k constant; y and x scale by the same factor.",
        },
        {
          term: "Constant of proportionality",
          symbol: "k",
          plain: "The fixed exchange rate: how much of y you get per one unit of x.",
          formal: "The ratio y⁄x, identical for every paired value in a direct proportion.",
        },
        {
          term: "Unitary method",
          plain: "Find the value for ONE unit first, then scale to the amount you want.",
          formal: "Solving a proportion by computing the unit value k and evaluating k × (desired quantity).",
        },
        {
          term: "Inverse proportion",
          plain: "More of one, less of the other — the product stays fixed (worker-days).",
          formal: "A relationship x·y = c for constant c; y = c⁄x, so scaling x by t scales y by 1⁄t.",
        },
        {
          term: "Cross-multiplication",
          plain: "Multiply across the equals sign to clear both denominators.",
          formal: "a⁄b = c⁄d ⟺ a·d = b·c; valid for b, d ≠ 0 because both sides are multiplied by b·d.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "ratio-bars",
          title: "Shares that scale together — keep the recipe, change the total",
        },
        {
          kind: "graph",
          spec: {
            xMin: -5,
            xMax: 5,
            yMin: -5,
            yMax: 5,
            curves: [{ expr: "k*x", label: "y = k·x" }],
            params: [
              { name: "k", label: "k (the exchange rate)", min: -2, max: 4, step: 0.1, initial: 0.5 },
            ],
            points: [
              { x: 2, y: 1, label: "x = 2 → y = 1" },
              { x: 4, y: 2, label: "x = 4 → y = 2 (double both)" },
            ],
            caption:
              "Every direct proportion is a straight line through (0, 0) — the origin is forced, because zero servers handle zero requests. The slider k is the exchange rate: turn it and the whole line pivots, but double-x-still-means-double-y never breaks. The two marked points hold their doubling relationship at every setting.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "3 servers → 2400 requests",
              "1 server → 2400 ÷ 3 = 800",
              "6 servers → 800 × 6 = 4800",
            ]),
            caption:
              "The unitary method as a pipeline: scale down to ONE (divide by 3), then scale up to MANY (multiply by 6). The middle box — the unit — is the only number you ever really needed.",
            alt: "A three-step flow diagram showing the unitary method: from three servers handling 2400 requests, to one server handling 800, to six servers handling 4800.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: unmasking cross-multiplication",
        intro:
          "Cross-multiplication looks like a magic wand — tops jump across the equals sign for no visible reason. It is actually clearing denominators: two multiplications, both applied to both sides. Five steps, no leaps.",
        steps: [
          {
            do: "Start from two equal fractions (neither bottom zero).",
            math: "a⁄b = c⁄d",
          },
          {
            do: "Multiply BOTH sides by b — legal because equals stay equal under the same operation. The b cancels on the left.",
            math: "a⁄b × b = c⁄d × b    →    a = b·c⁄d",
            why: "b⁄b = 1, and multiplying by 1 changes nothing.",
          },
          {
            do: "Multiply both sides by d — the d now cancels on the right.",
            math: "a × d = b·c⁄d × d    →    a·d = b·c",
          },
          {
            do: "Read off the pattern: each top has met the other side's bottom — the 'cross'.",
            math: "a⁄b = c⁄d   ⟺   a·d = b·c",
          },
          {
            do: "It reverses cleanly: divide both sides by b·d and the fractions return — so the move loses nothing.",
            math: "a·d ÷ (b·d) = b·c ÷ (b·d)    →    a⁄b = c⁄d",
          },
        ],
        result:
          "a⁄b = c⁄d ⟺ a·d = b·c. To solve for a hidden value: multiply the two knowns that sit diagonally opposite it, then divide by the remaining known — 3⁄4 = x⁄100 gives x = 3 × 100 ÷ 4 = 75.",
      },

      examples: [
        {
          title: "Example 1 — Price one, then price many",
          problem: "At steady state, 5 servers handle 4,000 requests per minute. (a) How many requests per minute is that per server? (b) How many will 8 servers handle? (c) State k, the constant of proportionality.",
          steps: [
            { do: "Find the unit: total requests divided by servers.", math: "1 server: 4000 ÷ 5 = 800 req⁄min" },
            { do: "Scale up: the same rate times eight servers.", math: "8 servers: 800 × 8 = 6400 req⁄min" },
            { do: "k is the unit value itself — the exchange rate.", math: "k = 800 requests per server per minute" },
          ],
          answer: "800 requests per minute per server; 8 servers handle 6,400 per minute; k = 800. The whole relationship is y = 800x.",
          check: {
            code: "rate = 4000 / 5\nprint('k =', rate, 'req/min per server')\nprint('8 servers:', 8 * rate, 'req/min')\nprint('12 servers:', 12 * rate, 'req/min')",
            output: "k = 800.0 req/min per server\n8 servers: 6400.0 req/min\n12 servers: 9600.0 req/min",
            note: "Every new count of servers multiplies the same k — that is direct proportion in one line of code.",
          },
        },
        {
          title: "Example 2 — The worker-days pool",
          problem: "Three workers paint an office in 4 days. Assuming everyone works at the same pace, how long do 6 workers take? And 2 workers?",
          steps: [
            { do: "Measure the job in worker-days: people × time is a fixed pool of labour.", math: "job = 3 × 4 = 12 worker-days" },
            { do: "Six workers drain the pool faster — divide the pool by the crew size.", math: "6 workers: 12 ÷ 6 = 2 days" },
            { do: "Two workers drain it slower.", math: "2 workers: 12 ÷ 2 = 6 days" },
          ],
          answer: "6 workers finish in 2 days; 2 workers need 6 days. Doubling the crew halves the time — inverse proportion, with workers × days = 12 constant.",
          check: {
            code: "work = 3 * 4\nprint('job =', work, 'worker-days')\nfor w in (6, 2):\n    print(f'{w} workers: {work / w:.1f} days')",
            output: "job = 12 worker-days\n6 workers: 2.0 days\n2 workers: 6.0 days",
          },
        },
      ],

      programming: {
        intro:
          "The unitary method deserves to be code: compute the unit, scale it, and verify the answer with cross-multiplication. Add a worker-days loop and you have both kinds of proportion in one program.",
        code: "rate = 4000 / 5\nprint(f'1 server: {rate:.0f} req/min')\nprint(f'8 servers: {8 * rate:.0f} req/min')\n\nwork = 3 * 4\nprint(f'job size: {work} worker-days')\nfor w in (2, 4, 6):\n    print(f'{w} workers: {work / w:.1f} days')\n\nx = 10 * 12 / 5\nprint(f'5/12 = 10/x  ->  x = {x}')\nprint('cross-multiplication holds:', 5 * x == 10 * 12)",
        output: "1 server: 800 req/min\n8 servers: 6400 req/min\njob size: 12 worker-days\n2 workers: 6.0 days\n4 workers: 3.0 days\n6 workers: 2.0 days\n5/12 = 10/x  ->  x = 24.0\ncross-multiplication holds: True",
        explanation: [
          "The first block is the unitary method: divide to the unit (4000 ⁄ 5), multiply to the target (× 8) — the same k throughout.",
          "The worker-days loop keeps the PRODUCT constant instead of the rate — that is the signature of inverse proportion; watch the days fall as the crew grows.",
          "The last block solves 5⁄12 = 10⁄x by the diagonal rule (multiply 10 × 12, divide by 5) and verifies it the honest way: the cross-products 5·x and 10·12 must match exactly.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Machine learning engineering is full of fixed exchange rates. A k-NN model at prediction time compares a new point against every stored example, so its cost is in direct proportion to the training set: double the stored rows, double the distance computations — k is 'cost per example'. Linear regression, when written without a bias term, is a proportionality wearing a machine learning hat: the prediction is ŷ = w·x, the weight w is the exchange rate between feature and prediction. And the pricing of hosted models is quoted exactly this way — cost per 1,000 predictions — a rate you multiply by usage.",
          "Inverse proportion runs the infrastructure side. Shard a database across more machines and each shard carries roughly the total divided by the shard count — double the shards, halve the load per machine. Distributed training has the same shape: a fixed pool of work (epochs, data) spread over more workers takes fewer hours per worker, roughly worker-hours constant. And A/B sample-size planning is a proportion: if 5% of visitors convert and you need 400 conversions, expect about 8,000 visitors — find the rate, scale to the target.",
        ],
        usedBy: [
          "k-NN (cost in proportion to stored examples)",
          "linear regression without bias (ŷ = w·x)",
          "database sharding (load inversely proportional to shards)",
          "inference pricing (cost per 1,000 predictions)",
        ],
      },

      exercises: [
        {
          id: "a-06-e1",
          tier: "beginner",
          title: "Price one, then price many",
          prompt:
            "A bakery's pancake recipe uses 2.5 kg of flour for a group of 10 people. Using the unitary method, find how much flour one person needs, then how much flour a group of 14 people needs. Verify both numbers in Python.",
          hint: "Divide by 10 to reach one person, multiply by 14 to reach the target group.",
          solution: {
            approach:
              "Scale the recipe down to a single person by dividing the flour by the number of people, then scale back up by multiplying by the new group size — the per-person rate never changes.",
            steps: [
              { do: "Price one: flour per person.", math: "2.5 kg ÷ 10 = 0.25 kg per person" },
              { do: "Price many: scale to 14 people.", math: "0.25 × 14 = 3.5 kg" },
              { do: "Sanity check the size: 14 people is 1.4× the group, and 3.5 is 1.4× the flour.", math: "3.5 ÷ 2.5 = 1.4  ✓" },
            ],
            answer: "0.25 kg per person, so 14 people need 3.5 kg of flour.",
            check: {
              code: "per_person = 2.5 / 10\nprint('per person:', per_person, 'kg')\nprint('for 14 people:', 14 * per_person, 'kg')",
              output: "per person: 0.25 kg\nfor 14 people: 3.5 kg",
            },
          },
        },
        {
          id: "a-06-e2",
          tier: "intermediate",
          title: "Solve a proportion by cross-multiplication",
          prompt:
            "A model that processes 7 rows correctly out of every 12 is expected to hold the same rate on a batch of 60 rows. Set up the proportion 7⁄12 = x⁄60, solve for x by cross-multiplication (show the diagonal product), and verify in Python that your x makes the cross-products equal.",
          hint: "Multiply the two numbers on one diagonal (7 × 60), divide by the remaining known (12).",
          solution: {
            approach:
              "Write the two equal fractions, clear denominators by multiplying both sides by both bottoms, and read off x from the resulting product; finish by checking that the cross-products match exactly.",
            steps: [
              { do: "Set up the equal rates: correct rows over total rows, small batch and big batch.", math: "7⁄12 = x⁄60" },
              { do: "Cross-multiply: the diagonal product 7 × 60 must equal 12 × x.", math: "7 × 60 = 12 × x    →    420 = 12x" },
              { do: "Solve for x.", math: "x = 420 ÷ 12 = 35" },
              { do: "Verify the cross-products.", math: "7 × 60 = 420      12 × 35 = 420  ✓" },
            ],
            answer: "x = 35 correct rows out of 60 — the same 7-in-12 rate scaled up, with both cross-products equal to 420.",
            check: {
              code: "x = 7 * 60 / 12\nprint('x =', x)\nprint('check:', 7 * 60 == 12 * x)",
              output: "x = 35.0\ncheck: True",
            },
          },
        },
        {
          id: "a-06-e3",
          tier: "advanced",
          title: "Inverse proportion with a scope change",
          prompt:
            "A labelling job takes 6 workers 8 days. (a) How big is the job in worker-days? (b) How long would 12 workers take? (c) Halfway through planning, the scope DOUBLES — now how long do 12 workers need? Verify all three answers in Python.",
          hint: "Keep the product workers × days fixed: job size first, then divide by the crew; when the scope doubles, the pool of work doubles.",
          solution: {
            approach:
              "Convert the statement into a fixed pool of work (worker-days), then divide the pool by any crew size; when the scope doubles, double the pool before dividing. Inverse proportion is about conserving the product, not the rate.",
            steps: [
              { do: "The pool of work: workers × days.", math: "job = 6 × 8 = 48 worker-days" },
              { do: "Twelve workers drain the pool in proportion to their number.", math: "12 workers: 48 ÷ 12 = 4 days" },
              { do: "Scope doubling doubles the pool of work, not the crew.", math: "new job = 96 worker-days" },
              { do: "Same crew, bigger pool.", math: "12 workers on 96: 96 ÷ 12 = 8 days" },
            ],
            answer: "The job is 48 worker-days; 12 workers need 4 days; with doubled scope (96 worker-days) they need 8 days — doubling the work exactly cancels the doubled crew.",
            check: {
              code: "work = 6 * 8\nprint('job =', work, 'worker-days')\nprint('12 workers:', work / 12, 'days')\nprint('job doubles, 12 workers:', 2 * work / 12, 'days')",
              output: "job = 48 worker-days\n12 workers: 4.0 days\njob doubles, 12 workers: 8.0 days",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-06-q1",
          prompt: "3 kg of coffee beans cost €12. At the same rate, what do 7 kg cost?",
          options: ["€28", "€21", "€36", "€84"],
          correctIndex: 0,
          explanation:
            "Price one first: €12 ÷ 3 = €4 per kilogramme, then 7 × €4 = €28. The distractor €21 stops after dividing (12 ÷ 3 × ... no — it multiplies 7 by €3, misreading the rate), and €36 computes 3 × 12, confusing total with rate.",
        },
        {
          id: "a-06-q2",
          prompt: "6 machines finish a job in 5 hours. At the same pace, how long do 3 machines take?",
          options: ["10 hours", "2.5 hours", "5 hours", "15 hours"],
          correctIndex: 0,
          explanation:
            "Machines × hours is a fixed pool: 6 × 5 = 30 machine-hours. Halve the machines and the time must double — 30 ÷ 3 = 10 hours. Answering 2.5 assumes direct proportion (halve the machines, halve the time), which is exactly backwards for this relationship.",
        },
        {
          id: "a-06-q3",
          prompt: "Solve 4⁄9 = x⁄45 by cross-multiplication.",
          options: ["x = 20", "x = 180", "x = 45", "x = 36"],
          correctIndex: 0,
          explanation:
            "The diagonal product: 4 × 45 = 180 must equal 9 × x, so x = 180 ÷ 9 = 20. The distractor 180 forgets the final division; 36 scales by 45⁄9 but applies it to the wrong term (9 × 4).",
        },
      ],

      misconceptions: [
        {
          myth: "Everything that increases together is direct proportion.",
          why: "Many real pairs do rise together (age and salary, size and cost), so the pattern feels universal.",
          reality: "Direct proportion is stricter than rising together: it demands a FIXED exchange rate through the origin — double one, exactly double the other. Workers and days rise-and-fall together in no sense; their product is fixed instead.",
        },
        {
          myth: "Cross-multiplication is a magic rule you must take on faith.",
          why: "It is taught as a pattern — 'multiply diagonally' — with no reason attached, so it feels arbitrary and easy to misapply.",
          reality: "It is clearing denominators: multiplying both sides by both bottoms. Every step is the same legal move (do it to both sides), which is why it is reversible and why the cross-products must match exactly.",
        },
        {
          myth: "The unitary method only works for money and shopping.",
          why: "Textbook examples are almost all prices, so the method gets filed under shopping.",
          reality: "It works for any proportional pair: requests per server, litres per kilometre, rows per second, errors per thousand predictions. Find the value of ONE, then scale — that is all it is.",
        },
      ],

      takeaways: [
        "Direct proportion is a fixed exchange rate k: y = k·x, so doubling one side doubles the other, and zero forces zero.",
        "The unitary method is 'find one, then find many' — divide to the unit, multiply to the target.",
        "Inverse proportion keeps the PRODUCT constant (worker-days): double the crew, halve the time.",
        "a⁄b = c⁄d ⟺ a·d = b·c — cross-multiplication is just clearing denominators on both sides.",
        "To find a hidden value: multiply the two knowns on the diagonal, divide by the third — then verify the cross-products.",
      ],
    },

    // =========================================================================
    // a-07 — POWERS
    // =========================================================================
    {
      slug: "a-07",
      title: "Powers: Counting Repeated Multiplications",
      minutes: 30,
      summary:
        "Exponents as a count of repeated multiplications — the product law by counting copies, negative exponents as shrinking, a⁰ = 1, and scientific notation for the huge and tiny numbers data work lives among.",
      objectives: [
        "Read aⁿ as n copies of a multiplied together — never as a × n",
        "Use the laws of exponents (aᵐ·aⁿ = aᵐ⁺ⁿ, aᵐ÷aⁿ = aᵐ⁻ⁿ) by counting factors, not memory",
        "Explain a⁰ = 1 (the empty product) and a⁻ⁿ = 1⁄aⁿ (shrinking, not negativity)",
        "Write huge and tiny data quantities in scientific notation and multiply them by combining powers",
      ],
      prerequisites: ["a-06"],

      analogy: {
        scene:
          "You are waiting for a receipt at a shop till, and to keep your hands busy you fold it in half. Then again. And again. One fold: two layers of paper. Two folds: four. Three folds: eight, and the little wad is already springy. Somewhere around the seventh fold your fingers simply cannot press it any flatter — you are holding a paper brick of one hundred twenty-eight layers, and no part of it looks like the thin slip you started with. Nothing was added. The same thin sheet just met itself, seven times over.",
        bridge:
          "A power is that folding written in two symbols. 2⁷ says 'start with one, double seven times' — the exponent counts the multiplications, the base names what is being multiplied. And just as the paper's thickness runs away from you, powers are how data people describe quantities that race from tiny to enormous.",
      },

      intuition: [
        "A power is a compact way to write repeated multiplication, and the exponent's job is to count the copies. 2⁷ means seven copies of 2 multiplied together: 2 × 2 × 2 × 2 × 2 × 2 × 2 = 128. The single most damaging early error is reading this as 2 × 7 = 14 — treating the exponent as a participant in the multiplication. It is not a participant; it is a tally of how many times the base appears. You can watch the layers stack: 2¹ = 2, 2² = 4, 2³ = 8 — each step multiplies by the base again, which is the receipt gaining a fold.",
        "Because exponents are counts, the famous laws are not laws at all — they are bookkeeping. What is 2³ × 2⁴? Unfold both: three copies of 2 multiplied, then four more copies, all in one chain — seven copies total. So the answer is 2⁷. When you multiply powers of the same base, the exponents add, because you have chained one chain onto another and counted the links. Division cancels copies the same way: 2⁵ ÷ 2² leaves three copies standing, so 2⁵ ÷ 2² = 2³. Every exponent rule you will ever meet is a sentence about counting copies in a chain.",
        "Two of those counting sentences feel strange until you hear them in terms of empty chains. A number to the power zero — 2⁰ — is an empty chain of multiplications, and multiplying by nothing at all leaves you holding 1. That is the convention, and it is forced by consistency: 2³ ÷ 2³ must be both 1 (anything divided by itself) and 2⁰ (all three copies cancel), so 2⁰ = 1. Negative exponents then walk backwards down the same staircase: 2⁻³ is the number that undoes three doublings, which is one eighth, 1⁄2³ = 0.125. Notice carefully: a negative exponent makes a number SMALL and positive — never negative. It counts divisions, not debts.",
        "Data work lives among numbers too big and too small for comfortable digits, and powers of ten are the standard shipping container for them. Two and a half million rows is 2.5 × 10⁶; an average latency of 0.00042 seconds is 4.2 × 10⁻⁴. One number in front (between 1 and 10) carries the size, the power of ten carries the scale, and the exponent even tells you how to read the display: 10⁶ means the digits start seven places from the right. Multiplying these containers is a two-second job: multiply the front numbers, add the exponents — 2.5 × 10⁶ rows at 4.2 × 10⁻⁴ seconds each is 10.5 × 10² = 1,050 seconds in total.",
      ],

      terminology: [
        {
          term: "Base",
          plain: "The number being multiplied by itself — the paper being folded.",
          formal: "In aⁿ, the value a that appears as a factor n times.",
        },
        {
          term: "Exponent",
          plain: "The count of copies — how many times the base meets itself.",
          formal: "In aⁿ, the integer n counting the repeated factors of a; n = 0 gives the empty product 1.",
        },
        {
          term: "Power",
          plain: "The whole expression aⁿ and its value.",
          formal: "The result of exponentiation; 'the 5th power of 2' is 2⁵ = 32.",
        },
        {
          term: "Negative exponent",
          plain: "Walking back down the staircase: 2⁻³ is the number that undoes three doublings.",
          formal: "a⁻ⁿ = 1⁄aⁿ for a ≠ 0; a small positive value when a > 1, never a negative number.",
        },
        {
          term: "Product law",
          plain: "Chains of copies join: multiply powers of the same base by adding the counts.",
          formal: "aᵐ · aⁿ = aᵐ⁺ⁿ; aᵐ ÷ aⁿ = aᵐ⁻ⁿ for a ≠ 0.",
        },
        {
          term: "Scientific notation",
          plain: "One size-and-scale container: a number between 1 and 10 times a power of ten.",
          formal: "The form c × 10ⁿ with 1 ≤ |c| < 10 and integer n; exponents add under multiplication.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sequence-terms",
          title: "Watch doubling run away — a geometric sequence",
        },
        {
          kind: "graph",
          spec: {
            xMin: -4,
            xMax: 4,
            yMin: 0,
            yMax: 25,
            curves: [{ expr: "a**x", label: "y = aˣ" }],
            params: [
              { name: "a", label: "a (the base)", min: 0.5, max: 10, step: 0.01, initial: 2 },
            ],
            points: [{ x: 0, y: 1, label: "(0, 1): a⁰ = 1" }],
            caption:
              "Every exponential curve, whatever its base, passes through (0, 1) — an empty chain of multiplications is 1. Slide the base to 2 (paper folding), 2.72 (the famous e that nature and neural networks keep using), or 10 (our digit system) — the bigger the base, the harder the curve runs away to the right and the faster it hugs zero to the left.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: the product law by counting copies",
        intro:
          "aᵐ · aⁿ = aᵐ⁺ⁿ is usually announced as a rule to memorise. It is actually a tally — and the same tally, run two more times, hands you a⁰ = 1 and a⁻ⁿ = 1⁄aⁿ for free.",
        steps: [
          {
            do: "Unfold the shorthand: aᵐ is a chain of m copies of a, multiplied.",
            math: "aᵐ = a × a × … × a    (m copies)",
          },
          {
            do: "Likewise aⁿ is a chain of n copies.",
            math: "aⁿ = a × a × … × a    (n copies)",
          },
          {
            do: "Multiply the two: the chains join into ONE longer chain — m copies, then n more, all multiplied together.",
            math: "aᵐ · aⁿ = (m copies) × (n copies) = m + n copies of a",
          },
          {
            do: "Count the links in that single chain: m + n — and a chain of m + n copies is, by the same shorthand, a raised to m + n.",
            math: "aᵐ · aⁿ = aᵐ⁺ⁿ",
          },
          {
            do: "Division cancels copies: in aᵐ ÷ aⁿ, n copies upstairs pair off and cancel with n copies downstairs, leaving m − n standing.",
            math: "aᵐ ÷ aⁿ = aᵐ⁻ⁿ      e.g. 2⁵⁄2² = 2·2·2·2·2 ⁄ 2·2 = 2³",
          },
          {
            do: "Now divide a chain by itself: every copy cancels, leaving the empty chain — and anything divided by itself is 1. So the empty chain is worth 1.",
            math: "aⁿ ÷ aⁿ = a⁰ = 1",
          },
          {
            do: "Finally, ask what must multiply aⁿ to give a⁰ = 1 — that number is, by definition, 1⁄aⁿ, and the counting rules force it to be called a⁻ⁿ.",
            math: "a⁻ⁿ · aⁿ = a⁻ⁿ⁺ⁿ = a⁰ = 1    →    a⁻ⁿ = 1⁄aⁿ",
          },
        ],
        result:
          "aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ ÷ aⁿ = aᵐ⁻ⁿ, a⁰ = 1, a⁻ⁿ = 1⁄aⁿ — one counting idea with four faces. Exponents are tallies of copies, and the laws are bookkeeping.",
      },

      examples: [
        {
          title: "Example 1 — The binary staircase",
          problem: "Compute 2¹⁰, 2⁰, and 2⁻³, and say what each one counts in the folding picture.",
          steps: [
            { do: "2¹⁰ is ten doublings chained.", math: "2¹⁰ = 1024" },
            { do: "2⁰ is the empty chain — no multiplications performed.", math: "2⁰ = 1" },
            { do: "2⁻³ walks back down three steps from 1.", math: "2⁻³ = 1⁄2³ = 1⁄8 = 0.125" },
          ],
          answer: "2¹⁰ = 1024 (ten folds of the receipt), 2⁰ = 1 (nothing happened), 2⁻³ = 0.125 (three undoings — small and positive).",
          check: {
            code: "print(2 ** 10, 2 ** 0, 2 ** -3)\nprint('and 2**3 * 2**7 =', 2 ** 3 * 2 ** 7, '= 2**10 =', 2 ** 10)",
            output: "1024 1 0.125\nand 2**3 * 2**7 = 1024 = 2**10 = 1024",
            note: "The last line is the product law witnessed live: 2³·2⁷ = 2¹⁰.",
          },
        },
        {
          title: "Example 2 — Scientific notation for a whole dataset",
          problem: "A job processes 2.5 × 10⁶ rows, each taking 4.2 × 10⁻⁴ seconds on average. Estimate the total time, then compare it against a naive count of the digits.",
          steps: [
            { do: "Multiply the fronts and add the exponents.", math: "(2.5 × 4.2) × 10⁽⁶⁺⁽⁻⁴⁾⁾ = 10.5 × 10²" },
            { do: "Tidy the container so the front sits between 1 and 10.", math: "10.5 × 10² = 1.05 × 10³" },
            { do: "Read it back in ordinary units.", math: "1.05 × 10³ s = 1050 s ≈ 17.5 minutes" },
          ],
          answer: "About 1.05 × 10³ seconds — 1,050 seconds, or 17½ minutes. The exponent did the heavy lifting: 6 − 4 = 2 set the scale, the fronts set the size.",
          check: {
            code: "rows, latency = 2_500_000, 0.00042\ntotal = rows * latency\nprint(f'{total:.3e} s = {total:,.0f} s = {total / 60:.1f} min')",
            output: "1.050e+03 s = 1,050 s = 17.5 min",
          },
        },
      ],

      programming: {
        intro:
          "Python writes powers with ** and scientific notation with e-notation, and the two notations combine beautifully: f-strings can print any number in scientific form while integer powers stay exact to thousands of digits.",
        code: "print('2^10 =', 2 ** 10, '  2^20 =', 2 ** 20)\nprint('2^0 =', 2 ** 0, '  2^-3 =', 2 ** -3)\nprint('2^3 * 2^7 =', 2 ** 3 * 2 ** 7, ' and 2^10 =', 2 ** 10)\n\nrows, latency = 2_500_000, 0.00042\nprint(f'rows: {rows:.2e}, latency: {latency:.2e} s')\ntotal = rows * latency\nprint(f'total: {total:.3e} s = {total:,.0f} s = {total / 60:.1f} min')",
        output: "2^10 = 1024   2^20 = 1048576\n2^0 = 1   2^-3 = 0.125\n2^3 * 2^7 = 1024  and 2^10 = 1024\nrows: 2.50e+06, latency: 4.20e-04 s\ntotal: 1.050e+03 s = 1,050 s = 17.5 min",
        explanation: [
          "Integer powers (2 ** 20) are computed exactly — Python never rounds them, which is why 2¹⁰ = 1024 shows every digit.",
          "2 ** -3 hands back the exact float 0.125 (= 1⁄8), because one eighth is a sum of halves — it FITS the binary tray from the decimals lesson.",
          "The e-format ({value:.2e}) prints scientific notation with the exponent after the e; combining sizes (2.50e+06) with scales (4.20e-04) multiplied through to 1.050e+03 seconds.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Scale is the native language of machine learning infrastructure, and it is spoken in powers of ten. Model sizes: a small regression has thousands of parameters (10³–10⁵), a modern language model has tens of billions (10¹⁰–10¹¹). Latency budgets: a search-engine-grade response must land in hundreds of milliseconds (10⁻¹ s), a high-frequency trade in microseconds (10⁻⁶ s). Learning rates — the step sizes optimizers like Adam and SGD use — are quoted in pure powers of ten, with defaults like 0.001 = 10⁻³, and the single most common training bug is being one power of ten off: a learning rate of 0.01 instead of 0.001 is ten times more aggressive and can make training diverge.",
          "Powers also appear inside the models. The softmax function that turns raw scores into probabilities raises e ≈ 2.718 to a power — the same base you slid on the graph. A decision tree of depth d can carve its input space into up to 2ᵈ regions, which is why depth 10 already permits a thousand regions and depth 30 permits more regions than there are atoms in the observable universe — the honest reason deep trees memorise their training data. And every floating-point number you will ever compute is stored as a sign, a front digit string, and a power of two: scientific notation all the way down.",
        ],
        usedBy: [
          "learning rates (Adam's 10⁻³ default and its power-of-ten neighbours)",
          "softmax (eˣ with base e ≈ 2.718)",
          "decision trees (up to 2ᵈ regions at depth d)",
          "model and dataset sizes in scientific notation",
        ],
      },

      exercises: [
        {
          id: "a-07-e1",
          tier: "beginner",
          title: "Three readings of the exponent",
          prompt:
            "Evaluate 3⁴, 5⁰ and 10⁻² by hand, writing each as a chain of copies (or an empty chain, or a walk backwards). Then verify all three in Python and say in one sentence each what the exponent counted.",
          hint: "3⁴ is four copies of 3 multiplied; 5⁰ is the empty chain; 10⁻² walks two steps down from 1.",
          solution: {
            approach:
              "Unfold each power into its copy-chain picture: a positive exponent counts copies, zero is the empty chain worth 1, and a negative exponent walks back down the staircase from 1.",
            steps: [
              { do: "Four copies of 3, multiplied.", math: "3⁴ = 3 × 3 × 3 × 3 = 81" },
              { do: "Zero copies — the empty chain, worth 1.", math: "5⁰ = 1" },
              { do: "Two steps back down from 1.", math: "10⁻² = 1⁄10² = 1⁄100 = 0.01" },
            ],
            answer: "3⁴ = 81, 5⁰ = 1, 10⁻² = 0.01. The exponents counted: 4 copies, 0 copies (empty), and 2 undoings.",
            check: {
              code: "print(3 ** 4, 5 ** 0, 10 ** -2)",
              output: "81 1 0.01",
            },
          },
        },
        {
          id: "a-07-e2",
          tier: "intermediate",
          title: "One counting idea, applied twice",
          prompt:
            "Simplify 2⁵ × 2³ ÷ 2⁴ to a single power of 2, showing the copy-counting at each step, then verify by computing both forms. Then write 0.000125 in scientific notation. Verify everything in Python.",
          hint: "Joining chains adds exponents (5 + 3), cancelling copies subtracts (8 − 4). For 0.000125, count how far the first non-zero digit sits from the decimal point.",
          solution: {
            approach:
              "Use the counting laws: multiplying powers of the same base adds the exponents, dividing subtracts them — so the expression collapses to one exponent. Then express the small decimal by moving the point until one non-zero digit stands in front.",
            steps: [
              { do: "Join the two chains: 5 copies + 3 copies.", math: "2⁵ × 2³ = 2⁵⁺³ = 2⁸" },
              { do: "Cancel 4 of the 8 copies.", math: "2⁸ ÷ 2⁴ = 2⁸⁻⁴ = 2⁴" },
              { do: "Compute to verify.", math: "2⁴ = 16      (2⁵ × 2³ ÷ 2⁴ = 32 × 8 ÷ 16 = 16  ✓)" },
              { do: "Scientific notation: the first non-zero digit sits 4 places right of the point.", math: "0.000125 = 1.25 × 10⁻⁴" },
            ],
            answer: "2⁵ × 2³ ÷ 2⁴ = 2⁴ = 16; and 0.000125 = 1.25 × 10⁻⁴.",
            check: {
              code: "print(2 ** 5 * 2 ** 3 // 2 ** 4, 2 ** 4)\nprint(f'{0.000125:.2e}')",
              output: "16 16\n1.25e-04",
            },
          },
        },
        {
          id: "a-07-e3",
          tier: "advanced",
          title: "Doubling data for six years",
          prompt:
            "A data lake starts at 500 GB and doubles every year. (a) How large is it after 6 years? (b) Express that size in scientific notation, both in GB and in TB (1 TB = 10³ GB). (c) How many times larger is it than the start? Verify all parts in Python.",
          hint: "Six doublings is 500 × 2⁶; each step multiplies by the base again, and 2⁶ = 64.",
          solution: {
            approach:
              "Turn the doubling story into one power expression (the base 2 counts the doublings), then convert units by dividing by 10³ — which subtracts 3 from the exponent of ten — and read the growth factor straight off the power of two.",
            steps: [
              { do: "Six doublings: multiply the start by 2⁶.", math: "500 × 2⁶ = 500 × 64 = 32,000 GB" },
              { do: "Scientific notation in GB.", math: "32,000 GB = 3.2 × 10⁴ GB" },
              { do: "Convert to TB: divide by 10³ GB per TB.", math: "3.2 × 10⁴ ÷ 10³ = 3.2 × 10¹ = 32 TB" },
              { do: "Growth factor: 2⁶ itself.", math: "32,000 ÷ 500 = 64 = 2⁶" },
            ],
            answer: "After 6 years the lake holds 32,000 GB = 3.2 × 10⁴ GB = 32 TB — sixty-four times the start, because 2⁶ = 64.",
            check: {
              code: "size = 500 * 2 ** 6\nprint('after 6 years:', size, 'GB')\nprint(f'{size:.2e} GB, {size / 1000:.2e} TB')\nprint('times bigger:', size / 500)",
              output: "after 6 years: 32000 GB\n3.20e+04 GB, 3.20e+01 TB\ntimes bigger: 64.0",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-07-q1",
          prompt: "What is 2³ × 2⁴?",
          options: ["2⁷ = 128", "4⁷ = 16,384", "2¹² = 4,096", "2¹ = 2"],
          correctIndex: 0,
          explanation:
            "Same base, so the chains join and the counts add: 3 + 4 = 7 copies, 2⁷ = 128. The distractor 2¹² MULTIPLIES the exponents — the classic error; the exponent is a tally, and joining chains never multiplies tallies.",
        },
        {
          id: "a-07-q2",
          prompt: "What is 5⁰?",
          options: ["1", "0", "5", "undefined"],
          correctIndex: 0,
          explanation:
            "Zero copies is the empty chain, and multiplying by nothing leaves 1. Consistency forces it too: 5³ ÷ 5³ is both 1 and 5⁰, so 5⁰ = 1. Choosing 0 confuses 'nothing happened' with 'nothing is left' — the answer is 'nothing changed', which is 1.",
        },
        {
          id: "a-07-q3",
          prompt: "What is 3⁻²?",
          options: ["1⁄9 ≈ 0.111", "−9", "−6", "9"],
          correctIndex: 0,
          explanation:
            "A negative exponent walks back down the staircase: 3⁻² = 1⁄3² = 1⁄9 ≈ 0.111 — small and POSITIVE. It counts undoings, not debts; no power of a positive number is ever negative.",
        },
      ],

      misconceptions: [
        {
          myth: "2³ means 2 × 3 = 6.",
          why: "The exponent sits next to the base exactly where a multiplication partner would, so the eye multiplies.",
          reality: "2³ = 2 × 2 × 2 = 8. The exponent is a tally of copies, not a participant — 2 and 3 play completely different roles in the picture.",
        },
        {
          myth: "To multiply powers you multiply the exponents: 2³ × 2⁴ = 2¹².",
          why: "Multiplying things feels like it should multiply all their parts.",
          reality: "Chains join: 2³ × 2⁴ is three copies then four copies — one chain of seven, 2⁷. Exponents add when bases match; they only multiply in the power-of-a-power pattern like (2³)² = 2⁶.",
        },
        {
          myth: "A negative exponent makes the answer negative.",
          why: "The minus sign looks like the minus of debt, so 3⁻² feels like it should be negative.",
          reality: "3⁻² = 1⁄9 — small and positive. The exponent counts undoings (divisions), and undoing a positive multiplication never crosses zero. Negative POWERS are tiny, not negative.",
        },
        {
          myth: "Anything to the power zero is zero.",
          why: "Zero of anything feels like nothing, and nothing equals zero.",
          reality: "a⁰ = 1: an empty chain of multiplications leaves the starting value untouched, and anything divided by itself equals 1. 'No folds performed' describes one sheet, not zero sheets.",
        },
      ],

      takeaways: [
        "aⁿ is n copies of a multiplied — the exponent counts, the base is what gets counted.",
        "Same base, chains join: aᵐ·aⁿ = aᵐ⁺ⁿ and aᵐ÷aⁿ = aᵐ⁻ⁿ, all by counting copies.",
        "a⁰ = 1 (the empty chain) and a⁻ⁿ = 1⁄aⁿ (small and positive, never negative).",
        "Scientific notation splits every number into size × scale: multiply fronts, add exponents.",
        "Data lives across powers of ten — 10⁶ rows, 10⁻³ learning rates — and being one power off is the classic bug.",
      ],
    },
    // =========================================================================
    // a-08 — ROOTS
    // =========================================================================
    {
      slug: "a-08",
      title: "Roots: The Question That Runs Powers Backwards",
      minutes: 30,
      summary:
        "Square roots as the inverse question — which side makes this square? — bracketing any root between neighbouring squares, the product law √(a·b) = √a·√b, cube roots in three dimensions, and the kind, complete proof that √2 is no fraction.",
      objectives: [
        "Read √n as the inverse question — 'which side, squared, builds n?' — and answer it for perfect squares on sight",
        "Bracket any √n between its two neighbouring perfect squares and say which end it sits nearer",
        "Split roots with the product law √(a·b) = √a·√b, pulling out the biggest square factor",
        "Meet cube roots as the same question one dimension up, and follow the classic proof that √2 is irrational",
      ],
      prerequisites: ["a-07"],

      analogy: {
        scene:
          "You are helping a friend re-tile the floor of her café kitchen before the morning rush. The plan on the wall says the finished floor must be square — the same count of tiles along every edge — and the tiles arrive in crates. She opens them, counts out exactly one hundred, and asks you the only question that matters: how many along each edge? You lay one row across, then one column down, and the answer shows itself without any guessing — ten along, ten deep, and the pile runs out exactly. Two weeks later the supplier delivers more tiles for the dining room, two hundred in total, and this time no edge count works: fourteen along and fourteen deep uses 196, and fifteen needs 225. The best she can say is 'a whisker over fourteen along each wall — with four tiles left in the crate.'",
        bridge:
          "A square root is the supplier's question — 'how many tiles along each edge?' — asked of any number, convenient or not. And when the number is inconvenient, you already know the honest shape of the answer: bracket it between the two edge counts that almost work, then close in from there.",
      },

      intuition: [
        "Every root is a question asked backwards. Squaring takes a side length and tells you the area: seven tiles along each edge makes forty-nine tiles on the floor. The square root takes an area and asks for the side: forty-nine tiles — what edge count builds that? The answer is a trip back down the very staircase the last lesson climbed, which is why powers and roots are one family: squaring runs the machine forwards, rooting runs it in reverse, and for a positive number each undoes the other exactly — root the square, or square the root, and you are holding the number you started with. Roots grow slowly and politely where powers run away, because every step right on the root curve was earned by a whole square of steps on the power curve.",
        "Most areas do not make tidy edges. One hundred tiles splits ten-by-ten because one hundred is one of the lucky pile sizes — a perfect square — and the lucky ones are easy to list: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100… each is an edge count times itself. For every other number the honest first answer is a bracket. Two hundred tiles will not tile a square exactly, but 196 (fourteen by fourteen) falls just short of it and 225 (fifteen by fifteen) overshoots, so the edge count you want lives between fourteen and fifteen, a whisker above fourteen. And notice something on that lucky list: the pile sizes pull apart as they grow — 1, 4, 9, 16, 25 has gaps of 3, 5, 7, 9 — while the edge counts just step by one. Squares explode; roots calm them down. By the time a square holds a million tiles, its edge is only a thousand long.",
        "There is a splitting trick that makes awkward roots friendlier: look for a square hiding inside the number. Two hundred is one hundred times two, so the edge you want is the edge of a hundred-tile square (ten, exactly) times the edge of a two-tile square (about one and two-fifths) — ten times one-and-a-bit gives a whisker over fourteen, exactly where the bracket said it would land. Deal with the square part exactly, and only the small leftover scrap needs a decimal. This works because roots of a product split into a product of roots — the one law in this family that survives contact with multiplication. It does NOT work for sums, and the quiz below makes sure you never forget it.",
        "What about that leftover scrap — the edge of a two-tile square? People chased it for centuries, and the chase always ends the same way: every fraction you try squares to slightly too little or slightly too much, and the decimals run on forever without repeating. The number is not broken or weird; it simply is not a fraction, and the derivation below proves it with nothing but 'even' and 'lowest terms' — the proof is famous, and kinder than its reputation. Cubes play the same game one dimension up: twenty-seven small sugar cubes stack into a three-by-three-by-three block, so the cube root of twenty-seven is three; and unlike the square case, where a negative area has no side at all, every negative number does have exactly one cube root, because three negatives multiply to a negative.",
      ],

      terminology: [
        {
          term: "Square root",
          symbol: "√n",
          plain: "The side length of the square that holds n tiles of area.",
          formal: "The non-negative number r with r² = n; e.g. √49 = 7.",
        },
        {
          term: "Perfect square",
          plain: "The lucky pile sizes that tile a square exactly: 1, 4, 9, 16, 25…",
          formal: "An integer n = k² for some integer k; its square root is a whole number.",
        },
        {
          term: "Principal root",
          plain: "When two sides would square to the same area, the √ symbol names the non-negative one.",
          formal: "√n denotes the unique r ≥ 0 with r² = n; the equation x² = n has the two solutions ±√n.",
        },
        {
          term: "Product law for roots",
          symbol: "√(a·b) = √a·√b",
          plain: "Roots split over × but never over +.",
          formal: "For a, b ≥ 0: √(a·b) = √a · √b, because (√a·√b)² = a·b.",
        },
        {
          term: "Cube root",
          symbol: "∛n",
          plain: "The edge of the cube that holds n unit cubes.",
          formal: "The number r with r³ = n; every real number has exactly one real cube root (∛27 = 3, ∛(−27) = −3).",
        },
        {
          term: "Irrational number",
          plain: "A number no fraction can ever equal — like the edge of a two-tile square.",
          formal: "A real number that is not a ratio p⁄q of integers; √2 is the classic example, proven in this lesson.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -1,
            xMax: 16.5,
            yMin: -0.6,
            yMax: 4.5,
            curves: [{ expr: "sqrt(x)", label: "y = √x" }],
            points: [
              { x: 1, y: 1, label: "(1, 1)" },
              { x: 4, y: 2, label: "(4, 2)" },
              { x: 9, y: 3, label: "(9, 3)" },
              { x: 16, y: 4, label: "(16, 4)" },
            ],
            caption:
              "The square-root curve starts steep and calms down fast: one step right climbs to height 1, four steps to 2, nine to 3, sixteen to 4. Every perfect square lands on a whole-number height, and every other input lands between two of them. The curve stops dead at zero — no side of a negative square exists.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 5.4,
            yMin: 0,
            yMax: 5.4,
            curves: [
              { expr: "x**2", label: "y = x² (square it)" },
              { expr: "x**(1/2)", label: "y = √x (undo it)" },
              { expr: "x", label: "y = x (the mirror)", dashed: true },
            ],
            points: [
              { x: 2, y: 4, label: "(2, 4)" },
              { x: 4, y: 2, label: "(4, 2)" },
            ],
            caption:
              "Squaring and rooting are mirror machines across the dashed y = x line: squaring sends 2 → 4, rooting sends 4 → 2, and each point on one curve has a twin on the other with the coordinates swapped. Swapping 'in' and 'out' like this is what an inverse is. It is also why √x is the half-power — x raised to ½ — since the exponent law of the last lesson gives (√x)² = x raised to ½ + ½ = x¹.",
          },
        },
        {
          kind: "lab",
          lab: "sequence-terms",
          title: "Sequence lab: arithmetic, geometric, Fibonacci — the squares 1, 4, 9, 16, 25… grow between the first two",
        },
      ],

      derivation: {
        title: "Where the certainty comes from: why √2 is not a fraction",
        intro:
          "The edge of a two-tile square is usually rounded to 1.4142…, and it is tempting to believe that a long enough decimal would nail it exactly. The classic proof below shows no decimal — no fraction at all — can ever land on it. The method is called proof by contradiction: we assume a fraction exists, and watch it contradict itself, step by step.",
        steps: [
          {
            do: "Suppose, for the sake of argument, that √2 is a fraction — and reduce it first, so its top and bottom share no common factor. Call it p⁄q.",
            math: "suppose   √2 = p⁄q,   with p and q sharing no common factor",
            why: "Any fraction can be reduced: divide top and bottom by anything they share and it is still the same number, so we may assume the reduced form.",
          },
          {
            do: "Square both sides to clear the root, then tidy.",
            math: "2 = p²⁄q²   →   p² = 2 · q²",
            why: "Multiplying both sides by q² is legal because a fraction's bottom is never zero.",
          },
          {
            do: "Read the new equation: p² is two times a whole number, so p² is even. But an odd top would square to an odd number (odd × odd = odd), so p itself must be even.",
            math: "p² is even   →   p is even:   p = 2k for some whole number k",
          },
          {
            do: "Substitute p = 2k back into p² = 2·q² and simplify.",
            math: "(2k)² = 2·q²   →   4k² = 2·q²   →   q² = 2·k²",
            why: "Dividing both sides by 2 is legal because 4k² and 2·q² are both even.",
          },
          {
            do: "Now q² is two times a whole number too — so q is even, by exactly the argument of step 3.",
            math: "q² is even   →   q is even",
          },
          {
            do: "But p and q both even means both are divisible by 2 — they share a factor of 2. Step 1 promised they shared nothing.",
            math: "p even AND q even   contradicts   'p, q share no common factor'",
          },
          {
            do: "The only thing left to blame is the opening supposal itself. No fraction, reduced or not, equals √2.",
            math: "√2 ≠ p⁄q for any whole numbers p, q   →   √2 is irrational",
          },
        ],
        result:
          "√2 cannot be written as any fraction of whole numbers — it is irrational, and so are √3, √5, √10 and the root of every whole number that is not itself a perfect square. Their decimals never settle because there is no fraction for them to settle into.",
      },

      examples: [
        {
          title: "Example 1 — Bracket, then split",
          problem:
            "A storage array keeps its flash chips in square blocks of n × n chips, and you must lay out 250 chips this way. (a) Between which two whole-number block sizes does the exact edge sit? (b) Sharpen the estimate by pulling out the biggest square factor. (c) What block size must you actually order, and how many chips sit idle?",
          steps: [
            { do: "Find the neighbouring perfect squares: 15² = 225 falls short of 250, and 16² = 256 overshoots.", math: "225 ≤ 250 < 256   →   15 ≤ √250 < 16" },
            { do: "Split with the product law: the biggest square factor of 250 is 25.", math: "√250 = √(25 · 10) = √25 · √10 = 5√10" },
            { do: "√10 ≈ 3.162278, so the edge is five of those — a whisker below 16, exactly where the bracket said.", math: "5√10 ≈ 5 × 3.162278 ≈ 15.8114" },
            { do: "Blocks come in whole sizes, so order 16 × 16 = 256 chips and leave 6 idle.", math: "order 16 × 16 = 256   →   idle = 256 − 250 = 6" },
          ],
          answer:
            "The exact edge is √250 = 5√10 ≈ 15.81, sitting between 15 and 16 — so order the 16 × 16 block and accept 6 idle chips.",
          check: {
            code: "from math import isqrt, sqrt\nlo = isqrt(250)\nprint(f'{lo}^2 = {lo**2}  {lo+1}^2 = {(lo+1)**2}  ->  sqrt(250) is between {lo} and {lo+1}')\nprint(f'sqrt(250) = 5*sqrt(10) = {5*sqrt(10):.4f}   direct: {sqrt(250):.4f}')\nprint('chips spare in a 16x16 block:', 16*16 - 250)",
            output: "15^2 = 225  16^2 = 256  ->  sqrt(250) is between 15 and 16\nsqrt(250) = 5*sqrt(10) = 15.8114   direct: 15.8114\nchips spare in a 16x16 block: 6",
            note: "Both routes print 15.8114 — the bracket and the product law agree, and isqrt found the bracket without a single decimal.",
          },
        },
        {
          title: "Example 2 — The product law from squares, and a cube",
          problem:
            "Two quick jobs. (a) Show that √72 must equal 6√2 by squaring the candidate. (b) A datacentre rack is a perfect cube of 1,728 drives: how many drives run along each edge?",
          steps: [
            { do: "A square root of 72 is a number that squares to 72 — so square the candidate 6√2 and see what it builds.", math: "(6√2)² = 6² × (√2)² = 36 × 2 = 72" },
            { do: "It squares to exactly 72, so it is √72; its decimal: √2 ≈ 1.414214, and six of those is about 8.49.", math: "√72 = 6√2 ≈ 8.4853" },
            { do: "(b) A cube of edge 12 holds 12 × 12 × 12 = 1,728 unit cubes.", math: "12³ = 1728   →   ∛1728 = 12" },
            { do: "Cube roots are unique — no ± to discuss, negative piles included.", math: "edge = ∛1728 = 12" },
          ],
          answer: "(a) √72 = 6√2 ≈ 8.49, verified by squaring. (b) The rack runs 12 drives along each edge.",
          check: {
            code: "from math import sqrt\nprint(f'6*sqrt(2) = {6*sqrt(2):.4f}   sqrt(72) = {sqrt(72):.4f}')\nprint('12^3 =', 12**3, '-> the rack is 12 drives along each edge')",
            output: "6*sqrt(2) = 8.4853   sqrt(72) = 8.4853\n12^3 = 1728 -> the rack is 12 drives along each edge",
          },
        },
      ],

      programming: {
        intro:
          "Roots meet code as two different questions. 'Which whole number is the biggest square that still fits?' is answered exactly by math.isqrt — no decimals, no float dust, correct for integers of any size. 'Where exactly does the root sit between the squares?' is answered by sqrt, and the bracket r² ≤ n < (r+1)² is this lesson's estimating skill, automated.",
        code: "from math import isqrt, sqrt\n\nfor n in (50, 250, 1_728, 2_000_000):\n    r = isqrt(n)\n    print(f'isqrt({n:>9}) = {r:>4}   {r}^2 = {r*r} <= {n} < {(r+1)}^2 = {(r+1)**2}')\n\nn = 250\nlo = isqrt(n)\nprint(f'so sqrt({n}) lives between {lo} and {lo+1}, actually {sqrt(n):.4f}')\nprint(f'and sqrt({n}) = sqrt(25)*sqrt(10) = 5*{sqrt(10):.4f} = {5*sqrt(10):.4f}')",
        output: "isqrt(       50) =    7   7^2 = 49 <= 50 < 8^2 = 64\nisqrt(      250) =   15   15^2 = 225 <= 250 < 16^2 = 256\nisqrt(     1728) =   41   41^2 = 1681 <= 1728 < 42^2 = 1764\nisqrt(  2000000) = 1414   1414^2 = 1999396 <= 2000000 < 1415^2 = 2002225\nso sqrt(250) lives between 15 and 16, actually 15.8114\nand sqrt(250) = sqrt(25)*sqrt(10) = 5*3.1623 = 15.8114",
        explanation: [
          "math.isqrt(n) returns the largest whole number r with r² ≤ n — the exact integer floor of the root, so 225 ≤ 250 < 256 is found without touching a single decimal.",
          "The bracket column is this lesson's estimating method running automatically: every n is pinned between two neighbouring perfect squares.",
          "The last two lines show the product law at work: √250 = √25 × √10 = 5√10, and both routes print 15.8114.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The most-used root in machine learning hides inside every distance. The Euclidean distance between two rows — the measure k-nearest-neighbours uses to find a point's closest neighbours and k-means uses to find a cluster's centre — is the square root of a sum of squared differences: square each axis gap (which kills the sign, so an east miss and a west miss count equally), add them up, then take the root to come back to ordinary units, so a distance of 3 means three units of the original measurement, not nine.",
          "Roots are also what make error metrics readable. Root-mean-squared error (RMSE) — the default report card for regression models — squares every miss, averages them, then roots the answer so the figure comes back in the data's own units: an RMSE of 12,000 on a house-price model means 'typically about twelve thousand dollars off'. Standard deviation is the same recipe applied to deviations from the mean. Without the final root you would be quoting squared dollars, which nobody can feel.",
          "And when an embedding model such as Word2Vec turns words into vectors, comparing two words with cosine similarity first divides each vector by its length — and that length is a root of a sum of squares, the same construction once more. Roots are how machines translate 'squared world', where errors and distances are measured, back into 'linear world', where humans live.",
        ],
        usedBy: [
          "k-nearest neighbours (Euclidean distance)",
          "k-means clustering (distances to centroids)",
          "RMSE and standard deviation",
          "cosine similarity (vector length ‖v‖ = √(Σvᵢ²))",
        ],
      },

      exercises: [
        {
          id: "a-08-e1",
          tier: "beginner",
          title: "Bracket and judge",
          prompt:
            "A solar farm must lay out 90 panels in one square array — the same count of panels along each row and each column, and fractional panels are not a thing. (a) Between which two whole numbers does the exact edge count sit? (b) Is it nearer the lower or the upper end? (c) Verify both answers in Python, printing the true value to 4 decimal places.",
          hint: "Find the neighbouring perfect squares: 9² and 10². Compare how far 90 sits above the lower square with how far it sits below the upper one.",
          solution: {
            approach:
              "Locate the two perfect squares that sandwich 90, which pins the root between their edge counts; then judge which square 90 hugs more closely, and confirm the verdict with the exact root.",
            steps: [
              { do: "The neighbouring squares are 81 and 100.", math: "9² = 81 ≤ 90 < 100 = 10²   →   9 ≤ √90 < 10" },
              { do: "Distances from the ends: 90 sits 9 above 81 but 10 below 100 — slightly closer to 81's edge.", math: "90 − 81 = 9   vs   100 − 90 = 10" },
              { do: "So √90 hugs the lower end, just below the 9.5 midpoint.", math: "√90 ≈ 9.4868 < 9.5" },
            ],
            answer: "The edge sits between 9 and 10, just below 9.5 (about 9.49) — so a 10 × 10 array is needed, with 10 panel positions left over.",
            check: {
              code: "from math import sqrt\nprint('9^2 =', 9**2, ' 10^2 =', 10**2, ' -> between 9 and 10')\nprint(f'sqrt(90) = {sqrt(90):.4f}  (just below the 9.5 midpoint)')",
              output: "9^2 = 81  10^2 = 100  -> between 9 and 10\nsqrt(90) = 9.4868  (just below the 9.5 midpoint)",
            },
          },
        },
        {
          id: "a-08-e2",
          tier: "intermediate",
          title: "Pull out the hidden square",
          prompt:
            "Use the product law √(a·b) = √a·√b to simplify two awkward roots by pulling out their biggest perfect-square factor: (a) √200 and (b) √108. Write each as (whole number) × √(small leftover), give each decimal value to 4 places, and verify in Python that the simplified form and the direct root agree to 4 decimals.",
          hint: "200 = 100 × 2 and 108 = 36 × 3 — 100 and 36 are the biggest square factors hiding inside them.",
          solution: {
            approach:
              "Find the largest perfect square dividing each number, split the root with the product law, and carry the exact whole part out front; then confirm that the split form and the direct root print the same decimals.",
            steps: [
              { do: "Factor out the biggest square: 200 = 100 × 2, and 100 = 10².", math: "√200 = √(100 · 2) = √100 · √2 = 10√2" },
              { do: "Decimal value, with √2 ≈ 1.414214.", math: "10√2 ≈ 10 × 1.414214 ≈ 14.1421" },
              { do: "Same job for 108: 108 = 36 × 3, and 36 = 6².", math: "√108 = √(36 · 3) = √36 · √3 = 6√3 ≈ 10.3923" },
            ],
            answer: "√200 = 10√2 ≈ 14.1421 and √108 = 6√3 ≈ 10.3923 — the awkward parts shrank to √2 and √3, the only pieces that needed a decimal.",
            check: {
              code: "from math import sqrt\nprint(f'sqrt(200) = 10*sqrt(2) = {10*sqrt(2):.4f}   direct: {sqrt(200):.4f}')\nprint(f'sqrt(108) = 6*sqrt(3)  = {6*sqrt(3):.4f}   direct: {sqrt(108):.4f}')",
              output: "sqrt(200) = 10*sqrt(2) = 14.1421   direct: 14.1421\nsqrt(108) = 6*sqrt(3)  = 10.3923   direct: 10.3923",
            },
          },
        },
        {
          id: "a-08-e3",
          tier: "advanced",
          title: "Two million records, square",
          prompt:
            "A log store must arrange 2,000,000 records into a square array with the same number of rows and columns. (a) How many complete rows can be filled? (b) How many records are left over? (c) Show that √2,000,000 = 1,000√2 and give its value to 4 decimal places. (d) Verify all three answers in Python with math.isqrt and math.sqrt.",
          hint: "(a) is exactly math.isqrt(2_000_000). For (c), 2,000,000 = 1,000,000 × 2 and √1,000,000 = 1,000.",
          solution: {
            approach:
              "The largest square not exceeding the total gives the complete rows — that is precisely what an integer square root computes — and the leftovers are what remains after that square is removed. For the exact edge, factor the total into a perfect square times a scrap and split the root.",
            steps: [
              { do: "The biggest square that fits: 1,998,996 stays under the total, and 2,002,225 overshoots.", math: "1414² = 1,998,996 ≤ 2,000,000 < 2,002,225 = 1415²" },
              { do: "Leftovers after 1,414 complete rows of 1,414:", math: "2,000,000 − 1414² = 2,000,000 − 1,998,996 = 604" },
              { do: "Split the root: 2,000,000 = 10⁶ × 2, and √10⁶ = 1,000.", math: "√2,000,000 = √(10⁶ · 2) = 10³ · √2 = 1000√2" },
              { do: "Value, with √2 ≈ 1.4142136 — a hair past the last complete row.", math: "1000√2 ≈ 1000 × 1.4142136 = 1414.2136" },
            ],
            answer: "1,414 complete rows with 604 records left over; the exact edge is 1000√2 ≈ 1414.2136, just past the last complete row.",
            check: {
              code: "from math import isqrt, sqrt\nrows = isqrt(2_000_000)\nprint('full rows:', rows, '  leftover:', 2_000_000 - rows**2)\nprint(f'sqrt(2000000) = {sqrt(2_000_000):.4f} = 1000*sqrt(2) = {1000*sqrt(2):.4f}')",
              output: "full rows: 1414   leftover: 604\nsqrt(2000000) = 1414.2136 = 1000*sqrt(2) = 1414.2136",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-08-q1",
          prompt: "What is √144?",
          options: ["12", "24", "72", "7.2"],
          correctIndex: 0,
          explanation:
            "12 × 12 = 144: the side of the square that holds 144. The distractor 72 comes from halving it back (as if the root undid a doubling) and 24 from doubling the true answer — but the root answers 'which edge count squared gives this?', and only 12 does.",
        },
        {
          id: "a-08-q2",
          prompt: "Between which two whole numbers does √70 sit?",
          options: ["8 and 9", "7 and 8", "6 and 7", "9 and 10"],
          correctIndex: 0,
          explanation:
            "The neighbouring squares are 8² = 64 and 9² = 81, and 70 lives between them — in fact √70 ≈ 8.37, nearer 8. Choosing '7 and 8' usually comes from reading the number's leading digit instead of finding the bracket; always locate the two neighbouring squares first.",
        },
        {
          id: "a-08-q3",
          prompt: "Which statement is always true for positive whole numbers a and b?",
          options: ["√(a·b) = √a · √b", "√(a + b) = √a + √b", "√(a·b) = √a + √b", "√(a + b) = √a · √b"],
          correctIndex: 0,
          explanation:
            "Squaring √a · √b gives a · b, so it is exactly √(a·b) — roots split products. The sum versions fail on sight: √(9 + 16) = √25 = 5, but √9 + √16 = 3 + 4 = 7. Roots never split additions.",
        },
      ],

      misconceptions: [
        {
          myth: "√(a + b) = √a + √b — roots distribute over everything, don't they?",
          why: "Multiplication distributes over addition, and roots sit very close to multiplication in the mind.",
          reality: "Roots split products only: √(a·b) = √a·√b. The sum version fails immediately — √(9 + 16) = 5 while √9 + √16 = 7 — and the size check catches it: √(9 + 16) must exceed √16 = 4, which 3 + 4 = 7 happily does, but only the true 5 squares back to 25.",
        },
        {
          myth: "√9 = ±3, because 3 and −3 both square to 9.",
          why: "Solving x² = 9 really does give two answers, and the ± habit carries over to the √ symbol.",
          reality: "The equation x² = 9 has two solutions, ±3 — but the symbol √9 names the principal, non-negative one: √9 = 3, full stop. When you want both, you write ±√9 yourself.",
        },
        {
          myth: "√2 = 1.4142…, so the fraction 14142⁄10000 is basically it — enough digits would nail it.",
          why: "Every decimal you have ever written IS a fraction (of a power of ten), so more digits feel like progress.",
          reality: "Squaring 1.4142 gives 1.99996… — near, never on. The derivation in this lesson proves no fraction, however long, squares to exactly 2; the decimals never settle because there is nothing to settle into.",
        },
        {
          myth: "Roots make numbers smaller — so √0.25 must be smaller than 0.25.",
          why: "For every number above 1 that you ever met at school, rooting did shrink it.",
          reality: "Roots pull numbers toward 1: above 1 they shrink (√25 = 5), below 1 they grow (√0.25 = 0.5, because 0.5 × 0.5 = 0.25). Half of a quarter is bigger than a quarter.",
        },
      ],

      takeaways: [
        "√n is the inverse question — which side, squared, builds n? Powers and roots are one machine with two directions.",
        "Bracket first: r² ≤ n < (r+1)² pins every root between two whole numbers — that is exactly what math.isqrt computes.",
        "√(a·b) = √a·√b — pull out the biggest square factor and only a small scrap needs a decimal (√200 = 10√2).",
        "√2 is irrational: the even/odd proof shows no fraction squares to 2, with no leaps and no magic.",
        "Roots pull numbers toward 1 — they shrink big inputs and grow small ones.",
      ],
    },
    // =========================================================================
    // a-09 — LOGARITHMS
    // =========================================================================
    {
      slug: "a-09",
      title: "Logarithms: Counting the Multiplications",
      minutes: 35,
      summary:
        "Logarithms as the inverse of powers — how many tens were multiplied to build this number — the product law log₁₀(x·y) = log₁₀ x + log₁₀ y derived by counting tens, negative logs for numbers below 1, and the log-scale habit data people think in.",
      objectives: [
        "Read log₁₀ x as 'how many tens multiply to make x' and evaluate it on sight for powers of ten",
        "Turn multiplication into addition with the product law, derived by counting tens",
        "Explain why the log of any number between 0 and 1 is negative — and why the number itself stays positive",
        "Count digits, compare orders of magnitude, and read a log-scaled chart without flinching",
      ],
      prerequisites: ["a-08", "a-07"],

      analogy: {
        scene:
          "You work the dispatch desk of a shipping company with a peculiar but sensible rule: ten boxes pack into one crate, ten crates stack onto one pallet, and ten pallets load onto one truck. A client calls in a panic: 'I need a million boxes in Jakarta by Friday — how many trucks?' Nobody at the desk starts counting boxes on their fingers. The foreman looks up from his clipboard and counts packings, not boxes. A million boxes sits six packings up from a single box, and one truck carries three packings' worth of boxes. Six packings up, three packings per truck — 'book a thousand trucks,' he says, 'and the rest is padding,' and he is back at his coffee before you have found the calculator.",
        bridge:
          "A logarithm is the foreman's count of packings, written in symbols. It never tells you how big a number is — it tells you how many times it was multiplied to get there, and that count turns out to be so useful that half of data work quietly runs on it.",
      },

      intuition: [
        "Last lesson you learned to read a power as a stack of copies: multiply ten by itself three times and you get a thousand. This lesson runs the film backwards. Somebody hands you the number — a thousand — and asks: how many tens were multiplied to build this? The answer, three, is called the logarithm. That is the entire idea. Roots undid powers for one fixed exponent; a log undoes a power in general and hands you back the count itself. A logarithm never measures a number's size — it reports its level on the ladder of tens: ten lives on level one, a hundred on level two, a thousand on level three, and every multiplication by ten climbs exactly one rung.",
        "Because logs are counts, the famous log rules are just counting. What is the level of a thousand times a hundred? Chain the tens: a thousand is three tens, a hundred is two more, so five tens in one chain — the product lives on level five, a hundred thousand. Multiplying numbers adds their levels. Before electronic calculators existed, engineers multiplied with two sliding rulers for exactly this reason: a slide rule is a ruler printed with levels, and sliding one along the other turns a multiplication into an addition you can do by eye. The tool is antique; the trick it exploited runs through every logarithm you will ever meet.",
        "What about numbers below one? They live in the basement of the ladder. A tenth is one packing down from one — level minus one. A thousandth is three packings down — level minus three. So the log of a small positive number is negative, and that minus sign is not a debt or anything frightening: it is a floor number in a building with a lobby, exactly the hotel picture from the very first lesson. One honest warning follows from the picture: no number of packings, up or down, ever lands on zero or on a negative number, so those have no log at all. The ten-ladder only visits positive numbers.",
        "Data people live on this ladder so much that they named its rungs: orders of magnitude. One rung means ten times bigger — the difference between a 40-millisecond cache hit and a 400-millisecond one, or between a 1,000-row table and a 10,000-row one. When a chart's axis reads 1, 10, 100, 1000 with equal spacing, that is a log scale: equal gaps mean equal ratios, so one chart can hold a value of 4 and a value of 4 billion side by side without the small one vanishing into the axis. Asking 'how many rungs apart?' before 'how many units apart?' is the fastest sanity check in data work.",
      ],

      terminology: [
        {
          term: "Logarithm",
          symbol: "log₁₀ x",
          plain: "The count of tens you must multiply to build x.",
          formal: "log₁₀ x = y means 10ʸ = x; e.g. log₁₀ 1000 = 3.",
        },
        {
          term: "Base",
          plain: "The number you count copies of — ten here, two in computing, e ≈ 2.718 in nature.",
          formal: "In log_b x = y ⇔ bʸ = x, the fixed number b with b > 0 and b ≠ 1; common bases are 10, 2 and e.",
        },
        {
          term: "Natural logarithm",
          symbol: "ln x",
          plain: "The log that counts copies of e ≈ 2.718 — the default in machine learning.",
          formal: "The logarithm with base e: ln x = logₑ x; written log(x) in most ML texts and in numpy.",
        },
        {
          term: "Order of magnitude",
          plain: "Which rung of the ten-ladder you are on.",
          formal: "The integer part of log₁₀ x; each rung is a factor of 10.",
        },
        {
          term: "Log scale",
          plain: "A ruler where every equal step means 'ten times more'.",
          formal: "An axis positioned at log₁₀(value), so equal distances represent equal ratios.",
        },
        {
          term: "Product law for logs",
          symbol: "log(xy) = log x + log y",
          plain: "Multiplication downstairs becomes addition upstairs.",
          formal: "log₁₀(x·y) = log₁₀ x + log₁₀ y; likewise log₁₀(x⁄y) = log₁₀ x − log₁₀ y.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "log-scale",
          title: "Linear vs logarithmic number lines, side by side — drag a value and watch where it lands on each",
        },
        {
          kind: "graph",
          spec: {
            xMin: -10,
            xMax: 110,
            yMin: -1.3,
            yMax: 2.4,
            curves: [{ expr: "log10(x)", label: "y = log₁₀ x" }],
            vLines: [{ x: 1, label: "x = 1: log₁₀ 1 = 0" }],
            points: [
              { x: 10, y: 1, label: "(10, 1)" },
              { x: 100, y: 2, label: "(100, 2)" },
            ],
            caption:
              "The log curve is the slowest climb in mathematics: ten steps right to reach height 1, a hundred to reach 2, a thousand to reach 3 — every extra rung costs ten times more x. It passes through zero at x = 1 (zero tens multiplied leaves the starting 1), dips negative between 0 and 1, and stops dead at the axis: no count of tens builds 0 or a negative number, so those inputs have no log at all.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["multiply: 10 × 10 × 10", "count the tens: log₁₀ 1000 = 3"]),
            caption:
              "A logarithm reads a chain of multiplications and reports the count of links: three tens make a thousand, so log₁₀ 1000 = 3 — the exponent, recovered from the answer.",
            alt: "A two-step flow diagram: first multiply ten by ten by ten, then count the tens, giving log base ten of one thousand equals three.",
          },
        },
      ],

      derivation: {
        title: "Where the formula comes from: why logs turn × into +",
        intro:
          "The log law log₁₀(x·y) = log₁₀ x + log₁₀ y is usually announced as a rule to memorise. It is actually the power law from two lessons ago wearing a different coat, and six honest steps take it apart.",
        steps: [
          {
            do: "Name the counts. Let the count of tens in x be a, and the count of tens in y be b — that is precisely what logarithms are.",
            math: "log₁₀ x = a      log₁₀ y = b",
            why: "A logarithm is defined as the count: log₁₀ x = a means x = 10ᵃ.",
          },
          {
            do: "Unfold both definitions back into powers.",
            math: "x = 10ᵃ      y = 10ᵇ",
          },
          {
            do: "Multiply x by y: the two chains of tens now sit side by side in one product.",
            math: "x · y = 10ᵃ · 10ᵇ",
          },
          {
            do: "Apply the product law of powers: chains of the same base join, and the counts add.",
            math: "10ᵃ · 10ᵇ = 10ᵃ⁺ᵇ",
            why: "Count the copies: a tens, then b more tens — a + b tens in a single chain.",
          },
          {
            do: "So the product x·y equals ten to the power a + b.",
            math: "x · y = 10ᵃ⁺ᵇ",
          },
          {
            do: "Re-read that line in log language: the count of tens in x·y is a + b.",
            math: "log₁₀(x · y) = a + b = log₁₀ x + log₁₀ y",
          },
        ],
        result:
          "log₁₀(x·y) = log₁₀ x + log₁₀ y — and the same counting gives log₁₀(x⁄y) = log₁₀ x − log₁₀ y and log₁₀(xⁿ) = n · log₁₀ x, because n copies of a chain contribute their count n times. Multiplication became addition because counting copies always was addition.",
      },

      examples: [
        {
          title: "Example 1 — How many rungs apart?",
          problem:
            "A dashboard reports the service handling 4,000 requests per second at the evening peak and 40 per second overnight. Given log₁₀ 4 ≈ 0.602: (a) compute log₁₀ 4000 and log₁₀ 40; (b) how many rungs apart are the two loads, and what exact factor is that?",
          steps: [
            { do: "Unpack 4000 as a front number times a power of ten.", math: "4000 = 4 × 10³" },
            { do: "The level of a product is the sum of the levels, and log₁₀ 10³ = 3.", math: "log₁₀ 4000 = log₁₀ 4 + 3 = 0.602 + 3 = 3.602" },
            { do: "Same job for 40 = 4 × 10.", math: "log₁₀ 40 = log₁₀ 4 + 1 = 0.602 + 1 = 1.602" },
            { do: "Subtract levels to get the rung gap, then turn rungs back into a factor.", math: "3.602 − 1.602 = 2 rungs   →   ratio = 10² = 100" },
          ],
          answer:
            "Peak load is 2 orders of magnitude above overnight — exactly 100× as busy. Notice what the logs exposed: the front number 4 cancelled out of the subtraction; only the rungs mattered.",
          check: {
            code: "from math import log10\nprint(f'log10(4000) = {log10(4000):.3f}   log10(40) = {log10(40):.3f}')\nprint(f'difference: {log10(4000) - log10(40):.3f} rungs  ->  ratio 10^2 = {10**(log10(4000) - log10(40)):.0f}x')",
            output: "log10(4000) = 3.602   log10(40) = 1.602\ndifference: 2.000 rungs  ->  ratio 10^2 = 100x",
            note: "The difference prints as exactly 2.000: the front numbers agreed, so they cancelled, leaving pure rungs.",
          },
        },
        {
          title: "Example 2 — How many digits has 2⁵⁰?",
          problem:
            "A distributed counter can reach 2⁵⁰ entries. Using log₁₀ 2 ≈ 0.30103: (a) estimate log₁₀(2⁵⁰); (b) predict how many digits 2⁵⁰ has in ordinary decimal; (c) write 2⁵⁰ in scientific notation.",
          steps: [
            { do: "2⁵⁰ is fifty copies of 2 multiplied together, and a log turns that chain into an addition: fifty copies of the level of 2.", math: "log₁₀(2⁵⁰) = 50 × log₁₀ 2 = 50 × 0.30103 = 15.0515" },
            { do: "So 2⁵⁰ sits a touch above rung 15 — its front number is 10 to the 0.0515, about 1.13.", math: "2⁵⁰ ≈ 1.13 × 10¹⁵" },
            { do: "Digits: an integer on rung 15 (but under rung 16) has 15 + 1 = 16 digits, because rung 15 spans from 10¹⁵ up to just under 10¹⁶.", math: "digits = floor(15.0515) + 1 = 16" },
          ],
          answer:
            "log₁₀(2⁵⁰) ≈ 15.0515, so 2⁵⁰ ≈ 1.13 × 10¹⁵ — a 16-digit number: 1,125,899,906,842,624. No digit was ever counted by hand; the rung did it.",
          check: {
            code: "from math import log10\nprint(f'50*log10(2) = {50*log10(2):.4f}')\nprint('2^50 =', 2**50, '->', len(str(2**50)), 'digits')\nprint(f'2^50 in scientific notation: {2**50:.2e}')",
            output: "50*log10(2) = 15.0515\n2^50 = 1125899906842624 -> 16 digits\n2^50 in scientific notation: 1.13e+15",
          },
        },
      ],

      programming: {
        intro:
          "Logs turn two practical questions into one-liners: 'how many orders of magnitude?' and 'how many digits?'. The digit count of a positive whole number n is int(log10(n)) + 1 — the rung, plus one — and the rung itself is the order of magnitude. This program walks the ladder from one to a billion, then puts both questions to work.",
        code: "from math import log10\n\nprint('The orders-of-magnitude ladder:')\nfor value in (1, 10**3, 10**6, 10**9):\n    print(f'  {value:>13,} : log10 = {log10(value):.0f}')\n\nprint()\nprint('Digits of an integer = int(log10(n)) + 1:')\nfor n in (7, 250, 6843, 2**50):\n    print(f'  {n}: log10 = {log10(n):.4f}  ->  {int(log10(n)) + 1} digits')\n\nprint()\nprint('Between 0 and 1 the count of tens is negative:')\nfor x in (0.1, 0.001, 0.00042):\n    print(f'  {x}: log10 = {log10(x):.2f}')",
        output: "The orders-of-magnitude ladder:\n              1 : log10 = 0\n          1,000 : log10 = 3\n      1,000,000 : log10 = 6\n  1,000,000,000 : log10 = 9\n\nDigits of an integer = int(log10(n)) + 1:\n  7: log10 = 0.8451  ->  1 digits\n  250: log10 = 2.3979  ->  3 digits\n  6843: log10 = 3.8352  ->  4 digits\n  1125899906842624: log10 = 15.0515  ->  16 digits\n\nBetween 0 and 1 the count of tens is negative:\n  0.1: log10 = -1.00\n  0.001: log10 = -3.00\n  0.00042: log10 = -3.38",
        explanation: [
          "The ladder lines are the rungs: each step right on a log scale multiplies by ten, so 1 → 1,000 → 1,000,000 → 1,000,000,000 is just 0 → 3 → 6 → 9 on the log ruler.",
          "int(log10(n)) + 1 counts digits without ever touching the number as text: the rung plus one IS the digit count — 2⁵⁰ sits on rung 15.0515, so it has 16 digits.",
          "The last block shows small positives reporting negative levels: 0.00042 sits on rung −3.38, between the thousandth (−3) and the ten-thousandth (−4) rungs.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Cross-entropy loss — the objective that trains essentially every classifier, from logistic regression to the largest language models — is a logarithm doing disciplinary work. When the model assigns probability p to the correct answer, its penalty is −ln(p): a confident correct answer (p near 1) costs almost nothing, while a confident wrong answer (p = 0.0001) costs about 9.2, and as p approaches zero the penalty climbs without limit. That steepness is the log's doing, and it is why classifiers learn hardest from their worst mistakes. XGBoost's standard classification objective is exactly this log loss.",
          "Logs are also the great de-skewer. Real-world columns — incomes, page views, city populations, word frequencies — stretch from single digits to billions, and a linear model or a k-means clustering fed such a column raw will mostly see its biggest values. The standard fix is to take the log of the column first, which turns 'each step multiplies by ten' into 'each step adds one' and spreads the values out honestly. tf-idf, the classic text-vectorisation scheme, wraps its document counts in a log for the same reason: a word appearing in 10,000 documents is not punished a hundred times harder than one appearing in 100 — only by the log of the ratio.",
          "And hyperparameter search lives on the ladder. Learning rates, regularisation strengths and other 'good values are powers of ten apart' knobs are searched on log scales — scikit-learn's RandomizedSearchCV offers log-uniform distributions precisely for this. When you ask 'is 0.003 or 0.03 the better learning rate?', you are asking a question about rungs, and the logarithm is the ruler for rungs.",
        ],
        usedBy: [
          "cross-entropy / log loss (logistic regression, XGBoost, neural network classifiers)",
          "log-transforms of skewed features (linear regression, k-means)",
          "tf-idf text vectorisation",
          "log-uniform hyperparameter search (scikit-learn)",
        ],
      },

      exercises: [
        {
          id: "a-09-e1",
          tier: "beginner",
          title: "Count the tens, count the undoings",
          prompt:
            "Evaluate by hand, with no calculator: (a) log₁₀ 100,000 and (b) log₁₀ 0.001, writing each as a count of tens multiplied (or undone). (c) How many times larger is 100,000 than 0.001? (d) Verify all three answers in Python with math.log10.",
          hint: "100,000 = 10 × 10 × 10 × 10 × 10. For 0.001, ask how many times 1 must be divided by ten — or notice 0.001 = 10⁻³.",
          solution: {
            approach:
              "Translate each number into a chain of tens: the whole number is a chain of five multiplications, and the small one is three undoings. The size ratio is the rung gap turned back into a factor of ten.",
            steps: [
              { do: "100,000 is ten multiplied by itself five times.", math: "100,000 = 10⁵   →   log₁₀ 100,000 = 5" },
              { do: "0.001 is one thousandth — three undoings of ten.", math: "0.001 = 10⁻³   →   log₁₀ 0.001 = −3" },
              { do: "Rung gap between them: 5 − (−3) = 8, and each rung is a factor of ten.", math: "rung gap = 5 − (−3) = 8" },
              { do: "Turn the gap back into a factor.", math: "100,000 ÷ 0.001 = 10⁸ = 100,000,000" },
            ],
            answer:
              "log₁₀ 100,000 = 5; log₁₀ 0.001 = −3; the large number is 100 million (10⁸) times the small one — the rung gap did all the work.",
            check: {
              code: "from math import log10\nprint(log10(100_000), log10(0.001))\nprint(f'ratio: {100_000 / 0.001:.0f} times')",
              output: "5.0 -3.0\nratio: 100000000 times",
            },
          },
        },
        {
          id: "a-09-e2",
          tier: "intermediate",
          title: "The addition trick, no calculator",
          prompt:
            "Given only log₁₀ 2 ≈ 0.30103 and log₁₀ 3 ≈ 0.47712, compute (a) log₁₀ 6, (b) log₁₀ 12 and (c) log₁₀ 1.5 without touching a calculator, using the product and quotient laws. Then verify all three in Python to 5 decimal places.",
          hint: "6 = 2 × 3; 12 = 4 × 3 = 2² × 3; 1.5 = 3 ÷ 2. Multiplying adds logs, dividing subtracts them, and squaring doubles a log.",
          solution: {
            approach:
              "Build each target number out of twos and threes, then let the log laws translate the building work: products add levels, quotients subtract them, and a squared factor contributes its level twice.",
            steps: [
              { do: "6 = 2 × 3, so its level is the sum of the parts' levels.", math: "log₁₀ 6 = log₁₀ 2 + log₁₀ 3 = 0.30103 + 0.47712 = 0.77815" },
              { do: "12 = 2² × 3, and the squared two contributes its level twice.", math: "log₁₀ 12 = 2 × log₁₀ 2 + log₁₀ 3 = 0.60206 + 0.47712 = 1.07918" },
              { do: "1.5 = 3 ÷ 2 — a quotient subtracts levels.", math: "log₁₀ 1.5 = log₁₀ 3 − log₁₀ 2 = 0.47712 − 0.30103 = 0.17609" },
            ],
            answer:
              "log₁₀ 6 ≈ 0.77815, log₁₀ 12 ≈ 1.07918, log₁₀ 1.5 ≈ 0.17609 — three logs from two remembered ones, and the big numbers were never multiplied at all.",
            check: {
              code: "from math import log10\nprint(f'log10(6)  = {log10(6):.5f}')\nprint(f'log10(12) = {log10(12):.5f}')\nprint(f'log10(1.5)= {log10(1.5):.5f}')",
              output: "log10(6)  = 0.77815\nlog10(12) = 1.07918\nlog10(1.5)= 0.17609",
            },
          },
        },
        {
          id: "a-09-e3",
          tier: "advanced",
          title: "Digits of a big count",
          prompt:
            "A telemetry counter can reach 2⁴⁰. Using log₁₀ 2 ≈ 0.30103: (a) estimate log₁₀(2⁴⁰) to 4 decimal places; (b) predict how many digits 2⁴⁰ has; (c) write 2⁴⁰ in scientific notation to 4 significant figures. (d) Verify everything in Python, including the exact digit count of the exact integer.",
          hint: "log₁₀(2⁴⁰) = 40 × log₁₀ 2; digits = floor(log₁₀ n) + 1; the front number comes from the leftover fraction of the rung (10 to the 0.0412 is about 1.10).",
          solution: {
            approach:
              "A chain of forty twos contributes its level forty times over, which lands the number on rung 12 plus a fraction; the whole rung gives the digit count, and the fraction — read as a power of ten — gives the front number.",
            steps: [
              { do: "Forty copies of the level of 2.", math: "log₁₀(2⁴⁰) = 40 × log₁₀ 2 = 40 × 0.30103 = 12.0412" },
              { do: "So 2⁴⁰ is a rung-12 number whose front factor is 10 to the 0.0412 — about 1.0995.", math: "2⁴⁰ ≈ 1.0995 × 10¹²" },
              { do: "Digits: the rung (12) plus one, since rung 12 runs from 10¹² to just under 10¹³.", math: "digits = 12 + 1 = 13" },
              { do: "Confirm the whole story against the exact integer.", math: "2⁴⁰ = 1,099,511,627,776 — 13 digits ✓" },
            ],
            answer:
              "log₁₀(2⁴⁰) ≈ 12.0412; 2⁴⁰ has 13 digits; 2⁴⁰ ≈ 1.0995 × 10¹² (exactly 1,099,511,627,776).",
            check: {
              code: "from math import log10\nn = 2**40\nprint('2^40 =', n, '->', len(str(n)), 'digits')\nprint(f'40*log10(2) = {40*log10(2):.4f}')\nprint(f'scientific: {n:.4e}')",
              output: "2^40 = 1099511627776 -> 13 digits\n40*log10(2) = 12.0412\nscientific: 1.0995e+12",
            },
          },
        },
      ],

      quiz: [
        {
          id: "a-09-q1",
          prompt: "What is log₁₀ 10,000?",
          options: ["4", "100", "10", "40"],
          correctIndex: 0,
          explanation:
            "10,000 = 10 × 10 × 10 × 10 — four tens — so the log is 4. The distractor 100 comes from 'knock off two zeros', but a log does not knock zeros off; it counts them, and there are four of them.",
        },
        {
          id: "a-09-q2",
          prompt: "What is log₁₀ 0.01?",
          options: ["−2", "2", "0.01", "−0.01"],
          correctIndex: 0,
          explanation:
            "0.01 = 1⁄100 = 10⁻²: two undoings of ten, so the count is −2. The number itself stays perfectly positive — negative logs are stamps for numbers between 0 and 1, not negative numbers.",
        },
        {
          id: "a-09-q3",
          prompt: "Which identity is always true for x, y > 0?",
          options: [
            "log₁₀(x·y) = log₁₀ x + log₁₀ y",
            "log₁₀(x·y) = log₁₀ x · log₁₀ y",
            "log₁₀(x + y) = log₁₀ x + log₁₀ y",
            "log₁₀(x⁄y) = log₁₀ x + log₁₀ y",
          ],
          correctIndex: 0,
          explanation:
            "Chains of tens join when you multiply, and the counts add — the power law of the powers lesson read backwards. Multiplying the logs is the classic mis-rule; the third option is the famous false friend (addition never survives into a log); the fourth is the division rule with the wrong sign — dividing subtracts rungs.",
        },
      ],

      misconceptions: [
        {
          myth: "A negative logarithm means the number is negative.",
          why: "The minus sign has meant debt since the first lesson, so 'log equals −2' reads as 'below zero'.",
          reality: "log₁₀ 0.01 = −2 and 0.01 is perfectly positive. Negative logs are floor numbers: they label numbers between 0 and 1, which live below the ladder's lobby but never left the positive side of the line.",
        },
        {
          myth: "A log makes a number about ten times smaller — log₁₀ 2000 should be near 200.",
          why: "'Log' sounds like it knocks a zero off, and for exact powers of ten the answer does look like a zero-count.",
          reality: "A log counts tens; it never divides by ten. 2000 = 2 × 10³, so log₁₀ 2000 = 3.301…, not 200. The zero-count coincidence holds only for 1, 10, 100, 1000 themselves.",
        },
        {
          myth: "log₁₀(x + y) = log₁₀ x + log₁₀ y.",
          why: "The real law says logs turn × into +, and the mind upgrades it to cover + as well.",
          reality: "Only products split: log₁₀(3 + 7) = log₁₀ 10 = 1, but log₁₀ 3 + log₁₀ 7 = log₁₀ 21 ≈ 1.32. Addition never survives into a log.",
        },
        {
          myth: "Every number has a logarithm.",
          why: "The ten-ladder feels like it must reach everywhere on the number line.",
          reality: "No count of tens multiplies to 0 or to a negative number, so log 0 and log(−5) do not exist. Logs are defined only for positive inputs — which is why loss functions clip predicted probabilities away from zero before taking logs.",
        },
      ],

      takeaways: [
        "A logarithm counts multiplications: log₁₀ 1000 = 3 says 'three tens were multiplied'.",
        "Logs are powers read backwards: log₁₀ x = y and 10ʸ = x are the same sentence.",
        "log(x·y) = log x + log y — multiplication downstairs becomes addition upstairs, by counting tens.",
        "Numbers between 0 and 1 have negative logs — small positives, not negatives; zero and negatives have no log at all.",
        "One rung = one order of magnitude = ten times bigger — the unit of honest first comparison in data work.",
      ],
    },
  ],

  // =========================================================================
  // PART A ASSESSMENT
  // =========================================================================
  assessment: {
    questions: [
      {
        id: "a-as-1",
        prompt: "At sunrise the temperature is −3°C. It warms by 9 degrees by noon, then cools by 14 degrees after sunset. What is the final temperature?",
        options: ["−8°C", "8°C", "−20°C", "−2°C"],
        correctIndex: 0,
        explanation: "Walk it: −3 + 9 = +6, then 6 − 14 = −8. Keep one running position and let each signed step move it.",
      },
      {
        id: "a-as-2",
        prompt: "What is 3/4 − 1/6?",
        options: ["7/12", "2/3", "1/2", "2/12"],
        correctIndex: 0,
        explanation: "Fractions subtract only when they count the same-sized pieces: 3/4 = 9/12 and 1/6 = 2/12, so 9/12 − 2/12 = 7/12. Answering 2/6 (or 2/12) is the subtract-tops-and-bottoms trap; answering 2/3 forgets the smaller piece entirely.",
      },
      {
        id: "a-as-3",
        prompt: "Round 2.648 to one decimal place.",
        options: ["2.6", "2.7", "2.65", "2.5"],
        correctIndex: 1,
        explanation: "One decimal place means keep tenths: look at the hundredths digit (4) — under 5, so round down: 2.6. Rounding is choosing the nearest allowed position on a coarser number line.",
      },
      {
        id: "a-as-4",
        prompt: "A dataset of 400 rows grows by 25%, then shrinks by 25%. The final size is:",
        options: ["400", "375", "425", "390.625"],
        correctIndex: 1,
        explanation: "25% of 400 is +100 → 500; 25% of 500 is −125 → 375. Each percentage acts on its own starting amount.",
      },
      {
        id: "a-as-5",
        prompt: "Server A handles 9 requests for every 4 that server B handles. Together they served 650 requests. How many did B handle?",
        options: ["130", "200", "260", "450"],
        correctIndex: 1,
        explanation: "The ratio 9:4 splits the total into 9 + 4 = 13 parts; one part is 650/13 = 50, so B handled 4 × 50 = 200.",
      },
      {
        id: "a-as-6",
        prompt: "If log₁₀(x) = −2, what is x?",
        options: ["−100", "0.01", "100", "−20"],
        correctIndex: 1,
        explanation: "A logarithm counts tens: 10⁻² = 1/100 = 0.01. Negative logarithms are not negative numbers — they are small ones.",
      },
    ],
  },

  // =========================================================================
  // PART A WORKSHOP
  // =========================================================================
  workshop: {
    title: "Workshop A — The Change Report: percentages, ratios and honest arithmetic",
    brief:
      "You are handed a tiny sales ledger (hard-coded, deterministic) and must produce a human-readable change report: " +
      "percentage growth per product, share-of-total as a ratio and as a percentage, and a flag for any product whose " +
      "sign of change disagrees with the sign of the previous period. It is the first time all of Part A works as one " +
      "program — and the output you produce will be checked automatically against the machine-verified expected output.",
    requirements: [
      "Compute last-quarter and this-quarter percentage change per product: (new − old) / old × 100",
      "Compute each product's share of total this-quarter revenue, both as a ratio string 'a:b' against the top product and as a percentage",
      "Report the mean absolute percentage change across products",
      "Flag products whose change direction (sign) flipped versus the previous period's change",
      "Match the expected output EXACTLY (line for line) — use f-strings with one decimal place as shown in the starter's example line",
    ],
    steps: [
      "Write a function pct_change(old, new) that returns the percentage change as a float; guard against old == 0 by returning None and printing 'n/a (no base)'",
      "Write ratio(a, b) that reduces two integers to their simplest 'a:b' form (a gcd helper is three lines)",
      "Loop over the LEDGER rows, printing each product's report line: name, old → new, pct change, share %",
      "Compute shares as percentages of the total, and the mean absolute change across all products",
      "Finally print the flip-flag lines, then check your output against the expected output with the Check button",
    ],
    starter:
      "from math import gcd\n\nLEDGER = [\n    # name, last_qtr, this_qtr, prev_change_sign\n    ('Espresso', 1200, 1560, +1),\n    ('Latte', 2400, 2280, +1),\n    ('Mocha', 800, 940, -1),\n    ('Filter', 500, 500, -1),\n]\n\ndef pct_change(old, new):\n    # TODO: return (new - old) / old * 100, or None if old == 0\n    ...\n\ndef ratio(a, b):\n    # TODO: reduce a and b by gcd and return 'a:b'\n    ...\n\n# TODO: print header 'Product         old    new   change%  share%'\n# TODO: for each row print name, old, new, pct_change (one decimal), share of total (one decimal)\n# TODO: track abs changes to print 'Mean absolute change: X.X%'\n# TODO: print 'FLIP: <name>' when sign of pct_change != prev_change_sign\n",
    solution:
      "from math import gcd\n\nLEDGER = [\n    ('Espresso', 1200, 1560, +1),\n    ('Latte', 2400, 2280, +1),\n    ('Mocha', 800, 940, -1),\n    ('Filter', 500, 500, -1),\n]\n\ndef pct_change(old, new):\n    if old == 0:\n        return None\n    return (new - old) / old * 100\n\ndef ratio(a, b):\n    g = gcd(int(a), int(b))\n    return f'{a // g}:{b // g}'\n\ntotal = sum(row[2] for row in LEDGER)\nabs_changes = []\nprint('Product         old    new   change%  share%')\nfor name, old, new, prev_sign in LEDGER:\n    change = pct_change(old, new)\n    share = new / total * 100\n    abs_changes.append(abs(change))\n    print(f'{name:<10} {old:>6} {new:>6} {change:>8.1f} {share:>6.1f}')\nprint(f'Mean absolute change: {sum(abs_changes) / len(abs_changes):.1f}%')\nbest = max(LEDGER, key=lambda r: r[2])\nfor name, old, new, prev_sign in LEDGER:\n    change = pct_change(old, new)\n    if change is not None and (change > 0) - (change < 0) != prev_sign:\n        print(f'FLIP: {name} ({ratio(new, best[2])} vs top product)')\n",
    expectedOutput: "Product         old    new   change%  share%\nEspresso     1200   1560     30.0   29.5\nLatte        2400   2280     -5.0   43.2\nMocha         800    940     17.5   17.8\nFilter        500    500      0.0    9.5\nMean absolute change: 13.1%\nFLIP: Latte (1:1 vs top product)\nFLIP: Mocha (47:114 vs top product)\nFLIP: Filter (25:114 vs top product)",
    concepts: ["signed numbers", "percentage change", "ratios and shares", "absolute value"],
  },
};
