/**
 * PART E — ADDITIONAL TOPICS: The Rest of the Toolbox
 *
 * Four wide survey lessons that close the course: the circle-and-wave
 * geometry behind cyclical data, the coordinate plane behind every
 * distance-based model, the discrete mathematics of counting and
 * connecting, and the numerical methods that find answers when no
 * formula exists. Plus a 6-question assessment and a root-finder
 * workshop comparing a grid scan, bisection and Newton's method.
 *
 * Authoring rules (mirrored in scripts/verify-math-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: pinned chains + the part spine, nothing invented.
 */
import type { MathPart } from "@/lib/mathcourse/types";
import { rightTriangle, coordFigure, venn, flowDiagram } from "@/lib/mathcourse/svgfig";

export const partE: MathPart = {
  letter: "E",
  title: "Additional Topics: The Rest of the Toolbox",
  tagline: "Trigonometry, coordinates, discrete thinking, and computing with numbers",
  description:
    "Four ideas live at the edges of most syllabi yet sit in the middle of real data work: circles and " +
    "waves, the address grid that turns tables into maps, the mathematics of counting and connecting, and " +
    "the algorithms computers fall back on when formulas run out. Each lesson is a friendly survey of one " +
    "whole field — broad enough to be useful on day one, deep enough to derive its headline results " +
    "honestly. You will encode time as a wave, measure the distance between data points, count " +
    "configurations without counting on your fingers, and teach Python to find roots that no formula can reach.",
  outcomes: [
    "Read sine and cosine straight off a circle, and encode cyclical data like hour-of-day as wave coordinates",
    "Compute distances, midpoints and slopes between points — the geometry k-NN and clustering run on",
    "Count outfits, handshakes and hyperparameter grids with multiplication and the divide-out-the-double-count move",
    "Implement bisection and Newton's method, and know exactly when each is the right tool",
    "Compare floating-point numbers with tolerances instead of trusting equality",
  ],
  lessons: [
    // =========================================================================
    // e-01 — BASIC TRIGONOMETRY
    // =========================================================================
    {
      slug: "e-01",
      title: "Basic Trigonometry: Shadows on a Circle",
      minutes: 40,
      summary:
        "Sine and cosine as the two shadows a point on a circle throws — the master picture behind every wave, every rotation, and every cyclical feature engineers build for machine learning.",
      objectives: [
        "Name the three side-ratios of a right triangle in plain words and compute them from side lengths",
        "Read sine and cosine as shadows on the unit circle, for any angle — not just sharp triangle corners",
        "Switch between degrees and radians, and say why one full turn measures 2π",
        "Use sin²θ + cos²θ = 1, derived honestly from Pythagoras, to find a missing ratio",
        "Encode a cyclical variable like hour-of-day as a (sin, cos) pair — real feature engineering",
      ],
      prerequisites: ["b-08"],

      analogy: {
        scene:
          "You are at a seaside fairground watching your friend ride the Ferris wheel, late in the afternoon. The sun is low, and every time the wheel turns, the seat's shadow slides across the boardwalk — long, then short, then long again. There is really a pair of shadows: one stretched along the boards under the wheel, and one thrown up the wall of the ticket booth beside it. When your friend's seat hangs at the very top, the booth shadow is enormous and the boardwalk shadow has vanished; when the seat swings level with the hub, they have traded places. Same wheel, same seat, same sun — two shadows endlessly swapping who gets to be big.",
        bridge:
          "Mathematicians built exactly this machine out of a wheel of radius one, and gave the two shadows names: cosine is the shadow along the ground, sine is the shadow on the wall. Every wave you have ever seen — sound, tides, music, seasons — is one of those shadows unrolling in time.",
      },

      intuition: [
        "Lean a ladder against a wall and everything about it is a partnership: the steeper you set it, the higher its top reaches — and the further its foot slides out from the wall. A roofer who knows the ladder's length and how steeply it leans can call out exactly how high the top will land, without ever climbing. That fixed partnership between 'how steep' and 'how high' is the entire heart of today's idea. The rest is just names.",
        "Now swap the ladder for the Ferris wheel. Watch one seat through a full ride: it climbs, peaks, sinks, bottoms out, and climbs again. At every moment the seat has two locations worth tracking — how far right or left it sits from the wheel's hub, and how high it sits above the hub's level. Those two 'shadows' trade all ride long: at the top, the height shadow is at its biggest while the sideways shadow has shrunk to nothing; a quarter turn later they have swapped. And because the seat hangs on an arm of fixed length, the two shadows can never both be big at once — there is one arm's worth of position shared between them, always. After a full turn, the whole show repeats, exactly.",
        "Why should a data person care about a fairground ride? Because clocks, calendars, tides, seasons, sound and daily website traffic are all wheels in disguise — anything that loops. The clock is the honest one: eleven at night and midnight are next-door neighbours, yet any spreadsheet that stores them as the numbers 23 and 0 is telling a lie about that. The wheel offers a truthful address for anything that repeats: put the loop on a wheel, and neighbours stay neighbours across the wrap-around.",
      ],

      terminology: [
        {
          term: "Unit circle",
          symbol: "r = 1",
          plain: "the master wheel: a circle of radius exactly one, centred at the zero point.",
          formal: "The set of all points at distance exactly 1 from the origin (0, 0).",
        },
        {
          term: "Sine",
          symbol: "sin θ",
          plain: "how high the seat sits above the hub's level — the vertical shadow.",
          formal: "For an angle θ measured from the positive horizontal axis, sin θ is the vertical coordinate of the point where the angle's ray meets the unit circle.",
        },
        {
          term: "Cosine",
          symbol: "cos θ",
          plain: "how far right of the hub the seat sits — the horizontal shadow.",
          formal: "For the same point on the unit circle, cos θ is its horizontal coordinate.",
        },
        {
          term: "Tangent",
          symbol: "tan θ",
          plain: "the steepness you would climb: vertical shadow divided by horizontal shadow.",
          formal: "tan θ = sin θ / cos θ; on a right triangle, the opposite side divided by the adjacent side.",
        },
        {
          term: "Radian",
          symbol: "rad",
          plain: "angle measured by distance walked along the rim of the unit circle.",
          formal: "One radian is the angle whose arc on the unit circle has length 1; a full turn is 2π radians because the unit circle's circumference is 2π.",
        },
        {
          term: "Period",
          symbol: "2π",
          plain: "how far you must turn before the two shadows repeat themselves.",
          formal: "The smallest positive T with f(θ + T) = f(θ); for both sine and cosine, T = 2π.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "unit-circle",
          title: "Drag the angle — watch both shadows move",
        },
        {
          kind: "figure",
          spec: {
            svg: rightTriangle({
              a: "opposite (the sin shadow)",
              b: "adjacent (the cos shadow)",
              c: "hypotenuse = 1",
              angleLabel: "θ",
            }),
            caption:
              "The triangle hiding inside the wheel: the two shadows are the legs, the arm is the hypotenuse. The three ratios in plain words — sine = opposite / hypotenuse, cosine = adjacent / hypotenuse, tangent = opposite / adjacent.",
            alt: "A right triangle with an angle theta at the top, the vertical leg labelled opposite, the horizontal leg labelled adjacent, and the hypotenuse labelled hypotenuse equals one.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 7,
            yMin: -1.35,
            yMax: 1.35,
            curves: [
              { expr: "sin(x)", label: "sin(x)" },
              { expr: "cos(x)", label: "cos(x)" },
            ],
            vLines: [{ x: 6.2832, label: "2π", dashed: true }],
            caption:
              "Unroll the wheel and the shadows become waves: sine and cosine as functions of the angle. They are the same wave a quarter turn apart, and after 2π everything repeats — periodicity in one picture.",
          },
        },
      ],

      derivation: {
        title: "Where sin²θ + cos²θ = 1 comes from: Pythagoras on the wheel",
        intro:
          "The most famous identity in trigonometry is not a rule to memorize — it is Pythagoras (lesson a-08) wearing a wheel costume. Four honest steps, no leaps.",
        steps: [
          {
            do: "Park the seat at angle θ on a unit circle: the arm from the centre to the seat has length exactly 1.",
            math: "arm length = 1",
            why: "That is what 'unit' circle means — the radius is one, by construction.",
          },
          {
            do: "Drop a vertical line from the seat down to the horizontal axis. This cuts a right triangle inside the circle, and the arm is its hypotenuse.",
            math: "hypotenuse = 1,   legs = cos θ and sin θ",
            why: "The horizontal leg is precisely the seat's horizontal shadow (cosine); the vertical leg is its vertical shadow (sine).",
          },
          {
            do: "Apply Pythagoras to that triangle: the squares of the legs sum to the square of the hypotenuse.",
            math: "(cos θ)² + (sin θ)² = 1²",
            why: "a² + b² = c² holds for every right triangle, and this one is right by construction — the axis and the dropped line meet squarely.",
          },
          {
            do: "Write it in the classic shorthand.",
            math: "sin²θ + cos²θ = 1",
          },
        ],
        result:
          "sin²θ + cos²θ = 1 for every angle θ. The two shadows may trade length all they like, but their squared budget always sums to exactly 1 — because the arm of the wheel never changes.",
      },

      examples: [
        {
          title: "Example 1 — The ladder against the wall",
          problem:
            "A 5 m ladder leans against a wall at 60° from the ground. How high up the wall does it reach?",
          steps: [
            { do: "The ladder is the hypotenuse; the wall height is the side opposite the 60° angle.", math: "height = 5 × sin(60°)" },
            { do: "From the 30-60-90 triangle (half of an equilateral one), sin(60°) = √3/2 ≈ 0.8660.", math: "height = 5 × 0.8660 = 4.33" },
            { do: "Sanity check: the height must stay below the ladder's own length.", math: "4.33 m < 5 m ✓" },
          ],
          answer: "The ladder reaches about 4.33 m up the wall.",
          check: {
            code: "from math import sin, radians\nprint(f\"ladder top height: {5 * sin(radians(60)):.2f} m\")",
            output: "ladder top height: 4.33 m",
            note: "Python's math module speaks radians — math.radians(60) does the degree conversion first.",
          },
        },
        {
          title: "Example 2 — The 3-4-5 ramp",
          problem:
            "A loading ramp rises 3 m over a 4 m run (so its sloped face is 5 m). For the angle θ at the ramp's base, find all three ratios and verify the identity.",
          steps: [
            { do: "Identify the sides relative to the base angle: opposite is the 3 m rise, adjacent is the 4 m run, hypotenuse is the 5 m slope.", math: "opp = 3,  adj = 4,  hyp = 5" },
            { do: "Divide according to the plain-word definitions.", math: "sin θ = 3/5 = 0.6,  cos θ = 4/5 = 0.8,  tan θ = 3/4 = 0.75" },
            { do: "Check the identity — it must hold for this triangle too.", math: "0.6² + 0.8² = 0.36 + 0.64 = 1" },
            { do: "If you need the angle itself, hand the ratio to the arc-tangent.", math: "θ = atan(0.75) ≈ 36.87°" },
          ],
          answer: "sin θ = 0.6, cos θ = 0.8, tan θ = 0.75; the identity gives exactly 1; the base angle is about 36.87°.",
          check: {
            code: "from math import atan, degrees\nopp, adj, hyp = 3, 4, 5\nprint(\"sin:\", opp / hyp, \" cos:\", adj / hyp, \" tan:\", opp / adj)\nprint(\"identity:\", (opp / hyp) ** 2 + (adj / hyp) ** 2)\nprint(\"angle:\", round(degrees(atan(opp / adj)), 2), \"degrees\")",
            output: "sin: 0.6  cos: 0.8  tan: 0.75\nidentity: 1.0\nangle: 36.87 degrees",
          },
        },
      ],

      programming: {
        intro:
          "Trigonometry in Python lives in the math module, and the module speaks radians only — the number one practical trap in the whole subject. Here we print the five famous angles and watch the identity hold at every one of them, then do genuine feature engineering: mapping every hour of the day onto a 24-hour wheel.",
        code: "from math import sin, cos, radians, pi\n\nprint(f\"{'deg':>4} {'sin':>7} {'cos':>7} {'sin^2+cos^2':>12}\")\nfor deg in (0, 30, 45, 60, 90):\n    s, c = sin(radians(deg)), cos(radians(deg))\n    print(f\"{deg:>4} {s:>7.4f} {c:>7.4f} {s*s + c*c:>12.4f}\")\n\nprint()\nprint(\"hour of day -> (sin, cos) on a 24-hour circle\")\nfor h in (0, 6, 12, 18, 23):\n    a = 2 * pi * h / 24\n    print(f\"h={h:>2}  ({sin(a):+.4f}, {cos(a):+.4f})\")",
        output: " deg     sin     cos  sin^2+cos^2\n   0  0.0000  1.0000       1.0000\n  30  0.5000  0.8660       1.0000\n  45  0.7071  0.7071       1.0000\n  60  0.8660  0.5000       1.0000\n  90  1.0000  0.0000       1.0000\n\nhour of day -> (sin, cos) on a 24-hour circle\nh= 0  (+0.0000, +1.0000)\nh= 6  (+1.0000, +0.0000)\nh=12  (+0.0000, -1.0000)\nh=18  (-1.0000, -0.0000)\nh=23  (-0.2588, +0.9659)",
        explanation: [
          "math.radians() converts degrees to radians; forgetting it is the classic bug — math.sin(30) is the sine of 30 radians, about −0.988, not 0.5.",
          "The sin² + cos² column reads 1.0000 at every single angle: Pythagoras never sleeps, even on the wheel.",
          "The hour encoding maps 24 hours onto one full turn (2π): midnight (h = 0) sits at (0, 1) and noon (h = 12) at (0, −1) — exact opposites, as they should be.",
          "Hour 23 lands at (−0.2588, 0.9659), practically next door to midnight on the wheel — which is the entire point of the encoding.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels the wheel",
        body: [
          "Raw time features lie. Feed a model 'hour of day' as the integers 0…23 and you are asking it to learn that 23:00 and 00:00 are 23 units apart — when in reality they are one minute apart, neighbours across midnight. The standard fix is exactly this lesson's encoding: replace the hour h with the pair (sin(2πh/24), cos(2πh/24)). Neighbouring hours become neighbouring points on a circle, midnight wraps around to meet late evening, and even a plain linear model can use the result. The same trick serves day-of-week, month-of-year and wind direction — anywhere a value lives on a loop.",
          "Waves are also the native language of anything periodic measured through time: audio samples, electricity demand, seasonal sales. Fourier analysis — decomposing a signal into sines and cosines of different frequencies — powers audio features, trend-seasonality decomposition in forecasting, and the 'Fourier features' that let models learn smooth cycles without binning. The transformer architecture behind modern language models goes further still: it hands every token position a positional encoding built from sines and cosines of many frequencies, so the model reads word order straight off a stack of wheels.",
          "And whenever a model must turn things rather than shift them, the two shadows do the turning: rotating an image by θ for data augmentation moves each pixel (x, y) to (x·cos θ − y·sin θ, x·sin θ + y·cos θ) — a rotation matrix is nothing but this lesson's two shadows armed with a multiplication rule.",
        ],
        usedBy: [
          "cyclical time features (hour-of-day, day-of-year)",
          "transformer positional encodings",
          "Fourier features for seasonality",
          "rotation-based image augmentation",
        ],
      },

      exercises: [
        {
          id: "e-01-e1",
          tier: "beginner",
          title: "The garden stake and its shadow",
          prompt:
            "A gardener plants a 1.8 m stake vertically in the lawn. One afternoon, the stake casts a shadow exactly 1.8 m long, measured along the grass. The sun's rays travel in straight lines, so the stake, the shadow on the grass and the ray from the sun's position to the stake's tip form a right triangle. At what angle above the horizon does the sun sit? Verify your answer in Python.",
          hint: "The stake is the side opposite the sun's angle; the shadow on the grass is the adjacent side. Tangent divides the two.",
          solution: {
            approach:
              "The stake is the side opposite the sun's angle and the grass shadow is the adjacent side, so the tangent of the angle is the ratio of the two heights. The angle itself is whatever the arc-tangent of that ratio returns.",
            steps: [
              { do: "Set up the ratio from the plain-word definitions.", math: "tan θ = opposite / adjacent = 1.8 / 1.8 = 1" },
              { do: "An angle whose tangent is 1 is the diagonal of a half-square.", math: "θ = atan(1) = 45°" },
              { do: "Reality check: a shadow as long as the stake itself is the classic late-afternoon picture of 45°.", math: "tan(45°) = 1 ✓" },
            ],
            answer: "The sun sits exactly 45° above the horizon.",
            check: {
              code: "from math import atan, degrees\nprint(\"sun elevation:\", degrees(atan(1.8 / 1.8)), \"degrees\")",
              output: "sun elevation: 45.0 degrees",
            },
          },
        },
        {
          id: "e-01-e2",
          tier: "intermediate",
          title: "One ratio, the rest for free",
          prompt:
            "A trail-running app reports that the slope angle of a hill section satisfies sin θ = 0.6, with θ between 0° and 90°. Without finding θ first, compute cos θ and tan θ, verify the identity, and only then state θ in degrees. Check every number in Python.",
          hint: "The identity sin²θ + cos²θ = 1 pins cos θ down as soon as sin θ is known; the angle itself is optional.",
          solution: {
            approach:
              "Use the Pythagorean identity to solve for the missing cosine, then divide the two ratios for the tangent; convert to degrees with arc-sine only at the very end. This is the standard move whenever one ratio is known and the others are wanted.",
            steps: [
              { do: "Start from the identity.", math: "sin²θ + cos²θ = 1" },
              { do: "Substitute the known sine.", math: "0.6² + cos²θ = 1  →  cos²θ = 1 − 0.36 = 0.64" },
              { do: "θ lies between 0° and 90°, so the cosine is the positive root.", math: "cos θ = √0.64 = 0.8" },
              { do: "Tangent divides the two shadows.", math: "tan θ = 0.6 / 0.8 = 0.75" },
              { do: "If degrees are wanted, arc-sine converts.", math: "θ = asin(0.6) ≈ 36.87°" },
            ],
            answer: "cos θ = 0.8 and tan θ = 0.75, with θ ≈ 36.87° — the 3-4-5 triangle in disguise (0.6 = 3/5, 0.8 = 4/5).",
            check: {
              code: "from math import asin, cos, tan, degrees\ntheta = asin(0.6)\nprint(f\"cos = {cos(theta):.1f}   tan = {tan(theta):.2f}\")\nprint(f\"identity: 0.6^2 + {cos(theta):.1f}^2 = {0.36 + cos(theta) ** 2:.2f}\")\nprint(f\"theta = {degrees(theta):.2f} degrees\")",
              output: "cos = 0.8   tan = 0.75\nidentity: 0.6^2 + 0.8^2 = 1.00\ntheta = 36.87 degrees",
            },
          },
        },
        {
          id: "e-01-e3",
          tier: "advanced",
          title: "Midnight and 11 p.m. are neighbours",
          prompt:
            "A delivery dataset stores each pickup hour h as a raw integer 0…23, and a teammate complains that the model treats 23:00 and 00:00 as opposites. Encode each hour h as the pair (sin(2πh/24), cos(2πh/24)); compute the straight-line distance between the encodings of hours 23 and 0, and between hours 0 and 1; then compare both with what the raw integers claim. What do you report to the teammate?",
          hint: "For two points (x₁, y₁) and (x₂, y₂) the distance is √((x₂−x₁)² + (y₂−y₁)²). On the wheel, both gaps are one twenty-fourth of a turn wide.",
          solution: {
            approach:
              "Compute the wheel encodings of the three hours, then measure straight-line distances between them with the distance formula, and finally hold those distances against the raw integer gaps of 23 and 1. The two circular distances coming out equal is the entire argument for the encoding.",
            steps: [
              { do: "Encode hour 23 on the 24-hour wheel (one hour before midnight is 15° before the top).", math: "enc(23) = (sin(2π·23/24), cos(2π·23/24)) ≈ (−0.2588, 0.9659)" },
              { do: "Encode hours 0 and 1 (midnight, and 15° after it).", math: "enc(0) = (0, 1),   enc(1) ≈ (0.2588, 0.9659)" },
              { do: "Distance from hour 23 to hour 0:", math: "√((−0.2588 − 0)² + (0.9659 − 1)²) ≈ 0.2611" },
              { do: "Distance from hour 0 to hour 1:", math: "√((0.2588 − 0)² + (0.9659 − 1)²) ≈ 0.2611" },
              { do: "Both are exactly one twenty-fourth of a turn: 2·sin(π/24) ≈ 0.2611 — while the raw integers claim 23 versus 1.", math: "0.2611 = 2·sin(π/24) ✓" },
            ],
            answer:
              "Both neighbouring-on-the-clock pairs sit 0.2611 apart on the wheel — identical gaps — while the raw integers claim 23 versus 1. Report to the teammate: replace the raw hour column with the (sin, cos) pair.",
            check: {
              code: "from math import sin, cos, pi, sqrt\n\ndef enc(h):\n    a = 2 * pi * h / 24\n    return (sin(a), cos(a))\n\ndef dist(p, q):\n    return sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)\n\nprint(f\"enc(23) vs enc(0): {dist(enc(23), enc(0)):.4f}\")\nprint(f\"enc(0)  vs enc(1): {dist(enc(0), enc(1)):.4f}\")\nprint(\"raw hours: |23 - 0| =\", abs(23 - 0), \" vs |0 - 1| =\", abs(0 - 1))",
              output: "enc(23) vs enc(0): 0.2611\nenc(0)  vs enc(1): 0.2611\nraw hours: |23 - 0| = 23  vs |0 - 1| = 1",
            },
          },
        },
      ],

      quiz: [
        {
          id: "e-01-q1",
          prompt: "A right triangle has hypotenuse 10, and the side opposite the angle θ has length 5. What is sin θ?",
          options: ["5", "0.5", "2", "10"],
          correctIndex: 1,
          explanation:
            "Sine is the opposite shadow divided by the hypotenuse: 5/10 = 0.5. Answering 5 keeps the raw side length; answering 2 divides the wrong way around.",
        },
        {
          id: "e-01-q2",
          prompt: "Why is one full turn exactly 2π radians?",
          options: [
            "Because there are 360 degrees and 360 ÷ 2 = 180",
            "Because π is the area of the unit circle",
            "A full turn walks once around the unit circle's rim, and that rim has length 2π",
            "It is an arbitrary convention with no reason behind it",
          ],
          correctIndex: 2,
          explanation:
            "A radian measures an angle by the arc it walks along the unit circle's rim; a full lap covers the entire circumference, which is 2π·r = 2π when r = 1. Degrees slice the same lap into 360 equal pieces instead.",
        },
        {
          id: "e-01-q3",
          prompt: "sin(θ + 2π) equals:",
          options: ["sin θ, for every θ", "−sin θ, always", "sin θ only when θ is small", "cos θ"],
          correctIndex: 0,
          explanation:
            "Sine is a position on the wheel: add one full turn and the seat is exactly where it started. That repeatability — periodicity — is why sines model seasons, tides, sound and daily traffic.",
        },
      ],

      misconceptions: [
        {
          myth: "Python's math.sin(30) gives the sine of 30 degrees.",
          why: "The number 30 sits next to the word 'degrees' in our heads, and school always worked in degrees.",
          reality:
            "Python speaks radians: math.sin(30) is the sine of 30 radians, about −0.988. Write math.radians(30) (or math.pi/6) first if you mean 30 degrees, and you will get 0.5.",
        },
        {
          myth: "Sine and cosine only make sense inside triangles, for angles under 90°.",
          why: "The triangle picture is how school introduces them, and a triangle's corners top out below 90° each.",
          reality:
            "The wheel picture defines them for every angle — past a full turn, and into negative turns too. That extension is exactly what makes waves, seasons and rotations possible.",
        },
        {
          myth: "sin²θ + cos²θ = 1 is a coincidence that some angles happen to enjoy.",
          why: "You check it at 30° and at 45°, it works both times, and it feels like lucky arithmetic.",
          reality:
            "It is Pythagoras applied to the triangle inside the unit circle — true for every angle without exception, because the wheel's arm is always exactly 1.",
        },
      ],

      takeaways: [
        "Sine and cosine are the two shadows a point on the unit circle throws on the axes — geometry first, wave second.",
        "sin²θ + cos²θ = 1 is Pythagoras in wheel costume: the two shadows trade length inside a fixed budget of one.",
        "Radians measure an angle by arc walked along the rim; one full lap is the whole circumference, 2π.",
        "Encode anything cyclical — hour, month, direction — as a (sin, cos) pair before a model sees it, and neighbours stay neighbours.",
      ],
    },
    // =========================================================================
    // e-02 — COORDINATE GEOMETRY
    // =========================================================================
    {
      slug: "e-02",
      title: "Coordinate Geometry: Where Algebra Meets Geography",
      minutes: 40,
      summary:
        "Every point gets an address and every pair of addresses gets a distance — the Pythagorean bridge that turns maps into algebra and data rows into geometry.",
      objectives: [
        "Locate any point as an (x, y) address and read off the gaps between two addresses",
        "Compute distance with the formula — derived from Pythagoras, never confused with adding gaps",
        "Find midpoints and slopes, and build the perpendicular slope −1/m from the slope you have",
        "Recognise the circle as 'all addresses at one fixed distance from a centre'",
        "Explain k-nearest-neighbours as plain coordinate geometry running on feature columns",
      ],
      prerequisites: ["e-01", "b-08"],

      analogy: {
        scene:
          "You are visiting a friend in a city you have never seen. 'Easy to find me,' she says on the phone, 'I'm four blocks east of the main fountain and two blocks north of it.' No street names, no landmarks — the whole city centre is a grid of blocks, and her home is a pair of counts. An hour later a second friend texts: 'We're at one block east and five blocks north of the fountain.' You spread the two addresses on a napkin and wonder how far apart those two apartments are. Your delivery app answers that exact question a hundred thousand times a minute.",
        bridge:
          "That grid of blocks is the coordinate plane, and the napkin question — how far between two addresses — is answered by one formula that is secretly Pythagoras. Algebra becomes geography the moment every point gets an address.",
      },

      intuition: [
        "An address is just two counts: how far east or west (west counts as negative), then how far north or south. Two addresses immediately give you two gaps — subtract the eastings, subtract the northings — and those gaps are the legs of a walk. A taxi drives that walk: three blocks east, then four blocks north, seven blocks of driving. The crow does something better: it flies the diagonal straight across, and the diagonal is shorter every single time.",
        "The crow's path is the diagonal of a box whose sides are the two gaps — and since east–west and north–south directions cross squarely, that diagonal is the hypotenuse of a right triangle. Pythagoras (lesson a-08, back for an encore) turns the two gaps into the straight-line distance. Nothing here cares what the blocks are: they can be kilometres between depots, centimetres on a screen, or the columns of a dataset. The moment you can write two numbers next to a thing, you can measure how far apart two things are.",
        "The rest of the lesson is small vocabulary for that one picture. The midpoint is the fair meeting place — average each direction. The slope is the rise per step east, the exact 'rate' idea from lesson b-05 now measured between any two addresses. Perpendicular lines cross squarely, and their steepnesses are negative flips of each other. And a circle is born from distance itself: fence every address that sits exactly 2 km from your depot and you have drawn a circle — the distance formula frozen at one fixed value. Ask 'which known address is nearest to this new one?' and you have invented the k-nearest-neighbours classifier.",
      ],

      terminology: [
        {
          term: "Coordinates",
          symbol: "(x, y)",
          plain: "an address: how far east, then how far north, from the zero corner.",
          formal: "An ordered pair naming the point x units along the horizontal axis and y units along the vertical axis.",
        },
        {
          term: "Distance formula",
          symbol: "d = √((x₂−x₁)² + (y₂−y₁)²)",
          plain: "the crow-flies gap between two addresses.",
          formal: "The straight-line (Euclidean) distance between (x₁, y₁) and (x₂, y₂): the hypotenuse of the right triangle whose legs are the coordinate gaps.",
        },
        {
          term: "Midpoint",
          symbol: "M = ((x₁+x₂)/2, (y₁+y₂)/2)",
          plain: "the address exactly halfway: average the eastings, average the northings.",
          formal: "The point whose coordinates are the means of the endpoints' matching coordinates.",
        },
        {
          term: "Slope",
          symbol: "m = (y₂−y₁)/(x₂−x₁)",
          plain: "rise per step east — the steepness dial from lesson b-05.",
          formal: "The ratio of vertical change to horizontal change between two points on a line; constant along a straight line.",
        },
        {
          term: "Perpendicular lines",
          symbol: "m⊥ = −1/m",
          plain: "lines that cross squarely; their slopes are negative flips of each other.",
          formal: "Two lines meeting at a right angle; if one has slope m ≠ 0, any perpendicular line has slope −1/m.",
        },
        {
          term: "Circle (centre-radius form)",
          symbol: "(x−a)² + (y−b)² = r²",
          plain: "a round fence: every address sitting exactly r from the centre (a, b).",
          formal: "The set of all points at distance exactly r from the centre (a, b) — the distance formula with d frozen at r.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "linear-system",
          title: "Two lines on the address grid: meet, parallel, or identical",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: -1,
              xMax: 7,
              yMin: -1,
              yMax: 9,
              segments: [{ x1: 1, y1: 2, x2: 4, y2: 6, label: "crow flies: 5 km" }],
              points: [
                { x: 1, y: 2, label: "Restaurant (1, 2)" },
                { x: 4, y: 6, label: "Customer (4, 6)" },
              ],
            }),
            caption:
              "The delivery run: gaps of 3 east and 4 north make a 3-4-5 triangle, so the crow flies 5 km. The taxi path would be 3 + 4 = 7 blocks — longer, always.",
            alt: "A coordinate grid with two points marked at (1, 2) and (4, 6), joined by a straight segment labelled crow flies 5 km; dashed lines show the 3-block and 4-block gaps.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: -2.6,
            xMax: 2.6,
            yMin: -2.6,
            yMax: 2.6,
            curves: [
              { expr: "sqrt(4 - x**2)", label: "y = √(4 − x²)" },
              { expr: "-sqrt(4 - x**2)", label: "y = −√(4 − x²)" },
            ],
            points: [
              { x: 2, y: 0, label: "(2, 0)" },
              { x: 0, y: 2, label: "(0, 2)" },
            ],
            caption:
              "A circle drawn as two curves: the top half is y = √(4 − x²), the bottom half y = −√(4 − x²). Every point sits exactly 2 from the origin — the distance formula frozen at d = 2 and solved for y.",
          },
        },
      ],

      derivation: {
        title: "Where the distance formula comes from: Pythagoras on the grid",
        intro:
          "This is not a new formula — it is an old one (a-08's a² + b² = c²) dressed in addresses. Every step, no leaps, and the circle falls out of the same derivation for free.",
        steps: [
          {
            do: "Write the two addresses and the two gaps between them.",
            math: "east gap = x₂ − x₁,   north gap = y₂ − y₁",
            why: "Subtracting matching coordinates gives the net change in each direction; the sign only records who sits further east or north.",
          },
          {
            do: "Notice the gaps are perpendicular directions: east–west and north–south cross squarely.",
            math: "east gap ⊥ north gap",
          },
          {
            do: "The straight segment joining the two points completes a right triangle: the gaps are the legs, the segment is the hypotenuse.",
            math: "legs a = |x₂ − x₁|,  b = |y₂ − y₁|,  hypotenuse c = d",
          },
          {
            do: "Invoke Pythagoras on that triangle.",
            math: "d² = (x₂ − x₁)² + (y₂ − y₁)²",
            why: "a² + b² = c² for every right triangle; squaring erases any sign, so the absolute-value bars can safely go.",
          },
          {
            do: "Distance is a length, so keep the positive root.",
            math: "d = √((x₂ − x₁)² + (y₂ − y₁)²)",
          },
        ],
        result:
          "The distance formula d = √((x₂−x₁)² + (y₂−y₁)²) is Pythagoras with addresses. Freeze d at a fixed radius r, move the centre to (a, b), and the same equation rearranges into the circle (x−a)² + (y−b)² = r².",
      },

      examples: [
        {
          title: "Example 1 — The delivery crow",
          problem:
            "A restaurant sits at address (1, 2) and its customer at (4, 6); one grid square is 1 km. How far does the crow fly? Where is the fair halfway handover point?",
          steps: [
            { do: "Compute the two gaps.", math: "east = 4 − 1 = 3,   north = 6 − 2 = 4" },
            { do: "Crow-flies distance via the formula.", math: "d = √(3² + 4²) = √25 = 5 km" },
            { do: "Midpoint: average the eastings, average the northings.", math: "M = ((1+4)/2, (2+6)/2) = (2.5, 4)" },
            { do: "Compare with the taxi path the rider actually drives: 3 + 4 = 7 blocks.", math: "7 − 5 = 2 km saved by the diagonal" },
          ],
          answer: "The crow flies 5 km (the rider drives 7); a fair halfway handover sits at the address (2.5, 4).",
          check: {
            code: "from math import sqrt\nr, c = (1, 2), (4, 6)\nprint(\"distance:\", sqrt((c[0] - r[0]) ** 2 + (c[1] - r[1]) ** 2), \"km\")\nprint(\"midpoint:\", ((r[0] + c[0]) / 2, (r[1] + c[1]) / 2))",
            output: "distance: 5.0 km\nmidpoint: (2.5, 4.0)",
          },
        },
        {
          title: "Example 2 — Two cell towers",
          problem:
            "Tower A stands at (−1, 3) and tower B at (5, −5). How far apart are they? What is the slope of the line joining them, and the slope of any line crossing that line squarely?",
          steps: [
            { do: "Gaps: east 5 − (−1) = 6, north −5 − 3 = −8 (B sits south of A).", math: "east = 6,   north = −8" },
            { do: "Distance — a 6-8-10 triangle in the wild.", math: "d = √(6² + (−8)²) = √(36 + 64) = √100 = 10 km" },
            { do: "Slope of the joining line (b-05's rate, now between two points).", math: "m = (−5 − 3) / (5 − (−1)) = −8/6 = −4/3" },
            { do: "Perpendicular slope: the negative flip.", math: "m⊥ = −1 / (−4/3) = 3/4" },
            { do: "Signature check: perpendicular slopes always multiply to −1.", math: "(−4/3) × (3/4) = −1 ✓" },
          ],
          answer: "The towers are 10 km apart; the line joining them slopes −4/3, and any line crossing it squarely slopes 3/4.",
          check: {
            code: "from math import sqrt\np, q = (-1, 3), (5, -5)\nd = sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)\nm = (q[1] - p[1]) / (q[0] - p[0])\nprint(f\"distance: {d:.0f}   slope: {m:.4f}\")\nprint(f\"perpendicular slope: {-1 / m:.4f}\")",
            output: "distance: 10   slope: -1.3333\nperpendicular slope: 0.7500",
          },
        },
      ],

      programming: {
        intro:
          "The distance formula is the workhorse of every location-aware dataset: depots and drop-offs, sensors and gateways, or plain rows of numbers. Here we build the full distance matrix between four sites — every pairwise crow-flies distance — and then answer the question a k-NN model asks constantly: which known site is nearest?",
        code: "from math import sqrt\n\ncities = {\n    \"Depot\":     (0, 0),\n    \"Riverside\": (3, 4),\n    \"Hilltop\":   (-1, 2),\n    \"Lakeside\":  (6, -3),\n}\n\ndef dist(p, q):\n    return sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)\n\nnames = list(cities)\nprint(f\"{'':>10}\" + \"\".join(f\"{n:>11}\" for n in names))\nfor a in names:\n    row = \"\".join(f\"{dist(cities[a], cities[b]):>11.2f}\" for b in names)\n    print(f\"{a:>10}{row}\")\n\nhome = \"Depot\"\nothers = [n for n in names if n != home]\nbest = min(others, key=lambda n: dist(cities[home], cities[n]))\nprint(f\"nearest to {home}: {best} at {dist(cities[home], cities[best]):.2f} km\")",
        output: "                Depot  Riverside    Hilltop   Lakeside\n     Depot       0.00       5.00       2.24       6.71\n Riverside       5.00       0.00       4.47       7.62\n   Hilltop       2.24       4.47       0.00       8.60\n  Lakeside       6.71       7.62       8.60       0.00\nnearest to Depot: Hilltop at 2.24 km",
        explanation: [
          "dist() is the derivation verbatim — gap, gap, square, add, root: four lines of Python for twenty-three centuries of geometry.",
          "The matrix is symmetric (d(A, B) = d(B, A)) with zeros on the diagonal — the reason pair-counting code in the next lesson only ever counts half of it.",
          "min(..., key=...) picks the smallest distance with no if-statement in sight: Python's exact spelling of 'nearest neighbour'.",
          "Hilltop wins at 2.24 km even though Riverside's coordinates look friendlier — eyeballing addresses lies; the formula does not.",
        ],
      },

      mlConnection: {
        title: "The geometry every distance-based model lives on",
        body: [
          "k-nearest-neighbours is this lesson, industrialised. Turn each row of a dataset into an address — one axis per feature — and classify a new row by asking which known rows sit nearest, then letting the k closest vote on the label. Recommendation engines do the same with users and items as points; the trained 'model' is mostly a distance-matrix lookup. Every prediction is the delivery app from our example, run at industrial scale.",
          "Clustering leans on the same ruler. k-means repeatedly assigns every point to its nearest centroid, then slides each centroid to the middle of its cluster — and 'middle' is this lesson's midpoint formula running in many dimensions at once. DBSCAN grows clusters from points that have enough neighbours within a radius; that radius draws a circle exactly like the one in our graph, only in feature space.",
          "One honest warning that belongs to geometry itself: distance bullies. A feature measured in big units (salary, in euros) dwarfs one in small units (age, in years), so 'nearest' is decided almost entirely by the wide-range column. That is why practitioners standardize features before trusting any distance-based model — the numbers must measure comparable walks before the crow can fly fairly.",
        ],
        usedBy: ["k-nearest neighbours (k-NN)", "k-means clustering", "DBSCAN", "distance-based anomaly detection"],
      },

      exercises: [
        {
          id: "e-02-e1",
          tier: "beginner",
          title: "The two sensors",
          prompt:
            "A weather network has sensors at addresses (2, −1) and (5, 3), with one grid unit equal to 1 km. Compute (a) the crow-flies distance between the sensors and (b) the address exactly halfway between them. Verify both answers in Python.",
          hint: "Gaps first (3 east, 4 north), then the distance formula; the halfway address averages each coordinate pair.",
          solution: {
            approach:
              "Find the east and north gaps, plug them into the distance formula for part (a), and average the matching coordinates for the midpoint in part (b). Finish with a symmetry check: the midpoint must sit equally far from both ends.",
            steps: [
              { do: "Gaps.", math: "east = 5 − 2 = 3,   north = 3 − (−1) = 4" },
              { do: "Distance.", math: "d = √(3² + 4²) = √25 = 5 km" },
              { do: "Midpoint: average eastings, average northings.", math: "M = ((2+5)/2, (−1+3)/2) = (3.5, 1)" },
              { do: "Symmetry check: M must be equidistant from both sensors.", math: "|M − A| = √(1.5² + 2²) = 2.5 = |M − B| ✓" },
            ],
            answer: "The sensors are 5 km apart, and the halfway address is (3.5, 1) — verified to sit 2.5 km from each end.",
            check: {
              code: "from math import sqrt\np, q = (2, -1), (5, 3)\nprint(\"distance:\", sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2))\nprint(\"midpoint:\", ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2))",
              output: "distance: 5.0\nmidpoint: (3.5, 1.0)",
            },
          },
        },
        {
          id: "e-02-e2",
          tier: "intermediate",
          title: "One segment, four questions",
          prompt:
            "A hiking app records a straight trail segment from checkpoint P(1, 1) to checkpoint Q(7, 9), with grid units in kilometres. Compute (a) the segment's length, (b) its midpoint, (c) its slope, and (d) the slope of any trail crossing it at right angles. Verify (a), (c) and (d) in Python.",
          hint: "Length is the distance formula; slope is north gap over east gap; the perpendicular slope is the negative flip of the slope.",
          solution: {
            approach:
              "Answer the four sub-questions in order with the lesson's four headline tools: the distance formula, the midpoint average, the slope ratio, and the −1/m flip. The two slopes must multiply to −1 at the end — that is the signature of a square crossing.",
            steps: [
              { do: "Gaps.", math: "east = 7 − 1 = 6,   north = 9 − 1 = 8" },
              { do: "(a) Length — a 6-8-10 triangle.", math: "d = √(36 + 64) = √100 = 10 km" },
              { do: "(b) Midpoint.", math: "M = ((1+7)/2, (1+9)/2) = (4, 5)" },
              { do: "(c) Slope.", math: "m = 8/6 = 4/3 ≈ 1.3333" },
              { do: "(d) Perpendicular slope — the negative flip.", math: "m⊥ = −3/4 = −0.75" },
            ],
            answer: "Length 10 km, midpoint (4, 5), slope 4/3, perpendicular slope −3/4 — and (4/3) × (−3/4) = −1 confirms the square crossing.",
            check: {
              code: "from math import sqrt\np, q = (1, 1), (7, 9)\nd = sqrt((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)\nm = (q[1] - p[1]) / (q[0] - p[0])\nprint(f\"length: {d:.0f}  slope: {m:.4f}  perp: {-1 / m:.4f}\")",
              output: "length: 10  slope: 1.3333  perp: -0.7500",
            },
          },
        },
        {
          id: "e-02-e3",
          tier: "advanced",
          title: "k-NN by hand (and why k matters)",
          prompt:
            "Three labelled training points sit in a two-feature plane: A(1, 2) with label 'low', B(5, 6) with label 'high', and C(6, 1) with label 'low'. A new point arrives at (4, 5). Rank the three training points by their distance to the new point, then classify it with k = 1 and with k = 3. Do the two votes agree? What does that tell you about choosing k? Verify in Python.",
          hint: "Compute all three distances first; k = 1 copies the single nearest label, while k = 3 takes a majority vote over all three points.",
          solution: {
            approach:
              "Compute the distance from the new point to each training point, sort the three, then read off the k = 1 answer (copy the closest label) and the k = 3 answer (majority vote over all three). The disagreement between the two votes is the real lesson of the exercise.",
            steps: [
              { do: "Distance to A(1, 2).", math: "√((4−1)² + (5−2)²) = √(9 + 9) = √18 ≈ 4.24" },
              { do: "Distance to B(5, 6).", math: "√((4−5)² + (5−6)²) = √(1 + 1) = √2 ≈ 1.41" },
              { do: "Distance to C(6, 1).", math: "√((4−6)² + (5−1)²) = √(4 + 16) = √20 ≈ 4.47" },
              { do: "Ranking.", math: "B (1.41) < A (4.24) < C (4.47)" },
              { do: "k = 1 copies the nearest neighbour's label.", math: "k = 1 → 'high' (B)" },
              { do: "k = 3 holds a vote: two 'low' (A and C) against one 'high' (B).", math: "k = 3 → 'low' (2 votes to 1)" },
            ],
            answer:
              "The votes disagree: k = 1 says 'high' because B is by far the nearest, while k = 3 says 'low' because the 'low' points hold the majority. Small k listens to local detail; large k listens to the crowd — choosing k is a genuine modelling decision, not a detail.",
            check: {
              code: "from math import sqrt\n\ntrain = [(\"A\", (1, 2), \"low\"), (\"B\", (5, 6), \"high\"), (\"C\", (6, 1), \"low\")]\nq = (4, 5)\n\ndef distq(p):\n    return sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)\n\nranked = sorted(train, key=lambda t: distq(t[1]))\nfor name, pos, label in ranked:\n    print(f\"{name} {label:>5}  distance {distq(pos):.4f}\")\nlabels3 = [t[2] for t in ranked[:3]]\nk1 = ranked[0][2]\nk3 = \"low\" if labels3.count(\"low\") > 1 else \"high\"\nprint(\"k=1 says:\", k1, \" k=3 says:\", k3)",
              output: "B  high  distance 1.4142\nA   low  distance 4.2426\nC   low  distance 4.4721\nk=1 says: high  k=3 says: low",
            },
          },
        },
      ],

      quiz: [
        {
          id: "e-02-q1",
          prompt: "The distance between the points (2, 3) and (7, 15) is:",
          options: ["17", "13", "169", "√17"],
          correctIndex: 1,
          explanation:
            "The gaps are 5 east and 12 north, so d = √(25 + 144) = √169 = 13. The answer 17 adds the gaps (the staircase path); 169 forgets the square root.",
        },
        {
          id: "e-02-q2",
          prompt: "The midpoint of (2, 8) and (10, 4) is:",
          options: ["(6, 6)", "(4, 2)", "(12, 12)", "(5, 6)"],
          correctIndex: 0,
          explanation:
            "Average each direction: eastings (2 + 10)/2 = 6 and northings (8 + 4)/2 = 6, giving (6, 6). Adding instead of averaging produces (12, 12) — the classic slip.",
        },
        {
          id: "e-02-q3",
          prompt: "A line has slope 3/4. Any line perpendicular to it has slope:",
          options: ["4/3", "−3/4", "−4/3", "3/4"],
          correctIndex: 2,
          explanation:
            "Perpendicular slopes are negative flips: m⊥ = −1/m = −4/3. Keeping the magnitude (−3/4) gives a mirror line, not a square crossing; perpendicular slopes always multiply to −1.",
        },
      ],

      misconceptions: [
        {
          myth: "The distance between two addresses is just the two gaps added: 3 east + 4 north = 7.",
          why: "That is exactly what the taxi drives, and every route we physically walk feels like a staircase.",
          reality:
            "The crow flies the hypotenuse: √(3² + 4²) = 5, which is always shorter than 3 + 4. Adding gaps measures a staircase, not a straight line.",
        },
        {
          myth: "The distance formula is one more thing to memorize.",
          why: "It arrives in school as a finished formula, three chapters away from the triangle it came from.",
          reality:
            "It IS the triangle chapter — Pythagoras with (x₂ − x₁) and (y₂ − y₁) as the legs. Derive it once and you can never forget which pieces get squared, because you watched them become legs.",
        },
        {
          myth: "Perpendicular means one line horizontal and the other vertical.",
          why: "The first perpendicular pair anyone draws is the axes themselves — horizontal meets vertical.",
          reality:
            "Any slope m has a perpendicular partner −1/m: slope 2 meets slope −1/2 squarely anywhere in the plane. Horizontal (slope 0) and vertical (no slope at all) are just one special case of the flip.",
        },
        {
          myth: "k-NN works fine on raw numbers, whatever their units.",
          why: "The formula accepts any two columns of numbers, so it feels unit-proof.",
          reality:
            "Distance is dominated by wide-range features: salary in euros crushes age in years, and 'nearest' secretly means 'closest in salary alone'. Standardize the columns first, or the geometry lies.",
        },
      ],

      takeaways: [
        "An address pair plus Pythagoras is the entire distance formula: gaps, squares, sum, root.",
        "Midpoints average each direction; slope divides north gap by east gap — b-05's rate, now between any two points.",
        "Perpendicular slopes are negative flips, and their product is always −1.",
        "A circle is the distance formula frozen at one radius — (x−a)² + (y−b)² = r² is a fence at fixed distance from the centre.",
        "k-NN, k-means and anomaly scores are this lesson's formula running over data columns.",
      ],
    },
    // =========================================================================
    // e-03 — DISCRETE MATHEMATICS
    // =========================================================================
    {
      slug: "e-03",
      title: "Discrete Mathematics: Counting Without Counting",
      minutes: 40,
      summary:
        "Sets, filters, multiplying choices, handshake pairs and webs of connections — the mathematics of anything you can list, choose, match or link, which is most of data work.",
      objectives: [
        "Combine overlapping groups honestly: add the sizes, then subtract the members counted twice",
        "Count staged choices by multiplying — outfits, menus and hyperparameter grids alike",
        "Tell ordered arrangements from unordered pairs, and convert one into the other by dividing out the double count",
        "Price any all-pairs job with C(n, 2) = n(n−1)/2, from dinner handshakes to entity matching",
        "Read a network as dots and lines, and describe the ripple order a breadth-first search walks it in",
      ],
      prerequisites: ["e-02"],

      analogy: {
        scene:
          "Your friend is throwing a birthday dinner, and on the walk to the restaurant she hands you two paper lists: seven names from her book club, five from her office, and she is fairly sure two people appear on both. She wants one honest headcount for the table and keeps losing count on her fingers because the double names keep confusing her. Later, when the food arrives, every guest raises a glass and clinks with every other guest exactly once, and you find yourself wondering how many clinks that was — without wanting to count them one by one as they happen.",
        bridge:
          "That napkin is this whole lesson: overlapping lists with shared members, choices that multiply, glasses that meet in pairs, and a room full of who-knows-whom. Sets, counting and networks are the mathematics of everything that can be listed, chosen or connected.",
      },

      intuition: [
        "The guest-list fix is something you already do without thinking. Add the two lists and you have counted the shared friends twice, so knock the overlap off once: seven plus five is twelve, minus the two double-names, ten chairs. Two overlapping circles show it in one glance — everything either circle covers is the invited crowd, and the lens where they overlap is the shared friends. Doors with rules work the same way: 'on the book-club list AND on the office list' lets only the shared friends through, while 'on one list OR the other' lets the whole invited crowd through. A computer's guard clause checks in exactly that order — 'is the name on the list, and does the venue have room' — and if the first check fails, the second is never even asked.",
        "Now the wardrobe question: two shirts and three pairs of trousers. Pick a shirt, then pick trousers to go with it, and each shirt pairs with each pair — the outfit grid holds two rows of three, six outfits. Choices that come one after another multiply, and that single habit prices restaurant menus, travel routes and model settings alike. Three tree depths, three learning rates and two optimizers are the same wardrobe: eighteen training runs before a single number has been learned. The multiplication turns fierce quickly, too: ten yes-or-no questions carve the world into over a thousand different answer sheets, because two multiplied by itself ten times is one thousand and twenty-four.",
        "Does order matter? Three runners can finish gold-silver-bronze in six different orders, yet the same three people form only three clinking pairs, because a pair is a pair no matter who reached for whom first. The professional move is to count the ordered version first, then repair the overcount: every arrangement of the same little group got tallied separately, so divide by the number of ways that group can be arranged. That repair is why ten dinner guests produce forty-five clinks — ten times nine, halved. And one more gift of pure thought: with thirteen friends and only twelve birth months, two friends must share a month — no counting, just the certainty that some month got claimed twice. That same certainty is why hashing a thousand things into a hundred boxes guarantees a crowded box.",
        "The last picture is the room itself: people as dots, friendships as lines between them. Your social feed, the web's pages and links, buyers and products — all the same shape, a web of dots and lines. When a search explores such a web it can walk in ripples — visit the start, then every direct friend, then every friend-of-a-friend, finishing one ring before starting the next — or it can chase a single thread as deep as it goes before doubling back. The ripple style is how a network finds who is near you: two or three rings out is everyone you have probably ever heard of, and counting rings measures closeness better than any list of names can.",
      ],

      terminology: [
        {
          term: "Set",
          symbol: "{ … }",
          plain: "a bag of members where only membership matters — nobody is in twice, and the bag's order is irrelevant.",
          formal: "A collection of distinct elements; x ∈ A means x is a member of A. Duplicates and order carry no meaning.",
        },
        {
          term: "Union and intersection",
          symbol: "A ∪ B,  A ∩ B",
          plain: "everything in either bag / only the members the two bags share.",
          formal: "A ∪ B = {x : x ∈ A or x ∈ B};  A ∩ B = {x : x ∈ A and x ∈ B}. Adding sizes counts the intersection twice, so |A ∪ B| = |A| + |B| − |A ∩ B|.",
        },
        {
          term: "Rule of product",
          symbol: "n₁ × n₂ × …",
          plain: "choices that come in stages multiply: 2 shirts and 3 trousers give 2 × 3 outfits.",
          formal: "If a choice is made in independent stages with n₁, n₂, … options per stage, the number of combined outcomes is n₁ × n₂ × ….",
        },
        {
          term: "Permutation",
          symbol: "P(n, k)",
          plain: "an ordered pick: who takes gold, who silver, who bronze.",
          formal: "An ordered arrangement of k of n distinct items; P(n, k) = n(n−1)(n−2)⋯(n−k+1).",
        },
        {
          term: "Combination",
          symbol: "C(n, k)",
          plain: "an unordered pick: which two friends share a taxi — nobody cares who climbs in first.",
          formal: "A subset of size k; C(n, k) = P(n, k) ÷ k! — the ordered count divided by the k! arrangements of each chosen group.",
        },
        {
          term: "Graph",
          symbol: "G = (V, E)",
          plain: "dots and lines: people and friendships, pages and links, buyers and products.",
          formal: "A set V of vertices (nodes) together with a set E of edges, each edge joining a pair of vertices.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sequence-terms",
          title: "Sequence lab: watch a counting rule generate its numbers",
        },
        {
          kind: "figure",
          spec: {
            svg: venn([
              { label: "Book club (7)", x: 205, y: 170, r: 100, color: "#7c3aed" },
              { label: "Office (5)", x: 355, y: 170, r: 100, color: "#0ea5e9" },
            ]),
            caption:
              "Two guest lists as overlapping circles: everything either circle covers is the union — the 10 invited guests — and the lens they share is the intersection, the 2 friends on both lists. Adding 7 + 5 counts the lens twice, which is the entire reason the honest total is 7 + 5 − 2.",
            alt: "A two-circle Venn diagram: the left circle holds the book club's seven members, the right circle the office's five, and their overlap holds the two people on both lists.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Ring 0: visit the start person",
              "Ring 1: their direct connections",
              "Ring 2: friends of friends",
              "Ring 3: the far side of the network",
            ]),
            caption:
              "Breadth-first search explores a network the way a ripple crosses a pond: finish one entire ring before starting the next, so the first time you reach anyone is along a shortest path. Depth-first search is the other temperament — chase one thread as deep as it goes, then double back.",
            alt: "A vertical flow diagram of the four rings a breadth-first search visits: the start person, their direct connections, friends of friends, and the far side of the network.",
          },
        },
      ],

      derivation: {
        title: "Where C(n, 2) = n(n−1)/2 comes from: counting handshakes",
        intro:
          "The most useful counting formula in data work falls out of one dinner-table question: if every guest clinks glasses with every other guest exactly once, how many clinks happen? Five honest steps — and e-02's distance matrix turns out to have been hiding this formula all along.",
        steps: [
          {
            do: "Invite n guests. Each one clinks with every guest other than themselves.",
            math: "n guests, each clinks n − 1 times",
            why: "A clink needs two people, and nobody clinks with themselves.",
          },
          {
            do: "Count clinks guest by guest and multiply — the rule of product, now applied to people.",
            math: "n × (n − 1) clink-tallies",
          },
          {
            do: "Look at what that product just counted: the clink between Ada and Bo appeared once in Ada's tally and once in Bo's.",
            math: "Ada–Bo and Bo–Ada are the same clink, counted twice",
            why: "Per-guest tallies count every pair from both ends.",
          },
          {
            do: "Repair the double count: divide by two.",
            math: "clinks = n(n − 1) ÷ 2",
          },
          {
            do: "Check it at a four-seat table: 4 × 3 ÷ 2 = 6 clinks — Ada–Bo, Ada–Cai, Ada–Dee, Bo–Cai, Bo–Dee, Cai–Dee. Six, and no more are possible.",
            math: "C(4, 2) = 6 ✓",
          },
          {
            do: "The same headcount prices every compare-everything-with-everything job. E-02's four-city distance matrix printed 16 numbers, but only 4 × 3 ÷ 2 = 6 of them were honest information — the rest were mirrors and zeros. A k-nearest-neighbour pass over 100,000 points must in principle price 100,000 × 99,999 ÷ 2 = 4,999,950,000 pairs.",
            math: "4 cities → 6 honest pairs;  100,000 points → 4,999,950,000 pairs",
          },
        ],
        result:
          "C(n, 2) = n(n−1)/2 — count ordered, then divide out the double count. The same repair generalises: choosing k of n without regard to order costs n(n−1)⋯(n−k+1) ÷ k!, because any chosen group of k can be arranged in k! orders that all deserve to count as one.",
      },

      examples: [
        {
          title: "Example 1 — The birthday dinner, counted honestly",
          problem:
            "The book-club list has 7 names, the office list has 5, and 2 people are on both. (a) How many guests actually need a chair? (b) If every guest clinks glasses with every other guest exactly once, how many clinks happen?",
          steps: [
            { do: "Adding the two lists counts the two shared friends twice.", math: "7 + 5 = 12 counts the shared 2 twice" },
            { do: "Subtract the overlap once.", math: "guests = 7 + 5 − 2 = 10" },
            { do: "Each of the 10 guests clinks with the other 9 — but that tally records every clink from both ends.", math: "10 × 9 = 90 counts every clink twice" },
            { do: "Halve it.", math: "clinks = 10 × 9 ÷ 2 = 45" },
          ],
          answer: "10 chairs and 45 clinks — and Python's sets agree on both numbers below.",
          check: {
            code: "book = {\"Ada\", \"Bo\", \"Cai\", \"Dee\", \"Eli\", \"Fay\", \"Gus\"}\noffice = {\"Cai\", \"Dee\", \"Eve\", \"Hal\", \"Ida\"}\ninvited = book | office\nboth = book & office\nprint(\"invited (union):\", len(invited), \" on both lists:\", len(both))\nprint(\"handshakes:\", len(invited) * (len(invited) - 1) // 2)",
            output: "invited (union): 10  on both lists: 2\nhandshakes: 45",
            note: "The | operator is the union, & the intersection — Python spells the two-circle picture with one character each.",
          },
        },
        {
          title: "Example 2 — The hyperparameter grid",
          problem:
            "A tuning run must try tree depths {3, 5, 7}, learning rates {0.001, 0.01, 0.1} and optimizers {adam, sgd}, one training run per combination. How many training runs is that, and how long does the whole grid take at 10 minutes per run?",
          steps: [
            { do: "Stage one: three depths.", math: "3 options" },
            { do: "Each depth pairs with each of three learning rates — multiply.", math: "3 × 3 = 9 depth–rate pairs" },
            { do: "Each pair runs under either optimizer.", math: "9 × 2 = 18 configurations" },
            { do: "Time the grid.", math: "18 × 10 min = 180 min = 3 h" },
          ],
          answer: "18 runs, three hours of training — and real grids multiply exactly this way, which is why practitioners swap full grids for random search once the count explodes.",
          check: {
            code: "from itertools import product\ndepths = [3, 5, 7]\nrates = [0.001, 0.01, 0.1]\nopts = [\"adam\", \"sgd\"]\ngrid = list(product(depths, rates, opts))\nprint(\"configurations:\", len(grid), \"=\", len(depths) * len(rates) * len(opts))\nprint(\"at 10 min each:\", len(grid) * 10, \"minutes =\", len(grid) * 10 / 60, \"hours\")",
            output: "configurations: 18 = 18\nat 10 min each: 180 minutes = 3.0 hours",
          },
        },
      ],

      programming: {
        intro:
          "Python ships real sets — curly braces — whose operators are exactly this lesson's pictures: | is union, & is intersection. The itertools module then does the counting for you: combinations hands you unordered pairs, product walks every grid cell. And the handshake formula double-checks the machine, the way every good count deserves to be double-checked.",
        code: "from itertools import combinations, product\n\nbook = {\"Ada\", \"Bo\", \"Cai\", \"Dee\", \"Eli\", \"Fay\", \"Gus\"}\noffice = {\"Cai\", \"Dee\", \"Eve\", \"Hal\", \"Ida\"}\nprint(\"book club:\", len(book), \" office:\", len(office))\nprint(\"shared friends:\", sorted(book & office))\nprint(\"invited (union):\", len(book | office))\n\nteam = [\"Ada\", \"Bo\", \"Cai\", \"Dee\"]\npairs = list(combinations(team, 2))\nprint(f\"\\n{len(team)} teammates -> {len(pairs)} handshakes\")\nfor a, b in pairs:\n    print(f\"  {a} x {b}\")\nprint(\"handshake formula n(n-1)/2:\", len(team) * (len(team) - 1) // 2)\n\ngrid = list(product([3, 5, 7], [0.001, 0.01, 0.1], [\"adam\", \"sgd\"]))\nprint(f\"\\ngrid search: 3 x 3 x 2 = {len(grid)} training runs\")",
        output: "book club: 7  office: 5\nshared friends: ['Cai', 'Dee']\ninvited (union): 10\n\n4 teammates -> 6 handshakes\n  Ada x Bo\n  Ada x Cai\n  Ada x Dee\n  Bo x Cai\n  Bo x Dee\n  Cai x Dee\nhandshake formula n(n-1)/2: 6\n\ngrid search: 3 x 3 x 2 = 18 training runs",
        explanation: [
          "`sorted(book & office)` prints the intersection in a stable order — sets themselves have no order, which is the entire point of what a set is.",
          "`combinations(team, 2)` yields the six unordered pairs directly, in a fixed deterministic order; the formula n(n−1)/2 reproduces the count without listing anything.",
          "`product(depths, rates, optimizers)` is the rule of product as an iterator: 3 × 3 × 2 = 18 grid cells, generated in a fixed order.",
          "Nothing in the program involves randomness, so its output is exactly reproducible — a small model of what every honest data pipeline looks like.",
        ],
      },

      mlConnection: {
        title: "Where machine learning counts and connects",
        body: [
          "Hyperparameter tuning is the rule of product with a stopwatch attached. A grid search over 3 tree depths, 4 learning rates and 5 cross-validation folds is 3 × 4 × 5 = 60 training runs before lunch; add one more five-valued knob and the count quintuples. That explosion is not a footnote — it is the entire reason random search (Bergstra and Bengio's classic result) and budget-aware schedulers in the Hyperband family exist: once the grid outruns your compute, you stop enumerating it exhaustively and sample it instead.",
          "The pair count prices the honest work inside feature engineering and data matching. Building every pairwise interaction among p features means C(p, 2) candidate columns — 20 features give 190 pairs — and best-subset selection is fiercer still: every feature is a yes-or-no stage, so p features carve out 2^p possible subsets, over a million at p = 20, which is why practitioners reach for LASSO instead of brute force. Down in the warehouse, entity matching — deciding whether two records describe the same customer — must in principle compare all C(n, 2) pairs, half a trillion of them at a million records; that is why real dedup pipelines block or index before comparing, and why fast k-NN builds k-d trees to skip pairs it can prove it never needed.",
          "The set language itself is the plumbing of categorical data. One-hot encoding builds a membership column per category — a row either contains 'Paris' or it does not, a set question wearing a database costume — and hash tables, which power feature hashing and every dictionary lookup in your code, live with the pigeonhole principle daily: more keys than buckets guarantees collisions, so the structure must plan for them. And when the data is a web of who-knows-whom, the dots-and-lines picture becomes the model: node degree is a feature, PageRank scores importance by walking the link structure (it ranked the web for Google and now scores spam and influence), and collaborative filtering is common-neighbour counting on the user–item graph — 'customers who bought X also bought Y' is an edge count.",
        ],
        usedBy: [
          "grid search",
          "random search",
          "one-hot encoding",
          "entity resolution (blocking)",
          "PageRank",
          "collaborative filtering",
        ],
      },

      exercises: [
        {
          id: "e-03-e1",
          tier: "beginner",
          title: "The packing cube",
          prompt:
            "You are packing for a weekend conference and want variety without overpacking: 3 tops, 2 pairs of trousers, and a jacket you may either bring or leave at home. An outfit is one top, one pair of trousers, and a yes-or-no jacket decision. How many distinct outfits can you wear across the weekend? Verify the count in Python by having the machine list every outfit explicitly.",
          hint: "Choices in stages multiply: 3 tops × 2 trousers × 2 jacket options.",
          solution: {
            approach:
              "Count the outfits stage by stage — top, then trousers, then the jacket's yes-or-no — and multiply. The check asks the machine to build every outfit explicitly, so the multiplication answer is confirmed by an exhaustive list rather than trusted.",
            steps: [
              { do: "Stage one: three tops.", math: "3 options" },
              { do: "Stage two: each top pairs with either of two trousers.", math: "3 × 2 = 6 top–trouser pairs" },
              { do: "Stage three: the jacket decision doubles every pair — bring it or don't are two options.", math: "6 × 2 = 12 outfits" },
            ],
            answer: "12 distinct outfits — and the machine's exhaustive list agrees: twelve combinations, no more and no fewer.",
            check: {
              code: "from itertools import product\ntops = [\"grey tee\", \"blue shirt\", \"green jumper\"]\nbottoms = [\"jeans\", \"chinos\"]\njacket = [\"with jacket\", \"no jacket\"]\noutfits = list(product(tops, bottoms, jacket))\nprint(\"outfits:\", len(outfits), \"= 3 x 2 x 2 =\", 3 * 2 * 2)\nprint(\"first:\", outfits[0], \" last:\", outfits[-1])",
              output: "outfits: 12 = 3 x 2 x 2 = 12\nfirst: ('grey tee', 'jeans', 'with jacket')  last: ('green jumper', 'chinos', 'no jacket')",
            },
          },
        },
        {
          id: "e-03-e2",
          tier: "intermediate",
          title: "Two channels, one audience",
          prompt:
            "Last month 12 users arrived through the newsletter and 7 through search ads; 3 of those users (u10, u11, u12) arrived through both channels. (a) How many distinct users did the two channels bring in total? (b) If all of those users met at a company meetup and every pair exchanged a word, how many pairwise conversations happened? Verify both answers in Python using real sets and the handshake formula.",
          hint: "Distinct users = 12 + 7 − 3. Conversations are unordered pairs: C(n, 2) with n the distinct-user count.",
          solution: {
            approach:
              "First repair the overlap: adding the two channels counts the 3 shared users twice, so subtract them once. Then feed the distinct count into the handshake formula, because conversations, like clinks, are unordered pairs that the naive per-person tally counts from both ends.",
            steps: [
              { do: "Add the channels and notice the overlap.", math: "12 + 7 = 19 counts the 3 shared users twice" },
              { do: "Subtract the overlap once.", math: "distinct users = 12 + 7 − 3 = 16" },
              { do: "Conversations are unordered pairs — handshake formula.", math: "16 × 15 ÷ 2 = 120" },
              { do: "Sanity check the double count: 16 people each greeting 15 others gives 240 ordered greetings, exactly twice 120.", math: "16 × 15 = 240 = 2 × 120 ✓" },
            ],
            answer: "16 distinct users and 120 pairwise conversations — Python's set union and the handshake formula agree exactly.",
            check: {
              code: "newsletter = {f\"u{i}\" for i in range(1, 13)}\nsearch = {\"u10\", \"u11\", \"u12\", \"u13\", \"u14\", \"u15\", \"u16\"}\ndistinct = newsletter | search\nprint(\"shared:\", len(newsletter & search), \" distinct:\", len(distinct))\nn = len(distinct)\nprint(\"conversations:\", n * (n - 1) // 2)",
              output: "shared: 3  distinct: 16\nconversations: 120",
            },
          },
        },
        {
          id: "e-03-e3",
          tier: "advanced",
          title: "Why dedup pipelines block first",
          prompt:
            "A data team must find duplicate customer records among 2,000 rows by comparing every pair of records, and each fuzzy comparison costs about 1 millisecond. (a) How many comparisons does the naive all-pairs plan make, and how long does it run? (b) A teammate proposes splitting the rows into 20 blocks of 100 (by, say, the first letter of the email domain) and comparing only within blocks: how many comparisons now, and how long? (c) What fraction of the original work survived, and what did the team pay for the speed-up? Verify all three answers in Python.",
          hint: "All-pairs is C(n, 2) with n = 2,000. Within blocks it is 20 separate copies of C(100, 2).",
          solution: {
            approach:
              "Price the naive plan with the handshake formula at n = 2,000, then price the blocked plan as twenty independent handshake counts at n = 100 each, and divide to get the surviving fraction. The real lesson is feeling the pair count's near-quadratic growth — and why production dedup pipelines always block or index before comparing.",
            steps: [
              { do: "Naive plan: every unordered pair of 2,000 records.", math: "C(2000, 2) = 2000 × 1999 ÷ 2 = 1,999,000 comparisons" },
              { do: "Time it at 1 millisecond per comparison.", math: "1,999,000 ms ≈ 1,999 s ≈ 33.3 min" },
              { do: "Blocked plan: twenty blocks, each comparing all pairs within itself.", math: "20 × C(100, 2) = 20 × 4,950 = 99,000 comparisons" },
              { do: "Time the blocked plan.", math: "99,000 ms = 99 s ≈ 1.7 min" },
              { do: "Surviving fraction.", math: "99,000 ÷ 1,999,000 ≈ 0.0495 — under 5% of the work" },
            ],
            answer:
              "Naive: 1,999,000 comparisons, about 33 minutes. Blocked: 99,000 comparisons, about 1.7 minutes — 4.95% of the work, a 20.2× speed-up. The price: a duplicate whose two records land in different blocks will never be compared, which is exactly the accuracy-versus-speed negotiation every entity-resolution pipeline makes.",
            check: {
              code: "def pairs(n):\n    return n * (n - 1) // 2\n\nfull = pairs(2000)\nblocked = 20 * pairs(100)\nprint(\"naive comparisons:\", full, \"->\", full / 1000, \"s\")\nprint(\"blocked comparisons:\", blocked, \"->\", blocked / 1000, \"s\")\nprint(\"fraction kept:\", round(blocked / full, 4))\nprint(f\"speed-up: {full / blocked:.1f}x\")",
              output: "naive comparisons: 1999000 -> 1999.0 s\nblocked comparisons: 99000 -> 99.0 s\nfraction kept: 0.0495\nspeed-up: 20.2x",
            },
          },
        },
      ],

      quiz: [
        {
          id: "e-03-q1",
          prompt: "A streaming service found 30 users who watched the documentary and 20 who watched the thriller; 5 watched both. How many distinct users watched at least one of the two?",
          options: ["45", "50", "55", "25"],
          correctIndex: 0,
          explanation:
            "Add the two audiences, then subtract the overlap once: 30 + 20 − 5 = 45 distinct users. Answering 50 ignores the five double-viewers entirely; 55 subtracts nothing and then adds the overlap again — the overlap must be removed exactly once, because adding the group sizes counted it twice.",
        },
        {
          id: "e-03-q2",
          prompt: "You must pick 2 of 5 candidate features for a model, and the pair's order does not matter. How many distinct pairs are there?",
          options: ["20", "10", "25", "5"],
          correctIndex: 1,
          explanation:
            "Count ordered picks first: 5 × 4 = 20. But the pair {A, B} was counted twice — A-then-B and B-then-A — so divide by 2 to get 10 unordered pairs, which is C(5, 2). Stopping at 20 is the classic trap of forgetting that order was never wanted.",
        },
        {
          id: "e-03-q3",
          prompt: "A hash table has 100 buckets, and you insert 1,000 distinct keys. Which statement is guaranteed to be true?",
          options: [
            "Exactly 10 keys land in every bucket",
            "At least one bucket holds 10 or more keys",
            "At least one bucket stays empty",
            "Nothing at all can be concluded",
          ],
          correctIndex: 1,
          explanation:
            "If every bucket held at most 9 keys, 100 buckets could absorb at most 900 keys — but 1,000 keys exist, so some bucket must hold at least ten. This is the pigeonhole principle. Exact evenness is NOT guaranteed (buckets may be uneven, and empty buckets are possible but not forced).",
        },
      ],

      misconceptions: [
        {
          myth: "To count two groups together, just add their sizes.",
          why: "It works for every pair of disjoint groups you first meet in daily life, so the habit never gets challenged.",
          reality:
            "If anyone belongs to both, adding counts them twice: 7 + 5 = 12 overstates a 10-person guest list. Subtract the overlap once — 7 + 5 − 2 = 10 — which is the whole content of the two-circle picture.",
        },
        {
          myth: "Permutations and combinations are two names for the same count.",
          why: "Both 'pick some of n', and the two formulas sit side by side in every formula sheet, looking like twins.",
          reality:
            "Order is the entire difference: gold-silver-bronze among 3 runners is 6 outcomes, but pairs of runners are only 3. Divide the ordered count by the number of ways the same group can be arranged and you land on the unordered one.",
        },
        {
          myth: "Doubling the number of records doubles the pairwise comparisons.",
          why: "Most daily workloads feel linear — twice the data, twice the wait — so pair counts are assumed to behave the same.",
          reality:
            "Pairs grow by the handshake formula: 2,000 records need 1,999,000 comparisons, and 4,000 need 7,998,000 — four times as many, not two. That near-quadratic growth is why dedup pipelines block first and why fast k-NN builds index trees.",
        },
        {
          myth: "AND and OR are just grammar — the computer checks every condition anyway.",
          why: "In ordinary reading, 'and' and 'or' are soft connective words, and English evaluates nothing.",
          reality:
            "AND is the intersection (both must hold), OR is the union (either suffices), and Python literally stops at the first decisive answer: in `x is not None and x > 0`, the second test never runs unless the first passes. Short-circuit evaluation is set logic at machine speed.",
        },
      ],

      takeaways: [
        "Add group sizes, then subtract the overlap — the two-circle picture is the entire proof.",
        "Choices in stages multiply: 2 shirts × 3 trousers = 6 outfits; 3 depths × 3 rates × 2 optimizers = 18 training runs.",
        "Order is the only difference between permutations and combinations: divide the ordered count by the arrangements of the same group.",
        "C(n, 2) = n(n−1)/2 prices every all-pairs job — handshakes, feature pairs, record matching — and it quadruples when the data doubles.",
        "Networks are dots and lines; searches walk them either in rings (breadth-first) or down one thread (depth-first), and the pigeonhole principle guarantees crowded buckets without counting anything.",
      ],
    },
    // =========================================================================
    // e-04 — NUMERICAL METHODS
    // =========================================================================
    {
      slug: "e-04",
      title: "Numerical Methods: When Formulas Give Up",
      minutes: 45,
      summary:
        "When no formula can deliver the answer, honest iteration takes over: bracket a root and halve with a guarantee, or follow the tangent at spectacular speed — and make 'close enough' precise, because computers can barely be exact at all.",
      objectives: [
        "Say why closed-form answers are the exception and disciplined iteration the norm — including in model training",
        "Run bisection on a sign-change bracket, state exactly what it guarantees, and predict its halving count",
        "Derive Newton's update from the tangent line, run it, and name its two failure modes",
        "Make 'close enough' precise with a tolerance, and compare floating-point numbers the professional way",
        "Recognise the local polynomial echo (eˣ ≈ 1 + x + x²/2) that iterative methods and trainers feed on",
      ],
      prerequisites: ["e-03", "d-04", "d-09", "b-05"],

      analogy: {
        scene:
          "At a family dinner someone proposes the old guessing game: one uncle thinks of a number between 1 and 100, and everyone else must find it using only the answers 'higher' or 'lower'. Your young cousin guesses wildly and is still flailing after fifteen tries. You take a different route: start at 50, and whatever the answer, half of the field is instantly eliminated. Seven guesses later the uncle gives up — you have pinned his number every single round, and the whole table has watched a guaranteed method calmly beat lucky guessing.",
        bridge:
          "Bisection is exactly your half-the-field strategy run by a machine that never tires of halving; Newton's method is its brilliant cousin, which also asks 'and how steep is the ground here?' to guess smarter. Today you build both, and learn what to do when exact answers are impossible — which, in real data work, is nearly always.",
      },

      intuition: [
        "Here is a secret school politely hides: most equations cannot be solved by rearranging. The ones you were handed behave because somebody had already carved the answer into a formula; the very next family up kept mathematicians busy for centuries before anyone cracked it; and one family further up, the community finally proved that no such formula can ever exist — not 'has not been found yet', cannot. So what do working scientists do all day? They guess, measure how wrong the guess is, and improve it in a disciplined loop. That is not a consolation prize; it is the actual engine of everything from bridge design to the training of every serious model you have heard of.",
        "The dinner-table game shows the guaranteed loop. Keep the answer trapped in a stretch of candidates you are sure about, and every honest 'higher' or 'lower' halves that stretch. Start with a hundred candidates and seven answers later only one survives, because a hundred halved seven times is under one. This method can be slow, but it cannot fail to close in: the trap shrinks every single step, without exception. All it demands is one honest starting gift — a stretch where the quantity you are hunting flips from too low at one end to too high at the other.",
        "The faster loop is greedier. Stand on a hilly road in fog: you cannot see the valley, but you can feel the slope under your boots. Slide along the straight line the slope suggests, land, feel again, slide again. On a gently curving hill this converges absurdly fast — the number of correct digits roughly doubles with every slide. But the method has moods: start on flat ground and the suggested line never crosses zero anywhere useful; start on a far ridge and it can fling you miles from anywhere sensible. Speed is purchased with trust — trust in a good starting point and in the slope information it demands.",
        "Two honesty rules make the whole business respectable. First, computers cannot even store most numbers exactly — a machine that cannot write one tenth in its binary place-value system lives with near-misses like zero point one plus zero point two landing just past zero point three. So 'close enough' must be declared in advance, as a number: how tiny must the remaining gap be before you agree to call the answer found? Second, local tricks work because up close every smooth curve impersonates something far simpler: the explosive growth curve hugs a modest three-term stand-in so tightly near its home point that the two are indistinguishable on a small window — then divorce as you zoom out. The same tolerance thinking prices curvy areas: stack rectangles under a curve and let them thin until the stair-steps vanish, or fit a parabola across the tops (Simpson's famous trick) and it converges even faster.",
      ],

      terminology: [
        {
          term: "Root",
          symbol: "f(x) = 0",
          plain: "the input where a function's output crosses zero — the answer you are hunting.",
          formal: "A value x* with f(x*) = 0; graphically, where the curve crosses the horizontal axis.",
        },
        {
          term: "Bracket",
          symbol: "[a, b]",
          plain: "a stretch with a sign change: too low at one end, too high at the other — the answer is trapped inside.",
          formal: "An interval [a, b] with f(a)·f(b) < 0; for a continuous f, at least one root lies strictly inside.",
        },
        {
          term: "Bisection",
          plain: "the guessing game: halve the bracket, keep the half that still shows the sign change, repeat.",
          formal: "Repeatedly replace [a, b] by the half whose endpoints have opposite signs; the bracket width halves every step, so the error after k steps is (b−a)/2ᵏ.",
        },
        {
          term: "Newton's method",
          symbol: "xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)",
          plain: "slide to where the tangent line crosses zero, re-read the slope, repeat.",
          formal: "The iteration xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ); near a simple root it converges quadratically, provided f′(xₙ) ≠ 0.",
        },
        {
          term: "Tolerance",
          symbol: "tol",
          plain: "the declared gap below which you agree to call the answer found.",
          formal: "A pre-chosen ε; stop when |xₙ₊₁ − xₙ| < ε (step test) or |f(xₙ)| < ε (residual test).",
        },
        {
          term: "Taylor approximation",
          symbol: "f(x) ≈ f(a) + f′(a)(x − a)",
          plain: "a curve's local stand-in: the simplest polynomial that matches its position and slope at one anchor point.",
          formal: "The degree-n polynomial matching f's value and first n derivatives at the anchor a; e.g. eˣ ≈ 1 + x + x²/2 near 0.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "newton-step",
          title: "Newton's method lab: one tangent slide at a time",
        },
        {
          kind: "lab",
          lab: "riemann",
          title: "Riemann lab: pricing a curvy area in rectangles",
        },
        {
          kind: "graph",
          spec: {
            xMin: -2.1,
            xMax: 2.1,
            yMin: -0.5,
            yMax: 8.5,
            curves: [
              { expr: "exp(x)", label: "y = eˣ" },
              { expr: "1 + x + x**2 / 2", label: "y = 1 + x + x²/2" },
            ],
            points: [
              { x: 0, y: 1, label: "(0, 1): both agree here" },
              { x: 1, y: 2.718282, label: "at x = 1: e ≈ 2.718, echo 2.5" },
            ],
            caption:
              "exp(x) and its second-degree echo 1 + x + x²/2: inseparable near x = 0, divorced by x = 2 (7.389 versus 5.0). Iterative methods — and every training loop — live entirely in the narrow region where the echo can be trusted.",
          },
        },
      ],

      derivation: {
        title: "Where Newton's update comes from: the tangent line, solved",
        intro:
          "The update xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) looks like a rule from the sky. It is really one straight line — b-05's home turf — drawn exactly where it helps most, and every move in the derivation is one you already own from lessons b-05 and d-04.",
        steps: [
          {
            do: "Stand at your current guess xₙ on the curve. The target is where the curve crosses zero — but the curve is curved, and curved equations resist direct solving.",
            math: "guess: xₙ    target: f(x) = 0",
          },
          {
            do: "Replace the curve, near your feet, by its tangent line: the straight line through (xₙ, f(xₙ)) with the curve's own slope f′(xₙ) at that point — d-04's derivative at work.",
            math: "y = f(xₙ) + f′(xₙ)(x − xₙ)",
            why: "This is precisely the tangent line defined in lesson d-04: anchor point plus slope times offset.",
          },
          {
            do: "Ask the easy stand-in the question instead: where does this straight line cross zero?",
            math: "0 = f(xₙ) + f′(xₙ)(x − xₙ)",
          },
          {
            do: "Rearrange with b-05's moves: move the constant term across.",
            math: "f′(xₙ)(x − xₙ) = −f(xₙ)",
          },
          {
            do: "Divide both sides by the slope.",
            math: "x − xₙ = −f(xₙ) ÷ f′(xₙ)",
            why: "Legal whenever f′(xₙ) ≠ 0 — on flat ground the tangent is horizontal, crosses zero nowhere, and the whole recipe collapses.",
          },
          {
            do: "Solve for x and crown it as the next guess.",
            math: "xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)",
          },
          {
            do: "Repeat until the guess stops moving — that is, until one step is smaller than the tolerance you declared up front.",
            math: "stop when |xₙ₊₁ − xₙ| < tol",
          },
        ],
        result:
          "xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ): slide to where the tangent crosses zero, re-read the slope, slide again. Near a simple root the correct digits roughly double each slide — the spectacular speed Newton trades certainty for.",
      },

      examples: [
        {
          title: "Example 1 — Bisection hunts the unformula-able root",
          problem:
            "The equation x³ − x − 2 = 0 has exactly one real root, and no tidy formula hands it over. f(1) = −2 and f(2) = +4, so the root is bracketed in [1, 2]. Track three halvings by hand, then predict how many halvings pin the root to within 0.000001.",
          steps: [
            { do: "Confirm the bracket: below zero at 1, above zero at 2 — a crossing is trapped.", math: "f(1) = −2,  f(2) = +4  →  root in [1, 2]" },
            { do: "Halve: test the midpoint 1.5. It lands below zero, on f(1)'s side — keep the right half.", math: "f(1.5) = −0.125  →  root in [1.5, 2]" },
            { do: "Halve: the midpoint 1.75 lands above zero — keep the left half.", math: "f(1.75) = +1.609375  →  root in [1.5, 1.75]" },
            { do: "Halve once more: the midpoint 1.625 lands above zero — keep the left half again.", math: "f(1.625) = +0.666016  →  root in [1.5, 1.625]" },
            { do: "Width law: the bracket started 1 wide and halves every step: 1 → 0.5 → 0.25 → 0.125. After k halvings it is 1/2ᵏ, and 1/2²⁰ ≈ 0.00000095 < 0.000001 — twenty halvings suffice.", math: "k = 20 halvings" },
          ],
          answer: "After three halvings the root is caged in [1.5, 1.625]; twenty halvings pin it to 1.521380, and the machine below confirms both the count and the root.",
          check: {
            code: "def f(x):\n    return x**3 - x - 2\n\nlo, hi, iters = 1.0, 2.0, 0\nwhile hi - lo > 1e-6:\n    mid = (lo + hi) / 2\n    if f(lo) * f(mid) <= 0:\n        hi = mid\n    else:\n        lo = mid\n    iters += 1\nprint(f\"root ~= {(lo + hi) / 2:.6f} after {iters} halvings\")\nprint(f\"final bracket width: {hi - lo:.2e}\")",
            output: "root ~= 1.521380 after 20 halvings\nfinal bracket width: 9.54e-07",
            note: "The loop keeps the sign-change half every time — that single if-statement is the entire method.",
          },
        },
        {
          title: "Example 2 — Newton takes the wheel",
          problem:
            "Same equation, f(x) = x³ − x − 2 with f′(x) = 3x² − 1. Run Newton's method from x₀ = 2 and count the steps needed to match bisection's six-decimal answer of 1.521380.",
          steps: [
            { do: "At x₀ = 2: f(2) = +4 and the slope is f′(2) = 3·2² − 1 = 11.", math: "x₀ = 2:  f = +4,  slope = 11" },
            { do: "Slide: x₁ = 2 − 4/11 ≈ 1.636364.", math: "x₁ = 2 − 4/11 ≈ 1.636364" },
            { do: "There f ≈ +0.745 with slope ≈ 7.033 — slide again: x₂ ≈ 1.530392.", math: "x₂ = 1.636364 − 0.745/7.033 ≈ 1.530392" },
            { do: "Two more slides land on 1.521441, then 1.521380 — and the fifth slide moves the guess by less than a millionth, so the tolerance is met.", math: "x₃ ≈ 1.521441,  x₄ ≈ 1.521380,  |x₅ − x₄| < 10⁻⁶" },
            { do: "Score the race: Newton 5 iterations against bisection's 20 halvings — four times faster, paid for with a derivative and a decent start.", math: "5 < 20" },
          ],
          answer: "Newton reaches 1.521380 in five iterations from x₀ = 2 — bisection needed twenty halvings for the same six decimals. The trade: Newton demanded the derivative and a sensible starting point; bisection demanded only a sign change.",
          check: {
            code: "def f(x):\n    return x**3 - x - 2\n\ndef df(x):\n    return 3*x**2 - 1\n\nx = 2.0\nfor i in range(1, 6):\n    x_new = x - f(x) / df(x)\n    print(f\"step {i}: x = {x_new:.6f}   f(x) = {f(x_new):+.2e}\")\n    if abs(x_new - x) < 1e-6:\n        print(\"converged: last step moved less than 1e-6\")\n        break\n    x = x_new",
            output: "step 1: x = 1.636364   f(x) = +7.45e-01\nstep 2: x = 1.530392   f(x) = +5.39e-02\nstep 3: x = 1.521441   f(x) = +3.67e-04\nstep 4: x = 1.521380   f(x) = +1.74e-08\nstep 5: x = 1.521380   f(x) = +0.00e+00\nconverged: last step moved less than 1e-6",
          },
        },
      ],

      programming: {
        intro:
          "Three small demos, one screen. Bisection hunts the cubic root to a one-in-a-million tolerance and confesses how many halvings it needed; the float-dust lines show why exact equality is the wrong question; and the Taylor echo measures how well a three-term stand-in impersonates e at x = 1. That is numerical methods in miniature: declare a tolerance, count the work, never trust exact equality.",
        code: "from math import e\n\ndef f(x):\n    return x**3 - x - 2\n\nlo, hi, iters = 1.0, 2.0, 0\nwhile hi - lo > 1e-6:\n    mid = (lo + hi) / 2\n    if f(lo) * f(mid) <= 0:\n        hi = mid\n    else:\n        lo = mid\n    iters += 1\nprint(f\"bisection: {iters} halvings -> x = {(lo + hi) / 2:.6f}\")\nprint(\"float dust: 0.1 + 0.2 == 0.3 ->\", 0.1 + 0.2 == 0.3)\nprint(\"0.1 + 0.2 lands on:\", 0.1 + 0.2)\nprint(\"tolerance fix:\", abs(0.1 + 0.2 - 0.3) < 1e-9)\nx = 1.0\nprint(f\"e^{x:g}: {e**x:.6f}   echo 1+x+x^2/2: {1 + x + x**2 / 2:.6f}\")",
        output: "bisection: 20 halvings -> x = 1.521380\nfloat dust: 0.1 + 0.2 == 0.3 -> False\n0.1 + 0.2 lands on: 0.30000000000000004\ntolerance fix: True\ne^1: 2.718282   echo 1+x+x^2/2: 2.500000",
        explanation: [
          "Bisection needs 20 halvings because the bracket halves every step: 1 → 1/2 → … → 1/2²⁰ ≈ 0.00000095, finally under the declared tolerance of 10⁻⁶.",
          "0.1 + 0.2 == 0.3 is False: one tenth has no exact binary form, so each operand is stored as its nearest float and the sum lands on 0.30000000000000004.",
          "abs(0.1 + 0.2 − 0.3) < 1e-9 is the professional comparison — a declared tolerance instead of pretended exactness; math.isclose wraps the same idea.",
          "At x = 1 the echo 1 + x + x²/2 gives 2.500000 against the true e ≈ 2.718282 — honest, but already about 8% low just one unit from the anchor: local loyalty fades fast.",
        ],
      },

      mlConnection: {
        title: "Training IS numerical methods running the show",
        body: [
          "Here is the sentence that reframes all of machine learning: almost no model is trained with a formula. Fitting a model means finding the weights that make a loss as small as possible — setting the slope of the loss to zero, exactly the optimization you met in Part D — and for nearly every model worth fitting, that equation has no closed-form solution. Least-squares linear regression is the famous exception (its normal equation hands over the answer in one shot); logistic regression is not. Classic statistics fits it with IRLS — iteratively reweighted least squares, which is literally Newton's method applied to the logistic loss — and scikit-learn's default solver, L-BFGS, is a quasi-Newton cousin that reuses past curvature instead of recomputing it. Plain gradient descent is the budget version of the same idea: it follows the first derivative only, trading Newton's speed for freedom from second derivatives.",
          "The Taylor echo is the quiet engine underneath. Newton's method works because near any point a smooth function impersonates a parabola — the second-order echo — and XGBoost leans on exactly that: each tree is grown by substituting a second-order Taylor approximation of the loss into the split criterion, which is what 'second-order gradient boosting' means. The same local-loyalty principle explains why gradient descent takes small steps: one step too large lands outside the region where the echo can be trusted, and the optimizer starts guessing nonsense.",
          "Integrals close the loop with lesson d-09. The areas that power probabilistic machine learning — a Gaussian process's marginal likelihood, an expected loss over unknown inputs, every Bayesian evidence computation — rarely have closed forms either; they are priced numerically with quadrature (Riemann rectangles refined into Simpson's parabolas) or with Monte Carlo, which samples the region at random and lets the law of large numbers do the summing. And the tolerance discipline is the daily hygiene of the whole field: training loops declare convergence when the improvement between epochs drops below a tolerance, early stopping watches a validation metric against one, and nobody who has watched 0.1 + 0.2 == 0.3 evaluate to False ever again compares floating-point numbers with == — abs(a − b) < tol, or math.isclose, is the professional habit.",
        ],
        usedBy: [
          "logistic regression (IRLS / L-BFGS training)",
          "gradient descent",
          "XGBoost (second-order boosting)",
          "Monte Carlo integration",
          "early stopping",
        ],
      },

      exercises: [
        {
          id: "e-04-e1",
          tier: "beginner",
          title: "The guaranteed guesser",
          prompt:
            "In the number-guessing game the answer lies between 1 and 100 inclusive, and every 'higher'/'lower' reply is honest. In the worst case, exactly how many guesses does the halving strategy need before the answer is pinned with certainty? Show why six guesses cannot be enough, then verify the count in Python.",
          hint: "After k halvings the surviving stretch of candidates is 100 ÷ 2ᵏ wide; you need it to be at most one candidate wide.",
          solution: {
            approach:
              "Track the width of the surviving candidate stretch rather than any particular game: each honest answer halves it, so after k answers it is 100 ÷ 2ᵏ candidates wide. Find the smallest k that pins the stretch down to a single number, then confirm that k − 1 leaves it too wide.",
            steps: [
              { do: "Each honest answer halves the candidate stretch.", math: "after k guesses: 100 ÷ 2ᵏ candidates remain" },
              { do: "Six guesses leave the stretch too wide to name one number.", math: "100 ÷ 2⁶ = 1.5625 > 1" },
              { do: "Seven halvings pin it.", math: "100 ÷ 2⁷ = 0.78125 ≤ 1" },
              { do: "Equivalently: seven yes/no answers can tell apart 2⁷ = 128 different outcomes, and 100 ≤ 128 — while six answers distinguish at most 2⁶ = 64 < 100.", math: "2⁶ = 64 < 100 ≤ 128 = 2⁷" },
            ],
            answer: "Seven guesses always suffice, and six cannot be guaranteed: 64 answer-patterns cannot distinguish 100 candidates, while 128 can. The same halving law prices bisection — roughly 3.3 halvings per decimal digit of accuracy.",
            check: {
              code: "k = 0\nwhile 100 / 2**k > 1:\n    k += 1\nprint(\"halvings needed:\", k)\nprint(\"after 6 answers:\", 100 / 2**6, \"candidates wide\")\nprint(\"after 7 answers:\", 100 / 2**7, \"candidates wide\")\nprint(\"2**6 =\", 2**6, \" 2**7 =\", 2**7)",
              output: "halvings needed: 7\nafter 6 answers: 1.5625 candidates wide\nafter 7 answers: 0.78125 candidates wide\n2**6 = 64  2**7 = 128",
            },
          },
        },
        {
          id: "e-04-e2",
          tier: "intermediate",
          title: "Three halvings by hand",
          prompt:
            "For f(x) = x³ − x − 2, bracketed in [1, 2], carry out three bisection steps by hand: evaluate f at each midpoint to at least two decimals, decide which half survives each time, and state the bracket after three halvings together with its width. Then determine how many total halvings are needed until the bracket's width drops below 10⁻⁶, and verify everything in Python.",
          hint: "Midpoints come from averaging the current ends; keep the half whose ends have opposite signs. Width after k halvings is the starting width divided by 2ᵏ.",
          solution: {
            approach:
              "Work one halving at a time: average the bracket's ends, evaluate the function at that midpoint, and keep whichever half still shows a sign change. Then use the width law — halving every step — to convert 'width below 10⁻⁶' into a count of halvings without performing any of them.",
            steps: [
              { do: "First midpoint of [1, 2] is 1.5; f(1.5) = −0.125 is negative, matching f(1), so the crossing lives in the right half.", math: "f(1.5) = −0.125 → keep [1.5, 2]" },
              { do: "Second midpoint 1.75: f(1.75) = +1.609 is positive, so the crossing lives in the left half.", math: "f(1.75) = +1.609 → keep [1.5, 1.75]" },
              { do: "Third midpoint 1.625: f(1.625) = +0.666 is positive — left half again.", math: "f(1.625) = +0.666 → keep [1.5, 1.625]" },
              { do: "Width after three halvings: started at 1, halved three times.", math: "1 ÷ 2³ = 0.125" },
              { do: "Width below 10⁻⁶: 1 ÷ 2²⁰ ≈ 0.00000095 is under, while 1 ÷ 2¹⁹ ≈ 0.0000019 is not — twenty halvings.", math: "k = 20" },
            ],
            answer: "Brackets: [1.5, 2] → [1.5, 1.75] → [1.5, 1.625], ending 0.125 wide; twenty halvings push the width under 10⁻⁶, and the machine agrees on every sign along the way.",
            check: {
              code: "def f(x):\n    return x**3 - x - 2\n\nfor mid in (1.5, 1.75, 1.625):\n    print(f\"f({mid}) = {f(mid):+.6f}\")\nprint(\"bracket after 3 halvings: [1.5, 1.625], width\", 1 / 2**3)\nk = 0\nwhile 1 / 2**k > 1e-6:\n    k += 1\nprint(\"halvings for width below 1e-6:\", k)",
              output: "f(1.5) = -0.125000\nf(1.75) = +1.609375\nf(1.625) = +0.666016\nbracket after 3 halvings: [1.5, 1.625], width 0.125\nhalvings for width below 1e-6: 20",
            },
          },
        },
        {
          id: "e-04-e3",
          tier: "advanced",
          title: "Newton's bad day",
          prompt:
            "Keep f(x) = x³ − x − 2 and f′(x) = 3x² − 1. (a) Run Newton's method from x₀ = 0 by hand for two steps, and state what the first step did to the distance from the root 1.521380. (b) The machine run below continues that iteration: report where the guess travels before it finally settles on the root, and how many total steps that takes. (c) Explain, with numbers, what happens to the update if you start Newton exactly at x = 1/√3 ≈ 0.577350, and why bisection never suffers this failure.",
          hint: "For (a): f(0) = −2 and f′(0) = −1, so the first slide is 0 − (−2)/(−1). For (c): evaluate f′ at that point and think about dividing by it.",
          solution: {
            approach:
              "Compute the two hand steps straight from the update rule, then let the machine expose the wild excursion Newton takes from a careless start. The flat-point question is about the update's denominator: a slope of zero — up to float dust — makes the step astronomically large, a failure bisection is structurally immune to because it never divides by anything.",
            steps: [
              { do: "At x₀ = 0: f(0) = −2 and f′(0) = −1.", math: "x₁ = 0 − (−2)/(−1) = −2" },
              { do: "The root is +1.521380, so the first slide moved the guess from distance 1.52 to distance 3.52 — Newton began by walking AWAY.", math: "|0 − 1.5214| = 1.52  →  |−2 − 1.5214| = 3.52" },
              { do: "Second slide: f(−2) = −8, f′(−2) = +11.", math: "x₂ = −2 − (−8)/11 ≈ −1.272727" },
              { do: "The machine run shows the rest: the guess is flung as far as −18.1 (and past +11) before limping home — 31 steps in total to reach 1.521380, versus 5 steps from the good start x₀ = 2.", math: "31 steps from x₀ = 0  vs  5 steps from x₀ = 2" },
              { do: "At x = 1/√3: f′(1/√3) = 3·(1/3) − 1 = 0 (the machine sees 2.2 × 10⁻¹⁶, pure float dust) while f(1/√3) ≈ −2.384900 — so the update divides a real number by (almost) zero and proposes a jump of about −10.7 × 10¹⁵. The tangent there is horizontal: it crosses zero nowhere, so the method has nothing to say.", math: "f′(0.577350) ≈ 0  →  f/f′ explodes to ≈ −1.07 × 10¹⁶" },
              { do: "Bisection from [1, 2] never consults a slope at all — it checks only signs — so flat ground costs it nothing.", math: "bisection needs only f(a)·f(b) < 0" },
            ],
            answer:
              "(a) x₁ = −2, which is further from the root than the start was; x₂ ≈ −1.272727. (b) The guess roams to −18.1 and back over 31 steps before settling at 1.521380. (c) At x = 1/√3 the slope is zero up to float dust, so the update divides by almost zero and proposes a jump of roughly −10.7 × 10¹⁵ — Newton cannot take a sane step on flat ground, while bisection never looks at slopes and is immune.",
            check: {
              code: "from math import sqrt\n\ndef f(x):\n    return x**3 - x - 2\n\ndef df(x):\n    return 3*x**2 - 1\n\nx = 0.0\nfor i in range(4):\n    print(f\"step {i}: x = {x:+.6f}  f(x) = {f(x):+.6f}\")\n    x = x - f(x) / df(x)\n\nsteps, path = 4, [x]\nwhile True:\n    x_new = path[-1] - f(path[-1]) / df(path[-1])\n    steps += 1\n    if abs(x_new - path[-1]) < 1e-6:\n        break\n    path.append(x_new)\nprint(f\"total steps to settle: {steps}, final x = {x_new:.6f}\")\nprint(f\"excursion range: [{min(path):.3f}, {max(path):.3f}]\")\nflat = 1 / sqrt(3)\nprint(f\"at 1/sqrt(3): slope = {df(flat):.2e}, f = {f(flat):+.6f}\")",
              output: "step 0: x = +0.000000  f(x) = -2.000000\nstep 1: x = -2.000000  f(x) = -8.000000\nstep 2: x = -1.272727  f(x) = -2.788881\nstep 3: x = -0.550127  f(x) = -1.616363\ntotal steps to settle: 31, final x = 1.521380\nexcursion range: [-18.104, 11.065]\nat 1/sqrt(3): slope = 2.22e-16, f = -2.384900",
            },
          },
        },
      ],

      quiz: [
        {
          id: "e-04-q1",
          prompt: "You bisect the bracket [2, 10] three times, always keeping the half with the sign change. How wide is the surviving bracket?",
          options: ["1", "2", "4", "8"],
          correctIndex: 0,
          explanation:
            "The width halves every halving: 8 → 4 → 2 → 1 after three steps. This width law is bisection's speedometer — roughly 3.3 halvings per extra decimal digit of accuracy, and the shrink is guaranteed, never merely hopeful.",
        },
        {
          id: "e-04-q2",
          prompt: "Newton's method requires something bisection does not. What?",
          options: [
            "A bracket where the function changes sign",
            "The function's derivative (its slope)",
            "An interval of length at most 1",
            "A root that is a whole number",
          ],
          correctIndex: 1,
          explanation:
            "Newton's update divides by the slope — xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) — so it needs f′, and a non-zero one at every step. The sign-change bracket is bisection's demand, not Newton's; Newton trusts a starting point and a tangent instead.",
        },
        {
          id: "e-04-q3",
          prompt: "A model's accuracy computes to the float a, and you must decide whether it equals 0.95. The professional test is:",
          options: ["a == 0.95", "abs(a − 0.95) < 1e-9", "round(a) == 1", "str(a) == '0.95'"],
          correctIndex: 1,
          explanation:
            "Binary floats are near-misses of most decimals, so exact equality asks the wrong question. Declare a tolerance and compare gaps: abs(a − 0.95) < 1e-9 — or math.isclose — is the honest test. Rounding and string-matching are disguises, not answers.",
        },
      ],

      misconceptions: [
        {
          myth: "Computers do arithmetic exactly, so 0.1 + 0.2 must equal 0.3.",
          why: "Calculators have never once shown us 0.30000000000000004, so exactness feels safe.",
          reality:
            "Binary place values are halves, quarters, eighths — and one tenth is not on that grid. Each decimal is stored as its nearest float, and the dust shows up the instant you ask for exact equality. Compare with a tolerance: abs(a − b) < tol.",
        },
        {
          myth: "Newton's method is better than bisection, full stop.",
          why: "In the workshop it wins the race by an embarrassing margin — a handful of steps against twenty halvings.",
          reality:
            "Faster when it works, but it demands a derivative, a decent start and no flat ground; started badly it wanders far from the root or divides by (almost) zero. Bisection asks for almost nothing and never lies — the trade is speed for certainty.",
        },
        {
          myth: "Every equation has a formula answer; the computer just looks it up.",
          why: "School algebra hands you a formula for every quadratic you meet, so formulas feel like the norm.",
          reality:
            "Formulas are the exception: mathematicians PROVED that no formula can exist for general degree-five equations. Real problems are solved by iteration — including the training of nearly every model you will ever fit.",
        },
        {
          myth: "A tolerance is just sloppiness with a nicer name.",
          why: "'Close enough' sounds like giving up, and school marked anything not exact as wrong.",
          reality:
            "A tolerance is a precise, declared contract: |xₙ₊₁ − xₙ| < 10⁻⁶ states exactly how wrong is acceptable and makes the stopping rule testable. Engineering runs on declared tolerances, not on accidents.",
        },
      ],

      takeaways: [
        "Most real equations have no formula answer — disciplined iteration is the norm, not a failure.",
        "Bisection: a sign change brackets the root, every halving halves the bracket, and convergence is guaranteed — about 3.3 halvings per decimal digit.",
        "Newton: slide to the tangent's zero, xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) — spectacular speed in exchange for a derivative and a good start.",
        "0.1 + 0.2 ≠ 0.3 in binary floating point; compare with abs(a − b) < tol, never with ==.",
        "Near its anchor every smooth curve is a polynomial echo (eˣ ≈ 1 + x + x²/2) — the local honesty that iterative methods and training loops feed on.",
      ],
    },
    // __MORE__
  ],

  // =========================================================================
  // PART E ASSESSMENT
  // =========================================================================
  assessment: {
    questions: [
      {
        id: "e-as-1",
        prompt: "What is sin(45°)?",
        options: ["√2/2", "1/2", "√3/2", "1"],
        correctIndex: 0,
        explanation:
          "The 45° triangle is half a square, so both legs are equal and sine agrees with cosine. With legs 1 and 1 the hypotenuse is √2, giving sin 45° = 1/√2 = √2/2 ≈ 0.7071.",
      },
      {
        id: "e-as-2",
        prompt: "A radian is best described as:",
        options: [
          "exactly 1/360 of a full turn",
          "the angle whose arc on the unit circle has length 1",
          "a unit for the areas of sectors",
          "one degree divided into 60 equal parts",
        ],
        correctIndex: 1,
        explanation:
          "Radians measure an angle by how much rim it walks on the unit circle: one radian wraps an arc exactly as long as the radius. A full lap is the whole circumference, 2π radians — which is why the sine and cosine waves repeat every 2π.",
      },
      {
        id: "e-as-3",
        prompt: "The distance between the points (−1, 1) and (5, 9) is:",
        options: ["14", "100", "10", "√48"],
        correctIndex: 2,
        explanation:
          "The gaps are 6 east and 8 north, so d = √(6² + 8²) = √(36 + 64) = √100 = 10. Answering 14 added the gaps (the staircase, not the straight line); 100 stopped before the square root.",
      },
      {
        id: "e-as-4",
        prompt: "You must choose 2 of 10 features to build an interaction term; the order of the pair does not matter. How many distinct pairs are there?",
        options: ["90", "45", "100", "20"],
        correctIndex: 1,
        explanation:
          "Unordered pairs: C(10, 2) = 10 × 9 / 2 = 45. The answer 90 counts ordered pairs, announcing every pair twice (A-then-B and B-then-A) — exactly the double count the handshake division removes.",
      },
      {
        id: "e-as-5",
        prompt: "The bisection method is guaranteed to converge to a root when:",
        options: [
          "f is differentiable and f′ never vanishes",
          "f(a) = 0 at one end of the bracket already",
          "f is continuous on [a, b] and f(a)·f(b) < 0",
          "the bracket [a, b] has length at most 1",
        ],
        correctIndex: 2,
        explanation:
          "A continuous function that is negative at one end of an interval and positive at the other must cross zero somewhere inside; every halving keeps one crossing trapped, so the bracket shrinks to a root. Derivatives are Newton's demand, not bisection's.",
      },
      {
        id: "e-as-6",
        prompt: "In Python, 0.1 + 0.2 == 0.3 evaluates to False. The honest reason is:",
        options: [
          "Python performs decimal arithmetic rounded to 2 places",
          "0.1 and 0.2 have no exact binary form, so each is stored as a nearby float and the sum carries rounding dust",
          "0.3 is stored exactly, but addition always rounds up",
          "the two sides of the comparison run on different hardware",
        ],
        correctIndex: 1,
        explanation:
          "Binary place values are halves, quarters, eighths — and 1/10 is not on that grid, so 0.1 and 0.2 are each stored as their nearest representable neighbours. Their sum lands on 0.30000000000000004, so equality fails; the professional comparison is abs(0.1 + 0.2 − 0.3) < 1e-9.",
      },
    ],
  },

  // =========================================================================
  // PART E WORKSHOP
  // =========================================================================
  workshop: {
    title: "Workshop E — Three Ways to Find a Root",
    brief:
      "The equation x³ − x − 2 = 0 has exactly one real root, 1.5213797…, and no school formula will hand it over. You will hunt it three " +
      "ways — a blind grid scan, the guaranteed halving of bisection, and Newton's tangent slides — then line up their iteration counts " +
      "and see the trade the whole field of numerical optimization runs on: certainty versus speed. Everything is deterministic, " +
      "stdlib-only, and your output is checked line for line against the machine-computed truth.",
    requirements: [
      "Define f(x) = x³ − x − 2 and its derivative df(x) = 3x² − 1, and confirm the root is bracketed: f(1) = −2 and f(2) = 4",
      "Implement grid_scan(step=0.001): walk from 1 towards 2, report the midpoint of the first 0.001-wide cell where f changes sign, and count the evaluations",
      "Implement bisection(): halve [1, 2] while the bracket is wider than 1e-6, always keeping the sign-change half; return the halving count and the final bracket midpoint",
      "Implement newton(x0=2.0): apply x ← x − f(x)/df(x) until the step size |x_new − x| is below 1e-6; return the step count and the final x",
      "Print one aligned comparison table — method, iteration count, root to 6 decimals — plus a one-line verdict naming the winner and both losers' counts",
    ],
    steps: [
      "Write f and df, then print f(1) and f(2) to confirm the signs differ — no bracket, no bisection",
      "Write grid_scan first: it is the dumb-but-honest baseline every clever method must beat (the sign flip happens between 1.521 and 1.522)",
      "Write bisection with its while hi − lo > TOL loop: test the midpoint's sign against the sign at lo to choose the surviving half",
      "Write newton as a loop that computes x_next, checks |x_next − x| < TOL, and only then commits the step — count the iterations carefully",
      "Assemble the three results into the aligned table, print the verdict line, and compare against the expected output with the Check button",
    ],
    starter:
      "def f(x):\n    return x**3 - x - 2\n\ndef df(x):\n    return 3*x**2 - 1\n\nTOL = 1e-6\n\ndef grid_scan(step=0.001):\n    # TODO: start at x=1 and step towards 2; when the sign of f flips\n    # between x_prev and x_next, return (evaluations, midpoint of that cell)\n    ...\n\ndef bisection():\n    # TODO: lo=1.0, hi=2.0; while hi - lo > TOL: take the midpoint and keep\n    # the half whose ends still have opposite signs; return (halvings, midpoint)\n    ...\n\ndef newton(x0=2.0):\n    # TODO: repeat x_next = x - f(x)/df(x); stop when |x_next - x| < TOL;\n    # return (steps, x_next)\n    ...\n\nprint(f\"f(1) = {f(1)}, f(2) = {f(2)}  -> the root is bracketed\")\n# TODO: run all three and print one aligned table:\n# method | iters | root to 6 decimals, then a verdict line naming the winner\n",
    solution:
      "def f(x):\n    return x**3 - x - 2\n\ndef df(x):\n    return 3*x**2 - 1\n\nTOL = 1e-6\n\ndef grid_scan(step=0.001):\n    x_prev, f_prev, iters = 1.0, f(1.0), 0\n    while x_prev < 2.0:\n        x_next = x_prev + step\n        iters += 1\n        if f_prev * f(x_next) <= 0:\n            return iters, (x_prev + x_next) / 2\n        x_prev, f_prev = x_next, f(x_next)\n    return iters, None\n\ndef bisection():\n    lo, hi, iters = 1.0, 2.0, 0\n    while hi - lo > TOL:\n        mid = (lo + hi) / 2\n        if f(lo) * f(mid) <= 0:\n            hi = mid\n        else:\n            lo = mid\n        iters += 1\n    return iters, (lo + hi) / 2\n\ndef newton(x0=2.0):\n    x, iters = x0, 0\n    while True:\n        x_next = x - f(x) / df(x)\n        iters += 1\n        if abs(x_next - x) < TOL:\n            return iters, x_next\n        x = x_next\n\nprint(f\"f(1) = {f(1)}, f(2) = {f(2)}  -> the root is bracketed\")\nresults = [(\"grid scan\", *grid_scan()), (\"bisection\", *bisection()), (\"newton\", *newton())]\nprint(\"Three ways to find the root of f(x) = x^3 - x - 2 on [1, 2]\")\nprint(f\"{'method':<12}{'iters':>7}{'root':>12}\")\nfor name, iters, root in results:\n    print(f\"{name:<12}{iters:>7}{root:>12.6f}\")\nscan, bis, new = (r[1] for r in results)\nprint(f\"newton wins: {new} steps vs {bis} for bisection and {scan} for the scan\")\n",
    expectedOutput: "f(1) = -2, f(2) = 4  -> the root is bracketed\nThree ways to find the root of f(x) = x^3 - x - 2 on [1, 2]\nmethod        iters        root\ngrid scan       522    1.521500\nbisection        20    1.521380\nnewton            5    1.521380\nnewton wins: 5 steps vs 20 for bisection and 522 for the scan",
    concepts: ["root finding", "bisection", "Newton's method", "tolerance", "iteration counting"],
  },
};
