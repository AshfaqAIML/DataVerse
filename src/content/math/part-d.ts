/**
 * PART D — CALCULUS: The Mathematics of Change
 *
 * Eleven lessons, from story lines and rates through limits, derivatives,
 * partials and gradients, integrals and optimization, to the descent that
 * trains every model. The part where "how fast?" and "how much in total?"
 * become one honest toolbox.
 *
 * Authoring rules (mirrored in scripts/verify-math-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: pinned chains + the part spine, nothing invented.
 */
import type { MathPart } from "@/lib/mathcourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const partD: MathPart = {
  letter: "D",
  title: "Calculus: The Mathematics of Change",
  tagline: "Rates, areas, and the descent that trains every model",
  description:
    "Calculus is just two honest questions asked with one set of tools: how fast is something changing right now, " +
    "and how much has piled up in total? This part starts with story lines you already know how to read, builds the " +
    "slope machine one honest limit at a time, widens it to functions of several dials, and ends where machine " +
    "learning lives: walking downhill on a loss surface by following the gradient, one learning-rate-sized step at a time.",
  outcomes: [
    "Read any curve as a story and compute honest rates of change between snapshots — and at a single instant",
    "Repair 0/0 traps with limits, and recognize the three ways a story breaks (hole, jump, blow-up)",
    "Differentiate with the power, sum, constant-multiple and chain rules — and know why each one is true",
    "Read gradients as uphill arrows, and integrals as totals accumulated from rates",
    "Explain, implement and tune gradient descent — the loop that actually trains models",
  ],
  lessons: [
    // =========================================================================
    // d-01 — FUNCTIONS AND CHANGE
    // =========================================================================
    {
      slug: "d-01",
      title: "Functions and Change: Story Lines and Rates",
      minutes: 35,
      summary:
        "Functions as story lines — temperature over a day, vans leaving a depot — and the average rate of change: the honest slope between two snapshots, and the interesting details it hides.",
      objectives: [
        "Read any function as a story: one direction for the input knob (usually time), the other for what happens",
        "Compute the average rate of change between two snapshots: change in output ÷ change in input",
        "Interpret the sign and size of a rate in real units — degrees per hour, kilometres per hour",
        "Explain why an average over a long interval can hide everything interesting that happened inside it",
      ],
      prerequisites: ["b-09"],

      analogy: {
        scene:
          "You are watching a courier's van crawl across a delivery app's map while you wait for your parcel. The little dot tells you where the van is each second; the arrival estimate at the top keeps rewriting itself. Your flatmate glances over and asks how far along the delivery is — and you realise the honest answer is a story, not a number: the van sat in a jam for ten minutes, then flew down the ring road, then waited five more outside a depot. One dot on a map, told properly, is a whole afternoon of drama.",
        bridge:
          "A function is that dot's story written down — one direction for the input (the time of day) and one for the output (where the van is, how warm the day is, how busy the server is). This lesson learns to read the story line, and to ask the first honest question about it: how fast is it changing?",
      },

      intuition: [
        "Think of a day's temperature as a story told in order: cool at dawn, climbing through the morning, peaking after lunch, easing off into the evening. Draw the story as a line — morning on the left, evening on the right, warmer higher up — and you can read the whole day at a glance without a single number. A line that rises slowly tells of gentle warming; a line that climbs steeply tells of a morning that heated up fast; a flat stretch tells of a pause; a falling stretch tells of the cool-down. The shape of the line is the story.",
        "How fast is the story moving? The honest first answer compares two moments. Take the reading at breakfast and the reading at lunch: the difference between them, spread over the hours that passed, gives a per-hour number. This particular morning warmed by about one and a third degrees an hour — a number you could also read as the steepness of the straight line you would draw between the two snapshots on the story line. Steeper line, faster story. That comparison — how much the reading changed, divided by how much time passed — is the single move this whole lesson practises.",
        "But an average over a long stretch can lie by omission. A driver who covers 240 kilometres in three hours has an average of eighty per hour — and that single number is fully consistent with a trip that included a dead stop in roadworks and a stretch of 130 on an empty motorway. The average is not wrong; it is a summary, and summaries throw away the middle. If you want the story of the jam or the ticket, you have to look at shorter and shorter stretches — which is exactly where this part of the course is heading.",
      ],

      terminology: [
        {
          term: "Function",
          symbol: "f(x)",
          plain: "A machine that takes an input and gives exactly one output — here, a story line.",
          formal: "A rule assigning to each input x exactly one output f(x).",
        },
        {
          term: "Input and output",
          plain: "The knob you turn (time of day) and the reading you get (temperature).",
          formal: "The independent variable x and the dependent variable f(x).",
        },
        {
          term: "Graph",
          plain: "The story line drawn as a picture: inputs along the horizontal, outputs up the vertical.",
          formal: "The set of points (x, f(x)) drawn in the plane.",
        },
        {
          term: "Average rate of change",
          symbol: "Δf ÷ Δx",
          plain: "How fast the output changed per unit of input, measured between two snapshots.",
          formal: "Over the interval [a, b]: (f(b) − f(a)) ÷ (b − a).",
        },
        {
          term: "Slope",
          plain: "Steepness of a straight line: rise ÷ run.",
          formal: "Between two points, the rise Δy divided by the run Δx.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 4,
            yMin: 0,
            yMax: 200,
            curves: [
              { expr: "50*x", label: "Van A: steady 50 km/h", color: "#7c3aed" },
              { expr: "10*x**2", label: "Van B: gentle start, heavy foot later", color: "#0ea5e9" },
            ],
            points: [
              { x: 4, y: 200, label: "A after 4 h: 200 km" },
              { x: 4, y: 160, label: "B after 4 h: 160 km" },
            ],
            caption:
              "Two vans leave the depot together. Van A's story line is straight — same distance every hour. Van B's line bends: slow at first, faster later. The steepness at each stretch is the story.",
          },
        },
        {
          kind: "lab",
          lab: "sequence-terms",
          title: "A story sampled at regular beats: daily totals as a sequence",
        },
      ],

      derivation: {
        title: "The average rate of change, built from two snapshots",
        intro:
          "Everything in this part of the course grows out of one honest question — how fast? — asked first about two snapshots, and later about a single instant. Here is the two-snapshot version, built slowly and finished with real numbers.",
        steps: [
          {
            do: "Pick the two moments: the reading at input a, and the reading at a later input b.",
            math: "snapshots:  f(a) at input a,   f(b) at input b",
            why: "A snapshot is the story's value at one moment — nothing more mysterious than that.",
          },
          {
            do: "Measure how much the story changed between them — the rise.",
            math: "rise  =  f(b) − f(a)",
            why: "Later reading minus earlier reading: positive means the story went up.",
          },
          {
            do: "Measure how much input passed in between — the run.",
            math: "run  =  b − a",
          },
          {
            do: "Steepness is rise per unit of run — divide one by the other.",
            math: "average rate over [a, b]  =  (f(b) − f(a)) ÷ (b − a)",
            why: "Per-unit matters: 8 degrees over 6 hours is nothing like 8 degrees over 20 minutes.",
          },
          {
            do: "Walk it with a real morning: 8°C at 6 a.m., 16°C at noon.",
            math: "(16 − 8) ÷ (12 − 6)  =  8 ÷ 6  ≈  1.33 °C per hour",
          },
          {
            do: "Sanity-check the units: degrees per hour — a speed, but for warming.",
            math: "8°C ÷ 6 h  ≈  1.33 °C/h",
            why: "A rate without units is a rumour; attach °C per hour and it becomes a measurement.",
          },
        ],
        result:
          "Average rate of change over [a, b]  =  (f(b) − f(a)) ÷ (b − a): the steepness of the straight line joining the two snapshots — an honest summary that hides the middle.",
      },

      examples: [
        {
          title: "Example 1 — The morning warm-up and the afternoon fade",
          problem:
            "A city's temperature one clear day: 8°C at 6 a.m., 16°C at noon, 14°C at 6 p.m. What was the average rate of change (a) over the morning, 6 a.m. to noon, and (b) over the afternoon, noon to 6 p.m.? What does the sign of each answer tell you?",
          steps: [
            { do: "Morning snapshots: 8°C at hour 6, 16°C at hour 12.", math: "rise = 16 − 8 = 8°C;   run = 12 − 6 = 6 h" },
            { do: "Divide rise by run.", math: "8 ÷ 6 ≈ +1.33 °C per hour" },
            { do: "Afternoon snapshots: 16°C at hour 12, 14°C at hour 18.", math: "rise = 14 − 16 = −2°C;   run = 18 − 12 = 6 h" },
            { do: "Divide again — and keep the minus sign.", math: "−2 ÷ 6 ≈ −0.33 °C per hour" },
          ],
          answer:
            "Morning ≈ +1.33 °C/h (warming); afternoon ≈ −0.33 °C/h (cooling). The minus sign is the direction the story moved, not an error to be deleted.",
          check: {
            code: "snapshots = [(6, 8), (12, 16), (18, 14)]\nfor (a, fa), (b, fb) in zip(snapshots, snapshots[1:]):\n    rate = (fb - fa) / (b - a)\n    print(f'{a}:00 to {b}:00 : {rate:+.2f} degrees per hour')",
            output: "6:00 to 12:00 : +1.33 degrees per hour\n12:00 to 18:00 : -0.33 degrees per hour",
            note: "The sign carries the story: warming in the morning, cooling after noon.",
          },
        },
        {
          title: "Example 2 — Two vans, one road",
          problem:
            "Two delivery vans leave the same depot at 9 a.m. Van A holds a steady 50 km/h all morning. Van B's driver starts gently and accelerates: its distance from the depot after t hours is 10t² km. (a) Each van's average speed over the first 2 hours? (b) Over hours 2 to 4? (c) Which van is ahead at 4 hours, and when do their distance stories cross?",
          steps: [
            { do: "First window, [0, 2]: A's story is steady by definition.", math: "A: 50 km/h;   B: (10×2² − 0) ÷ 2 = 40 ÷ 2 = 20 km/h" },
            { do: "Second window, [2, 4]: A unchanged; B's window average jumps.", math: "A: 50 km/h;   B: (10×4² − 10×2²) ÷ 2 = 120 ÷ 2 = 60 km/h" },
            { do: "Position at 4 h: A's straight story wins on total distance.", math: "A: 200 km;   B: 160 km — A leads by 40 km" },
            { do: "Crossing: set the stories equal and solve.", math: "50t = 10t²  →  10t(5 − t) = 0  →  t = 5 h (both at 250 km)" },
          ],
          answer:
            "Over [0, 2]: A 50 km/h, B 20 km/h. Over [2, 4]: A still 50, B 60 — the bending story now wins on averages even though A still leads on total distance. The stories cross at t = 5 h, 250 km out.",
          check: {
            code: "A = lambda t: 50 * t\nB = lambda t: 10 * t ** 2\nfor a, b in ((0, 2), (2, 4)):\n    print(f'[{a},{b}] h: A avg {(A(b) - A(a)) / (b - a):5.1f} km/h, B avg {(B(b) - B(a)) / (b - a):5.1f} km/h')\nprint('at 4 h: A', A(4), 'km, B', B(4), 'km')\nprint('cross at t = 5 h, both at', A(5), 'km')",
            output: "[0,2] h: A avg  50.0 km/h, B avg  20.0 km/h\n[2,4] h: A avg  50.0 km/h, B avg  60.0 km/h\nat 4 h: A 200 km, B 160 km\ncross at t = 5 h, both at 250 km",
          },
        },
      ],

      programming: {
        intro:
          "The average rate of change is three lines of arithmetic, which makes it a perfect first program: sample a story at regular intervals, compute each window's rate, and read the whole morning in one table. Van B's distances come straight from the example above; the pattern to notice is how the per-window averages grow.",
        code: "def distance(t):\n    return 10 * t ** 2\n\nprint('hours     km at start   km at end   average speed')\nfor a in range(5):\n    b = a + 1\n    print(f'[{a}, {b}]        {distance(a):>6}        {distance(b):>6}        {(distance(b) - distance(a)) / (b - a):>5.1f} km/h')",
        output: "hours     km at start   km at end   average speed\n[0, 1]             0            10         10.0 km/h\n[1, 2]            10            40         30.0 km/h\n[2, 3]            40            90         50.0 km/h\n[3, 4]            90           160         70.0 km/h\n[4, 5]           160           250         90.0 km/h",
        explanation: [
          "Each row is one honest window: snapshot at the start, snapshot at the end, rise over run.",
          "The averages climb 10, 30, 50, 70, 90 — for a squared story, every same-sized window adds a bigger jump than the one before.",
          "No single row tells you the speed at any one instant — that is the work of lesson d-04, and these averages are the ladder it will climb.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every training run produces a story line: the loss curve, one point per epoch, falling as the model learns. Practitioners read it exactly the way you read the temperature story — by the average rate of change between checkpoints. 'The loss dropped 0.42 over the last ten epochs' is (f(b) − f(a)) ÷ (b − a) with units attached, and early stopping is the decision that a small enough average improvement no longer justifies the compute. The same reading prices features: average sign-ups per euro across two budget periods is a rate of change, and it is the first cut of every uplift analysis.",
          "Monitoring uses the identical tool on the model's health. When real-world data drifts away from the training set, dashboards alert on the average rate of drift of an error metric — two snapshots, rise over run, units per week. In every case the mathematics is the same three lines of Python you just wrote: a story, two snapshots, a division. The whole of calculus is what happens when you start demanding finer and finer snapshots.",
        ],
        usedBy: ["loss curves and early stopping", "A/B test uplift (before vs after rates)", "data-drift monitoring", "linear regression's slope estimate"],
      },

      exercises: [
        {
          id: "d-01-e1",
          tier: "beginner",
          title: "Reading a cold morning",
          prompt:
            "A hiker notes the temperature on a mountain trail: −2°C at 5 a.m., 7°C at 11 a.m., and 10°C at 2 p.m. (a) Compute the average rate of change from 5 a.m. to 11 a.m., in °C per hour. (b) Compute it from 11 a.m. to 2 p.m. (c) Which stretch of the morning warmed faster, and what would a negative answer have meant?",
          hint: "Average rate = (later reading − earlier reading) ÷ hours passed. Keep the sign; keep the units.",
          solution: {
            approach:
              "For each stretch, take the two snapshots, subtract the readings to get the rise, divide by the hours passed, and keep the units attached to the answer.",
            steps: [
              { do: "Morning stretch: readings −2 and 7, six hours apart.", math: "rise = 7 − (−2) = 9°C;   run = 11 − 5 = 6 h" },
              { do: "Divide.", math: "9 ÷ 6 = +1.5 °C per hour" },
              { do: "Midday stretch: readings 7 and 10, three hours apart.", math: "rise = 10 − 7 = 3°C;   run = 14 − 11 = 3 h" },
              { do: "Divide.", math: "3 ÷ 3 = +1.0 °C per hour" },
            ],
            answer:
              "The early morning warmed faster: +1.5 °C/h versus +1.0 °C/h. A negative answer would have meant the story was falling — cooling as the hours passed.",
            check: {
              code: "snapshots = [(5, -2), (11, 7), (14, 10)]\nfor (a, fa), (b, fb) in zip(snapshots, snapshots[1:]):\n    print(f'{a}h to {b}h: {(fb - fa) / (b - a):+.2f} C per hour')",
              output: "5h to 11h: +1.50 C per hour\n11h to 14h: +1.00 C per hour",
            },
          },
        },
        {
          id: "d-01-e2",
          tier: "intermediate",
          title: "The average that hides a crisis",
          prompt:
            "A server's response time (in ms) in the hours after a deploy is modelled by f(t) = 200 + 30t − 5t² for 0 ≤ t ≤ 6, with t in hours since launch. (a) Compute the average rate of change over [0, 6]. (b) Compute it over [0, 3] and over [3, 6]. (c) The all-clear was given because the six-hour average was 0 ms per hour — explain in plain words why that summary was a mistake.",
          hint: "Compute f at t = 0, 3, 6 first: the middle snapshot tells the story the two endpoints hide.",
          solution: {
            approach:
              "Evaluate the formula at the three checkpoints, then form three rise-over-run ratios: the six-hour one, and the two three-hour halves that sit inside it. Compare what each summary claims against what the middle value shows.",
            steps: [
              { do: "Checkpoint values.", math: "f(0) = 200 ms,   f(3) = 245 ms,   f(6) = 200 ms" },
              { do: "Six-hour average: endpoints agree, so the average is zero.", math: "(200 − 200) ÷ 6 = 0 ms per hour" },
              { do: "First half: the story climbs.", math: "(245 − 200) ÷ 3 ≈ +15 ms per hour" },
              { do: "Second half: the story falls back.", math: "(200 − 245) ÷ 3 ≈ −15 ms per hour" },
              { do: "The rise and the fall cancel exactly — a 45 ms spike vanishes from the summary.", math: "+15 × 3 h then −15 × 3 h  →  net 0 over 6 h" },
            ],
            answer:
              "The six-hour average is 0 ms/h only because a 45 ms rise and a 45 ms fall cancelled. Response times were 22.5% worse mid-window; the all-clear hid the peak entirely. Averages over long windows can cancel a crisis.",
            check: {
              code: "def f(t):\n    return 200 + 30 * t - 5 * t ** 2\n\nfor a, b in ((0, 6), (0, 3), (3, 6)):\n    print(f'[{a},{b}] avg {(f(b) - f(a)) / (b - a):+6.1f} ms/h   (f({a})={f(a)}, f({b})={f(b)})')",
              output: "[0,6] avg   +0.0 ms/h   (f(0)=200, f(6)=200)\n[0,3] avg  +15.0 ms/h   (f(0)=200, f(3)=245)\n[3,6] avg  -15.0 ms/h   (f(3)=245, f(6)=200)",
            },
          },
        },
        {
          id: "d-01-e3",
          tier: "advanced",
          title: "Catching the steady van",
          prompt:
            "Van A holds 50 km/h; van B's distance after t hours is 10t² km; both start together at the depot. (a) Show that B's average speed over the window [2, T] works out to 10(T + 2) km/h, and find the T > 2 where it equals 50. (b) Find when the two vans are level in distance by solving 50t = 10t². (c) Show that B's average speed over [0, T] reaches 50 km/h exactly at the level-crossing time.",
          hint: "Average over [2, T] is (10T² − 40) ÷ (T − 2); factor the top as 10(T − 2)(T + 2) before dividing.",
          solution: {
            approach:
              "Write the average-speed formula over a general window, simplify by factoring the numerator so the division is honest, solve the resulting equation, then interpret the two special times in the story of the two vans.",
            steps: [
              { do: "Average over [2, T]: substitute into rise over run.", math: "(10T² − 40) ÷ (T − 2)" },
              { do: "Factor the top and cancel for T ≠ 2.", math: "10(T − 2)(T + 2) ÷ (T − 2) = 10(T + 2) km/h" },
              { do: "Set it equal to 50 and solve.", math: "10(T + 2) = 50   →   T = 3 h" },
              { do: "Level in distance: solve the stories equal.", math: "50t = 10t²  →  t(5 − t) = 0  →  t = 5 h, both at 250 km" },
              { do: "B's average over [0, T] and the crossing time.", math: "10T² ÷ T = 10T km/h, which equals 50 exactly at T = 5" },
            ],
            answer:
              "B matches A's 50 km/h over the window [2, 3] exactly. The vans sit level at t = 5 h, 250 km out — and that is precisely when B's whole-journey average first reaches 50 km/h. After that, the squared story's averages keep growing while A's never change.",
            check: {
              code: "A = lambda t: 50 * t\nB = lambda t: 10 * t ** 2\nprint('B avg over [2, 3]:', (B(3) - B(2)) / 1, 'km/h')\nprint('positions at t=5: A', A(5), 'km, B', B(5), 'km')\nprint('B avg over [0, 5]:', B(5) / 5, 'km/h')",
              output: "B avg over [2, 3]: 50.0 km/h\npositions at t=5: A 250 km, B 250 km\nB avg over [0, 5]: 50.0 km/h",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-01-q1",
          prompt: "Between 9 a.m. and 1 p.m. the temperature rises from 12°C to 18°C. The average rate of change is:",
          options: ["6 °C per hour", "1.5 °C per hour", "0.75 °C per hour", "−1.5 °C per hour"],
          correctIndex: 1,
          explanation:
            "Rise 18 − 12 = 6°C over run 13 − 9 = 4 hours: 6 ÷ 4 = 1.5 °C/h. Answering 6 forgets to divide by the time passed; answering 0.75 divides by 8 hours, the wrong run.",
        },
        {
          id: "d-01-q2",
          prompt: "A car covers 240 km in 3 hours. Which statement is the ONLY one the average of 80 km/h guarantees?",
          options: [
            "The car was moving at exactly 80 km/h most of the time",
            "The total distance covered was 240 km",
            "The car never stopped",
            "The car's fastest moment was 80 km/h",
          ],
          correctIndex: 1,
          explanation:
            "An average is a summary of the endpoints: total rise ÷ total run. It constrains nothing about the middle — the same 80 average is consistent with a dead stop in roadworks and a 130 km/h stretch on the motorway.",
        },
        {
          id: "d-01-q3",
          prompt: "For f(x) = x², the average rate of change over [2, 4] is:",
          options: ["4", "6", "12", "10"],
          correctIndex: 1,
          explanation:
            "(f(4) − f(2)) ÷ (4 − 2) = (16 − 4) ÷ 2 = 6. Answering 12 divides by 1 instead of by the run 2; answering 4 takes half of 8, the rise, and forgets the run entirely.",
        },
      ],

      misconceptions: [
        {
          myth: "The average rate of change describes a typical moment inside the interval.",
          why: "The word average sounds like 'typical', as in average height or average income.",
          reality:
            "It is the slope of the straight line joining the two endpoints — a summary of the ends. The middle can be wildly different, as the 0 ms/h all-clear that hid a 45 ms spike showed.",
        },
        {
          myth: "A negative rate means the quantity itself is negative.",
          why: "Minus signs read as 'below zero' through most of arithmetic.",
          reality:
            "It means the story is falling: output decreasing as input grows. The afternoon temperature was a healthy +14°C while its rate of change was −0.33 °C/h.",
        },
        {
          myth: "A steeper-looking graph always means a faster rate.",
          why: "Steepness on a page feels like a physical fact.",
          reality:
            "Steepness on paper depends on how the two directions were squashed. The honest comparison is rise ÷ run in real units, not pixels — check the scales before judging any picture.",
        },
      ],

      takeaways: [
        "A function is a story line: inputs along one direction, outputs along the other, and the shape tells the story.",
        "Average rate of change = (f(b) − f(a)) ÷ (b − a): the slope of the straight line joining two snapshots.",
        "Averages summarize the endpoints and can hide the entire middle — the traffic jam, the speeding ticket, the latency spike.",
        "Units make rates honest: degrees per hour, kilometres per hour, milliseconds per hour.",
      ],
    },

    // =========================================================================
    // d-02 — LIMITS
    // =========================================================================
    {
      slug: "d-02",
      title: "Limits: Close Enough Is a Real Answer",
      minutes: 35,
      summary:
        "Limits: the art of trusting where values are heading — the 0/0 trap, one-sided approach, and the shrinking-gap tables that turn close enough into a real answer.",
      objectives: [
        "Read a table of values approaching a point and name the number they are heading toward",
        "Recognize the 0/0 trap and repair it by factoring and cancelling",
        "Distinguish the limit at a point from the value at the point — a hole changes nothing",
        "Compute one-sided limits from the left and right, and say when they disagree",
      ],
      prerequisites: ["d-01"],

      analogy: {
        scene:
          "You are flipping through photos a friend sent from her run: a hundred metres from the café in the first, fifty in the second, ten in the third, then one boot toe from the door. No photo shows her inside — the battery died — but you know precisely where the next photo would have landed. You would bet money on the exact spot, and you would be right, without ever seeing the final frame.",
        bridge:
          "A limit is that knowledge: the number the outputs are heading toward as the inputs close in on a target — even when the formula itself dies at the exact point. The missing last photo is not a problem; the destination is not in doubt.",
      },

      intuition: [
        "Some formulas break at one awkward input. Take the one that divides 'input squared minus four' by 'input minus two': it produces a perfectly sensible number for every input except exactly 2, where the top and the bottom both land on zero — and zero divided by zero has no agreed value anywhere in arithmetic. But broken is not the same as meaningless. Feed the formula inputs near 2 — 1.9, 1.99, 1.999, then 2.001, 2.01 — and watch its outputs: 3.9, 3.99, 3.999, then 4.001, 4.01. The outputs are marching somewhere very specific. They march there from both sides, in lockstep.",
        "That marching is what a limit names. The limit is the destination the outputs converge to as the inputs close in on the target — a number you can read off to as many decimal places as you have patience for, without ever needing the formula to work at the target itself. It is the friend-at-the-door knowledge: the final photo is missing, the destination is not in doubt. And you can demand as much evidence as you like — inputs within a thousandth, a millionth — and the outputs keep confirming the same destination.",
        "Why settle for a destination instead of demanding the value? Because in this course the destination is exactly what we need. The next lessons build the steepness of a story at a single instant out of averages over shrinking gaps — and those averages are formulas that die when the gap hits zero, in the same 0-over-0 way. The whole machinery of change rests on knowing where things head as a gap shrinks, not on what happens at the impossible final step.",
      ],

      terminology: [
        {
          term: "Limit",
          symbol: "lim x→a f(x)",
          plain: "The number the outputs are heading toward as the inputs close in on a.",
          formal: "L is the limit of f(x) as x → a if outputs stay as close to L as demanded once inputs are close enough to a (without equaling a).",
        },
        {
          term: "One-sided limit",
          symbol: "lim x→a⁻, lim x→a⁺",
          plain: "The destination when approaching from one side only — below or above the target.",
          formal: "The limit taken over inputs approaching a from below (left) or from above (right).",
        },
        {
          term: "Indeterminate form",
          symbol: "0/0",
          plain: "The broken-machine flag: top and bottom both heading to zero — could hide any answer.",
          formal: "A quotient whose numerator and denominator both approach 0; the limit, if any, must be found by rewriting.",
        },
        {
          term: "Removable hole",
          plain: "A single missing point on an otherwise intact path.",
          formal: "f is undefined at a while lim x→a f(x) exists.",
        },
        {
          term: "Factoring",
          plain: "Rewriting a top as a product so a shared factor can cancel.",
          formal: "Writing an expression as a product of factors, e.g. x² − 4 = (x − 2)(x + 2).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "tangent",
          title: "Shrink the gap: secant slopes settling down",
        },
        {
          kind: "graph",
          spec: {
            xMin: 1,
            xMax: 3,
            yMin: 2,
            yMax: 6,
            curves: [{ expr: "(x**2 - 4)/(x - 2)", label: "y = (x² − 4)/(x − 2)", color: "#7c3aed" }],
            points: [{ x: 2, y: 4, label: "the hole at (2, 4)" }],
            caption:
              "The path y = (x² − 4)/(x − 2) is the straight line y = x + 2 with one point missing at x = 2. From the left the values run 3.9, 3.99, 3.999…; from the right 4.1, 4.01, 4.001… — both sides head for the hole's height: 4.",
          },
        },
      ],

      derivation: {
        title: "Patching the 0/0 trap: lim x→2 (x² − 4)/(x − 2) = 4, every step",
        intro:
          "The whole skill of this lesson is repairing a broken formula honestly. Here is the classic repair, one legal move at a time, finishing with evidence from both sides of the target.",
        steps: [
          {
            do: "Try the naive move first: plug in x = 2 and see what happens.",
            math: "(2² − 4) ÷ (2 − 2)  =  0 ÷ 0  — undefined",
            why: "Zero over zero is not a number; the formula genuinely dies at the exact point.",
          },
          {
            do: "Notice the top is a difference of squares and factor it.",
            math: "x² − 4  =  (x − 2)(x + 2)",
            why: "a² − b² = (a − b)(a + b) with a = x and b = 2.",
          },
          {
            do: "For every x other than 2, the shared factor cancels.",
            math: "(x − 2)(x + 2) ÷ (x − 2)  =  x + 2    for x ≠ 2",
            why: "Cancelling divides top and bottom by the same nonzero factor — legal whenever x ≠ 2, which is exactly the territory 'approaching 2' lives in.",
          },
          {
            do: "So near 2 the path is the straight line y = x + 2, with the single point at 2 missing.",
            math: "g(x) = x + 2    for all x ≠ 2",
          },
          {
            do: "Now shrink: as x heads to 2, the value x + 2 heads to 4.",
            math: "lim x→2 g(x)  =  4",
          },
          {
            do: "Collect evidence from both sides.",
            math: "1.999 → 3.999;   1.99 → 3.99;   2.001 → 4.001;   2.01 → 4.01",
            why: "Two one-sided marches that agree are what make the destination real.",
          },
        ],
        result:
          "lim x→2 (x² − 4)/(x − 2) = 4 — the formula dies at x = 2, but the destination of nearby values exists and equals 4: close enough is a real answer.",
      },

      examples: [
        {
          title: "Example 1 — The evidence table",
          problem:
            "For g(x) = (x² − 4)/(x − 2), compute g at 1.9, 1.99 and 1.999, then at 2.001, 2.01 and 2.1. What number is g heading toward, and which side undershoots it?",
          steps: [
            { do: "Approach from the left, inputs below 2.", math: "g(1.9) = 3.9,   g(1.99) = 3.99,   g(1.999) = 3.999" },
            { do: "Approach from the right, inputs above 2.", math: "g(2.001) = 4.001,   g(2.01) = 4.01,   g(2.1) = 4.1" },
            { do: "Both marches close in on the same number, three decimals and counting.", math: "3.999 → 4 ← 4.001" },
          ],
          answer:
            "The values head for 4. The left side undershoots (3.9, 3.99, 3.999 — always just below) and the right side overshoots (4.1, 4.01, 4.001 — always just above); the gap around 4 halves with every decimal of effort.",
          check: {
            code: "def g(x):\n    return (x ** 2 - 4) / (x - 2)\n\nfor x in (1.9, 1.99, 1.999, 2.001, 2.01, 2.1):\n    print(f'x = {x:7.3f}   g(x) = {g(x):.6f}')",
            output: "x =   1.900   g(x) = 3.900000\nx =   1.990   g(x) = 3.990000\nx =   1.999   g(x) = 3.999000\nx =   2.001   g(x) = 4.001000\nx =   2.010   g(x) = 4.010000\nx =   2.100   g(x) = 4.100000",
            note: "Six decimals per row: the march on 4 is visible from both sides.",
          },
        },
        {
          title: "Example 2 — A famous trap you can see but not yet prove",
          problem:
            "The ratio sin(x)/x (with x in radians) is the most famous 0/0 in mathematics — at x = 0 both top and bottom are zero. Compute it at 0.5, 0.1, 0.01 and 0.001 and name the destination.",
          steps: [
            { do: "Probe with a coarse input.", math: "sin(0.5) ÷ 0.5 ≈ 0.958851" },
            { do: "Tighter.", math: "sin(0.1) ÷ 0.1 ≈ 0.998334" },
            { do: "Tighter still.", math: "sin(0.01) ÷ 0.01 ≈ 0.999983" },
            { do: "As tight as patience allows.", math: "sin(0.001) ÷ 0.001 ≈ 0.9999998" },
          ],
          answer:
            "The ratio heads for 1: lim x→0 sin(x)/x = 1. Keep this number in your pocket — it is the steepness of the sine story at the origin, and it powers the derivative rules in lesson d-05.",
          check: {
            code: "import math\n\nfor x in (0.5, 0.1, 0.01, 0.001):\n    print(f'x = {x:6.3f}   sin(x)/x = {math.sin(x) / x:.6f}')",
            output: "x =  0.500   sin(x)/x = 0.958851\nx =  0.100   sin(x)/x = 0.998334\nx =  0.010   sin(x)/x = 0.999983\nx =  0.001   sin(x)/x = 1.000000",
          },
        },
      ],

      programming: {
        intro:
          "Numerical evidence for limits is a loop and a print statement: feed the formula inputs that close in on the target from both sides, and watch the outputs settle. The second table below is the one the next lesson stands on — average steepnesses over a shrinking gap h, closing in on the steepness at one exact point.",
        code: "def g(x):\n    return (x ** 2 - 4) / (x - 2)\n\nprint('g(x) closing in on x = 2 from both sides:')\nfor x in (1.9, 1.99, 1.999, 2.001, 2.01, 2.1):\n    print(f'  x = {x:7.3f}   g(x) = {g(x):.6f}')\n\ndef f(x):\n    return x ** 2\n\nprint('steepness of x**2 at x = 3, gap h shrinking:')\nfor h in (0.1, 0.01, 0.001, 0.0001):\n    print(f'  h = {h:8.4f}   average steepness = {(f(3 + h) - f(3)) / h:.6f}')",
        output: "g(x) closing in on x = 2 from both sides:\n  x =   1.900   g(x) = 3.900000\n  x =   1.990   g(x) = 3.990000\n  x =   1.999   g(x) = 3.999000\n  x =   2.001   g(x) = 4.001000\n  x =   2.010   g(x) = 4.010000\n  x =   2.100   g(x) = 4.100000\nsteepness of x**2 at x = 3, gap h shrinking:\n  h =   0.1000   average steepness = 6.100000\n  h =   0.0100   average steepness = 6.010000\n  h =   0.0010   average steepness = 6.001000\n  h =   0.0001   average steepness = 6.000100",
        explanation: [
          "The first table shows the 0/0 repair from both sides: outputs close in on 4 from below (left approach) and from above (right approach).",
          "The second table is this lesson's gift to d-04: average steepnesses 6.1, 6.01, 6.001, 6.0001 over gaps that shrink — the destination 6 is the steepness at the single point x = 3.",
          "Six decimals of agreement is how practitioners trust a destination even before any formal proof is in hand.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The derivative itself — the engine of all model training — is defined as a limit, so every time a network learns, this lesson's idea is doing the lifting: the steepness at a single instant is defined as the destination of steepnesses over shrinking gaps. There is no other definition to fall back on. The gap never actually reaches zero; the destination is the answer.",
          "Convergence claims in machine learning are limit statements too. 'Stochastic gradient descent converges as the learning rate schedule anneals' means: run the process longer and the iterates head somewhere — a destination claimed about a sequence of training states, read exactly like the tables in this lesson. And gradient checking, the debugging ritual of deep learning frameworks, compares an analytic steepness against a numerical one computed over a tiny gap, trusting agreement to six decimals — the practitioner's version of 3.999 → 4 ← 4.001.",
        ],
        usedBy: ["the derivative definition (all of training)", "gradient checking", "convergence analysis of SGD", "learning-rate annealing schedules"],
      },

      exercises: [
        {
          id: "d-02-e1",
          tier: "beginner",
          title: "Another trap, same repair",
          prompt:
            "Let h(x) = (x² − 9)/(x − 3). (a) Show that x = 3 makes the formula 0/0. (b) Factor the top and cancel to find the hidden straight line. (c) State lim x→3 h(x), and back it with the values of h at 2.9, 2.99 and 3.1.",
          hint: "x² − 9 is a difference of squares: (x − 3)(x + 3).",
          solution: {
            approach:
              "Run the repair ritual: confirm the 0/0 at the target, factor the top, cancel the shared factor for every input away from the target, then read off the hidden line's height at the target.",
            steps: [
              { do: "Plug in x = 3: top and bottom both die.", math: "(3² − 9) ÷ (3 − 3) = 0 ÷ 0 — undefined" },
              { do: "Factor the top as a difference of squares.", math: "x² − 9 = (x − 3)(x + 3)" },
              { do: "Cancel for every x ≠ 3.", math: "h(x) = x + 3    for x ≠ 3" },
              { do: "Read the destination.", math: "lim x→3 h(x) = 3 + 3 = 6" },
              { do: "Evidence: both sides of the target.", math: "h(2.9) = 5.9,   h(2.99) = 5.99,   h(3.1) = 6.1" },
            ],
            answer: "A hole at x = 3 hiding the line y = x + 3; the limit is 6, confirmed from below (5.9, 5.99) and above (6.1).",
            check: {
              code: "def h(x):\n    return (x ** 2 - 9) / (x - 3)\n\nfor x in (2.9, 2.99, 3.001, 3.1):\n    print(f'x = {x:7.3f}   h(x) = {h(x):.6f}')",
              output: "x =   2.900   h(x) = 5.900000\nx =   2.990   h(x) = 5.990000\nx =   3.001   h(x) = 6.001000\nx =   3.100   h(x) = 6.100000",
            },
          },
        },
        {
          id: "d-02-e2",
          tier: "intermediate",
          title: "The ratio the whole course leans on",
          prompt:
            "The ratio sin(x)/x (x in radians) is the most famous 0/0 in mathematics. (a) Explain why plugging in x = 0 fails. (b) Build the evidence table at x = 0.5, 0.1, 0.01, 0.001. (c) State the limit to three decimals and name the lesson that will need it.",
          hint: "Your calculator is in radians here: sin of a small radian angle is almost equal to the angle itself.",
          solution: {
            approach:
              "Confirm the 0/0 at the target, then let the numbers speak: probe the ratio at inputs shrinking toward zero and read the destination off the table. No factoring will help here — this one is pure evidence.",
            steps: [
              { do: "At x = 0 both top and bottom are zero.", math: "sin(0) ÷ 0 = 0 ÷ 0 — undefined" },
              { do: "Probe from the positive side.", math: "0.5 → 0.958851,   0.1 → 0.998334" },
              { do: "Tighter probes.", math: "0.01 → 0.999983,   0.001 → 0.9999998" },
              { do: "Destination, to three decimals.", math: "lim x→0 sin(x)/x = 1.000" },
            ],
            answer:
              "The limit is 1: near the origin, a radian angle and its sine agree to leading order. Lesson d-05 uses exactly this fact to state that the slope of the sine story is the cosine story.",
            check: {
              code: "import math\n\nfor x in (0.5, 0.1, 0.01, 0.001):\n    print(f'x = {x:6.3f}   sin(x)/x = {math.sin(x) / x:.6f}')",
              output: "x =  0.500   sin(x)/x = 0.958851\nx =  0.100   sin(x)/x = 0.998334\nx =  0.010   sin(x)/x = 0.999983\nx =  0.001   sin(x)/x = 1.000000",
            },
          },
        },
        {
          id: "d-02-e3",
          tier: "advanced",
          title: "A shrinking-gap quotient you will meet again",
          prompt:
            "Compute lim h→0 ((2 + h)³ − 8) ÷ h. (a) Explain the 0/0 trap at h = 0. (b) Expand (2 + h)³ = 8 + 12h + 6h² + h³, subtract 8, and cancel the h. (c) State the limit, then identify which function at which point this quotient measures the steepness of — and check your guess against the power rule preview 3 × 2².",
          hint: "After cancelling h, every surviving term still carrying an h dies as h → 0.",
          solution: {
            approach:
              "Expand the cube so the subtraction can be done term by term, cancel the shared factor h, then let the leftover h-carrying terms vanish. Finish by recognizing the quotient as a steepness measurement from lesson d-01's language.",
            steps: [
              { do: "At h = 0 the quotient is 0/0.", math: "((2 + 0)³ − 8) ÷ 0 = 0 ÷ 0 — undefined" },
              { do: "Expand the cube.", math: "(2 + h)³ = 8 + 12h + 6h² + h³" },
              { do: "Subtract 8 and divide by h.", math: "(12h + 6h² + h³) ÷ h = 12 + 6h + h²" },
              { do: "Let h → 0: the leftover terms die.", math: "12 + 6h + h²  →  12" },
              { do: "Recognize it: change in x³ at x = 2 over change in x.", math: "the steepness of f(x) = x³ at x = 2, and 3 × 2² = 12 ✓" },
            ],
            answer:
              "The limit is 12. The quotient measures how fast x³ changes at exactly x = 2 — the destination is 12, and the power-rule preview (three times two squared) agrees: 12. Lesson d-04 turns this ritual into a definition.",
            check: {
              code: "def q(h):\n    return ((2 + h) ** 3 - 8) / h\n\nfor h in (0.1, 0.01, 0.001, -0.001, -0.01):\n    print(f'h = {h:+7.3f}   q(h) = {q(h):.6f}')",
              output: "h =  +0.100   q(h) = 12.610000\nh =  +0.010   q(h) = 12.060100\nh =  +0.001   q(h) = 12.006001\nh =  -0.001   q(h) = 11.994001\nh =  -0.010   q(h) = 11.940100",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-02-q1",
          prompt: "lim x→3 (x² − 9)/(x − 3) is:",
          options: ["0", "6", "3", "It does not exist"],
          correctIndex: 1,
          explanation:
            "Factor: (x − 3)(x + 3)/(x − 3) = x + 3 for x ≠ 3, and 3 + 3 = 6. The 0/0 at the point itself is a hole, not a verdict — the destination exists and equals 6.",
        },
        {
          id: "d-02-q2",
          prompt: "g(x) = (x² − 4)/(x − 2). Which statement is true?",
          options: [
            "g(2) = 4, so the limit is 4",
            "g has no value at 2, yet lim x→2 g(x) = 4",
            "The limit does not exist because g(2) is undefined",
            "The limit is 0 because the top is 0 at x = 2",
          ],
          correctIndex: 1,
          explanation:
            "The value at a point and the limit near it are different questions. Here the formula dies at 2 (0/0) but nearby values head for 4 — a hole with a known height. Answer 4 confuses the destination with a value the formula never produces.",
        },
        {
          id: "d-02-q3",
          prompt:
            "A parking charge approaches €5 from the left of 2 hours and €8 from the right. The limit at 2 hours:",
          options: [
            "exists and equals 5",
            "exists and equals 8",
            "exists and equals 6.5, the average",
            "does not exist — the two sides disagree",
          ],
          correctIndex: 3,
          explanation:
            "A limit needs both one-sided marches to agree on one destination. 5 from the left and 8 from the right is a jump: no single destination, so no limit. Lesson d-03 studies exactly these breaks.",
        },
      ],

      misconceptions: [
        {
          myth: "The limit is the value at the point.",
          why: "In most early examples the formula works at the point, so the two numbers coincide.",
          reality:
            "The limit ignores the point entirely — it is about the neighbourhood. A hole at (2, 4) and a filled point at (2, 99) have the same limit at 2: the destination of nearby values.",
        },
        {
          myth: "If the formula breaks at the point, no limit exists.",
          why: "School mathematics often stops at the word undefined.",
          reality:
            "0/0 is a repairable break: factor, cancel, read the destination. Only when the sides disagree (a jump) or the values flee (a blow-up) is the limit truly gone.",
        },
        {
          myth: "Close enough is sloppy mathematics.",
          why: "It sounds like settling for less.",
          reality:
            "The destination can be pinned to any demanded precision: 3.999 and 4.001 prove the answer is within 0.001 of 4, and more decimals pin it tighter. Limits are precision made honest, not hand-waving.",
        },
      ],

      takeaways: [
        "A limit is a destination: the number outputs head toward as inputs close in on a target.",
        "0/0 is a repairable break — factor, cancel, and read the hidden line's height.",
        "The value at the point and the limit near it are different questions; a hole changes nothing about the destination.",
        "One-sided limits must agree; when they disagree (a jump), the limit does not exist.",
        "Shrinking-gap tables are the practitioner's evidence: 6.1, 6.01, 6.001… is a real answer taking shape.",
      ],
    },

    // =========================================================================
    // d-03 — CONTINUITY
    // =========================================================================
    {
      slug: "d-03",
      title: "Continuity: When You Can Draw Without Lifting",
      minutes: 30,
      summary:
        "Continuity: the no-lifting-the-pen promise — the three honest ways a story breaks (hole, jump, blow-up), friendly walls called asymptotes, and why optimization needs a floor you can stand on.",
      objectives: [
        "Say what continuity means in plain words: no surprises — small input nudges give small output nudges",
        "Recognize the three classic breaks: the hole, the jump, the blow-up",
        "Read an asymptote as a friendly wall: approachable forever, never touched",
        "Explain why a minimum you can stand on matters, and what breaks can do to one",
      ],
      prerequisites: ["d-02"],

      analogy: {
        scene:
          "A trail guide swears the ridge path runs four kilometres without a single obstacle — you can walk it start to finish without your boots ever leaving the ground. Except: at kilometre two a single rotted plank is missing from a boardwalk (you step over it); at kilometre three the trail drops a two-metre ledge you must climb down; and at kilometre three and a half the ridge splits into a gorge that widens the further you look, until the marked line on the map gives up entirely. Three very different failures of the same promise.",
        bridge:
          "Continuity is the guide's promise, kept: a story you can walk without lifting the pen. This lesson tours the three ways the promise breaks — and the one place where even a broken map still tells you something honest.",
      },

      intuition: [
        "Continuity is the absence of surprises. Nudge the input a little, and a continuous story nudges the output a little — it never teleports, never vanishes, never explodes. Walk the story line from any start to any finish and your pen stays down on the paper the whole way. It is a promise about every single point, and one broken plank anywhere breaks the promise for the whole stretch that contains it.",
        "The breaks come in exactly three honest flavours. A hole: everything intact except one missing point — step over it and nothing else changes (yesterday's 0/0 repair left exactly this behind). A jump: the story teleports — from the left it approaches one value, from the right a different one, and no single number is the destination. A blow-up: the values flee toward ever-bigger magnitudes near one input — not a missing step but a wall you can approach forever without ever touching.",
        "Why should a data person care? Because searching for the best — the cheapest, the fastest, the least wrong — means standing on the story and walking downhill to the bottom. On a story with holes, the true bottom can sit inside a gap you cannot stand on. With jumps, a tiny nudge of the input can hop the output to a completely different level, so 'improve the input a little' stops meaning 'improve the output a little'. That is why nearly every loss function used in real training is built to be continuous: a floor you can walk to the bottom of, with no cliffs you cannot feel coming.",
      ],

      terminology: [
        {
          term: "Continuity",
          plain: "The no-lifting-the-pen promise: walk the story and never fall through.",
          formal: "f is continuous at a when f(a) exists, lim x→a f(x) exists, and the two are equal.",
        },
        {
          term: "Removable discontinuity",
          symbol: "hole",
          plain: "One missing plank; patch it and the path is whole again.",
          formal: "f is undefined (or mis-set) at a while lim x→a f(x) exists.",
        },
        {
          term: "Jump discontinuity",
          plain: "The story teleports: the two sides disagree about the destination.",
          formal: "The left and right one-sided limits at a both exist but differ.",
        },
        {
          term: "Infinite discontinuity",
          symbol: "blow-up",
          plain: "Values flee toward ever-bigger magnitudes near the point.",
          formal: "f grows without bound as x approaches a from at least one side.",
        },
        {
          term: "Asymptote",
          plain: "A friendly wall: a line the story approaches ever more closely without touching.",
          formal: "A line the graph of f approaches arbitrarily closely as x → a (or as x grows without bound).",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -4,
            xMax: 4,
            yMin: -5,
            yMax: 5,
            curves: [{ expr: "1/x", label: "y = 1/x", color: "#7c3aed" }],
            vLines: [{ x: 0, label: "vertical asymptote x = 0" }],
            caption:
              "The blow-up: near x = 0 the values flee — at x = ±0.01 the story sits at ∓100. The dashed wall is friendly: you may walk toward it forever; the formula never lets you touch it.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 4,
            yMin: -0.5,
            yMax: 1.5,
            curves: [
              { expr: "0*sqrt(2 - x)", label: "left of 2: y = 0", color: "#7c3aed" },
              { expr: "1 + 0*sqrt(x - 2)", label: "right of 2: y = 1", color: "#0ea5e9" },
            ],
            vLines: [{ x: 2, label: "jump at x = 2" }],
            caption:
              "The jump: from the left the values march to 0; from the right they march to 1. Two destinations means no destination — the limit at 2 does not exist. Each branch is drawn only on its own side of 2.",
          },
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 2,
            yMin: 0,
            yMax: 3,
            curves: [{ expr: "(x**2 - 1)/(x - 1)", label: "y = (x² − 1)/(x − 1)", color: "#7c3aed" }],
            points: [{ x: 1, y: 2, label: "hole at (1, 2)" }],
            caption:
              "The hole: y = (x² − 1)/(x − 1) is the line y = x + 1 with the point at x = 1 missing — a 0/0 at exactly one spot. The limit (2) exists; the value does not: the gentlest break there is.",
          },
        },
      ],

      derivation: {
        title: "The three-part test for standing on a point",
        intro:
          "Mathematicians compress the no-lifting promise into a checklist you can run at any single point — three questions, all of which must pass. Walking the three breaks through the checklist shows why each fails in its own way.",
        steps: [
          {
            do: "First question: does the story actually have a value at the point?",
            math: "1.  f(a) exists",
            why: "You cannot stand on a missing plank.",
          },
          {
            do: "Second: do both one-sided marches agree on one destination?",
            math: "2.  lim x→a⁻ f(x)  =  lim x→a⁺ f(x)  =  L",
            why: "Formally, 'approaches' means outputs stay within any demanded tiny band once inputs sit inside a small enough band — the everyday march and the formal bands say the same thing.",
          },
          {
            do: "Third: does the standing height equal the destination height?",
            math: "3.  f(a) = L",
            why: "Otherwise the pen must leap between the point and the path — that leap is the lift.",
          },
          {
            do: "Run the hole through it: g(x) = (x² − 1)/(x − 1) at a = 1.",
            math: "fails 1:  g(1) = 0/0 undefined,  yet lim = 2",
            why: "A missing plank with a surviving destination — patchable by defining g(1) = 2.",
          },
          {
            do: "Run the jump through it: the story that is 0 left of 2 and 1 right of 2.",
            math: "fails 2:  0 ≠ 1 — the marches disagree",
            why: "No value at 2 can glue two disagreeing marches together.",
          },
          {
            do: "Run the blow-up through it: 1/x near 0.",
            math: "fails 2:  the one-sided limits are not finite at all",
            why: "Fleeing values agree on no destination — a wall, not a hole.",
          },
        ],
        result:
          "Continuous at a exactly when all three hold: f(a) exists, both one-sided limits exist and agree, and the value equals the limit — no hole, no jump, no blow-up.",
      },

      examples: [
        {
          title: "Example 1 — Patching the hole",
          problem:
            "Define p(x) = (x² − 1)/(x − 1). (a) Show p is discontinuous at x = 1 and name the flavour. (b) Find the value of p(1) that would make the story continuous. (c) Verify that the patched story and the original agree everywhere else.",
          steps: [
            { do: "At x = 1 the formula is 0/0.", math: "p(1) undefined — a removable hole" },
            { do: "Factor and cancel for x ≠ 1.", math: "p(x) = (x − 1)(x + 1) ÷ (x − 1) = x + 1    for x ≠ 1" },
            { do: "The destination at 1 exists.", math: "lim x→1 p(x) = 2" },
            { do: "Patch: define p(1) = 2 — standing height now equals destination height.", math: "patched p(1) = 2 = lim x→1 p(x) ✓" },
            { do: "Everywhere else the original already equalled x + 1, so the patch changed nothing.", math: "patched p(x) = x + 1 for every x" },
          ],
          answer:
            "A removable hole: setting p(1) = 2 patches the story into the full line y = x + 1, continuous everywhere. Holes are the one break you can repair by hand.",
          check: {
            code: "def p_raw(x):\n    return (x ** 2 - 1) / (x - 1)\n\ndef p_patched(x):\n    return x + 1\n\nfor x in (0.5, 0.9, 1.1, 1.5):\n    print(f'x = {x:4.1f}   raw {p_raw(x):.4f}   patched {p_patched(x):.4f}')\nprint('raw at x = 1: undefined (0/0);  patched at x = 1:', p_patched(1))",
            output: "x =  0.5   raw 1.5000   patched 1.5000\nx =  0.9   raw 1.9000   patched 1.9000\nx =  1.1   raw 2.1000   patched 2.1000\nx =  1.5   raw 2.5000   patched 2.5000\nraw at x = 1: undefined (0/0);  patched at x = 1: 2",
          },
        },
        {
          title: "Example 2 — The cliff-edge threshold",
          problem:
            "A cloud bill charges €0 for a month with usage at or below 100 GB, and €40 the instant usage exceeds 100 GB: c(u) = 0 for u ≤ 100 and 40 for u > 100. (a) Compute the one-sided limits of c at u = 100. (b) Does the limit exist? (c) A team at 99.999 GB nudges usage up by 0.002 GB — what happens to the bill, and why does this make cost work around thresholds brittle?",
          steps: [
            { do: "From the left: every usage below 100 is billed 0.", math: "lim u→100⁻ c(u) = 0" },
            { do: "From the right: every usage above 100 is billed 40.", math: "lim u→100⁺ c(u) = 40" },
            { do: "Two destinations means no destination.", math: "0 ≠ 40  →  no limit — a jump" },
            { do: "The nudge crosses the cliff.", math: "99.999 → 100.001 GB:  bill €0 → €40" },
          ],
          answer:
            "Left limit 0, right limit 40, no limit — a jump. A 0.002 GB nudge (a 0.002% change) lands a €40 bill: near a jump, 'improve the input a little' can wreck the output, which is why cost models train on smoothed, continuous stand-ins for such steps.",
        },
      ],

      programming: {
        intro:
          "A probe loop is how you interrogate any suspected break from the safety of numbers: march toward the suspect input from both sides and print what the story does. The first probe below walks toward a wall; the second confirms a gentle story by showing its response to ever-smaller nudges shrinking in step.",
        code: "def wall(x):\n    return 1 / (x - 2)\n\ndef gentle(x):\n    return x ** 2\n\nprint('marching toward the wall at x = 2:')\nfor x in (1.9, 1.99, 1.999, 2.001, 2.01, 2.1):\n    print(f'  x = {x:7.3f}   f(x) = {wall(x):10.4f}')\n\nprint('gentle story near x = 1 (nudge size h shrinking):')\nfor h in (0.1, 0.01, 0.001):\n    print(f'  h = {h:6.3f}   up-nudge {abs(gentle(1 + h) - gentle(1)):.6f}   down-nudge {abs(gentle(1 - h) - gentle(1)):.6f}')",
        output: "marching toward the wall at x = 2:\n  x =   1.900   f(x) =   -10.0000\n  x =   1.990   f(x) =  -100.0000\n  x =   1.999   f(x) = -1000.0000\n  x =   2.001   f(x) =  1000.0000\n  x =   2.010   f(x) =   100.0000\n  x =   2.100   f(x) =    10.0000\ngentle story near x = 1 (nudge size h shrinking):\n  h =  0.100   up-nudge 0.210000   down-nudge 0.190000\n  h =  0.010   up-nudge 0.020100   down-nudge 0.019900\n  h =  0.001   up-nudge 0.002001   down-nudge 0.001999",
        explanation: [
          "Toward the wall: −10, −100, −1000 from the left; then +1000, +100, +10 from the right — values fleeing with no destination in sight.",
          "The gentle story's response to a nudge of size h shrinks in step with h itself: ever smaller nudges in, ever smaller nudges out. That is continuity measured, not assumed.",
          "Probing beats eyeballing: the same loop pattern works on any formula a teammate hands you at 5 p.m. on a Friday.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Activation functions are continuity decisions made for you. ReLU — return the input if positive, otherwise zero — is continuous everywhere: its story has a corner at zero but no break, which is why tiny weight nudges never teleport a neuron's output. Sigmoid and tanh are smooth throughout. The corner does mean the slope machine seizes at exactly zero (lesson d-04's business), yet training survives, because a weight landing exactly on a corner is vanishing luck.",
          "Where you meet genuine jumps: decision trees. A tree predicts by sorting a row into a leaf, so growing a feature past a split boundary can flip the prediction wholesale — a tiny input nudge, a whole new answer. That is why trees feel brittle near their boundaries, and why gradient-boosted trees fit smooth corrections instead of trusting single leaves. Loss functions are deliberately continuous for the same reason: mean squared error's bowl is the poster child, and even the absolute-value loss's corner gets patched by Huber loss precisely so training has a floor without kinks.",
        ],
        usedBy: ["ReLU and sigmoid activations", "decision-tree boundary jumps", "Huber loss (patching the absolute-error corner)", "smooth surrogate losses for threshold costs"],
      },

      exercises: [
        {
          id: "d-03-e1",
          tier: "beginner",
          title: "Name the break",
          prompt:
            "For each story below, say whether it is continuous everywhere, and if not, name the flavour of the break and where it happens: (a) s(x) = x² + 3. (b) t(x) = (x² − 16)/(x − 4). (c) w(x) = 1/(x + 5). (d) A delivery fee that is €3 for orders under €20 and €7 for orders of €20 or more.",
          hint: "Ask the three questions at each suspicious point: value? matching one-sided destinations? value equals destination?",
          solution: {
            approach:
              "For each story, find the suspicious input (if any), then run the three-part test there: does the value exist, do the one-sided destinations agree, and do they match the value.",
            steps: [
              { do: "s(x) = x² + 3: a parabola — no suspicious points anywhere.", math: "continuous everywhere ✓" },
              { do: "t(x): at x = 4 the formula is 0/0.", math: "t(x) = x + 4 for x ≠ 4,  lim = 8 — a hole at (4, 8)" },
              { do: "w(x): the bottom dies at x = −5.", math: "values flee near −5 — a blow-up (wall), not a hole" },
              { do: "The fee: one-sided destinations at €20.", math: "from the left: €3;   from the right: €7 — a jump" },
            ],
            answer:
              "(a) Continuous. (b) Removable hole at x = 4 (destination 8, value missing). (c) Blow-up at x = −5 — a wall. (d) Jump at €20: two disagreeing destinations.",
            check: {
              code: "def t(x):\n    return (x ** 2 - 16) / (x - 4)\n\ndef w(x):\n    return 1 / (x + 5)\n\nprint('t near 4:', [round(t(x), 4) for x in (3.9, 3.99, 4.01, 4.1)])\nprint('w near -5:', [round(w(x), 2) for x in (-5.1, -5.01, -4.99, -4.9)])",
              output: "t near 4: [7.9, 7.99, 8.01, 8.1]\nw near -5: [-10.0, -100.0, 100.0, 10.0]",
            },
          },
        },
        {
          id: "d-03-e2",
          tier: "intermediate",
          title: "Patch it or admit it",
          prompt:
            "Let q(x) = (x² − 6x + 9)/(x − 3). (a) Factor the top and simplify for x ≠ 3. (b) What is lim x→3 q(x)? (c) What value of q(3) makes the story continuous at 3? (d) Now let r(x) = (x + 1)/(x − 3): can any value of r(3) make r continuous at 3? Explain using one-sided limits.",
          hint: "The top of q is a perfect square: (x − 3)². For r, probe both sides of 3 before deciding.",
          solution: {
            approach:
              "Repair q with the factoring ritual, then test r the same way — the difference between a hole and a wall is exactly whether the destination exists to be patched onto.",
            steps: [
              { do: "Factor the top of q.", math: "x² − 6x + 9 = (x − 3)²" },
              { do: "Cancel for x ≠ 3.", math: "q(x) = x − 3    for x ≠ 3" },
              { do: "Destination at 3.", math: "lim x→3 q(x) = 0" },
              { do: "The patch: standing height must equal destination height.", math: "q(3) = 0 makes q continuous at 3" },
              { do: "For r: probe both sides of 3.", math: "r(2.99) ≈ −399,   r(3.01) ≈ +401 — values flee" },
              { do: "No destination exists to patch onto.", math: "no value of r(3) helps — walls are not patchable, holes are" },
            ],
            answer:
              "q simplifies to x − 3 away from 3, its limit is 0, and defining q(3) = 0 makes it continuous. For r the one-sided limits are not finite at all — a blow-up — so no choice of r(3) can glue fleeing values to a single standing height.",
            check: {
              code: "def q(x):\n    return (x ** 2 - 6 * x + 9) / (x - 3)\n\ndef r(x):\n    return (x + 1) / (x - 3)\n\nprint('q near 3:')\nfor x in (2.9, 2.99, 3.01, 3.1):\n    print(f'  x = {x:5.2f}  q = {q(x):7.4f}')\nprint('r near 3:')\nfor x in (2.9, 2.99, 3.01, 3.1):\n    print(f'  x = {x:5.2f}  r = {r(x):10.4f}')",
              output: "q near 3:\n  x =  2.90  q = -0.1000\n  x =  2.99  q = -0.0100\n  x =  3.01  q =  0.0100\n  x =  3.10  q =  0.1000\nr near 3:\n  x =  2.90  r =   -39.0000\n  x =  2.99  r =  -399.0000\n  x =  3.01  r =   401.0000\n  x =  3.10  r =    41.0000",
            },
          },
        },
        {
          id: "d-03-e3",
          tier: "advanced",
          title: "Designing the floor",
          prompt:
            "A team must choose a penalty for a server's response time x in milliseconds. Option P1: a flat €0 if x < 300, a flat €50 otherwise. Option P2: the smooth penalty P2(x) = (x − 300)². (a) Classify each penalty at x = 300 using one-sided limits. (b) Compute P2 at 299.9, 300 and 300.1. (c) Explain which penalty a gradient-following optimizer can walk downhill on, and why the other hides a cliff it cannot see.",
          hint: "For P1, ask what the one-sided destinations are. For P2, watch how the output responds to tiny nudges around 300.",
          solution: {
            approach:
              "Run the three-part test on both penalties at 300, then judge each as a walking surface: a gradient-following method needs the output to respond smoothly to input nudges so that small improvements are detectable.",
            steps: [
              { do: "P1 from the left: every x below 300 costs 0.", math: "lim x→300⁻ P1 = 0" },
              { do: "P1 from the right: every x above 300 costs 50.", math: "lim x→300⁺ P1 = 50 ≠ 0 — a jump" },
              { do: "P2 from both sides: the square shrinks to zero.", math: "lim x→300⁻ P2 = lim x→300⁺ P2 = 0 = P2(300) — continuous" },
              { do: "P2's response to nudges.", math: "P2(299.9) = 0.01,   P2(300) = 0,   P2(300.1) = 0.01" },
              { do: "Walking judgement: P1 is flat on both sides of the cliff, so a slope-follower feels nothing to fix until it falls off.", math: "P1: flat at 0 and flat at 50 — no downhill signal near 300" },
            ],
            answer:
              "P1 jumps at 300 (destinations 0 and 50); P2 is continuous there, its outputs nudging by just 0.01 for 0.1 ms nudges. An optimizer can walk P2's bowl to the bottom; on P1 it feels zero slope everywhere near the cliff — the €50 step is invisible until it is landed on.",
            check: {
              code: "def P1(x):\n    return 0 if x < 300 else 50\n\ndef P2(x):\n    return (x - 300) ** 2\n\nfor x in (299.9, 299.99, 300, 300.01, 300.1):\n    print(f'x = {x:7.2f}  P1 = {P1(x):>4}  P2 = {P2(x):.4f}')",
              output: "x =  299.90  P1 =    0  P2 = 0.0100\nx =  299.99  P1 =    0  P2 = 0.0001\nx =  300.00  P1 =   50  P2 = 0.0000\nx =  300.01  P1 =   50  P2 = 0.0001\nx =  300.10  P1 =   50  P2 = 0.0100",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-03-q1",
          prompt: "Which story is continuous everywhere on the real line?",
          options: ["y = 1/x", "y = (x² − 1)/(x − 1)", "y = x² + 3", "the step that is 0 below 2 and 1 above"],
          correctIndex: 2,
          explanation:
            "The parabola never breaks: every point passes the three-part test. The others fail in the three classic ways: 1/x blows up at 0, the quotient has a hole at 1, and the step jumps at 2.",
        },
        {
          id: "d-03-q2",
          prompt: "Near x = 0, the story y = 1/x:",
          options: [
            "sits calmly at 0",
            "has a hole that can be patched",
            "flees: ever-bigger magnitudes on either side of a wall",
            "approaches 1",
          ],
          correctIndex: 2,
          explanation:
            "1/x near 0 is the blow-up: at x = ±0.001 the story sits at ∓1000. The dashed asymptote is a friendly wall — approachable forever, untouchable, and no patch exists because no destination exists.",
        },
        {
          id: "d-03-q3",
          prompt: "Why does a gradient-following optimizer want a continuous loss?",
          options: [
            "Continuity guarantees the global minimum sits at zero",
            "So a small input nudge gives a small loss nudge — a walkable floor with no hidden cliffs",
            "Because discontinuous functions cannot be computed",
            "It doesn't; jumps train faster",
          ],
          correctIndex: 1,
          explanation:
            "Training walks downhill by tiny nudges. A continuous loss maps small nudges to small responses, so the walker can feel the tilt; a jump hides a cliff it cannot feel coming — the €40 bill from 0.002 GB.",
        },
      ],

      misconceptions: [
        {
          myth: "Continuous means smooth — no corners allowed.",
          why: "Everyday 'continuous' shades into 'flowing', and corners look like interruptions.",
          reality:
            "The corner story y = |x| is continuous everywhere and cornered at zero. Continuity forbids holes, jumps and blow-ups; corners are a slope-machine problem (lesson d-04), not a pen-lifting problem.",
        },
        {
          myth: "A formula undefined at one point breaks the whole story.",
          why: "The word undefined feels contagious.",
          reality:
            "A break is local: (x² − 1)/(x − 1) is broken at exactly one point and perfectly continuous on both sides of it. The checklist is run point by point, and the rest of the path stands.",
        },
        {
          myth: "Curves that shoot off the page are broken.",
          why: "A graph that leaves the viewport looks like something went wrong.",
          reality:
            "An asymptote is a well-behaved wall: the story approaches it ever more closely and never lands. No rule is broken and the pen never lifts — 1/x is continuous at every single point except exactly 0.",
        },
      ],

      takeaways: [
        "Continuity is the no-surprises promise: small input nudges give small output nudges, at every point.",
        "Three honest breaks: the hole (patchable), the jump (two disagreeing destinations), the blow-up (a wall).",
        "The three-part test at a: the value exists, both one-sided limits exist and agree, and value equals limit.",
        "Optimization needs a floor you can stand on — which is why real loss functions are built continuous, with cliffs smoothed away.",
      ],
    },

    // =========================================================================
    // d-04 — DERIVATIVES
    // =========================================================================
    {
      slug: "d-04",
      title: "Derivatives: The Slope Machine",
      minutes: 40,
      summary:
        "The derivative: the limit of secant slopes as the gap shrinks to nothing — a brand-new function that reports the story's steepness at every single instant, and whose sign reads the story's mood.",
      objectives: [
        "Explain the derivative as the destination of secant slopes over shrinking gaps — the limit machinery aimed at steepness",
        "Compute f′(x) for f(x) = x² straight from the definition, with the limit actually evaluated",
        "Treat f′ as a new machine — one tilt value per input — and not as a single number",
        "Read the sign of the tilt (rising, falling, flat) as the story the curve is telling",
      ],
      prerequisites: ["d-02", "d-03"],

      analogy: {
        scene:
          "You are driving home while a friend reads the dashboard aloud. The trip computer says 'average speed since you left: 52 km/h' — a summary of the whole journey, jams and all. The speedometer needle is a different animal: it twitches every instant, reading 0 at the lights, 30 as you pull away, 110 on the open stretch. Your friend asks which number says how fast you are going, and the honest answer is the needle, right now. The average is yesterday's news; the needle is live.",
        bridge:
          "This lesson builds the speedometer. For any story line, the derivative is the needle's reading at a single instant — and it is built honestly, as the destination of averages over shrinking gaps, using exactly the destination-machinery you already own from the limits lesson.",
      },

      intuition: [
        "Yesterday's lesson ended with a table worth re-reading: the average steepness of the squaring story around the input 3, measured over gaps of 0.1, 0.01, 0.001 — the averages read 6.1, 6.01, 6.001, marching in lockstep toward 6. Nothing mysterious happened at the end of that march: the destination is simply 6, and we are allowed to name it. The steepness at exactly one instant, it turns out, is a real number you can pin to as many decimals as you have patience for — the needle has a true reading even though no two-snapshot average ever equals it.",
        "Here is the move that turns that one number into a machine. Do the same shrinking-gap ritual at every input, not just at 3: at 1 the averages settle on 2, at 0 they settle on 0, at −1 they settle on −2, at 10 on 20. Feed in an input, get out that input's needle-value. What you have built is a second story line — the tilt line — a whole new machine standing beside the original. The original tells you where you are; the tilt line tells you which way and how fast things are heading at that moment. Two views of the same events, and the tilt line is often the one with the news in it.",
        "The tilt line is the story's mood meter. Where it reads below zero the original story is falling; where it reads zero the story is resting for an instant; where it reads above zero the story is climbing. And it hands you one more gift for free: the bottom of any valley is exactly where the mood meter reads zero — flat ground. Hold that thought. Finding flat ground is how the last lessons of this part will hunt for the best setting of anything, from prices to model weights.",
      ],

      terminology: [
        {
          term: "Difference quotient",
          symbol: "(f(x+h) − f(x)) ÷ h",
          plain: "The average steepness over a small gap of width h.",
          formal: "The slope of the line joining the points (x, f(x)) and (x+h, f(x+h)).",
        },
        {
          term: "Secant line",
          plain: "The straight line through two snapshots of the story.",
          formal: "A line intersecting the graph at two points; its slope is the average rate between them.",
        },
        {
          term: "Tangent line",
          plain: "The line that just kisses the story at one point, matching its tilt there.",
          formal: "The line through (x, f(x)) whose slope is f′(x); the destination of the secants as the gap shrinks.",
        },
        {
          term: "Derivative",
          symbol: "f′(x)",
          plain: "The slope machine: the needle-value of the story's steepness at each input.",
          formal: "f′(x) = lim h→0 (f(x+h) − f(x)) ÷ h, when that destination exists.",
        },
        {
          term: "Instantaneous rate of change",
          plain: "The reading at one exact instant — degrees per hour at one moment, not over an hour.",
          formal: "The derivative evaluated at a point, carrying the original story's units per input unit.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "tangent",
          title: "Drag the point and shrink the gap h — watch the secant settle onto the tangent",
        },
        {
          kind: "graph",
          spec: {
            xMin: -3,
            xMax: 3,
            yMin: -8,
            yMax: 10,
            curves: [
              { expr: "x**2", label: "the story: y = x²", color: "#7c3aed" },
              { expr: "2*x", label: "the tilt line: y = 2x", color: "#0ea5e9" },
            ],
            points: [
              { x: -1, y: -2, label: "f′(−1) = −2 (falling)" },
              { x: 1, y: 2, label: "f′(1) = 2" },
              { x: 3, y: 6, label: "f′(3) = 6" },
            ],
            caption:
              "Two views of the same events: x² and its tilt line 2x. Where the tilt line dips below zero the parabola falls; at zero it rests at the bottom; above zero it climbs — and the steeper the tilt line, the harder the story is climbing.",
          },
        },
      ],

      derivation: {
        title: "From two snapshots to one instant: building f′(x), then running it on x²",
        intro:
          "The definition below is the most important five symbols in this course. We build it from the two-snapshot average you already own, then — instead of waving hands — we actually evaluate the limit for the squaring story.",
        steps: [
          {
            do: "Start from the two-snapshot steepness: the rise across a gap of width h, divided by the run.",
            math: "steepness over [x, x+h]  =  (f(x+h) − f(x)) ÷ h",
            why: "This is d-01's average rate with the second snapshot sitting a distance h past the first.",
          },
          {
            do: "Aim at one instant: shrink the gap and watch where the averages head.",
            math: "h = 0.1, 0.01, 0.001, …  →  the averages march somewhere specific",
            why: "This is exactly the destination game from the limits lesson — 6.1, 6.01, 6.001 marching to 6.",
          },
          {
            do: "Name the destination: the derivative is the limit of the difference quotient.",
            math: "f′(x)  =  lim h→0  (f(x+h) − f(x)) ÷ h",
            why: "The limit is what makes 'instantaneous' honest: the destination of averages, never one of them.",
          },
          {
            do: "Run it on the squaring story: substitute f(x) = x² and expand the square.",
            math: "((x+h)² − x²) ÷ h  =  (x² + 2xh + h² − x²) ÷ h",
            why: "Expanding is legal always; it turns the quotient into something we can simplify.",
          },
          {
            do: "The x² terms cancel; the survivors each carry a factor h.",
            math: "(2xh + h²) ÷ h  =  h(2x + h) ÷ h",
          },
          {
            do: "Cancel the h — legal for every h ≠ 0, which is exactly the territory the march lives in.",
            math: "2x + h    for every h ≠ 0",
            why: "The gap never equals 0 during the approach, so dividing top and bottom by h is fair.",
          },
          {
            do: "Let h → 0: the leftover h dies, and only 2x survives.",
            math: "f′(x) = 2x      (at x = 3: f′(3) = 6 — the table's destination ✓)",
          },
        ],
        result:
          "f′(x) = lim h→0 (f(x+h) − f(x))/h, and for f(x) = x² the limit evaluates cleanly to f′(x) = 2x: the slope machine — a brand-new function reporting the story's tilt at every input.",
      },

      examples: [
        {
          title: "Example 1 — The table, the machine, and the line that kisses",
          problem:
            "For f(x) = x²: (a) compute the average steepness over the windows [3, 3.1], [3, 3.01] and [3, 3.001]; (b) confirm the destination against the slope machine; (c) write the equation of the line with that tilt through the point (3, 9) and check it passes through it.",
          steps: [
            { do: "Window [3, 3.1]: rise over run.", math: "(3.1² − 3²) ÷ 0.1  =  (9.61 − 9) ÷ 0.1  =  6.1" },
            { do: "Tighter windows.", math: "[3, 3.01] → 6.01;   [3, 3.001] → 6.001" },
            { do: "The slope machine's verdict at x = 3.", math: "f′(3) = 2 × 3 = 6 ✓ — the destination the averages were marching to" },
            { do: "The tangent line: tilt 6 through (3, 9).", math: "y = 9 + 6(x − 3)  =  6x − 9" },
            { do: "Check the point: at x = 3 the line sits at height 9, exactly the story's height.", math: "6 × 3 − 9 = 9 ✓" },
          ],
          answer:
            "The averages 6.1, 6.01, 6.001 march to 6, which is exactly f′(3) = 2×3; the tangent line is y = 6x − 9, kissing the parabola at (3, 9).",
          check: {
            code: "def f(x):\n    return x ** 2\n\nfor b in (3.1, 3.01, 3.001):\n    print(f'window [3, {b}]: average steepness {(f(b) - f(3)) / (b - 3):.4f}')\nprint('slope machine at 3:', 2 * 3)\nprint('tangent line y = 6x - 9 at x = 3 sits at', 6 * 3 - 9)",
            output: "window [3, 3.1]: average steepness 6.1000\nwindow [3, 3.01]: average steepness 6.0100\nwindow [3, 3.001]: average steepness 6.0010\nslope machine at 3: 6\ntangent line y = 6x - 9 at x = 3 sits at 9",
            note: "The averages close in on 6 from above; the machine agrees; the tangent line kisses the point.",
          },
        },
        {
          title: "Example 2 — Reading the mood: falling, resting, climbing",
          problem:
            "For f(x) = x², use the slope machine f′(x) = 2x to say where the story falls, rests, and climbs. Verify each verdict with story values just left and right of x = −1, x = 0 and x = 1.",
          steps: [
            { do: "At x = −1 the machine reads f′(−1) = −2: falling.", math: "f(−1.1) = 1.21  >  f(−1) = 1  >  f(−0.9) = 0.81 ✓ falling" },
            { do: "At x = 0 the machine reads f′(0) = 0: resting.", math: "f(−0.1) = 0.01,   f(0) = 0,   f(0.1) = 0.01 — the valley bottom" },
            { do: "At x = 1 the machine reads f′(1) = 2: climbing.", math: "f(0.9) = 0.81  <  f(1) = 1  <  f(1.1) = 1.21 ✓ climbing" },
          ],
          answer:
            "The tilt line 2x is negative for every x < 0 (story falling), zero at x = 0 (the bottom — flat ground), positive for every x > 0 (story climbing). The sign of the derivative is the story's direction of travel; its size is how hard it is travelling.",
          check: {
            code: "def f(x):\n    return x ** 2\n\nfor a in (-1, 0, 1):\n    print(f'around x = {a}: f(a-0.1) = {f(a - 0.1):.2f}, f(a) = {f(a):.2f}, f(a+0.1) = {f(a + 0.1):.2f}, tilt {2 * a:+d}')",
            output: "around x = -1: f(a-0.1) = 1.21, f(a) = 1.00, f(a+0.1) = 0.81, tilt -2\naround x = 0: f(a-0.1) = 0.01, f(a) = 0.00, f(a+0.1) = 0.01, tilt +0\naround x = 1: f(a-0.1) = 0.81, f(a) = 1.00, f(a+0.1) = 1.21, tilt +2",
          },
        },
      ],

      programming: {
        intro:
          "The definition is a limit, but you can squeeze it numerically from both sides — and watch the destination take shape, row by row. The second table uses the central difference, the nudge-both-ways version that deep-learning debugging still relies on today.",
        code: "def f(x):\n    return x ** 2\n\nprint('forward differences at x = 3 (gap h shrinking):')\nfor h in (0.1, 0.01, 0.001, 0.0001):\n    print(f'  h = {h:8.4f}   average steepness = {(f(3 + h) - f(3)) / h:.6f}')\n\nprint('central differences at x = 3 (nudge both ways):')\nfor h in (0.1, 0.01, 0.001):\n    print(f'  h = {h:6.3f}   central steepness  = {(f(3 + h) - f(3 - h)) / (2 * h):.6f}')",
        output: "forward differences at x = 3 (gap h shrinking):\n  h =   0.1000   average steepness = 6.100000\n  h =   0.0100   average steepness = 6.010000\n  h =   0.0010   average steepness = 6.001000\n  h =   0.0001   average steepness = 6.000100\ncentral differences at x = 3 (nudge both ways):\n  h =  0.100   central steepness  = 6.000000\n  h =  0.010   central steepness  = 6.000000\n  h =  0.001   central steepness  = 6.000000",
        explanation: [
          "The forward table is yesterday's march made visible: 6.1, 6.01, 6.001, 6.0001 closing in on 6 — the destination the definition names f′(3).",
          "The central version prints 6.000000 at every gap: nudging both ways cancels the h² error exactly on a parabola, which is why this variant is the practitioner's favourite.",
          "Six decimals of agreement with 2 × 3 is honest numerical evidence that the definition, the machine, and the picture all describe one thing.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Every weight in every model has a derivative attached to it: how much does the loss move if this one knob nudges a hair? Training is nothing more than reading millions of these needle-values and pushing each knob a little against its tilt — the whole story of lesson d-11. When practitioners say 'gradients', they mean exactly these derivatives, gathered into a list with one entry per knob.",
          "Before anyone trusts a hand-derived slope formula in a real system, they gradient-check it: nudge the input a tiny h up and down, form the central difference, and demand agreement with the analytic value to six or seven decimals — literally the second table above. Every major deep-learning framework ships this ritual, and the central difference's cancellation is the reason it is the version everyone uses.",
          "The derivative-as-a-function view powers model introspection too: saliency methods report the derivative of the output with respect to each input pixel, highlighting which inputs the model is actually listening to. One definition, three jobs: training, debugging, explaining.",
        ],
        usedBy: ["backpropagation (one derivative per weight)", "gradient checking", "saliency maps (output derivative w.r.t. the input)", "loss-curve steepness for early stopping"],
      },

      exercises: [
        {
          id: "d-04-e1",
          tier: "beginner",
          title: "The machine predicts, windows confirm",
          prompt:
            "For f(x) = x², use the slope machine f′(x) = 2x to predict the tilt at x = −3, x = 0 and x = 5. Then confirm each prediction with the average steepness over a symmetric window of width 1 (for example the window [−3.5, −2.5] for x = −3). Why do symmetric windows nail the tilt exactly for this story?",
          hint: "A symmetric window [a − 0.5, a + 0.5] has run 1; compute f(a + 0.5) − f(a − 0.5) and compare with 2a.",
          solution: {
            approach:
              "Compute the machine's prediction 2a at each input, then form the rise over the symmetric window and compare; finish by explaining the exact match with one expansion.",
            steps: [
              { do: "Predictions from the machine.", math: "f′(−3) = −6,   f′(0) = 0,   f′(5) = 10" },
              { do: "Window around −3.", math: "(f(−2.5) − f(−3.5)) ÷ 1  =  (6.25 − 12.25) ÷ 1  =  −6 ✓" },
              { do: "Window around 0.", math: "(f(0.5) − f(−0.5)) ÷ 1  =  (0.25 − 0.25) ÷ 1  =  0 ✓" },
              { do: "Window around 5.", math: "(f(5.5) − f(4.5)) ÷ 1  =  (30.25 − 20.25) ÷ 1  =  10 ✓" },
              { do: "Why exact: expand the window's rise and the h² parts cancel each other.", math: "(a+½)² − (a−½)²  =  2a·(1)  — the squared halves cancel symmetrically" },
            ],
            answer:
              "All three windows confirm the machine: −6, 0 and 10. The match is exact because squaring symmetric gaps cancels the curvature terms — the same cancellation the central difference exploits in the program above.",
            check: {
              code: "def f(x):\n    return x ** 2\n\nfor a in (-3, 0, 5):\n    window = (f(a + 0.5) - f(a - 0.5)) / 1\n    print(f'x = {a:>3}: machine says {2 * a:>3}, window says {window:>5.1f}')",
              output: "x =  -3: machine says  -6, window says  -6.0\nx =   0: machine says   0, window says   0.0\nx =   5: machine says  10, window says  10.0",
            },
          },
        },
        {
          id: "d-04-e2",
          tier: "intermediate",
          title: "The van's needle",
          prompt:
            "A delivery van's distance from the depot is s(t) = t² km after t hours. (a) Compute its average speed over the windows [2, 2.5], [2, 2.1] and [2, 2.01]. (b) What does the slope machine give for the needle's reading at t = 2? (c) Explain in plain words why every window that starts at t = 2 overshoots the needle for this story.",
          hint: "The slope machine of t² is 2t. For part (c), ask whether the van is speeding up or slowing down as the hours pass.",
          solution: {
            approach:
              "Compute each window's rise over run, read the needle from the machine, then explain the overshoot by looking at what the story is doing inside each window.",
            steps: [
              { do: "Window [2, 2.5].", math: "(2.5² − 2²) ÷ 0.5  =  (6.25 − 4) ÷ 0.5  =  4.5 km/h" },
              { do: "Window [2, 2.1].", math: "(4.41 − 4) ÷ 0.1  =  4.1 km/h" },
              { do: "Window [2, 2.01].", math: "(4.0401 − 4) ÷ 0.01  =  4.01 km/h" },
              { do: "The needle at t = 2.", math: "s′(t) = 2t   →   s′(2) = 4 km/h" },
              { do: "Why the overshoot: the van keeps accelerating, so later moments inside any window are faster than the start.", math: "4.5 → 4.1 → 4.01 → 4: the averages fall toward the needle from above" },
            ],
            answer:
              "The window averages are 4.5, 4.1 and 4.01 km/h, closing in on the needle's 4 km/h from above. Because the van speeds up every hour, every window's average is dragged above the reading at its own starting moment — only the shrinking-gap destination reaches the needle exactly.",
            check: {
              code: "def s(t):\n    return t ** 2\n\nfor b in (2.5, 2.1, 2.01):\n    print(f'window [2, {b}]: average speed {(s(b) - s(2)) / (b - 2):.4f} km/h')\nprint('needle at t = 2:', 2 * 2, 'km/h')",
              output: "window [2, 2.5]: average speed 4.5000 km/h\nwindow [2, 2.1]: average speed 4.1000 km/h\nwindow [2, 2.01]: average speed 4.0100 km/h\nneedle at t = 2: 4 km/h",
            },
          },
        },
        {
          id: "d-04-e3",
          tier: "advanced",
          title: "Derive it, then lean on it",
          prompt:
            "Let g(x) = x² + 3x. (a) Derive g′(x) straight from the definition — expand, cancel, let h die. (b) Evaluate g′(1) and write the tangent line at x = 1. (c) Show that inside the window 0.9 ≤ x ≤ 1.1 the story never strays more than 0.01 above that line, and find the exact formula for the gap.",
          hint: "For the gap, subtract the line's formula from the story's formula and factor what is left.",
          solution: {
            approach:
              "Run the full definition ritual on the combined story, read off the tangent line, then measure the story's distance from the line algebraically and check the worst case in the window.",
            steps: [
              { do: "The difference quotient.", math: "(g(x+h) − g(x)) ÷ h  =  ((x+h)² + 3(x+h) − x² − 3x) ÷ h" },
              { do: "Expand and subtract.", math: "(2xh + 3h + h²) ÷ h  =  2x + 3 + h    for h ≠ 0" },
              { do: "Let h → 0.", math: "g′(x) = 2x + 3" },
              { do: "At x = 1, with g(1) = 1 + 3 = 4.", math: "g′(1) = 5;   tangent: y = 4 + 5(x − 1) = 5x − 1" },
              { do: "The gap between story and line, exactly.", math: "g(x) − (5x − 1)  =  x² + 3x − 5x + 1  =  (x − 1)²" },
              { do: "Worst case in the window: the edges, where (x − 1)² is biggest.", math: "(0.1)² = 0.01 at x = 0.9 and x = 1.1 — never more than 0.01 ✓" },
            ],
            answer:
              "g′(x) = 2x + 3; at x = 1 the tilt is 5 and the tangent line is y = 5x − 1. The story's gap above the line is exactly (x − 1)², which peaks at 0.01 on the window's edges: the tangent line hugs the story to within a hundredth there — that is what 'kissing' means, made numerical.",
            check: {
              code: "def g(x):\n    return x ** 2 + 3 * x\n\ndef line(x):\n    return 5 * x - 1\n\nprint('central tilt at 1:', (g(1 + 1e-6) - g(1 - 1e-6)) / 2e-6)\nfor x in (0.9, 1.0, 1.1):\n    print(f'x = {x}: story {g(x):.2f}, line {line(x):.2f}, gap {g(x) - line(x):.4f}')",
              output: "central tilt at 1: 5.000000000032756\nx = 0.9: story 3.51, line 3.50, gap 0.0100\nx = 1.0: story 4.00, line 4.00, gap 0.0000\nx = 1.1: story 4.51, line 4.50, gap 0.0100",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-04-q1",
          prompt: "For f(x) = x², what is f′(3)?",
          options: ["9", "6", "3", "0"],
          correctIndex: 1,
          explanation:
            "The slope machine is f′(x) = 2x, so f′(3) = 6. Answering 9 reports the story's HEIGHT f(3) — the classic mix-up of the two machines; answering 3 repeats the input back.",
        },
        {
          id: "d-04-q2",
          prompt: "The quantity lim h→0 (f(x+h) − f(x))/h is:",
          options: [
            "a new function of x — one tilt value per input",
            "the average steepness over the window [x, x+h]",
            "the height of the story at x",
            "undefined, because h = 0 turns it into 0/0",
          ],
          correctIndex: 0,
          explanation:
            "The limit has already done the shrinking: the gap h is gone from the answer, and what remains depends only on where you stand, x. The 0/0 worry is handled exactly the way the limits lesson taught — the destination exists even though the final step is forbidden.",
        },
        {
          id: "d-04-q3",
          prompt: "At a point where f′(x) < 0, the story is:",
          options: ["falling as the input grows", "rising as the input grows", "flat at a valley bottom", "negative"],
          correctIndex: 0,
          explanation:
            "The sign of the tilt is the direction of travel: negative tilt means the story is falling. The story's own value can be perfectly positive while it falls — the afternoon was a healthy 14°C while cooling at −0.33 °C per hour.",
        },
      ],

      misconceptions: [
        {
          myth: "The derivative at a point involves two points of the curve.",
          why: "The definition visibly contains f(x+h) and f(x), so it looks like a two-point object.",
          reality:
            "The two points are scaffolding. The limit shrinks the second point onto the first; what survives is the tilt at ONE point — the line that kisses the story there. The lab makes this visible: shrink h and watch the second point slide into the first.",
        },
        {
          myth: "f′(x) is one number for the whole function.",
          why: "Drills ask for 'the derivative of x²' and expect the one-liner 2x.",
          reality:
            "2x is a whole machine: a different tilt at every input — −6 at x = −3, 0 at the bottom, 10 at x = 5. Asking for a derivative is asking for a function, not a value; the value only arrives once you also say where you stand.",
        },
        {
          myth: "A zero derivative means the story's value is zero there.",
          why: "'Zero' sounds like a verdict on the function itself.",
          reality:
            "Zero tilt means FLAT. The height can be anything: x² rests at height 0, but (x − 2)² + 5 rests at height 5, and both have zero tilt at their bottoms. Flat ground, not low ground.",
        },
      ],

      takeaways: [
        "The derivative is the destination of secant slopes as the gap shrinks — the limits lesson's machinery, aimed at steepness.",
        "f′ is a new function: feed in any input, get the tilt there. The story and its tilt line are two views of the same events.",
        "Sign of the tilt = direction of travel: negative falls, zero rests, positive climbs — and valley bottoms are exactly where the tilt dies.",
        "For x² the definition itself delivers f′(x) = 2x: expand, cancel the h, let the leftover h die — no magic anywhere.",
      ],
    },

    // =========================================================================
    // d-05 — DIFFERENTIATION RULES
    // =========================================================================
    {
      slug: "d-05",
      title: "Differentiation Rules: Shortcuts That Are Honest",
      minutes: 35,
      summary:
        "The power, constant-multiple, sum and constant rules — each one earned from the definition, not memorized on faith — plus the two famous sightings: eˣ is its own tilt, and the tilt of sin is cos.",
      objectives: [
        "Use the power rule with confidence, and say exactly where it comes from (the binomial expansion)",
        "Differentiate constant multiples and sums term by term, and explain why that is legal",
        "Say why a flat story contributes zero tilt — constants add height, never steepness",
        "State the famous pair — the tilt of eˣ is eˣ, the tilt of sin is cos — and verify both numerically",
      ],
      prerequisites: ["d-04"],

      analogy: {
        scene:
          "At a market stall the seller quotes the price of 3 kg of apples before you have even unlocked your phone. She is not reciting a memorized table: she is running shortcuts — '3 kg at 240 a kilo is 720, call it 700 and we'll say the bag is heavy'. Every shortcut she uses is exactly equal to the honest sum, just faster — and if you ever doubt one, she will unpack it back to counting. A shortcut you can unpack on demand is not cheating; it is what expertise looks like.",
        bridge:
          "This lesson collects the differentiation shortcuts — the power rule, constant multiples, sums, constants — and unpacks every one of them back to the shrinking-gap definition, so you never have to take a rule on faith.",
      },

      intuition: [
        "The definition works, but it is heavy machinery: expand, subtract, divide, shrink, every single time. The saving grace is that the stories you actually meet are assembled from a few standard pieces — powers of the input, constant multiples, sums of those pieces. If the tilt machine respects the assembly, you can differentiate the pieces separately and reassemble. And it does, for the reason you would guess: if two contributions each add their own rise across the same gap, the rises add, so the tilts add. The whole is genuinely the sum of its parts.",
        "The star shortcut is the power rule. You already earned it for the square: the tilt of x² is 2x. Run the same ritual on the cube and the expansion coughs up 3x². Do it once more and a pattern locks in: the exponent comes down in front, and the exponent drops by one. That pattern is not a lucky coincidence of small examples — the binomial expansion of (x+h)ⁿ guarantees that exactly one term survives the divide-and-shrink, and it is always the exponent-times-x-to-one-less term. The rule is a pre-computed definition.",
        "Two famous sightings before we move on. The growth story eˣ is its own tilt machine — that self-matching property is precisely why this particular number e is famous at all. And the tilt of the sine wave is the cosine wave: you can watch it in the lab by switching to the sin preset and dragging — the tangent readout always shows the cosine of where you stand. Crest of the wave: tilt zero, the story resting for an instant. Steepest climb, halfway up: tilt one. Both facts verify numerically to six decimals, which is the standard this course demands before you trust anything.",
      ],

      terminology: [
        {
          term: "Power rule",
          symbol: "d/dx xⁿ = n·xⁿ⁻¹",
          plain: "Exponent comes down in front; the exponent drops by one.",
          formal: "For any n, the derivative of xⁿ is n·xⁿ⁻¹ — earned from the binomial expansion of (x+h)ⁿ.",
        },
        {
          term: "Constant multiple rule",
          symbol: "(c·f)′ = c·f′",
          plain: "Doubling a story doubles its tilt; constants ride along.",
          formal: "The derivative of c times f is c times the derivative of f.",
        },
        {
          term: "Sum rule",
          symbol: "(f + g)′ = f′ + g′",
          plain: "Tilts add: differentiate the pieces, add the results.",
          formal: "The derivative of a sum is the sum of the derivatives, term by term.",
        },
        {
          term: "Constant rule",
          symbol: "d/dx c = 0",
          plain: "Flat is flat: a constant story adds height, never tilt.",
          formal: "The derivative of a constant function is zero everywhere.",
        },
        {
          term: "Binomial expansion",
          symbol: "(x+h)ⁿ",
          plain: "The unpacking of a power of a sum into its terms.",
          formal: "(x+h)ⁿ = xⁿ + n·xⁿ⁻¹·h + (terms carrying h² and higher powers).",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -1.5,
            xMax: 1.5,
            yMin: -4,
            yMax: 7,
            curves: [
              { expr: "x**3", label: "the story: y = x³", color: "#7c3aed" },
              { expr: "3*x**2", label: "the tilt line: y = 3x²", color: "#0ea5e9" },
            ],
            points: [
              { x: -1, y: 3, label: "f′(−1) = 3" },
              { x: 0, y: 0, label: "f′(0) = 0: resting instant" },
              { x: 1, y: 3, label: "f′(1) = 3" },
            ],
            caption:
              "The cube and its tilt line 3x². The tilt line never dips below zero, so the cube climbs everywhere — but at x = 0 the tilt is momentarily zero: a resting instant on the way up, not a valley bottom. Flat for a moment is not flat for a stretch.",
          },
        },
        {
          kind: "lab",
          lab: "tangent",
          title: "Pick the sin preset: the tangent readout tracks cos(x₀) as you drag",
        },
      ],

      derivation: {
        title: "Earning the power rule: what survives of (x+h)ⁿ",
        intro:
          "Instead of trusting the pattern from two examples, we prove it once for every power — and the whole argument is one expansion plus the shrinking-gap ritual you already own.",
        steps: [
          {
            do: "Write the difference quotient for the n-th power story.",
            math: "((x+h)ⁿ − xⁿ) ÷ h",
          },
          {
            do: "Unpack the power with the binomial expansion.",
            math: "(x+h)ⁿ  =  xⁿ  +  n·xⁿ⁻¹·h  +  (terms carrying h² or higher)",
            why: "Every term of the expansion is a power of x times a power of h; only the first term has no h at all.",
          },
          {
            do: "Subtract xⁿ: the lone no-h term dies, everything else keeps at least one h.",
            math: "n·xⁿ⁻¹·h  +  (terms carrying h² or higher)",
          },
          {
            do: "Divide by h: every surviving term gives up exactly one h.",
            math: "n·xⁿ⁻¹  +  (terms still carrying h, or higher)",
            why: "Dividing h² by h leaves h; dividing h³ by h leaves h² — the leftovers stay h-contaminated.",
          },
          {
            do: "Let h → 0: every h-contaminated term dies with h.",
            math: "n·xⁿ⁻¹  survives alone",
          },
          {
            do: "Collect the earned rule, and check it against the work you already did by hand.",
            math: "d/dx xⁿ = n·xⁿ⁻¹;    x² → 2x ✓ (d-04),    x³ → 3x² ✓",
          },
        ],
        result:
          "The power rule is earned, not guessed: in the expansion of (x+h)ⁿ exactly one term — n·xⁿ⁻¹·h — survives the division and the shrink. Write it as the rule: d/dx xⁿ = n·xⁿ⁻¹.",
      },

      examples: [
        {
          title: "Example 1 — A polynomial, term by term",
          problem:
            "Differentiate f(x) = 2x³ − 5x² + 7x − 4 using the rules, evaluate f′(2), and verify the value with a central difference.",
          steps: [
            { do: "Power rule on each power, constant multiple riding along.", math: "2x³ → 2·3x² = 6x²;    −5x² → −10x;    7x → 7" },
            { do: "The constant −4 is flat: zero tilt.", math: "−4 → 0" },
            { do: "Sum rule: assemble.", math: "f′(x) = 6x² − 10x + 7" },
            { do: "Evaluate at x = 2.", math: "f′(2) = 24 − 20 + 7 = 11" },
            { do: "Machine check: the central difference at x = 2.", math: "(f(2+h) − f(2−h)) ÷ 2h ≈ 11.000000 ✓" },
          ],
          answer:
            "f′(x) = 6x² − 10x + 7, and f′(2) = 11, confirmed numerically to six decimals. Four rules, one line of work — each step a pre-computed piece of the definition.",
          check: {
            code: "def f(x):\n    return 2 * x ** 3 - 5 * x ** 2 + 7 * x - 4\n\ndef fp(x):\n    return 6 * x ** 2 - 10 * x + 7\n\nprint('rule value at 2 :', fp(2))\nprint('central value   :', (f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6)",
            output: "rule value at 2 : 11\ncentral value   : 11.000000002425736",
            note: "Rule and definition agree to six decimals — the shortcut is honest.",
          },
        },
        {
          title: "Example 2 — The wave's tilt",
          problem:
            "The tilt of the sine story is the cosine story. Read the tilt at x = 0, at x = π/2 (the wave's crest) and at x = 1, then verify each with a central difference.",
          steps: [
            { do: "The rule.", math: "d/dx sin(x) = cos(x)" },
            { do: "At x = 0: the tilt is cos 0 = 1 — the famous pocket fact from d-02 is exactly this.", math: "sin(x)/x → 1 as x → 0  IS  'tilt of sin at 0 equals 1'" },
            { do: "At the crest x = π/2.", math: "cos(π/2) = 0 — the wave rests for an instant at the top" },
            { do: "At x = 1.", math: "cos(1) ≈ 0.540302" },
          ],
          answer:
            "Tilts: 1 at the origin, 0 at the crest, ≈ 0.5403 at x = 1 — all confirmed numerically. The number you measured as sin(x)/x → 1 in the limits lesson turns out to have been the derivative of sine all along.",
          check: {
            code: "import math\n\nfor x in (0.0, math.pi / 2, 1.0):\n    est = (math.sin(x + 1e-6) - math.sin(x - 1e-6)) / 2e-6\n    print(f'x = {x:5.3f}: numerical tilt {est:.6f}, cos(x) {math.cos(x):.6f}')",
            output: "x = 0.000: numerical tilt 1.000000, cos(x) 1.000000\nx = 1.571: numerical tilt 0.000000, cos(x) 0.000000\nx = 1.000: numerical tilt 0.540302, cos(x) 0.540302",
          },
        },
      ],

      programming: {
        intro:
          "The claim 'the tilt of sin is cos' deserves the same six-decimal evidence standard as everything else in this course. The program below sweeps the wave at several points, computes each tilt by central difference, and prints the gap to the cosine claim next to it.",
        code: "import math\n\nprint('tilt of sin, measured numerically vs the cos claim:')\nfor x in (0.0, 0.5, 1.0, math.pi / 2):\n    est = (math.sin(x + 1e-6) - math.sin(x - 1e-6)) / 2e-6\n    claim = math.cos(x)\n    print(f'  x = {x:5.3f}   measured {est:8.5f}   cos(x) {claim:8.5f}   gap {abs(est - claim):.6f}')",
        output: "tilt of sin, measured numerically vs the cos claim:\n  x = 0.000   measured  1.00000   cos(x)  1.00000   gap 0.000000\n  x = 0.500   measured  0.87758   cos(x)  0.87758   gap 0.000000\n  x = 1.000   measured  0.54030   cos(x)  0.54030   gap 0.000000\n  x = 1.571   measured  0.00000   cos(x)  0.00000   gap 0.000000",
        explanation: [
          "Every row agrees with cos(x) to six decimals — the rule is not a rumor; it survives measurement.",
          "At x = π/2 ≈ 1.571 the measured tilt is 0.000000: the wave's crest, where the story rests for an instant.",
          "At x = 0 the measured tilt is 1.000000 — the very number the limits lesson watched as sin(x)/x → 1.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Backpropagation is these rules industrialized. A network's loss is assembled from sums, constant multiples, powers and composed pieces, so its per-weight derivatives are computed by applying exactly these rules, layer by layer, in reverse order. Automatic-differentiation engines — the gradient machinery inside PyTorch, JAX and TensorFlow — are, at heart, rule-appliers at enormous scale: every training step is millions of power-rule and sum-rule applications.",
          "The power rule even prices regularization. L2 weight decay adds a penalty of (λ/2)w² to the loss for every weight w, and the power rule turns that penalty into a pull of λw toward zero — the shrinkage force that keeps weights small and models honest. One line of the rulebook, doing daily work in millions of trained models.",
          "The famous family sightings matter too: softmax turns raw scores into probabilities through eˣ, and the fact that eˣ is its own tilt machine is what makes softmax's gradients clean; and the sigmoid's celebrated derivative σ′ = σ(1−σ) — which the next lesson's chain rule will unpack — is what allowed early neural networks to train at all.",
        ],
        usedBy: ["automatic differentiation (PyTorch, JAX, TensorFlow)", "backpropagation", "L2 weight decay: the pull λw", "softmax gradients (eˣ is its own tilt)"],
      },

      exercises: [
        {
          id: "d-05-e1",
          tier: "beginner",
          title: "Rule practice with a machine check",
          prompt:
            "Let g(x) = 4x⁵ − x³ + 6. Use the rules to find g′(x), evaluate g′(2), and verify the value with a central difference. Then say at which inputs the story is falling.",
          hint: "Power rule term by term; the constant 6 contributes nothing. The story falls where the tilt line is negative.",
          solution: {
            approach:
              "Differentiate term by term with the power and constant-multiple rules, evaluate at 2, verify numerically, then read the sign of the tilt line to find where the story falls.",
            steps: [
              { do: "Power rule with constants riding along.", math: "4x⁵ → 20x⁴;    −x³ → −3x²;    6 → 0" },
              { do: "Assemble.", math: "g′(x) = 20x⁴ − 3x²" },
              { do: "Evaluate at x = 2.", math: "g′(2) = 20×16 − 3×4 = 320 − 12 = 308" },
              { do: "Where does the story fall? Factor the tilt line.", math: "g′(x) = x²(20x² − 3) < 0   ⇔   20x² < 3   ⇔   |x| < √(3/20) ≈ 0.387" },
            ],
            answer:
              "g′(x) = 20x⁴ − 3x², and g′(2) = 308, confirmed by central difference. The story falls only inside the narrow band |x| < 0.387 — everywhere else this steep story is climbing.",
            check: {
              code: "def g(x):\n    return 4 * x ** 5 - x ** 3 + 6\n\nprint('rule: g at 2 tilts', 20 * 2 ** 4 - 3 * 2 ** 2)\nprint('central difference :', (g(2 + 1e-6) - g(2 - 1e-6)) / 2e-6)",
              output: "rule: g at 2 tilts 308\ncentral difference : 308.0000000110772",
            },
          },
        },
        {
          id: "d-05-e2",
          tier: "intermediate",
          title: "Symmetric windows and the midpoint tilt",
          prompt:
            "A server's load is modelled by r(t) = 3t² + 2t + 150, with t in hours since launch. (a) Find r′(t) and evaluate r′(5). (b) Compute the average rate of change over the symmetric window [4, 6]. (c) Explain why the two numbers agree exactly — and why they would not if the window were [4, 5].",
          hint: "For (c), expand the rise over a symmetric window around 5 and watch which terms cancel; compare with a one-sided window.",
          solution: {
            approach:
              "Differentiate with the rules, compute the symmetric window's rise over run, then explain the exact agreement by expanding the symmetric rise and noting which curvature terms cancel.",
            steps: [
              { do: "Rules, term by term.", math: "r′(t) = 6t + 2" },
              { do: "At t = 5.", math: "r′(5) = 32 units per hour" },
              { do: "Symmetric window [4, 6]: snapshot values r(4) = 206, r(6) = 270.", math: "(270 − 206) ÷ 2 = 32 ✓" },
              { do: "Why exact: over a symmetric window the curvature terms cancel.", math: "r(5+d) − r(5−d) = (3(5+d)² + 2(5+d)) − (3(5−d)² + 2(5−d)) — the d² terms cancel, leaving a rise exactly proportional to the run" },
              { do: "A one-sided window does not get that cancellation: its average matches the tilt at its own middle, not at 5.", math: "r(5) = 235;   (235 − 206) ÷ 1 = 29 = r′(4.5) ≠ 32 = r′(5)" },
            ],
            answer:
              "r′(5) = 32 and the symmetric window [4, 6] also averages exactly 32 — symmetric gaps cancel the curvature, so the window's average equals the midpoint tilt (the central-difference trick again). The one-sided window [4, 5] averages 29: it measures the tilt near its own middle, not at 5.",
            check: {
              code: "def r(t):\n    return 3 * t ** 2 + 2 * t + 150\n\nprint('r(4), r(5), r(6):', r(4), r(5), r(6))\nprint('symmetric [4, 6] average:', (r(6) - r(4)) / 2)\nprint('one-sided [4, 5] average:', (r(5) - r(4)) / 1)\nprint('rule tilt at 5:', 6 * 5 + 2)",
              output: "r(4), r(5), r(6): 206 235 270\nsymmetric [4, 6] average: 32.0\none-sided [4, 5] average: 29.0\nrule tilt at 5: 32",
            },
          },
        },
        {
          id: "d-05-e3",
          tier: "advanced",
          title: "Unpack the wave: why the tilt of sin is cos",
          prompt:
            "Use the addition identity sin(x + h) = sin x·cos h + cos x·sin h to unpack the difference quotient of the sine story into two pieces. Apply the two pocket limits — sin(h)/h → 1 (measured in d-02) and (cos h − 1)/h → 0 (verify this one numerically) — to identify the tilt machine, then read off the tilt at x = 0, x = π/2 and x = 1.",
          hint: "Group the quotient as sin x·(cos h − 1)/h + cos x·(sin h)/h; only the pieces not carrying an x survive the shrink.",
          solution: {
            approach:
              "Substitute the identity into the difference quotient, regroup so the shrinking pieces stand alone, send h to 0 with the two pocket limits, and read the surviving x-dependent factor.",
            steps: [
              { do: "Substitute the identity into the numerator.", math: "(sin(x+h) − sin x) ÷ h  =  (sin x·cos h + cos x·sin h − sin x) ÷ h" },
              { do: "Regroup: the two shrinking pieces stand alone.", math: "=  sin x·(cos h − 1)/h  +  cos x·(sin h)/h" },
              { do: "Pocket limits as h → 0 (the second verified in the check).", math: "(cos h − 1)/h → 0;    (sin h)/h → 1" },
              { do: "Survivors only.", math: "d/dx sin(x) = sin x·0 + cos x·1 = cos x" },
              { do: "Read the tilts.", math: "x = 0: 1;    x = π/2: 0;    x = 1: cos 1 ≈ 0.540302" },
            ],
            answer:
              "The tilt machine of sine is cosine — not by fiat but by one identity plus the two pocket limits. Tilts: 1 at the origin (d-02's famous limit, finally explained), 0 at the crest, ≈ 0.5403 at x = 1.",
            check: {
              code: "import math\n\nprint('pocket limit (cos h - 1) / h:')\nfor h in (0.1, 0.01, 0.001):\n    print(f'  h = {h:6.3f}: {(math.cos(h) - 1) / h:.6f}')\nfor x in (0.0, math.pi / 2, 1.0):\n    est = (math.sin(x + 1e-6) - math.sin(x - 1e-6)) / 2e-6\n    print(f'tilt of sin at {x:5.3f}: {est:.6f}  (cos says {math.cos(x):.6f})')",
              output: "pocket limit (cos h - 1) / h:\n  h =  0.100: -0.049958\n  h =  0.010: -0.005000\n  h =  0.001: -0.000500\ntilt of sin at 0.000: 1.000000  (cos says 1.000000)\ntilt of sin at 1.571: 0.000000  (cos says 0.000000)\ntilt of sin at 1.000: 0.540302  (cos says 0.540302)",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-05-q1",
          prompt: "d/dx x⁵ =",
          options: ["5x⁴", "5x⁵", "x⁴", "4x⁵"],
          correctIndex: 0,
          explanation:
            "Exponent down in front, exponent drops by one: 5x⁴. Answering 5x⁵ multiplies by the exponent but forgets to drop it; answering 4x⁵ drops the exponent but forgets to bring it down front.",
        },
        {
          id: "d-05-q2",
          prompt: "d/dx (x³ + 7) =",
          options: ["3x² + 7", "3x²", "3x² + 1", "x² + 7"],
          correctIndex: 1,
          explanation:
            "The constant 7 is flat, and flat stories add no tilt: d/dx 7 = 0, so the answer is 3x². Carrying the 7 along is the classic trap — constants survive every other operation you know, which is exactly why their vanishing here feels wrong.",
        },
        {
          id: "d-05-q3",
          prompt: "The tilt of the sine story at x = 0 is:",
          options: ["1", "0", "0.5403", "undefined"],
          correctIndex: 0,
          explanation:
            "The tilt machine of sin is cos, and cos(0) = 1 — the same fact you measured as sin(x)/x → 1 in the limits lesson. 0.5403 is cos(1), the tilt one radian in; 0 is the tilt at the wave's crest.",
        },
      ],

      misconceptions: [
        {
          myth: "The power rule means 'multiply by the exponent' — d/dx x³ = 3x³.",
          why: "Half the rule is easier to remember than the whole.",
          reality:
            "The exponent comes down AND drops by one: d/dx x³ = 3x². The expansion shows why: only the 3x²h term of (x+h)³ survives the divide-and-shrink.",
        },
        {
          myth: "Constants survive differentiation.",
          why: "They survive addition, subtraction, multiplication — every operation met before this one.",
          reality:
            "Flat is flat: d/dx (x² + 5) = 2x. A constant adds height to a story at every input equally, so it contributes nothing to how fast the story is moving — zero tilt, always.",
        },
        {
          myth: "The rules replace the definition.",
          why: "Rules are faster, so they feel like the real mathematics.",
          reality:
            "Every rule is a pre-computed definition — you just watched the binomial expansion earn the power rule. When a story arrives that the rulebook does not cover, the shrinking-gap ritual still works; the rules are the map, not the territory.",
        },
      ],

      takeaways: [
        "Power rule, earned: in (x+h)ⁿ exactly one term survives the divide-and-shrink — n·xⁿ⁻¹·h — so d/dx xⁿ = n·xⁿ⁻¹.",
        "Tilts add and constants ride along: differentiate term by term, and flat pieces contribute zero.",
        "The tilt of sin is cos — one identity plus the two pocket limits — and sin(x)/x → 1 was this fact in disguise all along.",
        "eˣ is its own tilt machine; that self-matching property is the reason the number e is famous.",
        "Every rule here is a pre-computed definition: unpackable on demand, never taken on faith.",
      ],
    },

    // =========================================================================
    // d-06 — CHAIN RULE
    // =========================================================================
    {
      slug: "d-06",
      title: "The Chain Rule: Derivatives of Machines in Series",
      minutes: 35,
      summary:
        "Composite functions are machines wired in series — output of one feeding the next — and the tilt of the pair is the product of the tilts: outer slope measured at the inner value, times inner slope.",
      objectives: [
        "Recognize composition: one machine's output feeding the next machine's input",
        "Apply the chain rule (f∘g)′(x) = f′(g(x))·g′(x) — and read it aloud correctly",
        "Say why rates multiply for machines in series, and where the outer tilt must be measured",
        "Verify a chain-rule answer numerically to six decimals",
      ],
      prerequisites: ["d-05"],

      analogy: {
        scene:
          "You are riding an old freight bicycle through a hilly city, and the drivetrain is two linkages in series. Your pedals turn a small front gear; a chain drags that motion onto a big rear gear; the rear gear turns the wheel. Front linkage: three wheel-revolutions for every pedal-revolution when you switch down. You know each linkage's ratio separately — and you know that together they multiply, because that is what linkages in series do. Nobody adds gear ratios; three-to-one into two-to-one is six-to-one, and the hill confirms it.",
        bridge:
          "Composed functions are exactly those two linkages: one machine's output feeds the next. The chain rule is the statement that the tilt of the pair is the product of the tilts — outer machine's ratio, measured at what the inner machine actually delivered, times the inner machine's ratio.",
      },

      intuition: [
        "Wire two machines in series and ask the honest question: when the raw input nudges a hair, how fast does the final output move? You already know each machine's local behaviour — that is what d-04's tilt machine reports. The first machine multiplies small input nudges by its own tilt. Whatever arrives at the second machine is that machine's input, and it multiplies it by its own tilt. Two multiplications in a row compound into one: a machine that triples small changes feeding a machine that doubles them is, overall, a machine that sextuples them. Rates in series multiply, for the same reason gear ratios do.",
        "One precision matters, and it is where nearly everyone trips. The outer machine's tilt must be measured at the value the inner machine actually delivered — not at the raw input. Sine behaves differently at 0.3 than at 3, so if the inner machine currently outputs 0.3, it is sine's behaviour near 0.3 that matters. The recipe to memorize is inside-out: take the inner machine's tilt at the raw input, take the outer machine's tilt at the inner's output, multiply. Not 'outer at x' — 'outer at what x became'.",
        "The rule earns its name honestly: it chains. Real systems are rarely one machine but a whole assembly line of them — and when you need the tilt of a three-deep stack, you apply the rule twice, link by link, multiplying local rates down the chain. Forget a link — differentiate the outer machine but ignore the inner one's tilt — and your answer is wrong everywhere the inner machine is not moving at exactly rate 1, which is almost everywhere. The numbers below make that failure loud and measurable.",
      ],

      terminology: [
        {
          term: "Composite function",
          symbol: "f(g(x))",
          plain: "Two machines in series: the first's output is the second's input.",
          formal: "The function x → f(g(x)); written f∘g and read 'f after g'.",
        },
        {
          term: "Inner function",
          symbol: "g(x)",
          plain: "The first machine in the series — the one that touches the raw input.",
          formal: "The function applied first in a composition.",
        },
        {
          term: "Outer function",
          symbol: "f(u)",
          plain: "The second machine — the one that touches only the first machine's output.",
          formal: "The function applied last in a composition.",
        },
        {
          term: "Chain rule",
          symbol: "(f∘g)′(x) = f′(g(x))·g′(x)",
          plain: "Tilt of the pair = outer tilt at the inner's output, times inner tilt.",
          formal: "The derivative of a composition is the product of the outer derivative evaluated at the inner value and the inner derivative.",
        },
        {
          term: "Local rate",
          plain: "How strongly one machine multiplies the small changes it receives, right here.",
          formal: "The machine's derivative at its current operating point.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "tangent",
          title: "Warm up in the slope lab, then meet the series machine below",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["x", "square it: u = x²", "sine it: sin(u)"]),
            caption:
              "The machine sin(x²) unpacked: the raw input x feeds a squaring machine, whose output u feeds a sine machine. Each box multiplies small changes by its own local rate — and the local rates multiply.",
            alt: "A flow diagram with three boxes: x, then a squaring machine producing u = x squared, then a sine machine producing sin of u.",
          },
        },
      ],

      derivation: {
        title: "Why rates multiply: the engineer's derivation of the chain rule",
        intro:
          "This is a careful rates argument rather than a formal proof — a full proof upgrades each 'about' into 'arbitrarily precisely', but the logic of the multiplication is exactly the one below, with no leaps.",
        steps: [
          {
            do: "Name the series: the inner machine u = g(x) feeds the outer machine y = f(u).",
            math: "x  →  g  →  u  →  f  →  y",
          },
          {
            do: "Nudge the raw input by a small h. The inner machine multiplies that nudge by its local rate.",
            math: "Δu  ≈  g′(x) · h",
            why: "That is what the tilt means for small moves — d-04's whole business.",
          },
          {
            do: "That output nudge arrives as the outer machine's input, which multiplies it by its own local rate at u.",
            math: "Δy  ≈  f′(u) · Δu  =  f′(g(x)) · g′(x) · h",
            why: "The outer tilt is measured at u — the value actually delivered — not at x.",
          },
          {
            do: "Divide through by h to convert the move into a rate.",
            math: "Δy ÷ h  ≈  f′(g(x)) · g′(x)",
          },
          {
            do: "Let h → 0: the approximation crumbs die with h — each machine's tilt describes its behaviour ever more precisely as nudges shrink.",
            math: "(f∘g)′(x)  =  f′(g(x)) · g′(x)",
          },
          {
            do: "Sanity-check the shape: a product of two rates, one per linkage.",
            math: "rate of the pair  =  (outer rate at inner's output) × (inner rate at x)",
          },
        ],
        result:
          "The chain rule: (f∘g)′(x) = f′(g(x))·g′(x) — machines in series multiply their local rates, and the outer rate is always measured at the inner machine's delivered value.",
      },

      examples: [
        {
          title: "Example 1 — sin(x²): a wave riding a parabola",
          problem:
            "Find the tilt of y = sin(x²) at x = 1 and at x = 1.5, using the chain rule, and verify both numerically. At the second point the composite story is falling — explain why, even though x² itself is growing.",
          steps: [
            { do: "Identify the series: inner u = x², outer sin(u).", math: "x  →  square  →  u = x²  →  sine  →  sin(u)" },
            { do: "Inner tilt: the squaring machine's tilt is 2x.", math: "g′(x) = 2x" },
            { do: "Outer tilt at the inner's delivered value: sine's tilt at u is cos(u).", math: "f′(u) = cos(u)   →   f′(x²) = cos(x²)" },
            { do: "Multiply: the composite tilt.", math: "d/dx sin(x²) = cos(x²) · 2x" },
            { do: "Evaluate at x = 1.", math: "cos(1) · 2 = 2 × 0.540302 ≈ 1.080605" },
            { do: "Evaluate at x = 1.5: the inner delivers u = 2.25, past the sine crest.", math: "cos(2.25) · 3 ≈ −0.628174 × 3 ≈ −1.884521 — falling" },
          ],
          answer:
            "Tilt at 1: 2·cos(1) ≈ 1.0806 (climbing). Tilt at 1.5: 3·cos(2.25) ≈ −1.8845 (falling). The story falls because the inner machine has carried the input past π/2 ≈ 1.571 — sine's own crest — so sine is descending faster than x² is rising: the outer machine's mood wins when its rate is bigger.",
          check: {
            code: "import math\n\ndef f(x):\n    return math.sin(x ** 2)\n\nfor x in (1.0, 1.5):\n    est = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6\n    chain = math.cos(x ** 2) * 2 * x\n    print(f'x = {x:3.1f}: chain rule {chain:9.6f}, measured {est:9.6f}')",
            output: "x = 1.0: chain rule  1.080605, measured  1.080605\nx = 1.5: chain rule -1.884521, measured -1.884521",
            note: "Chain rule and central difference agree to six decimals at both points.",
          },
        },
        {
          title: "Example 2 — Two roads to the same tilt: (2x + 1)²",
          problem:
            "Differentiate y = (2x + 1)² twice: once by the chain rule, once by expanding first. Show the answers are identical, and evaluate both at x = 2.",
          steps: [
            { do: "Chain road: inner u = 2x + 1 (tilt 2), outer u² (tilt 2u at u).", math: "d/dx (2x+1)² = 2(2x+1) · 2 = 4(2x + 1)" },
            { do: "Expand road: multiply out the square first.", math: "(2x+1)² = 4x² + 4x + 1   →   tilt = 8x + 4" },
            { do: "Same answer: 4(2x + 1) = 8x + 4.", math: "4(2x+1) = 8x + 4 ✓ — the two roads agree everywhere" },
            { do: "Evaluate at x = 2.", math: "8(2) + 4 = 20" },
          ],
          answer:
            "Both roads give 8x + 4, which is 20 at x = 2. The chain rule is not an extra belief to accept on faith — on ground where expanding is possible, it reproduces exactly what expanding proves, and on ground where expanding is hopeless (sin(x²) has no useful expanded form), it keeps working.",
          check: {
            code: "def f(x):\n    return (2 * x + 1) ** 2\n\nprint('chain road at 2 :', 2 * (2 * 2 + 1) * 2)\nprint('expand road at 2:', 8 * 2 + 4)\nprint('measured        :', (f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6)",
            output: "chain road at 2 : 20\nexpand road at 2: 20\nmeasured        : 20.00000000279556",
          },
        },
      ],

      programming: {
        intro:
          "A chain-rule answer is cheap to check and should always be checked: measure the composite's tilt by central difference and hold it next to the rule's product. The program below does exactly that for sin(x²) at four inputs — including a point where the tilt is negative.",
        code: "import math\n\ndef f(x):\n    return math.sin(x ** 2)\n\ndef chain(x):\n    return math.cos(x ** 2) * 2 * x\n\nprint('tilt of sin(x^2): chain rule vs measurement')\nfor x in (0.5, 1.0, 1.5, 2.0):\n    est = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6\n    print(f'  x = {x:4.1f}   chain {chain(x):10.6f}   measured {est:10.6f}   gap {abs(chain(x) - est):.2e}')",
        output: "tilt of sin(x^2): chain rule vs measurement\n  x =  0.5   chain   0.968912   measured   0.968912   gap 1.29e-11\n  x =  1.0   chain   1.080605   measured   1.080605   gap 7.73e-14\n  x =  1.5   chain  -1.884521   measured  -1.884521   gap 1.45e-10\n  x =  2.0   chain  -2.614574   measured  -2.614574   gap 7.38e-11",
        explanation: [
          "Every row agrees to six decimals: the product cos(x²)·2x really is the composite's tilt.",
          "At x = 1.5 the tilt is negative — the wave is riding down the far side of its crest while the parabola underneath keeps climbing.",
          "Notice the tilt at x = 2 is about −2.61: bigger inputs make the inner machine's 2x factor larger, so the composite wiggles ever faster — composition can manufacture speed.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Backpropagation is the chain rule, applied industrially. A deep network is a long series of machines — weights, then nonlinearity, then more weights — and the loss is the last machine in the chain. Training needs the tilt of the loss with respect to every weight, and it gets them by walking the chain backward, multiplying local rates link by link. Every 'backward pass' in PyTorch or JAX is this lesson's rule, executed millions of times.",
          "The multiplication also explains deep learning's most famous failure modes. Each sigmoid link multiplies passing signals by at most 0.25 — its steepest local rate — so a twenty-layer stack can multiply twenty small factors together and the signal (and the learning signal) dies to almost nothing: the vanishing gradient problem that stalled deep networks for years and pushed the field toward ReLU, whose local rate is a flat 1 on its active side. Multiply factors above 1 instead and you get the mirror problem: exploding gradients, tamed in practice by gradient clipping.",
          "Composition is also why models can be flexible at all: softmax of a matrix multiply of an embedding — every interesting model is nested machines, and the chain rule is the toll you pay to know how the whole stack tilts.",
        ],
        usedBy: ["backpropagation", "deep layer stacks", "vanishing/exploding gradients", "composite activations (softmax of an affine map)"],
      },

      exercises: [
        {
          id: "d-06-e1",
          tier: "beginner",
          title: "First chain: a square around a line",
          prompt:
            "Consider y = (3x + 1)². (a) Name the inner machine and the outer machine, with their tilts. (b) Apply the chain rule to find the composite tilt. (c) Evaluate it at x = 2 and confirm the answer by expanding the square first and differentiating the result.",
          hint: "Inner: 3x + 1 with tilt 3. Outer: u² with tilt 2u, measured at u = 3x + 1.",
          solution: {
            approach:
              "Identify the two machines and their local rates, multiply per the chain rule, then check the whole thing against the expand-first road, which is available here because the outer machine is just a square.",
            steps: [
              { do: "The series.", math: "x → (3x + 1) → u² → (3x + 1)²" },
              { do: "Local rates.", math: "inner tilt = 3;    outer tilt at u = 2u" },
              { do: "Chain rule.", math: "d/dx (3x+1)² = 2(3x+1) · 3 = 6(3x + 1)" },
              { do: "Evaluate at x = 2.", math: "6 × 7 = 42" },
              { do: "Expand road: (3x+1)² = 9x² + 6x + 1.", math: "tilt = 18x + 6;   at x = 2: 36 + 6 = 42 ✓" },
            ],
            answer:
              "The composite tilt is 6(3x + 1), which is 42 at x = 2 — and the expand-first road (18x + 6) agrees exactly. Outer tilt at the inner's value, times inner tilt: 2·7·3.",
            check: {
              code: "def f(x):\n    return (3 * x + 1) ** 2\n\nprint('chain road :', 2 * (3 * 2 + 1) * 3)\nprint('expand road:', 18 * 2 + 6)\nprint('measured   :', (f(2 + 1e-6) - f(2 - 1e-6)) / 2e-6)",
              output: "chain road : 42\nexpand road: 42\nmeasured   : 41.99999999698889",
            },
          },
        },
        {
          id: "d-06-e2",
          tier: "intermediate",
          title: "A falling wave: sin(x²) past the crest",
          prompt:
            "Evaluate the tilt of y = sin(x²) at x = √π exactly (leave the answer in terms of √π), then as a decimal, and say what the sign means for the story there. Verify with a central difference. Then explain why the tilt there is as large in size as it is — which machine is contributing the big factor?",
          hint: "At x = √π the inner machine delivers exactly u = π. What is cos(π), and what is the inner tilt 2x there?",
          solution: {
            approach:
              "Feed the special input through the series by hand: compute the inner value and the inner tilt, look up the outer tilt at that exact inner value, multiply, and interpret the sign; finish with the numeric check.",
            steps: [
              { do: "Inner machine at x = √π.", math: "u = (√π)² = π;    inner tilt = 2√π ≈ 3.5449" },
              { do: "Outer tilt at u = π: sine's tilt there is cos(π).", math: "cos(π) = −1" },
              { do: "Multiply.", math: "tilt = −1 · 2√π = −2√π ≈ −3.5449" },
              { do: "The sign: the composite story is falling at that input.", math: "sin(x²) is coming down from its crest at x² = π/2, heading to sin(π) = 0" },
              { do: "Why so large: the inner machine's factor 2√π ≈ 3.54 multiplies the outer's full −1 — deep in the series, big inner rates amplify the outer's moods.", math: "|tilt| = 2√π ≈ 3.5449" },
            ],
            answer:
              "The tilt at x = √π is exactly −2√π ≈ −3.5449: the story is falling, and steeply, because the squaring machine is turning the input into new radians fast (factor 2√π) while sine descends at its maximum rate (−1). Confirmed numerically.",
            check: {
              code: "import math\n\ndef f(x):\n    return math.sin(x ** 2)\n\nx = math.sqrt(math.pi)\nest = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6\nprint(f'x = sqrt(pi) = {x:.6f}')\nprint('chain rule :', -2 * math.sqrt(math.pi))\nprint('measured   :', est)",
              output: "x = sqrt(pi) = 1.772454\nchain rule : -3.5449077018110318\nmeasured   : -3.5449077015951156",
            },
          },
        },
        {
          id: "d-06-e3",
          tier: "advanced",
          title: "Backprop's bread and butter: the sigmoid's tilt",
          prompt:
            "The squashing machine σ(z) = 1/(1 + e⁻ᶻ) turns any number into a value between 0 and 1, and it sits inside every early neural network. Using the chain rule (write σ as the composition (1 + e⁻ᶻ)⁻¹, or treat u⁻¹ as the outer machine and 1 + e⁻ᶻ as the inner), show that σ′(z) = σ(z)·(1 − σ(z)), then evaluate the tilt at z = 0 and z = 1 and verify both numerically.",
          hint: "Outer machine u⁻¹ has tilt −u⁻²; inner machine 1 + e⁻ᶻ has tilt −e⁻ᶻ. Then rewrite the result using σ(z) = 1/(1 + e⁻ᶻ) and 1 − σ(z) = e⁻ᶻ/(1 + e⁻ᶻ).",
          solution: {
            approach:
              "Split the sigmoid into its two machines, differentiate each, multiply per the chain rule, then rearrange the product into the famous self-referential form using the definition of σ itself; finish with numeric checks at the two points.",
            steps: [
              { do: "Name the series.", math: "z → (1 + e⁻ᶻ) → u⁻¹ → σ(z)" },
              { do: "Local rates.", math: "inner tilt = −e⁻ᶻ;    outer tilt at u = −u⁻²" },
              {
                do: "Chain rule: multiply, and mind the two minus signs.",
                math: "σ′(z) = (−(1 + e⁻ᶻ)⁻²) · (−e⁻ᶻ) = e⁻ᶻ ÷ (1 + e⁻ᶻ)²",
              },
              { do: "Rewrite with σ: since σ = 1/(1 + e⁻ᶻ), we have e⁻ᶻ/(1 + e⁻ᶻ) = 1 − σ.", math: "σ′(z) = σ(z) · (1 − σ(z))" },
              { do: "At z = 0: σ(0) = 1/2.", math: "σ′(0) = (1/2)(1/2) = 0.25 — the steepest the sigmoid ever gets" },
              { do: "At z = 1.", math: "σ(1) ≈ 0.731059;    σ′(1) ≈ 0.731059 × 0.268941 ≈ 0.196612" },
            ],
            answer:
              "σ′(z) = σ(z)(1 − σ(z)) — the sigmoid's tilt is made of the sigmoid itself. At 0 the tilt is 0.25 (its maximum — which is why deep sigmoid stacks strangle their learning signals), and at 1 it is ≈ 0.1966. Both verified numerically. This exact identity is computed in the backward pass of every network that uses a sigmoid layer.",
            check: {
              code: "import math\n\ndef sigma(z):\n    return 1 / (1 + math.exp(-z))\n\nfor z in (0.0, 1.0):\n    est = (sigma(z + 1e-6) - sigma(z - 1e-6)) / 2e-6\n    rule = sigma(z) * (1 - sigma(z))\n    print(f'z = {z:3.1f}: sigma {sigma(z):.6f}, chain rule {rule:.6f}, measured {est:.6f}')",
              output: "z = 0.0: sigma 0.500000, chain rule 0.250000, measured 0.250000\nz = 1.0: sigma 0.731059, chain rule 0.196612, measured 0.196612",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-06-q1",
          prompt: "d/dx sin(x²) =",
          options: ["cos(x²) · 2x", "cos(x²)", "cos(2x)", "−sin(x²) · 2x"],
          correctIndex: 0,
          explanation:
            "Outer tilt at the inner's value (cos at x²) times the inner tilt (2x). Stopping at cos(x²) is the classic forgotten link — the inner machine's tilt is a factor, not a decoration.",
        },
        {
          id: "d-06-q2",
          prompt: "In the chain rule, the outer machine's tilt is evaluated:",
          options: [
            "at the raw input x",
            "at the inner machine's delivered value g(x)",
            "at the final output y",
            "at h = 0",
          ],
          correctIndex: 1,
          explanation:
            "The outer machine never sees x — it only sees whatever the inner machine hands it, so its behaviour must be sampled at u = g(x). Sine at 0.3 and sine at 3 are different machines, mood-wise.",
        },
        {
          id: "d-06-q3",
          prompt: "The tilt of y = (2x + 1)² at x = 2 is:",
          options: ["20", "10", "4", "25"],
          correctIndex: 0,
          explanation:
            "Chain rule: outer tilt 2u at u = 5, times inner tilt 2: 2×5×2 = 20. Answering 10 forgets the inner machine's factor 2; 4 is the inner tilt alone; 25 is the story's height, not its tilt.",
        },
      ],

      misconceptions: [
        {
          myth: "d/dx sin(x²) = cos(x²) — differentiate the outside and stop.",
          why: "The outer machine is the visible one, and its rule is the one you memorized.",
          reality:
            "The inner machine's tilt is a factor in a product: the full answer is cos(x²)·2x. At x = 1 the forgotten factor is 2 — an answer off by half.",
        },
        {
          myth: "Machines in series add their rates.",
          why: "When stories add, tilts add (the sum rule) — so composition feels like it should behave the same.",
          reality:
            "Composition is wiring, not piling: the second machine amplifies whatever the first produced, so the rates multiply — exactly like gear ratios, 3-to-1 into 2-to-1 being 6-to-1.",
        },
        {
          myth: "Evaluate the outer tilt at the raw input x.",
          why: "x is the number in hand, so it feels like the place to evaluate anything.",
          reality:
            "The outer machine's input is u = g(x), never x. In sin(x²) at x = 2, sine receives u = 4 — and cos(4) ≈ −0.654, not cos(2) ≈ −0.416, is the outer rate that belongs in the product.",
        },
      ],

      takeaways: [
        "Composition is machines in series: the inner machine's output is the outer machine's input.",
        "The chain rule: (f∘g)′(x) = f′(g(x))·g′(x) — outer tilt at the inner's delivered value, times inner tilt.",
        "Rates in series multiply, like gear ratios; forgetting the inner's factor is the single most common differentiation error.",
        "Backpropagation is this rule applied layer by layer in reverse — and vanishing gradients are what happens when many small local rates multiply.",
      ],
    },

    // =========================================================================
    // d-07 — PARTIAL DERIVATIVES
    // =========================================================================
    {
      slug: "d-07",
      title: "Partial Derivatives: Which Dial Moves the Output",
      minutes: 35,
      summary:
        "Functions of two dials, and the partial derivative: freeze one dial, run the slope machine along the other — one honest tilt reading per dial, each saying how the output responds to that knob alone.",
      objectives: [
        "Read a function of two variables as a machine with two dials — price and ad spend, x and y",
        "Compute a partial derivative from the definition: freeze one dial, run the shrinking-gap ritual along the other",
        "Say ∂f/∂x aloud ('dee f dee x') and know what the round d means",
        "Interpret both partials at a point — including the case where one dial's reading is negative",
      ],
      prerequisites: ["d-06", "c-01"],

      analogy: {
        scene:
          "Behind the counter of a good café sits an espresso machine with two dials that matter: grind size and water temperature. The barista training you is blunt: 'Don't touch both at once — you'll learn nothing.' So you freeze the temperature, and turn only the grind, tasting shot after shot: now you know what the grind dial does at this temperature. Tomorrow you freeze the grind and learn the temperature dial the same way. Two dials, two separate lessons — each learned with the other held still.",
        bridge:
          "A function of two variables is that machine: output above every combination of dial settings. A partial derivative is one of those single-dial lessons — the slope machine from d-04, run along one dial with the other frozen. This lesson learns to take both readings.",
      },

      intuition: [
        "One knob was a simplification we quietly enjoyed for four lessons. Real machines have several: sales respond to price and to ad spend; a server's response time responds to load and to cache size; a model's error responds to every one of its weights — often millions of dials at once. The honest picture is a landscape: above every combination of dial settings sits one output height, low in some regions, high in others. You cannot draw a single story line for a landscape, but you can stand on it, and you can ask the question the barista asks: what does THIS dial do, right here?",
        "The answer is the partial derivative, and the recipe is the barista's: freeze every other dial at its current setting, and run exactly the d-04 shrinking-gap ritual along the one dial you care about. The destination of those rises-over-gaps is the tilt along that dial, with the others held still. Do it once per dial and you get one reading each — at the same standing point, the price dial might read −600 sales per euro while the ad dial reads +80 sales per thousand euros. Neither number alone describes the landscape; together they describe its tilt in the two directions you can actually turn.",
        "The symbol is the only new piece of furniture: ∂f/∂x, read aloud 'dee f dee x'. The round d (∂) is the alphabet's honest way of saying 'this is a d from differentiation, but only part of the story — the other dials are frozen'. Say it aloud a few times and it stops being foreign. And notice what the readings are not: they are not one total slope. A landscape has no single tilt — it tilts differently in different directions, and each partial is one direction's story. Which direction combines them all into the steepest climb is such a good question that it gets its own lesson next.",
      ],

      terminology: [
        {
          term: "Function of two variables",
          symbol: "f(x, y)",
          plain: "A machine with two dials: one output for every pair of settings.",
          formal: "A rule assigning to each pair (x, y) exactly one output f(x, y); its graph is a surface over the plane.",
        },
        {
          term: "Partial derivative",
          symbol: "∂f/∂x",
          plain: "The tilt along the x dial with every other dial frozen.",
          formal: "The derivative of f(x, y) with respect to x, holding y constant; computed as lim h→0 (f(x+h, y) − f(x, y)) ÷ h.",
        },
        {
          term: "The ∂ symbol",
          symbol: "∂",
          plain: "A round d, said 'dee' — a derivative's d that admits it is only part of the story.",
          formal: "Notation marking differentiation with respect to one variable while others are held fixed.",
        },
        {
          term: "Slice",
          plain: "The single-dial story you see when you freeze one dial and walk the other.",
          formal: "The curve traced by fixing one input, e.g. the function x → f(x, 1).",
        },
        {
          term: "Holding a variable constant",
          plain: "Freezing a dial at its current setting — not at zero.",
          formal: "Treating one input as a fixed number while differentiating with respect to another.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "gradient-descent",
          title: "Walk the bowl and read both dials' tilts: the panel reports ∇f = (∂f/∂x, ∂f/∂y) live",
        },
        {
          kind: "graph",
          spec: {
            xMin: -3,
            xMax: 3,
            yMin: 0,
            yMax: 12,
            curves: [
              { expr: "x**2 + 3", label: "the slice with y frozen at 1: f(x, 1) = x² + 3", color: "#7c3aed" },
            ],
            points: [
              { x: 2, y: 7, label: "f(2, 1) = 7" },
            ],
            caption:
              "One slice of the bowl f(x, y) = x² + 3y²: freeze the y-dial at 1 and the landscape collapses to this parabola. Its tilt at x = 2 is 4 — and that number is exactly ∂f/∂x at (2, 1). The y-dial's reading at the same point comes from the perpendicular slice.",
          },
        },
      ],

      derivation: {
        title: "Both partials of f(x, y) = x² + 3y² at (2, 1), from the definition",
        intro:
          "No new machinery — the barista's recipe applied twice. Freeze one dial, run the d-04 ritual along the other, then swap roles and do it again. Two honest readings at one standing point.",
        steps: [
          {
            do: "Freeze the y-dial at 1 and write the single-dial story along x.",
            math: "f(x, 1)  =  x² + 3·1²  =  x² + 3",
            why: "Substituting y = 1 turns the two-dial machine into a one-dial story — a parabola lifted by 3.",
          },
          {
            do: "Difference quotient along x, standing at x = 2 (where f(2, 1) = 7).",
            math: "(f(2+h, 1) − f(2, 1)) ÷ h  =  (((2+h)² + 3) − 7) ÷ h",
          },
          {
            do: "Expand: the 4 and the 3 cancel against the 7.",
            math: "(4 + 4h + h² + 3 − 7) ÷ h  =  (4h + h²) ÷ h  =  4 + h",
          },
          {
            do: "Let h → 0: the x-dial's reading at (2, 1).",
            math: "∂f/∂x (2, 1)  =  4",
          },
          {
            do: "Now freeze the x-dial at 2 and write the story along y.",
            math: "f(2, y)  =  2² + 3y²  =  4 + 3y²",
          },
          {
            do: "Difference quotient along y, standing at y = 1.",
            math: "(f(2, 1+h) − f(2, 1)) ÷ h  =  ((4 + 3(1+h)²) − 7) ÷ h  =  (6h + 3h²) ÷ h  =  6 + 3h",
          },
          {
            do: "Let h → 0: the y-dial's reading at the same point.",
            math: "∂f/∂y (2, 1)  =  6",
          },
        ],
        result:
          "At (2, 1) the bowl f(x, y) = x² + 3y² reads ∂f/∂x = 4 and ∂f/∂y = 6: the y-dial moves the output faster there. Two numbers, two directions, one standing point — the landscape's full local story begins with exactly this pair.",
      },

      examples: [
        {
          title: "Example 1 — Same bowl, new standing point",
          problem:
            "For f(x, y) = x² + 3y², compute both partials at (1, 2) and at (−3, 1), and interpret the signs. Verify all four readings numerically.",
          steps: [
            { do: "The tilt machines, once and for all: differentiate each slice.", math: "∂f/∂x = 2x;    ∂f/∂y = 6y" },
            { do: "At (1, 2).", math: "∂f/∂x = 2,    ∂f/∂y = 12 — the y-dial is six times more influential here" },
            { do: "At (−3, 1).", math: "∂f/∂x = −6,    ∂f/∂y = 6" },
            { do: "Interpret the negative reading: nudging x UP at (−3, 1) LOWERS the output — you are on the left flank of the bowl, walking x toward 0 is walking downhill.", math: "x = −3 → −2.9: f goes from 12 to 11.41 ✓ down" },
          ],
          answer:
            "At (1, 2): readings 2 and 12. At (−3, 1): readings −6 and 6 — the x-dial's negative sign says you are on the bowl's left flank, where raising x climbs you toward the low ground at the origin. One point can have a negative partial and a positive one at the same time: dials disagree about which way is better.",
          check: {
            code: "def f(x, y):\n    return x ** 2 + 3 * y ** 2\n\ndef px(x, y, h=1e-6):\n    return (f(x + h, y) - f(x - h, y)) / (2 * h)\n\ndef py(x, y, h=1e-6):\n    return (f(x, y + h) - f(x, y - h)) / (2 * h)\n\nfor pt in ((1, 2), (-3, 1)):\n    print(f'at {pt}: x-dial {px(*pt):8.4f}, y-dial {py(*pt):8.4f}')\nprint('flank check: f(-3, 1) =', f(-3, 1), ' f(-2.9, 1) =', round(f(-2.9, 1), 2))",
            output: "at (1, 2): x-dial   2.0000, y-dial  12.0000\nat (-3, 1): x-dial  -6.0000, y-dial   6.0000\nflank check: f(-3, 1) = 12  f(-2.9, 1) = 11.41",
          },
        },
        {
          title: "Example 2 — Price and ad spend",
          problem:
            "A shop models weekly sales as S(p, a) = 10000 − 10p² − 4a² + 160a, where p is the average price in euros and a is ad spend in thousands of euros. Compute both partials at the current setting (p, a) = (30, 10), interpret them in plain words, and find the ad spend at which the ad dial goes flat.",
          steps: [
            { do: "Differentiate each slice.", math: "∂S/∂p = −20p;    ∂S/∂a = 160 − 8a" },
            { do: "At (30, 10).", math: "∂S/∂p = −600 sales per euro;    ∂S/∂a = +80 sales per €1000 of ads" },
            { do: "Interpret: one more euro on the price tag costs about 600 sales; one more thousand on ads buys about 80.", math: "S(30, 10) = 2200 — the current week" },
            { do: "The ad dial goes flat where its reading is zero.", math: "160 − 8a = 0   →   a = 20 (€20000: saturation)" },
            { do: "Check past saturation: the reading flips negative.", math: "S(30, 20) = 2600;    S(30, 21) = 2596 — ads past €20000 now LOSE sales" },
          ],
          answer:
            "At (30, 10): the price dial reads −600 per euro and the ad dial +80 per thousand. The ad dial flatlines at a = 20 (€20000 of spend, 2600 sales) and goes negative beyond — diminishing returns made exact. Two partials, one saturation point, a whole strategy meeting's worth of arithmetic.",
          check: {
            code: "def S(p, a):\n    return 10000 - 10 * p ** 2 - 4 * a ** 2 + 160 * a\n\ndef Sp(p, a, h=1e-4):\n    return (S(p + h, a) - S(p - h, a)) / (2 * h)\n\ndef Sa(p, a, h=1e-4):\n    return (S(p, a + h) - S(p, a - h)) / (2 * h)\n\nprint('at (30, 10): price dial', round(Sp(30, 10), 2), ', ad dial', round(Sa(30, 10), 2))\nprint('S(30, 20) =', S(30, 20), '  S(30, 21) =', S(30, 21))",
            output: "at (30, 10): price dial -600.0 , ad dial 80.0\nS(30, 20) = 2600   S(30, 21) = 2596",
          },
        },
      ],

      programming: {
        intro:
          "One-dial tilts came from a two-line nudge; two-dial tilts come from two two-line nudges — nudge x with y frozen, then y with x frozen. The program prints both readings at three standing points of the bowl, including one on the left flank.",
        code: "def f(x, y):\n    return x ** 2 + 3 * y ** 2\n\ndef partial_x(x, y, h=1e-6):\n    return (f(x + h, y) - f(x - h, y)) / (2 * h)\n\ndef partial_y(x, y, h=1e-6):\n    return (f(x, y + h) - f(x, y - h)) / (2 * h)\n\nfor x, y in ((2, 1), (1, 2), (-3, 1)):\n    print(f'at ({x:>2}, {y}):  x-dial tilt {partial_x(x, y):8.4f}   y-dial tilt {partial_y(x, y):8.4f}')",
        output: "at ( 2, 1):  x-dial tilt   4.0000   y-dial tilt   6.0000\nat ( 1, 2):  x-dial tilt   2.0000   y-dial tilt  12.0000\nat (-3, 1):  x-dial tilt  -6.0000   y-dial tilt   6.0000",
        explanation: [
          "partial_x nudges only x — y rides through untouched, exactly the frozen-dial recipe.",
          "At (1, 2) the y-dial dominates (12 against 2): the same bowl tilts differently from point to point.",
          "At (−3, 1) the x reading is −6: on the left flank, raising x lowers the output — the sign is the flank speaking.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "A model with a million weights is a machine with a million dials, and its loss function sits above every combination of settings. Training needs the loss's partial derivative with respect to every single dial — a million ∂f/∂w readings — and backpropagation is the factory that produces them all in one backward pass. The 'gradient' in gradient descent is nothing but this lesson's readings, gathered into a list with one entry per weight.",
          "The same idea powers interpretation, not just training. Partial dependence plots — a standard interpretability tool — sweep one feature's dial across its range with the others held at their observed values, and plot the predicted outcome along that slice: literally the barista's single-dial lesson, drawn as a curve. And the classical closed form for linear regression comes from setting every partial of the squared error to zero and solving — the normal equations are 'all dials flat' written in matrix form.",
        ],
        usedBy: ["loss gradients (one partial per weight)", "backpropagation", "partial dependence plots", "normal equations for least squares"],
      },

      exercises: [
        {
          id: "d-07-e1",
          tier: "beginner",
          title: "Two readings on a round bowl",
          prompt:
            "Let f(x, y) = x² + y². (a) Freeze y at 4 and write the slice story along x; freeze x at 3 and write the slice along y. (b) Compute both partials at (3, 4) from the definition or the slices. (c) Confirm each reading with a symmetric window of width 1 along the corresponding dial.",
          hint: "With y frozen at 4 the slice is x² + 16; with x frozen at 3 it is 9 + y². Symmetric windows on a parabola give the exact midpoint tilt.",
          solution: {
            approach:
              "Write each frozen-dial slice explicitly, read the tilt machine of each one-dial story, evaluate at the standing point, then confirm with symmetric windows along each dial separately.",
            steps: [
              { do: "Slices.", math: "f(x, 4) = x² + 16;    f(3, y) = 9 + y²" },
              { do: "Tilt machines of the slices.", math: "∂f/∂x = 2x;    ∂f/∂y = 2y" },
              { do: "At (3, 4).", math: "∂f/∂x = 6;    ∂f/∂y = 8" },
              { do: "Symmetric window along x (y frozen at 4).", math: "(f(3.5, 4) − f(2.5, 4)) ÷ 1  =  (28.25 − 22.25)  =  6 ✓" },
              { do: "Symmetric window along y (x frozen at 3).", math: "(f(3, 4.5) − f(3, 3.5)) ÷ 1  =  (29.25 − 21.25)  =  8 ✓" },
            ],
            answer:
              "At (3, 4) the round bowl reads 6 along x and 8 along y — the y-dial is more influential here, and both windows confirm the readings exactly (parabola slices give exact symmetric-window tilts).",
            check: {
              code: "def f(x, y):\n    return x ** 2 + y ** 2\n\nprint('x window:', f(3.5, 4) - f(2.5, 4))\nprint('y window:', f(3, 4.5) - f(3, 3.5))\nprint('partials:', 2 * 3, 2 * 4)",
              output: "x window: 6.0\ny window: 8.0\npartials: 6 8",
            },
          },
        },
        {
          id: "d-07-e2",
          tier: "intermediate",
          title: "Which lever should the shop pull?",
          prompt:
            "Return to the sales model S(p, a) = 10000 − 10p² − 4a² + 160a at (p, a) = (30, 10), where the partials read −600 (price) and +80 (ads). (a) The team can either cut the price by €1 or add €1000 of ads: use the partials to estimate each option's effect on sales. (b) Compute the exact new sales for each option and compare with the estimates. (c) Explain why one estimate is exact and the other is not.",
          hint: "Partial-derivative estimates are tilt-line approximations: exact when the slice is a straight line, approximate when it curves. Which slice is linear here?",
          solution: {
            approach:
              "Use each partial as a per-unit estimate for its own lever, compute the true new values from the model, then explain the difference by looking at which slice is a straight line and which is a parabola.",
            steps: [
              { do: "Estimates from the partials.", math: "price −€1: ≈ +600 sales;    ads +€1000: ≈ +80 sales" },
              { do: "Exact: cut price to 29.", math: "S(29, 10) = 10000 − 8410 − 400 + 1600 = 2790 — a gain of 590, not 600" },
              { do: "Exact: raise ads to 11.", math: "S(30, 11) = 10000 − 9000 − 484 + 1760 = 2276 — a gain of 76, not 80" },
              { do: "Both estimates overshoot slightly: both slices curve downward (−10p² and −4a²), so the tilt keeps falling as you move.", math: "price slice at 30: tilt −600, at 29: −580 — the average tilt over the move is about −595, not −600" },
              { do: "If a slice were linear, its tilt would be constant and the estimate exact; curvature is what makes partials local.", math: "∂S/∂p is itself a moving number — local readings for local moves" },
            ],
            answer:
              "Price cut: estimated +600, actual +590 (2790 vs 2200). Ad raise: estimated +80, actual +76 (2276 vs 2200). Both overestimate because both slices are downhill-curving parabolas — the partial is a reading at one point, and the reading keeps changing as you walk. Straight-line slices would make these estimates exact; curved slices make them first moves, not full journeys.",
            check: {
              code: "def S(p, a):\n    return 10000 - 10 * p ** 2 - 4 * a ** 2 + 160 * a\n\nprint('S(30, 10) =', S(30, 10))\nprint('S(29, 10) =', S(29, 10), ' gain', S(29, 10) - S(30, 10))\nprint('S(30, 11) =', S(30, 11), ' gain', S(30, 11) - S(30, 10))",
              output: "S(30, 10) = 2200\nS(29, 10) = 2790  gain 590\nS(30, 11) = 2276  gain 76",
            },
          },
        },
        {
          id: "d-07-e3",
          tier: "advanced",
          title: "Dials that interact",
          prompt:
            "Let h(x, y) = x²·y. (a) Derive ∂h/∂x at the general point (x, y) from the definition (freeze y, form the difference quotient, let h die — mind the clash of symbols: use d for the gap). (b) Derive ∂h/∂y the same way. (c) Evaluate both at (2, 3) and verify numerically. (d) What is notable about where each reading's formula gets its values from?",
          hint: "With y frozen, the slice is y·x² — a parabola whose steepness coefficient is the frozen y. With x frozen, the slice is x²·y — a straight line through the origin.",
          solution: {
            approach:
              "Run the definition ritual separately for each dial, using d as the shrinking gap to avoid colliding with the function's name, then evaluate at the point and observe that each dial's reading depends on the other dial's setting.",
            steps: [
              { do: "Freeze y: the slice is the parabola y·x².", math: "(h(x+d, y) − h(x, y)) ÷ d  =  (y(x+d)² − yx²) ÷ d  =  (2xd + d²)y ÷ d  =  2xy + dy" },
              { do: "Let d → 0.", math: "∂h/∂x = 2xy" },
              { do: "Freeze x: the slice is the line x²·y.", math: "(h(x, y+d) − h(x, y)) ÷ d  =  (x²(y+d) − x²y) ÷ d  =  x²   — exact for every d" },
              { do: "Read off.", math: "∂h/∂y = x²" },
              { do: "At (2, 3).", math: "∂h/∂x = 2·2·3 = 12;    ∂h/∂y = 2² = 4" },
              { do: "The notable thing: the x-reading's formula contains y, and the y-reading's contains x — each dial's tilt borrows the other dial's current value.", math: "∂h/∂x = 2xy (needs y);    ∂h/∂y = x² (needs x)" },
            ],
            answer:
              "∂h/∂x = 2xy and ∂h/∂y = x²; at (2, 3) they read 12 and 4. The two dials interact: turn the y-dial and you change not just the output but the x-dial's future responsiveness (and vice versa). Multiplication machines entangle their partials — which is exactly why models with interaction terms have gradients that vary so richly.",
            check: {
              code: "def h(x, y):\n    return x ** 2 * y\n\ndef px(x, y, d=1e-6):\n    return (h(x + d, y) - h(x - d, y)) / (2 * d)\n\ndef py(x, y, d=1e-6):\n    return (h(x, y + d) - h(x, y - d)) / (2 * d)\n\nprint('at (2, 3): x-dial', round(px(2, 3), 4), ', y-dial', round(py(2, 3), 4))\nprint('at (2, 5): x-dial', round(px(2, 5), 4), ' — same x, different y, different reading')",
              output: "at (2, 3): x-dial 12.0 , y-dial 4.0\nat (2, 5): x-dial 20.0  — same x, different y, different reading",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-07-q1",
          prompt: "The symbol ∂f/∂x means:",
          options: [
            "the tilt along the x-dial with the other dials frozen at their current values",
            "the tilt along the x-dial with the other dials set to zero",
            "the total tilt of the landscape in all directions at once",
            "a fraction with x in the denominator",
          ],
          correctIndex: 0,
          explanation:
            "Freeze, don't reset: the other dial stays at its current setting — freezing the grind meant learning temperature AT that grind. The round d just flags that other dials exist and are being held still.",
        },
        {
          id: "d-07-q2",
          prompt: "For f(x, y) = x² + 3y² at (2, 1), which dial moves the output faster?",
          options: ["the x-dial, reading 4", "the y-dial, reading 6", "both read the same", "neither — the point is flat"],
          correctIndex: 1,
          explanation:
            "The derivation computed both readings by hand: ∂f/∂x = 4 and ∂f/∂y = 6 at (2, 1). The y-dial is the more influential one there — the bowl is three times as steep in the y direction at this point.",
        },
        {
          id: "d-07-q3",
          prompt: "For g(x, y) = x·y, freeze y at 5. The tilt of the slice at x = 2 is:",
          options: ["5", "2", "10", "0"],
          correctIndex: 0,
          explanation:
            "With y frozen at 5 the slice is g(x, 5) = 5x — a straight line of tilt 5. Answering 10 gives the height g(2, 5) rather than the tilt; answering 2 gives the OTHER dial's reading (∂g/∂y = x = 2 at this point).",
        },
      ],

      misconceptions: [
        {
          myth: "To take a partial, you set the other variable to zero.",
          why: "'Holding constant' sounds like 'making constant' — and zero is the most constant-looking number.",
          reality:
            "You freeze the other dial at its CURRENT setting. Freezing y at 1 gave x² + 3; setting y to 0 would give x² — a different slice through a different part of the landscape, answering a different question.",
        },
        {
          myth: "A partial derivative is some new kind of derivative.",
          why: "New symbol, new lesson — surely new machinery.",
          reality:
            "It is exactly the d-04 slope machine run along one dial, nothing more. Same shrinking-gap ritual, same destination logic — the ∂ just admits that other dials exist and are frozen.",
        },
        {
          myth: "The biggest partial names the most important dial.",
          why: "One number is bigger, so that dial 'wins' — rankings feel natural.",
          reality:
            "The readings carry units: −600 sales per euro of price is not comparable with +80 sales per thousand euros of ads until you convert to common units. Rank dials by what a realistic move accomplishes, not by raw partial size.",
        },
      ],

      takeaways: [
        "A function of two variables is a landscape: one output height above every pair of dial settings.",
        "A partial derivative is the slope machine along one dial with the others frozen: ∂f/∂x, said 'dee f dee x'.",
        "Freeze at the CURRENT setting, not at zero — the slice through a different setting is a different lesson.",
        "Readings are local and signed: −6 on a flank means raising that dial lowers the output right here.",
        "Each dial gets its own reading at every point — dials can disagree, and interacting dials borrow each other's values.",
      ],
    },

    // =========================================================================
    // d-08 — GRADIENTS
    // =========================================================================
    {
      slug: "d-08",
      title: "Gradients: The Uphill Arrow",
      minutes: 35,
      summary:
        "The gradient ∇f: every dial's partial reading packed into one arrow — the steepest way up, with length equal to the steepness — and its flipped twin −∇f, the marble's downhill arrow that all of machine learning trains by.",
      objectives: [
        "Assemble both partial readings into the gradient vector ∇f = (∂f/∂x, ∂f/∂y), in dial order",
        "Read the arrow's two meanings: direction = steepest uphill, length ‖∇f‖ = the steepness",
        "Say why −∇f is the downhill direction — and why the descent lab draws it at every step",
        "Use the dot product to find the rate of rise along any walking direction, and see why walking the arrow's own way is unbeatable",
      ],
      prerequisites: ["d-07", "c-03", "c-12"],

      analogy: {
        scene:
          "You are lost on a foggy hillside with a marble in your pocket. The fog hides everything beyond arm's reach: no summit, no valley floor, no trail. So you kneel and set the marble on the ground wherever you happen to be standing — and it never hesitates. It picks one definite way and rolls, slowly where the ground is gentle, then with real commitment where it steepens. Stand somewhere else and it chooses differently, but always with the same total conviction. Wherever you are on that hillside, the marble knows the steepest way down.",
        bridge:
          "The gradient is the marble's wisdom written as an arrow: the two tilt readings from the last lesson, packed into one steepest-way-up direction. Flip its sign and you have the marble's own choice, −∇f — the arrow that machines learn by.",
      },

      intuition: [
        "The last lesson left us holding two numbers at every standing point: how fast the output rises if you nudge the first dial, and how fast it rises if you nudge the second. Useful — but awkward. Nobody standing on a hillside wants a list of two slopes; they want an instruction: which way should I walk? The quiet surprise of this lesson is that the two numbers secretly ARE one instruction. Nothing new needs to be measured; the readings only need to be packed together properly.",
        "Pack them in dial order — first dial's reading, then second dial's — and you get an arrow: a length and a direction on the landscape. The arrow points the way the ground climbs fastest; the longer it is, the steeper that climb. Turn it around and you have the marble's answer from the opening scene: the way the ground falls fastest. On a perfectly round bowl this is almost unfair: stand anywhere, and the flipped arrow aims straight at the bottom, because on a round bowl the steepest way down and the way home happen to be the same path.",
        "And what if you walk some other way — angled between the dials, or sideways across the slope? The rate at which you rise is exactly the part of your walking direction that agrees with the arrow: walk the arrow's own way and you get its full steepness; walk at an angle to it and you get a fraction of it; walk side-on, straight across the hill, and you neither rise nor fall — the hill's contour paths are exactly those sideways walks. This agreement-measuring is the dot product from part C doing the job it was born for.",
      ],

      terminology: [
        {
          term: "Gradient",
          symbol: "∇f",
          plain: "Every dial's tilt reading packed into one arrow, one component per dial.",
          formal: "The vector ∇f(x, y) = (∂f/∂x, ∂f/∂y) whose components are the partial derivatives at the point.",
        },
        {
          term: "Nabla",
          symbol: "∇",
          plain: "The upside-down triangle, read 'grad f' or 'del f' — the packaging symbol for the arrow.",
          formal: "Notation marking the vector of all first partial derivatives of a function.",
        },
        {
          term: "Steepest ascent",
          plain: "The walking direction in which the output rises fastest per step.",
          formal: "The unit direction û that maximizes the rate ∇f · û; achieved by û = ∇f ÷ ‖∇f‖.",
        },
        {
          term: "Descent direction",
          symbol: "−∇f",
          plain: "The uphill arrow flipped: the marble's choice, the steepest way down.",
          formal: "The direction −∇f, in which f decreases fastest per unit of step length.",
        },
        {
          term: "Directional rate",
          symbol: "∇f · û",
          plain: "How fast the output rises when you walk a chosen way: how much of the uphill arrow your walk agrees with.",
          formal: "The rate of change of f along the unit vector û; equal to the dot product ∇f · û.",
        },
        {
          term: "Gradient magnitude",
          symbol: "‖∇f‖",
          plain: "The length of the arrow: how steep the steepest climb is.",
          formal: "The norm of the gradient; the value of the maximal directional rate at the point.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "gradient-descent",
          title:
            "The flagship: the white arrow at your position is −∇f, the marble's direction — flip it in your head for the uphill way; the panel reports ∇f and ‖∇f‖ live",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["x-dial reading: ∂f/∂x", "y-dial reading: ∂f/∂y", "∇f = (∂f/∂x, ∂f/∂y)"]),
            caption:
              "Both dials' readings flow into one arrow. Stack the partials in dial order and the gradient falls out; flip its sign and it becomes the descent direction the lab draws under your feet.",
            alt: "A flow diagram: the x-dial partial derivative and the y-dial partial derivative feed a final box holding the gradient vector.",
          },
        },
      ],

      derivation: {
        title: "The uphill arrow of f(x, y) = x² + y² — built, then proven steepest",
        intro:
          "First we build the gradient of the round bowl component by component, then we interrogate it: which way does it point, how steep is it, and could any other walking direction beat it? The dot product settles that last question in one line.",
        steps: [
          {
            do: "Take both dial readings of the bowl (d-07's frozen-dial recipe, or the power rule on each slice).",
            math: "∂f/∂x = 2x;    ∂f/∂y = 2y",
            why: "Freeze y and differentiate x²; freeze x and differentiate y².",
          },
          {
            do: "Pack them, in dial order, into the gradient.",
            math: "∇f(x, y)  =  (2x, 2y)",
          },
          {
            do: "Stand at (3, 4) and read the arrow.",
            math: "∇f(3, 4) = (6, 8);    ‖∇f‖ = √(6² + 8²) = √100 = 10",
            why: "The length comes from the norm (c-12): √(36 + 64) = 10.",
          },
          {
            do: "Sanity-check the aim: the bowl's bottom sits at (0, 0), and (6, 8) points away from it — uphill, out of the valley. The flipped arrow aims back toward the bottom.",
            math: "direction (6, 8): away from (0, 0);    direction −(6, 8): back toward it",
          },
          {
            do: "Now the steepest claim. The rate of rise along any unit walking direction û = (a, b) is the dot product with the gradient (c-03).",
            math: "rate along û  =  ∇f · û  =  6a + 8b",
          },
          {
            do: "Walk straight uphill: û = (6, 8) ÷ 10 = (0.6, 0.8) — the arrow shrunk to length 1.",
            math: "6 × 0.6 + 8 × 0.8  =  3.6 + 6.4  =  10",
          },
          {
            do: "Walk side-on, across the slope: û = (0.8, −0.6), perpendicular to the arrow.",
            math: "6 × 0.8 + 8 × (−0.6)  =  4.8 − 4.8  =  0 — no rise at all",
            why: "Perpendicular directions agree with the arrow about nothing: their dot product is zero.",
          },
          {
            do: "No direction can beat 10: by the dot product's bound, ∇f · û ≤ ‖∇f‖ × ‖û‖ = 10, with equality only when walking the arrow's own way.",
            math: "rate ≤ ‖∇f‖ = 10,  equality only for û pointing along ∇f — steepest, proven",
            why: "This is the dot product's bound from c-03: no direction extracts more from the arrow than the arrow's own length.",
          },
        ],
        result:
          "∇f(3, 4) = (6, 8): the steepest uphill arrow, length 10 = the steepness, aimed away from the bowl's bottom — and −∇f is the steepest way down, the marble's direction. The dot product proves no other way of walking rises or falls faster.",
      },

      examples: [
        {
          title: "Example 1 — One step of the marble, measured",
          problem:
            "For the round bowl f(x, y) = x² + y², stand at (3, 4) (height 25). Compute the gradient and its magnitude, then compare three steps of length 1: the marble's step (straight down −∇f), a step along the x-dial only, and a step along the y-dial only. Which step descends the most, and by how much?",
          steps: [
            { do: "The gradient and its length.", math: "∇f(3, 4) = (6, 8);    ‖∇f‖ = 10" },
            { do: "The marble's unit direction (downhill).", math: "−(6, 8) ÷ 10  =  (−0.6, −0.8)" },
            { do: "Marble's step: (3, 4) + (−0.6, −0.8) = (2.4, 3.2).", math: "f(2.4, 3.2) = 5.76 + 10.24 = 16 — a drop of 9" },
            { do: "x-dial step downhill: (2, 4).", math: "f(2, 4) = 4 + 16 = 20 — a drop of 5" },
            { do: "y-dial step downhill: (3, 3).", math: "f(3, 3) = 9 + 9 = 18 — a drop of 7" },
          ],
          answer:
            "The marble's step drops 9, beating the y-dial's 7 and the x-dial's 5. No single dial owns the steepest way down — the gradient mixes both dials in exactly the proportion that makes the ground fall fastest, which is the whole point of packaging the readings into one arrow.",
          check: {
            code: "def f(x, y):\n    return x ** 2 + y ** 2\n\nx, y = 3.0, 4.0\ngx, gy = 2 * x, 2 * y\nn = (gx ** 2 + gy ** 2) ** 0.5\nprint(f'at (3, 4): gradient ({gx}, {gy}), steepness {n}')\nsteps = {'marble (-grad/n)': (x - gx / n, y - gy / n), 'x-dial only': (x - 1, y), 'y-dial only': (x, y - 1)}\nfor name, (sx, sy) in steps.items():\n    print(f'{name:>18}: -> ({sx}, {sy}), f = {f(sx, sy):.2f}')",
            output: "at (3, 4): gradient (6.0, 8.0), steepness 10.0\n  marble (-grad/n): -> (2.4, 3.2), f = 16.00\n       x-dial only: -> (2.0, 4.0), f = 20.00\n       y-dial only: -> (3.0, 3.0), f = 18.00",
            note: "The mixed marble step drops 9; the pure-dial steps manage only 5 and 7.",
          },
        },
        {
          title: "Example 2 — The shop's uphill arrow",
          problem:
            "Back on the sales landscape S(p, a) = 10000 − 10p² − 4a² + 160a at the current setting (p, a) = (30, 10), where the readings were −600 (price) and +80 (ads). Assemble the gradient, find its magnitude and the unit uphill direction, and say in plain words what the arrow prescribes. Then compare one unit step uphill with the two pure-dial moves.",
          steps: [
            { do: "The gradient and its length.", math: "∇S(30, 10) = (−600, 80);    ‖∇S‖ ≈ 605.31 sales per unit step" },
            { do: "The unit uphill direction.", math: "(−600, 80) ÷ 605.31  ≈  (−0.991, 0.132)" },
            { do: "Plain words: the steepest way to RAISE sales is almost pure price-cutting, with a pinch of extra ad spend.", math: "0.991 of the step is price, 0.132 is ads" },
            { do: "One unit step uphill: (29.009, 10.132).", math: "S ≈ 2795.41 — a gain of ≈ 595.41" },
            { do: "The pure-dial moves for comparison.", math: "price −1: S = 2790 (gain 590);    ads +1: S = 2276 (gain 76)" },
          ],
          answer:
            "∇S = (−600, 80), steepness ≈ 605.31 sales per unit step, aimed almost entirely along 'cut the price'. The mixed step gains ≈ 595 sales — beating the pure price cut's 590 by mixing in the ads dial, and demolishing the pure ad raise's 76. The arrow is a strategy: it names the best mixture of levers, not just the best single lever.",
          check: {
            code: "def S(p, a):\n    return 10000 - 10 * p ** 2 - 4 * a ** 2 + 160 * a\n\ngp, ga = -600.0, 80.0\nn = (gp ** 2 + ga ** 2) ** 0.5\nup = (gp / n, ga / n)\nprint(f'gradient ({gp:.0f}, {ga:.0f}), steepness {n:.2f} sales per unit step')\nprint(f'unit uphill direction: ({up[0]:.3f}, {up[1]:.3f})')\nprint(f'current S = {S(30, 10)}')\nprint(f'one step uphill: S = {S(30 + up[0], 10 + up[1]):.2f}')\nprint(f'pure price step: S = {S(29, 10)}, pure ads step: S = {S(30, 11)}')",
            output: "gradient (-600, 80), steepness 605.31 sales per unit step\nunit uphill direction: (-0.991, 0.132)\ncurrent S = 2200\none step uphill: S = 2795.41\npure price step: S = 2790, pure ads step: S = 2276",
          },
        },
      ],

      programming: {
        intro:
          "One-dial readings each came from a two-line nudge; the arrow is those two readings assembled. The program prints the gradient, its length, and one full-length step of the marble at three standing points — including one where the arrow vanishes entirely.",
        code: "def f(x, y):\n    return x ** 2 + y ** 2\n\ndef grad(x, y, h=1e-6):\n    gx = (f(x + h, y) - f(x - h, y)) / (2 * h)\n    gy = (f(x, y + h) - f(x, y - h)) / (2 * h)\n    return gx, gy\n\nfor x, y in ((3, 4), (-3, 1), (0, 0)):\n    gx, gy = grad(x, y)\n    n = (gx ** 2 + gy ** 2) ** 0.5\n    if n > 0:\n        down = f'{x - gx / n:5.2f}, {y - gy / n:5.2f}'\n    else:\n        down = 'flat: nowhere to go'\n    print(f'at ({x:>2}, {y}): grad = ({gx:6.2f}, {gy:6.2f}), steepness {n:5.2f}, 1 step downhill -> ({down})')",
        output: "at ( 3, 4): grad = (  6.00,   8.00), steepness 10.00, 1 step downhill -> ( 2.40,  3.20)\nat (-3, 1): grad = ( -6.00,   2.00), steepness  6.32, 1 step downhill -> (-2.05,  0.68)\nat ( 0, 0): grad = (  0.00,   0.00), steepness  0.00, 1 step downhill -> (flat: nowhere to go)",
        explanation: [
          "grad nudges each dial separately and differences both ways — the two d-07 readings, assembled into one arrow.",
          "At (−3, 1) the arrow reads (−6, 2): it points left-and-up, away from the bottom — and −∇f aims back toward the origin, mixing both dials to fall fastest.",
          "At (0, 0) the arrow vanishes: steepness 0, nowhere to walk. A zero gradient is the landscape saying 'flat here' — the signal every minimizer hunts for.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Training is this lesson, scaled up a million dials. The loss above a model's weights is a landscape; backpropagation computes the gradient of that loss — one entry per weight — and every optimizer you have ever heard of steps along −∇loss. The 'gradient' in gradient descent is not a metaphor: it is exactly the uphill arrow of the loss landscape, flipped. Lesson d-11 assembles the full loop; the arrow is its engine.",
          "The arrow's LENGTH matters as much as its aim. Gradient clipping — standard when training RNNs and transformers on long sequences — watches ‖∇loss‖ and rescales the step whenever the arrow grows past a cap, because a very long arrow on a cliff edge produces a reckless step that wrecks training. Without measuring the norm, that safety valve could not exist.",
          "The uphill direction also powers attacks: the Fast Gradient Sign Method crafts adversarial examples by nudging an input a tiny distance along +∇ of the loss — the steepest way to make the model MORE wrong. One line of gradient arithmetic, and the reason adversarial training exists.",
        ],
        usedBy: ["gradient descent (steps along −∇loss)", "backpropagation (assembles ∇loss, one entry per weight)", "gradient clipping (caps ‖∇loss‖ in RNNs and transformers)", "adversarial examples (FGSM steps along +∇)"],
      },

      exercises: [
        {
          id: "d-08-e1",
          tier: "beginner",
          title: "Reading the arrow on a round bowl",
          prompt:
            "Let f(x, y) = x² + y² and stand at (−6, 8), where the height is 100. (a) Compute both partial readings and assemble the gradient. (b) What is ‖∇f‖? (c) Write the marble's unit direction (the downhill unit vector). (d) Take one step of length 1 along it: give the new position and the new height. (e) Compare with a step of length 1 along the x-dial only — which descends more?",
          hint: "On a round bowl the downhill arrow aims straight at the origin: from (−6, 8) that means adding some positive x and taking away some y.",
          solution: {
            approach:
              "Compute the two readings from the slices, pack them into the arrow, normalize to get the marble's direction, take the step, and then do the same accounting for the single-dial step to compare the drops.",
            steps: [
              { do: "Both readings (the tilt machines of the two slices).", math: "∂f/∂x = 2x = −12;    ∂f/∂y = 2y = 16" },
              { do: "Assemble and measure.", math: "∇f(−6, 8) = (−12, 16);    ‖∇f‖ = √(144 + 256) = √400 = 20" },
              { do: "The marble's unit direction: the flipped arrow, shrunk to length 1.", math: "(12, −16) ÷ 20  =  (0.6, −0.8)" },
              { do: "One step of length 1 downhill.", math: "(−6, 8) + (0.6, −0.8) = (−5.4, 7.2);    f = 29.16 + 51.84 = 81" },
              { do: "One step along the x-dial only (raising x, the downhill way on this flank).", math: "(−5, 8):  f = 25 + 64 = 89" },
              { do: "Compare drops.", math: "marble: 100 − 81 = 19;    x-dial: 100 − 89 = 11 — the arrow wins by 8" },
            ],
            answer:
              "∇f(−6, 8) = (−12, 16) with ‖∇f‖ = 20; the marble's direction is (0.6, −0.8), and its unit step lands at (−5.4, 7.2) with height 81 — a drop of 19, against the x-dial step's drop of 11. Mixing the dials in the arrow's proportion descends fastest, exactly as the derivation promised.",
            check: {
              code: "def f(x, y):\n    return x ** 2 + y ** 2\n\nprint('gradient at (-6, 8):', -12, 16, ' steepness:', 20)\nprint('marble step to (-5.4, 7.2): f =', f(-5.4, 7.2))\nprint('x-dial step to (-5, 8): f =', f(-5, 8))\nprint('drops: marble', 100 - f(-5.4, 7.2), ', x-dial', 100 - f(-5, 8))",
              output: "gradient at (-6, 8): -12 16  steepness: 20\nmarble step to (-5.4, 7.2): f = 81.0\nx-dial step to (-5, 8): f = 89\ndrops: marble 19.0 , x-dial 11",
            },
          },
        },
        {
          id: "d-08-e2",
          tier: "intermediate",
          title: "The arrow is not a compass",
          prompt:
            "Consider the stretched bowl f(x, y) = x² + 3y², standing at (−3, 1) (height 12). (a) Compute the gradient and its magnitude. (b) Write the unit steepest-descent direction, and separately the unit 'compass' direction pointing straight at the minimum (0, 0). (c) Take one unit step along each and compare the heights. (d) Explain in plain words why the two directions differ, and why the steepest step still wins per step.",
          hint: "The y-walls of this bowl are three times as steep as the x-walls — the arrow leans toward whichever way the ground falls hardest, not toward the bottom as the crow flies.",
          solution: {
            approach:
              "Build the gradient from the two slices, normalize it for the steepest direction, normalize the direct bearing to the origin for the compass direction, step one unit along each, and compare the heights; then explain the difference by unequal steepness of the two dials.",
            steps: [
              { do: "The readings and the arrow.", math: "∂f/∂x = 2x = −6;    ∂f/∂y = 6y = 6;    ∇f = (−6, 6);    ‖∇f‖ = √72 ≈ 8.49" },
              { do: "Unit steepest descent: flip and shrink.", math: "(6, −6) ÷ √72  =  (0.707, −0.707)" },
              { do: "Unit compass bearing to the origin.", math: "(3, −1) ÷ √10  ≈  (0.949, −0.316)" },
              { do: "One steepest step: (−3, 1) + (0.707, −0.707) = (−2.293, 0.293).", math: "f = 5.257 + 3 × 0.086  ≈  5.515 — a drop of ≈ 6.485" },
              { do: "One compass step: (−3, 1) + (0.949, −0.316) = (−2.051, 0.684).", math: "f = 4.208 + 3 × 0.468  ≈  5.611 — a drop of ≈ 6.389" },
              { do: "Why they differ: the y-dial's wall is three times as steep, so the steepest way down leans hard along y — even though the bottom lies more nearly along x. The arrow maximizes the drop per step, not the progress toward the bottom per step.", math: "steepest drop 6.485 > compass drop 6.389" },
            ],
            answer:
              "∇f(−3, 1) = (−6, 6), magnitude √72 ≈ 8.49. Steepest descent (0.707, −0.707) vs compass (0.949, −0.316): the steepest step drops ≈ 6.49, the compass step ≈ 6.39. The arrow is not a compass — it follows the locally steepest ground, so on a stretched bowl the trail to the bottom must zig-zag, a fact gradient descent will make very visible in d-11.",
            check: {
              code: "import math\n\ndef F(x, y):\n    return x ** 2 + 3 * y ** 2\n\ngx, gy = -6.0, 6.0\nn = math.hypot(gx, gy)\nprint(f'gradient (-6, 6), steepness {n:.4f}')\nprint(f'steepest descent: ({-gx / n:.3f}, {-gy / n:.3f}); compass to (0, 0): ({3 / math.sqrt(10):.3f}, {-1 / math.sqrt(10):.3f})')\nprint(f'start f = {F(-3, 1)}')\nprint(f'one steepest step: f = {F(-3 - gx / n, 1 - gy / n):.4f}')\nprint(f'one compass step:  f = {F(-3 + 3 / math.sqrt(10), 1 - 1 / math.sqrt(10)):.4f}')",
              output: "gradient (-6, 6), steepness 8.4853\nsteepest descent: (0.707, -0.707); compass to (0, 0): (0.949, -0.316)\nstart f = 12\none steepest step: f = 5.5147\none compass step:  f = 5.6105",
            },
          },
        },
        {
          id: "d-08-e3",
          tier: "advanced",
          title: "The rate is the steepness times a cosine",
          prompt:
            "For f(x, y) = x² + y² at the standing point (3, 4), where ∇f = (6, 8) with ‖∇f‖ = 10: (a) Explain why any unit direction û can be written as the uphill unit direction (0.6, 0.8) rotated by some angle θ. (b) Show that the rate of rise along that rotated direction is exactly 10·cos θ. (c) Evaluate the rate at θ = 0°, 30°, 60°, 90° and 180°, and interpret each — especially 90° and 180°. (d) Verify all five rates numerically with symmetric differences along each direction.",
          hint: "Write û = (0.6·cos θ − 0.8·sin θ, 0.6·sin θ + 0.8·cos θ) and expand ∇f · û — the cross terms cancel.",
          solution: {
            approach:
              "Parametrize every unit direction as a rotation of the uphill direction, expand the dot product and watch the mixed terms cancel, leaving the steepness times a cosine. Then verify each angle numerically by differencing f along the direction.",
            steps: [
              { do: "Every unit direction is the uphill one rotated by some angle θ.", math: "û(θ) = (0.6·cos θ − 0.8·sin θ,  0.6·sin θ + 0.8·cos θ)" },
              { do: "The rate along û is the dot product with the arrow.", math: "rate = (6, 8) · û(θ)" },
              { do: "Expand: 6 gives 3.6·cos θ − 4.8·sin θ; 8 gives 4.8·sin θ + 6.4·cos θ.", math: "rate = (3.6 + 6.4)·cos θ + (−4.8 + 4.8)·sin θ  =  10·cos θ" },
              { do: "Read off the five angles.", math: "θ = 0°: 10;    30°: 8.66;    60°: 5;    90°: 0;    180°: −10" },
              { do: "Interpret: 0° walks the arrow (steepest up); 90° crosses the slope (contour path, no rise); 180° walks the flipped arrow (steepest down, rate −10).", math: "rate = ‖∇f‖·cos θ  — maximum uphill at θ = 0°, maximum downhill at θ = 180°" },
            ],
            answer:
              "The rate of rise in any direction is ‖∇f‖·cos θ, the steepness scaled by how aligned your walk is with the arrow: 10 dead ahead, 8.66 at 30° away, 5 at 60°, 0 walking across the slope, and −10 walking the arrow backwards — the marble's direction, falling as fast as the arrow rises. The dot product identity IS the steepest-direction theorem in one line.",
            check: {
              code: "import math\n\ndef f(x, y):\n    return x ** 2 + y ** 2\n\ndef rate(x, y, ux, uy, h=1e-6):\n    return (f(x + h * ux, y + h * uy) - f(x - h * ux, y - h * uy)) / (2 * h)\n\nfor deg in (0, 30, 60, 90, 180):\n    t = math.radians(deg)\n    ux = 0.6 * math.cos(t) - 0.8 * math.sin(t)\n    uy = 0.6 * math.sin(t) + 0.8 * math.cos(t)\n    r = round(rate(3, 4, ux, uy), 4) + 0\n    print(f'angle {deg:>3} from the arrow: rate = {r:8.4f}  (= 10 x cos {deg} deg = {10 * math.cos(t):8.4f})')",
              output: "angle   0 from the arrow: rate =  10.0000  (= 10 x cos 0 deg =  10.0000)\nangle  30 from the arrow: rate =   8.6603  (= 10 x cos 30 deg =   8.6603)\nangle  60 from the arrow: rate =   5.0000  (= 10 x cos 60 deg =   5.0000)\nangle  90 from the arrow: rate =   0.0000  (= 10 x cos 90 deg =   0.0000)\nangle 180 from the arrow: rate = -10.0000  (= 10 x cos 180 deg = -10.0000)",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-08-q1",
          prompt: "At a point on a landscape, the gradient ∇f is:",
          options: [
            "the arrow of steepest ascent, built from all the dial readings",
            "an arrow pointing straight at the landscape's minimum",
            "the average of all the dial readings",
            "the height of the landscape at that point",
          ],
          correctIndex: 0,
          explanation:
            "Stack the partials in dial order and you get the steepest uphill arrow. It does not aim at the minimum — on stretched bowls it can point well wide of it — and it has nothing to do with heights: it is pure tilt, packaged.",
        },
        {
          id: "d-08-q2",
          prompt: "For f(x, y) = x² + y² at (3, 4), the direction −∇f points:",
          options: [
            "toward (0, 0), the bowl's bottom",
            "away from the origin",
            "along the x-dial only",
            "nowhere — the gradient is zero there",
          ],
          correctIndex: 0,
          explanation:
            "∇f(3, 4) = (6, 8) points uphill, away from the bottom; flipping it gives (−6, −8), which from (3, 4) aims straight back at the origin. On a round bowl the steepest way down and the way home coincide — the marble's lucky case.",
        },
        {
          id: "d-08-q3",
          prompt: "Walking in a direction perpendicular to ∇f, the output:",
          options: [
            "does not change, to first order — you are traversing the slope",
            "rises at the maximum rate",
            "falls at the maximum rate",
            "becomes undefined",
          ],
          correctIndex: 0,
          explanation:
            "The rate along any unit direction is the dot product ∇f · û, and perpendicular directions give dot product zero: at (3, 4) the side-on direction (0.8, −0.6) reads 6 × 0.8 − 8 × 0.6 = 0. Contour paths are exactly these sideways walks.",
        },
      ],

      misconceptions: [
        {
          myth: "The gradient points at the minimum.",
          why: "Machine learning talk says 'follow the gradient down to the minimum', which makes the arrow sound like a compass to the goal.",
          reality:
            "−∇f is the steepest LOCAL descent direction, not a bearing to the bottom. On the stretched bowl x² + 3y² at (−3, 1) it points along (0.707, −0.707) while the bottom sits toward (0.949, −0.316): the arrow follows the steepest wall, and the trail to the bottom zig-zags — d-11 shows this live.",
        },
        {
          myth: "The gradient is a number.",
          why: "Every derivative met so far produced a single reading, so 'the gradient' reads like one more.",
          reality:
            "It is a list with one reading per dial — a vector (c-01). The number people half-remember is its length ‖∇f‖, the steepness; the direction is the other, equally important half of its meaning.",
        },
        {
          myth: "A zero gradient means you are at the bottom.",
          why: "Flat ground at the bottom of a bowl is the picture drawn most often.",
          reality:
            "Zero gradient means FLAT: it could be a hilltop, a resting instant like x³ at the origin, or a whole plateau. Sorting flat points into bottoms and tops is precisely d-10's job.",
        },
      ],

      takeaways: [
        "The gradient ∇f = (∂f/∂x, ∂f/∂y): every dial's reading, packed into one arrow per standing point.",
        "The arrow points steepest uphill; its length ‖∇f‖ is the steepness; flipping it gives −∇f, the marble's steepest way down.",
        "The rate along any unit direction is ∇f · û = ‖∇f‖·cos θ — biggest walking the arrow, zero walking side-on.",
        "−∇f aims at the bottom only on round bowls; stretched bowls make the steepest way down a zig-zag, not a beeline.",
        "A zero gradient means flat — the landscape's 'nothing to see here', and the starting signal of all optimization.",
      ],
    },

    // =========================================================================
    // d-09 — INTEGRALS
    // =========================================================================
    {
      slug: "d-09",
      title: "Integrals: Adding Up Infinitely Many Thin Slices",
      minutes: 40,
      summary:
        "Integrals: the total a rate delivers over a stretch — area under the rate story, built from Riemann sums of ever-thinner slices — and the Fundamental Theorem: accumulating and tilting are reverse machines.",
      objectives: [
        "Read an integral as a total: the amount a rate delivers over a stretch, in honest units",
        "Build Riemann sums by hand and in Python, and watch them converge as the slices thin",
        "Earn ∫₀¹ x² dx = 1/3 from the sum-of-squares formula, and confirm it by the Fundamental Theorem",
        "Distinguish the CHANGE an integral reports from the final amount an inventory reports",
      ],
      prerequisites: ["d-04", "d-08"],

      analogy: {
        scene:
          "An autumn storm passes over your allotment while you are at work. You cannot watch it, but the flow meter on the gutter downpipe kept a log: two litres a minute at the start, eight at the downpour's peak, easing back to a trickle by the end. Your rain barrel sat under that pipe the whole time and collected every drop. The meter never once reported how full the barrel was — it only ever reported a rate. Yet the barrel's total was hiding in that log the entire time, waiting to be added up.",
        bridge:
          "An integral is that adding-up: the total a rate delivers over a stretch of input. This lesson builds the machine that recovers the barrel from the log — slice by thin slice — and finds, along the way, that adding-up and tilting are reverse operations.",
      },

      intuition: [
        "Totals hide behind rates. A speedometer reading at every instant does not tell you how far you have come; a server's requests-per-second gauge does not tell you how many requests were served; the gutter's flow log does not tell you how full the barrel is. But nothing is missing from these stories — every little stretch of time contributed its own rate times its own length, and if you add all those contributions, the total reappears. The distance, the request count, the litres: all of them are sums of rate-times-stretch, and the only difficulty is that there are infinitely many stretches.",
        "Draw the rate as a story — time along, rate up — and the adding-up becomes visible: the total is the shaded region between the story and the floor line. This is not decoration. The height of the region at each moment is the per-unit contribution, and the width is how long it lasted, so the region's area IS the amount: kilometres, requests, litres. When a data scientist says 'area under the curve', they mean a total in the curve's own units, and the picture is just the bookkeeping.",
        "The do-able version slices the stretch into finitely many thin pieces, pretends the rate is constant over each piece, and adds up the resulting rectangles. Over a thin enough slice the pretend is nearly true — a storm does not change much in a second. More slices, thinner slices, better pretend: the sums march, and their destination as the slices thin without end is called the integral. It is a limit in exactly the d-02 sense — a number you can pin to any demanded precision, and then name.",
        "One more idea, and it is the deepest in this part of the course. Keep a running total of the rate as it flows — the barrel filling minute by minute — and you have built a new machine: feed it a time, it reports the total collected by then. Tilt that running-total machine at any moment, and the tilt is exactly the rate you started with. Accumulating and tilting are reverse operations, one machine undoing the other. That handshake — the Fundamental Theorem of Calculus — is why anyone can compute an integral without drawing a single rectangle.",
      ],

      terminology: [
        {
          term: "Integral",
          symbol: "∫",
          plain: "The total collected from a rate over a stretch — the destination of ever-finer slice sums.",
          formal: "The limit of Riemann sums as the slice width shrinks to zero; written ∫ₐᵇ f(x) dx.",
        },
        {
          term: "Riemann sum",
          plain: "The do-able version: slice into finitely many pieces, pretend the rate is constant on each, add the rectangles.",
          formal: "A sum Σ f(xᵢ)·Δx over a partition of [a, b]; converges to the integral as Δx → 0.",
        },
        {
          term: "Slice width",
          symbol: "Δx",
          plain: "How wide each thin slice is — the thinner, the more honest the pretend.",
          formal: "The width (b − a) ÷ n of each of n equal subintervals of [a, b].",
        },
        {
          term: "Definite integral",
          symbol: "∫ₐᵇ f(x) dx",
          plain: "The total of the rate f between two fixed ends, a and b — a number with units.",
          formal: "The net signed area under f from a to b; the limit of its Riemann sums.",
        },
        {
          term: "Antiderivative",
          symbol: "F(x)",
          plain: "Any machine whose tilt line is the rate you are holding — the machine that accumulates.",
          formal: "A function F with F′ = f on the interval.",
        },
        {
          term: "Fundamental Theorem of Calculus",
          plain: "The handshake: accumulating and tilting are reverse operations.",
          formal: "If F′ = f, then ∫ₐᵇ f(x) dx = F(b) − F(a); and d/dx of the accumulation ∫ₐˣ f(t) dt equals f(x).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "riemann",
          title:
            "The flagship: slice x² from 0 to 3, push the n slider, and watch the staircase lock onto the exact area — 9",
        },
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 2,
            yMin: 0,
            yMax: 4.2,
            curves: [
              { expr: "x**2", label: "the rate story: y = x²", color: "#7c3aed" },
              { expr: "x**3 / 3", label: "the accumulated total: y = x³/3", color: "#0ea5e9" },
            ],
            points: [
              { x: 1, y: 0.333, label: "A(1) = 1/3" },
              { x: 2, y: 2.667, label: "A(2) = 8/3" },
            ],
            caption:
              "The rate x² and its running total x³/3. At any input, the accumulated machine's height equals the area under the rate curve so far — and its tilt is the rate itself (check: the tilt of x³/3 is x², by the power rule). The Fundamental Theorem as a picture: the slope machine running in reverse.",
          },
        },
      ],

      derivation: {
        title: "Earning ∫₀¹ x² dx = 1/3 from thin slices",
        intro:
          "The rain barrel's log, made exact. We slice the stretch, add rectangles, deploy one gift formula, and take the limit — and the number the sums march toward turns out to be readable a second, faster way.",
        steps: [
          {
            do: "Slice the stretch [0, 1] into n equal slices, each of width 1/n.",
            math: "Δx = 1 ÷ n",
          },
          {
            do: "On each slice, pretend the rate is its value at the slice's right end: (1/n)², (2/n)², …, (n/n)².",
            math: "slice k: height (k/n)²,  area (k/n)² × (1/n)",
          },
          {
            do: "Add the rectangles — the Riemann sum.",
            math: "S(n) = (1/n³) × (1² + 2² + … + n²)",
          },
          {
            do: "Deploy the gift formula for the sum of the first n squares (provable by induction — accepted here as a gift).",
            math: "1² + 2² + … + n²  =  n(n+1)(2n+1) ÷ 6",
            why: "The gift turns an unmanageable sum into algebra we can shrink honestly.",
          },
          {
            do: "Substitute and cancel one n.",
            math: "S(n) = (n+1)(2n+1) ÷ (6n²)  =  (2n² + 3n + 1) ÷ (6n²)",
          },
          {
            do: "Split the fraction apart.",
            math: "S(n) = 1/3 + 1/(2n) + 1/(6n²)",
            why: "Term by term: 2n²/6n² = 1/3; 3n/6n² = 1/(2n); 1/6n² stays.",
          },
          {
            do: "Let n → ∞: the two leftover terms die (both are d-02 destinations heading to 0), and the sums march.",
            math: "n = 10 → 0.385;    n = 100 → 0.33835;    n = 1000 → 0.333834  →  1/3",
          },
          {
            do: "The faster road: accumulate the rate x² into the running total F(x) = x³/3 (its tilt is x², by the power rule — check), then read the same total off as snapshots.",
            math: "∫₀¹ x² dx = F(1) − F(0) = 1/3 − 0 = 1/3 ✓",
            why: "The Fundamental Theorem: the accumulating machine's value difference replaces the entire rectangle ceremony.",
          },
        ],
        result:
          "∫₀¹ x² dx = 1/3, earned twice: as the destination of Riemann sums (1/3 + 1/(2n) + 1/(6n²) marching home) and by the Fundamental Theorem's snapshot subtraction F(1) − F(0) with F(x) = x³/3. Two roads, one number.",
      },

      examples: [
        {
          title: "Example 1 — The request storm",
          problem:
            "A deploy goes out and the request rate climbs linearly: r(t) = 100 + 40t requests per minute over the first 5 minutes. (a) What is the exact total number of requests served? (b) Estimate it with a left-endpoint Riemann sum with n = 5, and with a right-endpoint sum. (c) Why does the midpoint sum land exactly on the answer?",
          steps: [
            { do: "The exact total: a climbing line from 100 to 300 — a trapezoid: average height × width.", math: "(100 + 300) ÷ 2 × 5  =  1000 requests" },
            { do: "Left endpoints at t = 0, 1, 2, 3, 4 (rate always below the line).", math: "100 + 140 + 180 + 220 + 260 = 900" },
            { do: "Right endpoints at t = 1, 2, 3, 4, 5 (rate always above the line).", math: "140 + 180 + 220 + 260 + 300 = 1100" },
            { do: "The two estimates bracket the truth: 900 < 1000 < 1100.", math: "the rising story guarantees left under-counts, right over-counts" },
            { do: "Midpoint heights at t = 0.5, 1.5, 2.5, 3.5, 4.5.", math: "120 + 160 + 200 + 240 + 280 = 1000 — exact" },
          ],
          answer:
            "Exactly 1000 requests. The left sum says 900, the right says 1100, and the midpoint sum says 1000 on the nose: on a straight-line rate, each midpoint rectangle over-counts by a triangle of area it under-counts elsewhere in the same slice — the errors cancel perfectly. Curved rates do not get this gift, which is why the lab's default story is a parabola.",
          check: {
            code: "def r(t):\n    return 100 + 40 * t\n\nprint('exact total:', 100 * 5 + 40 * 25 / 2)\nprint('left n=5:', sum(r(i) for i in range(5)))\nprint('right n=5:', sum(r(i + 1) for i in range(5)))\nprint('mid n=5:', sum(r(i + 0.5) for i in range(5)))",
            output: "exact total: 1000.0\nleft n=5: 900\nright n=5: 1100\nmid n=5: 1000.0",
            note: "900 and 1100 bracket the exact 1000; the midpoint rule lands on it exactly for a straight-line rate.",
          },
        },
        {
          title: "Example 2 — Van B's ring-road hour",
          problem:
            "Van B from d-01, whose distance from the depot is 10t² km after t hours, is on the ring road between hours 1 and 2 — its speed then is 20t km/h. (a) Estimate the distance covered with a right-endpoint Riemann sum over 4 slices. (b) Give a left-endpoint estimate. (c) Compute the exact distance two ways: by the van's own distance formula, and by spotting the antiderivative and using the Fundamental Theorem.",
          steps: [
            { do: "Four slices of 0.25 h; right-endpoint speeds 25, 30, 35, 40 km/h.", math: "(25 + 30 + 35 + 40) × 0.25  =  32.5 km" },
            { do: "Left-endpoint speeds 20, 25, 30, 35 km/h.", math: "(20 + 25 + 30 + 35) × 0.25  =  27.5 km" },
            { do: "Exact by the van's own story: snapshots at hours 1 and 2.", math: "10 × 2² − 10 × 1²  =  40 − 10  =  30 km" },
            { do: "The same move as the Fundamental Theorem: F(t) = 10t² has F′ = 20t, so F accumulates the speed.", math: "∫₁² 20t dt = F(2) − F(1) = 30 ✓" },
          ],
          answer:
            "About 32.5 km by right endpoints, 27.5 km by left — bracketing the exact 30 km, which both the van's distance formula and the Fundamental Theorem deliver: the speed 20t is the tilt of the distance 10t², so the area under the speed story is just the distance machine's snapshots subtracted. The two lessons of d-01 were integrals in disguise all along.",
          check: {
            code: "F = lambda t: 10 * t ** 2\n\nprint('snapshots: F(2) - F(1) =', F(2) - F(1), 'km')\nprint('right n=4:', sum(20 * (1 + i * 0.25) * 0.25 for i in range(1, 5)), 'km')\nprint('left n=4:', sum(20 * (1 + i * 0.25) * 0.25 for i in range(0, 4)), 'km')",
            output: "snapshots: F(2) - F(1) = 30 km\nright n=4: 32.5 km\nleft n=4: 27.5 km",
          },
        },
      ],

      programming: {
        intro:
          "The Riemann ceremony is a loop and a sum: slice, evaluate, accumulate, print. Running it for n = 10, 100, 1000 on the squaring rate shows the march toward 1/3 — and the closed formula from the derivation prints alongside, proving the algebra and the loop agree at every width.",
        code: "def f(x):\n    return x ** 2\n\ndef riemann(n):\n    dx = 1.0 / n\n    return sum(f(i * dx) * dx for i in range(1, n + 1))\n\nprint('right-endpoint sums for x^2 on [0,1], against the exact 1/3:')\nfor n in (10, 100, 1000):\n    s = riemann(n)\n    closed = (n + 1) * (2 * n + 1) / (6 * n * n)   # the derivation's gift formula\n    print(f'  n = {n:>4}: sum = {s:.6f}  formula = {closed:.6f}  gap = {s - 1 / 3:+.6f}')",
        output: "right-endpoint sums for x^2 on [0,1], against the exact 1/3:\n  n =   10: sum = 0.385000  formula = 0.385000  gap = +0.051667\n  n =  100: sum = 0.338350  formula = 0.338350  gap = +0.005017\n  n = 1000: sum = 0.333834  formula = 0.333834  gap = +0.000500",
        explanation: [
          "The gap column is the derivation's leftover terms made visible: +0.051667 at n = 10, shrinking tenfold with each tenfold n — the 1/(2n) term in charge.",
          "The loop and the closed formula (n+1)(2n+1)/(6n²) agree to the last printed decimal at every width: the algebra IS the sum.",
          "Six decimals in, the sums read 0.333834 — one more decimal of honesty than the previous row, and the destination 1/3 was never in doubt.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "The standard scoreboard for binary classifiers is literally an integral: AUC — the area under the ROC curve — measures the model's ability to rank positives above negatives, and every ML library computes it as a Riemann-style sum (or its exact cousin, the trapezoid rule) over the sorted test scores. When a dashboard says 'AUC 0.87', it is reporting the area under a rate-style curve, exactly the ceremony this lesson built.",
          "Training itself integrates. The theoretical target of learning is the EXPECTED loss — an integral of the loss over the whole data distribution — and every epoch's average loss is a Riemann sum estimating it: each training example contributes its own loss times 1/m, a slice of weight 1/m. Minimizing the average is minimizing the estimate of an integral, which is why bigger samples give steadier training signals.",
          "And accumulators are everywhere in the machinery: momentum optimizers keep a decaying running total of past gradients (the accumulated 'push' from history — an integral with a memory), and monitoring dashboards turn rates back into totals — requests per second integrated into daily request counts — dozens of times a day.",
        ],
        usedBy: ["AUC (area under the ROC curve)", "average precision-recall curves", "empirical risk (the epoch average as a Riemann sum)", "momentum optimizers (accumulating past gradients)"],
      },

      exercises: [
        {
          id: "d-09-e1",
          tier: "beginner",
          title: "Filling the storm barrel",
          prompt:
            "A rainstorm delivers water to a barrel at r(t) = 20 + 5t litres per minute during the first 6 minutes. (a) Find the exact total collected, using the antiderivative F(t) = 20t + 2.5t² (check its tilt first). (b) Estimate the total with a right-endpoint Riemann sum of 6 one-minute slices, and a left-endpoint sum. (c) Which estimate over-counts, and why does the direction of the error follow from the story's shape?",
          hint: "The rate is rising, so right endpoints look at a taller piece of the story than the slice actually contains on average.",
          solution: {
            approach:
              "Confirm the antiderivative by tilting it, evaluate it at the two ends for the exact total, then add the six rectangle areas for each endpoint rule and compare the bracket with the exact value.",
            steps: [
              { do: "Check the accumulator: the tilt of 20t + 2.5t² is 20 + 5t — the rate itself.", math: "F′(t) = 20 + 5t = r(t) ✓" },
              { do: "Exact total by the Fundamental Theorem.", math: "F(6) − F(0) = (120 + 90) − 0 = 210 litres" },
              { do: "Right endpoints: rates 25, 30, 35, 40, 45, 50 L/min.", math: "(25 + 30 + 35 + 40 + 45 + 50) × 1 = 225 litres" },
              { do: "Left endpoints: rates 20, 25, 30, 35, 40, 45 L/min.", math: "(20 + 25 + 30 + 35 + 40 + 45) × 1 = 195 litres" },
              { do: "The bracket and the reason: a rising story makes every right endpoint taller than its slice's average.", math: "195 < 210 < 225 — right over-counts, left under-counts" },
            ],
            answer:
              "Exactly 210 litres; the right-endpoint estimate says 225 (over by 15) and the left says 195 (under by 15). Because the rate story rises throughout, right endpoints sample a taller moment than the slice's average and left endpoints a shorter one — the errors are mirror images here because the story is a straight line.",
            check: {
              code: "def F(t):\n    return 20 * t + 2.5 * t ** 2\n\nprint('exact total (FTC):', F(6) - F(0), 'litres')\nprint('right n=6:', sum(20 + 5 * i for i in range(1, 7)))\nprint('left n=6:', sum(20 + 5 * i for i in range(0, 6)))",
              output: "exact total (FTC): 210.0 litres\nright n=6: 225\nleft n=6: 195",
            },
          },
        },
        {
          id: "d-09-e2",
          tier: "intermediate",
          title: "How thin before the pretend is good enough?",
          prompt:
            "Return to ∫₀¹ x² dx. (a) Starting from S(n) = (1/n³)(1² + 2² + … + n²), derive the closed form S(n) = 1/3 + 1/(2n) + 1/(6n²). (b) Evaluate S(n) at n = 10, 100 and 1000. (c) Find the smallest n that brings the sum within 0.001 of 1/3. (d) Explain in plain words why the sum always over-estimates for this story.",
          hint: "The gap is exactly 1/(2n) + 1/(6n²). Set it under 0.001 and test the boundary candidates — the 1/(6n²) term decides the close call.",
          solution: {
            approach:
              "Assemble the closed form from the gift formula, read off the gap, then solve the small inequality by testing the boundary values around where 1/(2n) alone would reach 0.001 — the squared term tips the verdict.",
            steps: [
              { do: "Gift formula in, one n cancelled.", math: "S(n) = (n+1)(2n+1)/(6n²) = (2n² + 3n + 1)/(6n²)" },
              { do: "Split term by term.", math: "S(n) = 1/3 + 1/(2n) + 1/(6n²);    gap = 1/(2n) + 1/(6n²)" },
              { do: "Evaluate.", math: "n = 10 → 0.385;    n = 100 → 0.33835;    n = 1000 → 0.333834" },
              { do: "Hunt the boundary: 1/(2n) < 0.001 alone would allow n = 500, but the squared term pushes n = 500 just over.", math: "n = 500: gap = 0.0010007 > 0.001 ✗" },
              { do: "One slice more settles it.", math: "n = 501: gap = 0.0009987 < 0.001 ✓" },
              { do: "Why over-estimating: x² rises, so each slice's right endpoint is taller than most of the slice above it — every rectangle overreaches.", math: "gap > 0 for every n — the march approaches 1/3 from above" },
            ],
            answer:
              "S(n) = 1/3 + 1/(2n) + 1/(6n²): 0.385 at n = 10, 0.33835 at n = 100, 0.333834 at n = 1000. The first n within 0.001 of 1/3 is n = 501 (n = 500 misses by less than a millionth). The sums always over-estimate because a rising story makes right endpoints taller than their slices — the over-reach is exactly that positive gap.",
            check: {
              code: "for n in (10, 100, 1000, 500, 501):\n    gap = 1 / (2 * n) + 1 / (6 * n * n)\n    print(f'n = {n:>4}: gap to 1/3 = {gap:.6f}')",
              output: "n =   10: gap to 1/3 = 0.051667\nn =  100: gap to 1/3 = 0.005017\nn = 1000: gap to 1/3 = 0.000500\nn =  500: gap to 1/3 = 0.001001\nn =  501: gap to 1/3 = 0.000999",
            },
          },
        },
        {
          id: "d-09-e3",
          tier: "advanced",
          title: "The telescoping heart of the Fundamental Theorem",
          prompt:
            "A rocket's velocity is v(t) = 3t² metres per second. (a) Show that the accumulated-distance machine A(t) = t³ has A′(t) = v(t) (the power rule), so A accumulates the velocity. (b) Use the Fundamental Theorem to compute the exact distance travelled between t = 1 s and t = 2 s. (c) Verify with a right-endpoint Riemann sum at n = 1000, and explain the size and sign of its error. (d) Explain the telescoping: why does A(2) − A(1) equal the sum of all the little A(tᵢ₊₁) − A(tᵢ), and why do the middle values cancel?",
          hint: "Write A(2) − A(1) = [A(t₁) − A(t₀)] + [A(t₂) − A(t₁)] + … + [A(tₙ) − A(tₙ₋₁)] and watch every interior A(tᵢ) appear twice with opposite signs.",
          solution: {
            approach:
              "Tilt the accumulator to confirm it matches the rate, subtract snapshots for the exact distance, compare with a fine Riemann sum, then unroll the snapshot difference into a chain of small differences whose middle terms cancel — the telescope that lets the whole sum collapse.",
            steps: [
              { do: "The accumulator's tilt (power rule on t³).", math: "A′(t) = 3t² = v(t) ✓" },
              { do: "Exact distance by the Fundamental Theorem.", math: "A(2) − A(1) = 8 − 1 = 7 metres" },
              { do: "Riemann at n = 1000: slice width 0.001, right endpoints.", math: "Σ v(1 + k/1000) × 0.001 ≈ 7.0045 m — over by ≈ 0.0045" },
              { do: "The error's size and sign: a rising rate over-counts; the over-reach is about (v(2) − v(1)) × Δt ÷ 2.", math: "(12 − 3) × 0.001 ÷ 2 = 0.0045 ✓" },
              { do: "The telescope: chop [1, 2] at t₀ = 1, t₁, …, tₙ = 2 and write the total as a chain.", math: "A(2) − A(1) = [A(t₁) − A(t₀)] + [A(t₂) − A(t₁)] + … + [A(tₙ) − A(tₙ₋₁)]" },
              { do: "Every interior A(tᵢ) appears once with + and once with −, so all middle values cancel — and each surviving small difference is ≈ v(tᵢ)·Δt, one rectangle.", math: "the exact total equals the limit of the rectangle sums — the Fundamental Theorem in one breath" },
            ],
            answer:
              "A(t) = t³ accumulates v = 3t²; the exact distance is A(2) − A(1) = 7 m, and the n = 1000 sum reads ≈ 7.0045 m (over by the predictable 0.0045). The telescope shows why the shortcut is legal: the snapshot difference unrolls into a chain of tiny differences whose middles cancel pairwise, and each tiny difference is, to first order, one rectangle. The Fundamental Theorem is the telescope plus d-04's tilt machine, nothing more.",
            check: {
              code: "def v(t):\n    return 3 * t ** 2\n\nA = lambda t: t ** 3\ndx = 1 / 1000\ns = sum(v(1 + i * dx) * dx for i in range(1, 1001))\nprint('A(2) - A(1) =', A(2) - A(1), 'metres (FTC snapshots)')\nprint('riemann n=1000:', round(s, 4), 'metres')",
              output: "A(2) - A(1) = 7 metres (FTC snapshots)\nriemann n=1000: 7.0045 metres",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-09-q1",
          prompt: "The value of ∫ₐᵇ r(t) dt, where r is a rate, is:",
          options: [
            "the net total change accumulated between a and b",
            "the rate at the midpoint of the stretch",
            "the amount present at time b",
            "the average rate over the stretch",
          ],
          correctIndex: 0,
          explanation:
            "An integral of a rate is a total: kilometres from km/h, litres from litres per minute, requests from requests per second. It is the CHANGE — to know what is present at the end you must add the starting amount; the average rate is a different and much smaller summary.",
        },
        {
          id: "d-09-q2",
          prompt:
            "The right-endpoint Riemann sums for x² on [0, 1] at n = 10, 100, 1000 read 0.385, 0.338, 0.3338. They are heading:",
          options: [
            "to 1/3 ≈ 0.3333, from above",
            "to 1/3 from below",
            "to 1/2",
            "nowhere — they never settle",
          ],
          correctIndex: 0,
          explanation:
            "The sums are exactly 1/3 + 1/(2n) + 1/(6n²): the leftovers are positive and dying, so the march closes in on 1/3 from above, gaining roughly one decimal of honesty per tenfold increase in n.",
        },
        {
          id: "d-09-q3",
          prompt: "If F′ = f, then ∫ₐᵇ f(x) dx equals:",
          options: ["F(b) − F(a)", "F(a) − F(b)", "f(b) − f(a)", "F′(b) − F′(a)"],
          correctIndex: 0,
          explanation:
            "The Fundamental Theorem: accumulate the rate f into any antiderivative F, then subtract snapshots — the middle values telescope away. That is how ∫₁² x² dx became 8/3 − 1/3 = 7/3 without drawing a single rectangle.",
        },
      ],

      misconceptions: [
        {
          myth: "Integrals are a geometry topic — they are about area.",
          why: "Every picture of an integral is a shaded region, so it files itself next to triangles and circles.",
          reality:
            "Area is the PICTURE of a total; the substance is rate-times-stretch, added up. Check the units: the request storm's 'area' is measured in requests, and the barrel's in litres — square centimetres never enter.",
        },
        {
          myth: "Finite sums only ever approximate, so the exact answer is unreachable.",
          why: "Every program you run stops at some finite n, and the answer keeps wobbling in the last digits.",
          reality:
            "The limit IS the exact answer — 1/3, not 0.333-ish — and the Fundamental Theorem usually hands it over in closed form: 7/3 for ∫₁² x² dx, exactly, no rectangles harmed.",
        },
        {
          myth: "The integral of a rate gives the amount present at the end.",
          why: "'The total of the rate' sounds like the final inventory.",
          reality:
            "It gives the CHANGE over the stretch. Van B collected 30 new kilometres in its ring-road hour, arriving at 40 km from the depot: the 30 is the integral, and the 40 needs the starting 10 as well.",
        },
      ],

      takeaways: [
        "An integral is a total collected from a rate — the area under the rate story, measured in the rate's own units.",
        "Riemann sums are the do-able version: thin slices, pretend each is constant, add — thinner slices hug the truth.",
        "∫₀¹ x² dx = 1/3, earned as the destination of the sums and confirmed by snapshots: two roads, one number.",
        "The Fundamental Theorem: if F′ = f then ∫ₐᵇ f = F(b) − F(a) — accumulating and tilting are reverse machines.",
        "An integral of a rate is the CHANGE, not the final amount; add the starting value for the inventory.",
      ],
    },

    // =========================================================================
    // d-10 — OPTIMIZATION
    // =========================================================================
    {
      slug: "d-10",
      title: "Optimization: Finding the Best Without Trying Everything",
      minutes: 35,
      summary:
        "Optimization: smooth bests are flat — f′ = 0 hands you a shortlist of turning-point candidates, the second derivative settles bowl vs hill, and the vertex of x² − 4x + 5 falls out of two honest roads: completing the square and the flatness test.",
      objectives: [
        "Explain why a smooth story's best points are flat, and why flatness turns an infinite search into a shortlist",
        "Find turning-point candidates with f′(x) = 0, then classify them with the second derivative (bowl or hill)",
        "Minimize a quadratic two ways — completing the square and solving f′(x) = 0 — and show the two roads agree",
        "Distinguish local from global minima, and say why bowl-shaped loss stories are the friendly case",
      ],
      prerequisites: ["d-04", "d-09"],

      analogy: {
        scene:
          "Your grandmother is seasoning the Sunday pot of soup for twelve people. She does not taste every possible amount of salt — nobody could, there are infinitely many pinches between none and ruined. She works by feel: season, taste, season again. And watching her, you notice something about the endgame. When the soup is badly under-salted, one pinch transforms the taste; when it is nearly right, an extra pinch barely registers. The closer she gets to the perfect amount, the less the next pinch matters — until, at the perfect point, one more pinch changes nothing you can detect.",
        bridge:
          "A smooth story's best points behave exactly like that: at the very top or the very bottom, the story momentarily stops changing — the tilt goes flat. That flatness is a lantern, and it is what lets us find the best without tasting every possibility.",
      },

      intuition: [
        "Bests are turnarounds. A story that falls for a while and then rises has a bottom; one that rises and then falls has a top. And at the exact instant of the turnaround the ground is flat — the way a tossed ball hangs for a moment at its highest point, or the floor of a valley levels out before the climb back up. Flatness is not decoration on the picture; it is what 'top' and 'bottom' mean for a smooth story. If the ground were still tilted at the supposed bottom, you could keep walking downhill and the alleged bottom was a tourist resting point, not the bottom.",
        "Flatness is rare, and that rarity is what makes it a lantern. Almost everywhere on a smooth story the ground tilts one way or the other — mostly falling, mostly rising, but tilted. A hunter looking for the bottom can skip every tilted spot, because a tilted spot is, by definition, still going somewhere. Only flat spots can hide a turnaround, and on most stories there are just a handful of them — often exactly one. The search collapses from infinitely many candidates to a shortlist you could count on one hand.",
        "But flat is a candidate, not a verdict. Three different stories can share a flat point: a valley floor (flat, then rising on both sides), a hilltop (flat, then falling on both sides), and a rarer third thing — a story that flattens halfway down a slope and then keeps right on descending, like the middle of a long S. To tell these apart, look at the bend. A valley curves upward, the way a bowl holds water; a hilltop curves downward, the way a dome sheds it. One extra glance at which way the story bends settles the entire question.",
        "One more distinction keeps the hunt honest: the bottom of your valley might not be the bottom of the whole mountain range. A range can hold many valleys, and the one you land in depends on where you started walking. The friendly exception is the bowl-shaped story — one that curves upward everywhere, so it has exactly one valley and every downhill path leads to it. When a data scientist calls a loss story 'nice', this is usually what they mean: the bottom you find is the bottom there is.",
      ],

      terminology: [
        {
          term: "Turning point",
          symbol: "max / min",
          plain: "The top or the bottom of a smooth story — the place it turns around.",
          formal: "A point where the function changes from rising to falling (maximum) or from falling to rising (minimum).",
        },
        {
          term: "Critical point",
          symbol: "f′(x) = 0",
          plain: "A flat spot on the story — the only places a turnaround can hide.",
          formal: "An interior point where f′(x) = 0 (or does not exist); the candidates for local extrema.",
        },
        {
          term: "Second derivative",
          symbol: "f″(x)",
          plain: "The bend of the story — which way the tilt itself is turning.",
          formal: "The derivative of f′: f″ > 0 means the story curves upward (a bowl), f″ < 0 downward (a hill).",
        },
        {
          term: "Local vs global minimum",
          plain: "The bottom of your nearest valley versus the deepest point in the whole range.",
          formal: "f(c) is a local minimum if it beats its neighbours; a global minimum if it beats every point in the domain.",
        },
        {
          term: "Completing the square",
          plain: "Re-tiling a quadratic so its bottom jumps out of the rebuilt story.",
          formal: "Rewriting ax² + bx + c as a(x − h)² + k, which exposes the vertex (h, k) directly.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 4,
            yMin: -4.5,
            yMax: 6,
            curves: [
              { expr: "x**2 - 4*x + 5", label: "the story: f(x) = x² − 4x + 5", color: "#7c3aed" },
              { expr: "2*x - 4", label: "its tilt: f′(x) = 2x − 4", color: "#0ea5e9", dashed: true },
            ],
            points: [
              { x: 2, y: 1, label: "vertex (2, 1)" },
              { x: 2, y: 0, label: "f′(2) = 0" },
            ],
            caption:
              "One picture, two honest roads. The story (solid) bottoms out exactly where its tilt line (dashed) crosses zero: the vertex (2, 1) sits directly above the crossing f′(2) = 0. Completing the square rebuilds the story as (x − 2)² + 1 and reads the same bottom off the algebra — same vertex, two roads.",
          },
        },
        {
          kind: "lab",
          lab: "tangent",
          title:
            "Flat at the bottom: drag the point into the valley floor and watch the tangent line go horizontal — the slope readout hits exactly 0 at the lowest point of the story",
        },
      ],

      derivation: {
        title: "Two honest roads to the bottom of f(x) = x² − 4x + 5",
        intro:
          "One quadratic, two methods that look nothing alike: rebuild the story so its bottom is visible to the naked eye, or hunt the flat point with the tilt machine from d-04. Both roads must land on the same spot — and watching them agree is the whole point of the lesson.",
        steps: [
          {
            do: "Meet the story: a parabola opening upward (the x² coefficient is positive), so it has a bottom somewhere.",
            math: "f(x) = x² − 4x + 5",
          },
          {
            do: "Road A — re-tile it: expand (x − 2)² and compare with the story's first two terms.",
            math: "(x − 2)² = x² − 4x + 4",
            why: "Half of the middle coefficient −4 is −2; the square of (x − 2) reproduces x² − 4x exactly, plus a leftover 4.",
          },
          {
            do: "Substitute the re-tiled piece back into the story.",
            math: "x² − 4x = (x − 2)² − 4,  so  f(x) = (x − 2)² − 4 + 5 = (x − 2)² + 1",
          },
          {
            do: "A square is never negative, and it is zero at exactly one input.",
            math: "(x − 2)² ≥ 0 for every x,  zero only at x = 2   →   f(x) ≥ 1 everywhere",
            why: "Adding 1 to something that is at least 0 gives something that is at least 1.",
          },
          {
            do: "Read the bottom straight off the rebuilt story.",
            math: "minimum value 1, attained at x = 2:   f(2) = (2 − 2)² + 1 = 1",
          },
          {
            do: "Road B — the flatness test: tilt the story (power rule, d-05) and demand level ground.",
            math: "f′(x) = 2x − 4;   set  2x − 4 = 0",
          },
          {
            do: "Solve the one-line equation.",
            math: "2x = 4   →   x = 2",
          },
          {
            do: "Check the bend, then the value — both roads must land on the same spot.",
            math: "f″(x) = 2 > 0 (a bowl ✓);   f(2) = 4 − 8 + 5 = 1 ✓",
            why: "The second derivative is the tilt of the tilt: constant at 2, so the story bends upward everywhere — a bowl, and the flat point is its floor.",
          },
        ],
        result:
          "Two roads, one bottom: completing the square rewrites f(x) = (x − 2)² + 1, so the minimum is 1 at x = 2; the flatness test f′(x) = 2x − 4 = 0 gives x = 2, and f(2) = 1. Algebra and calculus are the same mathematics in two pairs of boots.",
      },

      examples: [
        {
          title: "Example 1 — Pricing the app at the top of the hill",
          problem:
            "A side-project app sells monthly subscriptions at price p, and past experiments suggest the monthly revenue story is R(p) = 1000p − 50p² euros, for p between 0 and 20. (a) At which price does revenue peak, and what is the peak? (b) Confirm the bend says 'hilltop'. (c) What do the equal values R(9) = R(11) tell you about where the top sits?",
          steps: [
            { do: "Tilt the story (power rule on each term).", math: "R′(p) = 1000 − 100p" },
            { do: "Demand level ground at the top.", math: "1000 − 100p = 0   →   p = 10" },
            { do: "Read the peak value.", math: "R(10) = 10000 − 5000 = 5000 euros per month" },
            { do: "Check the bend and the symmetry.", math: "R″(p) = −100 < 0 (a hill ✓);   R(9) = R(11) = 4950 — mirror revenues either side of 10" },
          ],
          answer:
            "Revenue peaks at 5000 euros per month with the price at 10 — a hilltop, certified by R″ = −100 < 0. The equal revenues at prices 9 and 11 betray the symmetry: every step left of the top is matched by a step right of it, which is itself a whisper that the flat point sits exactly halfway between them, at 10.",
          check: {
            code: "R = lambda p: 1000 * p - 50 * p ** 2\n\nprint('R(10) =', R(10), 'euros per month')\nfor p in (8, 9, 10, 11, 12):\n    print(f'p = {p:>2}: R = {R(p)}')",
            output: "R(10) = 5000 euros per month\np =  8: R = 4800\np =  9: R = 4950\np = 10: R = 5000\np = 11: R = 4950\np = 12: R = 4800",
            note: "The revenue table rises to 5000 at p = 10 and falls away symmetrically on both sides — the hilltop read off the numbers.",
          },
        },
        {
          title: "Example 2 — The one-knob loss bowl",
          problem:
            "A tiny model has a single weight w, and its training loss on yesterday's batch is L(w) = 3w² − 12w + 15. (a) Find the best weight with the flatness test, and confirm the bend. (b) Find it again by completing the square. (c) Fill in the loss at w = 0, 1, 2, 3, 4 and point at the bottom of the table.",
          steps: [
            { do: "Tilt and demand level ground.", math: "L′(w) = 6w − 12;   6w − 12 = 0   →   w = 2" },
            { do: "The bend says bowl, so the flat point is a floor; read the value.", math: "L″(w) = 6 > 0 ✓;   L(2) = 12 − 24 + 15 = 3" },
            { do: "Re-tile: pull the 3 out and complete the square inside.", math: "L(w) = 3(w² − 4w) + 15 = 3(w − 2)² − 12 + 15 = 3(w − 2)² + 3" },
            { do: "Both roads agree: the square vanishes exactly at w = 2, leaving the floor value.", math: "3(w − 2)² ≥ 0, zero at w = 2   →   L(w) ≥ 3, equality at w = 2 ✓" },
          ],
          answer:
            "The best weight is w = 2, where the loss bottoms out at 3 — by the flatness test (6w − 12 = 0) and by the re-tiled story 3(w − 2)² + 3, whose square term vanishes exactly there. The table reads 15, 6, 3, 6, 15: a symmetric valley floor at w = 2 with walls three times steeper than a plain w² story would have.",
          check: {
            code: "L = lambda w: 3 * w ** 2 - 12 * w + 15\n\nprint(\"f' = 0: w = 12/6 =\", 12 / 6, ' L =', L(12 / 6))\nprint('square: 3*(w-2)**2 + 3 at w=2 ->', 3 * (2 - 2) ** 2 + 3)\nfor w in (0, 1, 2, 3, 4):\n    print(f'w = {w}: L = {L(w)}')",
            output: "f' = 0: w = 12/6 = 2.0  L = 3.0\nsquare: 3*(w-2)**2 + 3 at w=2 -> 3\nw = 0: L = 15\nw = 1: L = 6\nw = 2: L = 3\nw = 3: L = 6\nw = 4: L = 15",
          },
        },
      ],

      programming: {
        intro:
          "The lesson's promise, made executable: find the bottom of f(x) = x² − 4x + 5 twice — once by brute force, scanning 4001 points of [0, 4] and keeping the best, and once by the derivative road, solving 2x − 4 = 0 in one line of algebra — then let the two methods compare their costs.",
        code: "def f(x):\n    return x ** 2 - 4 * x + 5\n\ndef df(x):\n    return 2 * x - 4            # power rule, d-05\n\nxs = [i * 0.001 for i in range(4001)]          # road 1: brute force over [0, 4]\nscan = min(xs, key=f)\nprint(f\"scan:   best x = {scan:.3f}   f = {f(scan):.6f}\")\n\nflat = 4 / 2                                   # road 2: df = 0 -> 2x - 4 = 0 -> x = 2\nprint(f\"f' = 0: best x = {flat:.3f}   f = {f(flat):.6f}   (slope there: {df(flat):.1f})\")\nprint('cost:', len(xs), 'evaluations for the scan   vs   one derivative plus one line of algebra')",
        output: "scan:   best x = 2.000   f = 1.000000\nf' = 0: best x = 2.000   f = 1.000000   (slope there: 0.0)\ncost: 4001 evaluations for the scan   vs   one derivative plus one line of algebra",
        explanation: [
          "Both roads print best x = 2.000, f = 1.000000 — brute force and the flatness test agree, as they must: they are reading the same story.",
          "The slope check df(2) = 0.0 is the flatness certificate itself: at the winner, the story really is level.",
          "The cost line is the lesson in one sentence: 4001 evaluations bought three decimals of accuracy; the derivative road bought the exact answer for one tilt and one line of algebra.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "Training IS optimization. Every model carries a loss story — error on the training data, written as a function of the model's knobs — and 'learning' means hunting that story's bottom. This lesson's recipe is the whole skeleton: find where the story is flat, check the bend, stand there. For the most classical model of all, least-squares linear regression, the loss story is one perfect bowl, and its flat-point equations (the normal equations) can be solved exactly in one shot — f′ = 0 delivered as a linear system.",
          "Bowl-shaped losses are why some models are trustworthy. Ridge regression adds a penalty term to the least-squares loss, which steepens and rounds the bowl so the flat point is unique and stable even when the inputs are tangled. Logistic regression's loss is likewise a single bowl — no closed form this time, but a guaranteed unique bottom that iterative methods can hunt without fear of landing in the wrong valley.",
          "And where the story is NOT a bowl, this lesson's warnings pay rent. A neural network's loss story over millions of weights has many valleys and saddle shelves that are flat in some directions and tilted in others; its flat-point equations exist on paper but have no closed form anyone can write down. That is exactly why the next lesson hands the job to a loop that walks downhill instead of trying to stand on the answer all at once.",
        ],
        usedBy: [
          "least-squares linear regression (the normal equations solve f′ = 0 in one shot)",
          "ridge regression (a steeper, kinder bowl)",
          "logistic regression (a convex bowl with a unique bottom)",
          "neural-network training (loss minimization over millions of knobs)",
        ],
      },

      exercises: [
        {
          id: "d-10-e1",
          tier: "beginner",
          title: "The soup pot's other road",
          prompt:
            "A smooth story is h(x) = x² + 6x + 13. (a) Re-tile it by completing the square into the form (x + 3)² + 4, showing the expansion check. (b) Read the minimum value and its location straight off the rebuilt story. (c) Find the same bottom by the flatness test: compute h′(x), set it to zero, and check the bend with h″. (d) Evaluate h at −4, −2 and 0, and explain the pattern you see around the bottom.",
          hint: "The rebuilt story's square term is zero at exactly one input; everything else is symmetric walls around it.",
          solution: {
            approach:
              "Rebuild the story so the square term is isolated and the bottom can be read off by eye, then repeat the hunt with the tilt machine and confirm both roads land on the same spot; finish by sampling the story on both sides of the bottom.",
            steps: [
              { do: "Complete the square: half of 6 is 3, and (x + 3)² = x² + 6x + 9.", math: "x² + 6x = (x + 3)² − 9,  so  h(x) = (x + 3)² − 9 + 13 = (x + 3)² + 4" },
              { do: "The square is zero exactly at x = −3 and positive everywhere else.", math: "h(x) ≥ 4,  equality only at x = −3   →   minimum 4 at x = −3" },
              { do: "The flatness test: tilt and demand level ground, then check the bend.", math: "h′(x) = 2x + 6;   2x + 6 = 0   →   x = −3;   h″(x) = 2 > 0 (a bowl ✓)" },
              { do: "Sample both sides of the floor.", math: "h(−4) = 5,  h(−2) = 5,  h(0) = 13 — walls of height 1 either side of the floor" },
            ],
            answer:
              "The minimum is 4 at x = −3, by both roads: the rebuilt story (x + 3)² + 4 has its square vanish exactly at −3, and the tilt 2x + 6 is zero exactly there, with bend 2 > 0 confirming a bowl. The samples read 5 and 5 on either side and 13 one step further out: symmetric walls rising around a single floor — the signature of a quadratic valley.",
            check: {
              code: "h = lambda x: x ** 2 + 6 * x + 13\n\nprint('h(-3) =', h(-3), '  (x+3)**2 + 4 at x=-3:', (-3 + 3) ** 2 + 4)\nprint('h(-4) =', h(-4), ' h(-2) =', h(-2), ' h(0) =', h(0))",
              output: "h(-3) = 4   (x+3)**2 + 4 at x=-3: 4\nh(-4) = 5  h(-2) = 5  h(0) = 13",
            },
          },
        },
        {
          id: "d-10-e2",
          tier: "intermediate",
          title: "Flat, but not what you think",
          prompt:
            "Consider g(x) = x³ − 3x. (a) Find every flat point by solving g′(x) = 0. (b) Classify each with the second-derivative test: which is a hilltop, which a valley floor? (c) Evaluate g at both flat points, and also at x = −3 and x = 3. (d) Explain in plain words why neither flat point is a global minimum or maximum, and what that says about trusting 'flat = best'.",
          hint: "A cubic's two ends run off in opposite directions — think about what that does to any claim of 'global'.",
          solution: {
            approach:
              "Compute the tilt, solve for level ground to get both candidates, then use the bend at each to label them; finish by sampling far from both flat points to watch the story dive below the valley floor and climb above the hilltop — flat points are turnarounds, not guarantees.",
            steps: [
              { do: "Tilt the story.", math: "g′(x) = 3x² − 3" },
              { do: "Demand level ground.", math: "3x² − 3 = 0   →   x² = 1   →   x = −1 or x = 1" },
              { do: "Check the bend at each candidate.", math: "g″(x) = 6x;   g″(−1) = −6 < 0 (a hill ✓);   g″(1) = 6 > 0 (a bowl ✓)" },
              { do: "Values at the flat points and far beyond them.", math: "g(−1) = 2,  g(1) = −2;   g(−3) = −18,  g(3) = 18" },
              { do: "The verdict: a cubic's ends run to −∞ and +∞, so nothing is global here.", math: "the floor at (1, −2) is beaten by g(−3) = −18;  the hilltop at (−1, 2) is beaten by g(3) = 18" },
            ],
            answer:
              "Flat points: x = −1 (a hilltop of height 2, since g″ = −6) and x = 1 (a valley floor of depth −2, since g″ = +6). But g(−3) = −18 dives far below the 'minimum' and g(3) = 18 towers over the 'maximum' — a cubic has no global best in either direction, because its ends run off to ±∞. Flat points are local turnarounds; only the story's full shape (or a bowl guarantee) can promise 'best everywhere'.",
            check: {
              code: "def g(x):\n    return x ** 3 - 3 * x\n\nprint('g(-1) =', g(-1), ' g(1) =', g(1), ' g(-3) =', g(-3), ' g(3) =', g(3))\nfor x in (-1, 1):\n    print(f'x = {x:+d}: g = {g(x):+d}   second derivative = {6 * x:+d}')",
              output: "g(-1) = 2  g(1) = -2  g(-3) = -18  g(3) = 18\nx = -1: g = +2   second derivative = -6\nx = +1: g = -2   second derivative = +6",
            },
          },
        },
        {
          id: "d-10-e3",
          tier: "advanced",
          title: "Why the mean is the champion of squared error",
          prompt:
            "Five servers reported response times (ms): 120, 130, 125, 133, 132. A one-parameter model predicts the same constant c for all five, scored by squared error S(c) = (120−c)² + (130−c)² + (125−c)² + (133−c)² + (132−c)². (a) Expand and collect S(c) into the form ac² + bc + d, stating a, b and d. (b) Minimize it with this lesson's recipe: S′(c) = 0, then the bend check. (c) Confirm the winner is the mean of the five times, and compute S at the winner, at 127 and at 129. (d) Say in one sentence why this computation is the seed of linear regression.",
          hint: "Each term (y − c)² tilts as −2(y − c); added over all five readings, the flat-point equation says the residuals must sum to zero.",
          solution: {
            approach:
              "Expand the five squares and collect them by powers of c, then apply the flatness test to the collected quadratic and check the bend; finally connect the winning constant to the arithmetic mean and score the runners-up on either side of it.",
            steps: [
              { do: "Expand each square and collect: five c² terms, c terms carrying −2 times each reading, and the constant from the squares of the readings.", math: "S(c) = 5c² − 2(120 + 130 + 125 + 133 + 132)c + (120² + 130² + 125² + 133² + 132²)" },
              { do: "Add up the pieces.", math: "S(c) = 5c² − 1280c + 82038" },
              { do: "Flatness test, then the bend.", math: "S′(c) = 10c − 1280 = 0   →   c = 128;   S″(c) = 10 > 0 (a bowl ✓)" },
              { do: "The winner is the mean: 640 ÷ 5 = 128.", math: "c* = 1280 ÷ 10 = 128 = (120 + 130 + 125 + 133 + 132) ÷ 5" },
              { do: "Score the winner and its neighbours: the walls are exactly 5(c − 128)².", math: "S(128) = 118;   S(127) = S(129) = 123 — five above the floor on each side" },
            ],
            answer:
              "S(c) = 5c² − 1280c + 82038; the flatness test gives 10c − 1280 = 0, so c* = 128 with a bowl's bend (S″ = 10 > 0) — and 128 is exactly the mean of the five readings, 640 ÷ 5. The floor loss is S(128) = 118, with S(127) = S(129) = 123 sitting five above it on either side, the walls of a 5(c − 128)² valley. This is least squares in miniature: whenever a model is scored by a sum of squared misses, the flat-point equations hand you its best parameters — and for a constant model, they hand you the mean.",
            check: {
              code: "ys = [120, 130, 125, 133, 132]\nS = lambda c: sum((y - c) ** 2 for y in ys)\nmean = sum(ys) / len(ys)\nprint('mean =', mean, '  S(mean) =', S(mean))\nprint('S(127) =', S(127), ' S(129) =', S(129), ' S(120) =', S(120))",
              output: "mean = 128.0   S(mean) = 118.0\nS(127) = 123  S(129) = 123  S(120) = 438",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-10-q1",
          prompt: "At the bottom of a smooth bowl-shaped story, the tilt f′(x) is:",
          options: [
            "exactly 0 — the story is momentarily level",
            "at its smallest positive value",
            "negative — the story is still falling",
            "undefined — the bottom breaks the story",
          ],
          correctIndex: 0,
          explanation:
            "Bottoms are turnarounds, and at the turnaround the story is flat: the tilt passes through 0 on its way from negative (falling) to positive (rising). The tangent lab shows the tangent line going horizontal exactly at the lowest point.",
        },
        {
          id: "d-10-q2",
          prompt: "You solve f′(c) = 0 at some point c. That tells you c is:",
          options: [
            "definitely the location of the global minimum",
            "a point where the story is undefined",
            "a candidate — the story could turn around there, but you must check the bend",
            "definitely the location of a local maximum",
          ],
          correctIndex: 2,
          explanation:
            "Flat points include valley floors, hilltops and rare mid-slope shelves (x³ is flat at 0 and still rising through it). The second-derivative check — bowl or hill — and the story's ends finish the classification.",
        },
        {
          id: "d-10-q3",
          prompt:
            "The two roads to the bottom of f(x) = x² − 4x + 5 — completing the square and solving f′(x) = 0 — give:",
          options: [
            "different answers; completing the square is only an approximation",
            "the same vertex (2, 1): two methods, one answer",
            "the same x but different bottom values",
            "answers that agree only when the parabola opens downward",
          ],
          correctIndex: 1,
          explanation:
            "The rebuilt story (x − 2)² + 1 shows the bottom is 1 at x = 2; the tilt equation 2x − 4 = 0 gives x = 2 and f(2) = 1. Both roads are exact and they must agree — algebra and calculus reading one story.",
        },
      ],

      misconceptions: [
        {
          myth: "f′(x) = 0 finds the minimum — full stop.",
          why: "Every introductory picture shows a lone bowl, and its only flat point is the bottom, so the test looks like a finder rather than a filter.",
          reality:
            "It finds CANDIDATES. The same test happily flags hilltops (revenue peaked at p = 10) and even mid-slope shelves (x³ is flat at 0 and still climbing). The bend check and the story's ends finish the job.",
        },
        {
          myth: "Finding the best means trying every possibility and keeping the winner.",
          why: "Brute force is the only method that visibly cannot miss, and computers make scanning feel free.",
          reality:
            "A smooth story has infinitely many inputs — no scan at any precision covers them all. Flatness is the shortcut: only flat points can be turnarounds, so the hunt shrinks to a shortlist. This lesson's own program needed 4001 evaluations to do what one derivative and one line of algebra did exactly.",
        },
        {
          myth: "The bottom you find is THE bottom.",
          why: "Pictures of single bowls train the eye, and in a single bowl there really is only one valley.",
          reality:
            "Local is not global. The cubic x³ − 3x has a perfectly good valley floor at (1, −2) — and dives to −18 at x = −3. Real loss stories (neural networks) hold many valleys, which is why practitioners restart hunts from several starting points.",
        },
      ],

      takeaways: [
        "Bests are turnarounds: at a smooth top or bottom the story is flat, so f′ = 0 hands you the shortlist of candidates.",
        "Flat is a candidate, not a verdict — check the bend: f″ > 0 means bowl (a minimum), f″ < 0 means hill (a maximum).",
        "The vertex of x² − 4x + 5 is (2, 1) by both roads: (x − 2)² + 1 from algebra, 2x − 4 = 0 from calculus — same vertex, two honest roads.",
        "Local is not global: a valley floor can be beaten elsewhere; only a bowl-shaped story guarantees that its one bottom is the bottom.",
        "Training a model is hunting the bottom of a loss story — the friendliest losses are bowls, and flatness is how their floors are found.",
      ],
    },

    // =========================================================================
    // d-11 — GRADIENT DESCENT
    // =========================================================================
    {
      slug: "d-11",
      title: "Gradient Descent: How Machines Actually Learn",
      minutes: 40,
      summary:
        "Gradient descent: the learning loop that trains almost every model — measure the loss, compute the gradient, step against it, repeat — with the learning rate η as the one dial that decides between crawling, converging and bouncing apart.",
      objectives: [
        "Write the learning loop in plain words: measure the error, read the gradient, step against it, repeat",
        "Derive and use the update rule θₙ₊₁ = θₙ − η∇f(θₙ), saying what every symbol contributes",
        "Predict the three learning-rate regimes — crawl, converge, bounce apart — and demonstrate each in the lab and in Python",
        "Explain why real training descends instead of solving, and what 'stochastic' adds to the loop",
      ],
      prerequisites: ["d-08", "d-10", "c-01"],

      analogy: {
        scene:
          "You are coming down a black moor at night with a head-torch that reaches two metres. You cannot see the valley, the river or the car park — only the ground at your boots. So you walk the only walk available: test the slope with your feet, step where it falls, test again. A timid companion takes baby-steps and will still be on the moor at dawn; an impatient one strides boldly, overshoots the stream, and finds himself climbing the far bank. You settle into measured strides — long enough to make progress before sunrise, short enough to stay in the torchlight — and step by step the ground delivers you to the car park you never once saw.",
        bridge:
          "That is exactly how a model learns. It cannot see the loss landscape — but it can feel the slope right where it stands, and a small step against that slope, repeated, is the whole of gradient descent. Your stride length is the learning rate.",
      },

      intuition: [
        "The whole method is a loop of four beats. Measure how wrong you are. Feel which way is down — the slope under your boots, in every direction at once. Step a little against it. Do it again. Nothing in the loop needs a map of the whole landscape, a formula for the bottom, or luck — only the slope at your current position, which the previous lessons made cheap to compute. A machine can run this loop thousands of times a second, on knobs no human could reason about one at a time.",
        "Why small steps, when the goal is the bottom? Because the slope is a local report. It tells the truth about the ground within a stride or two of where you stand — not about the valley a mile away. Step too far and you can leap clean across the valley and land on higher ground on the far side, worse off than before the step. Small steps let the landscape's own report correct the course every round; that is the price of walking half-blind, and the loop pays it gladly.",
        "The stride length — the learning rate — decides which regime you live in. Too small, and progress is real but glacial: the loss falls, yet the sun rises before you reach the car park. Too large, and each stride overshoots the bottom, sails past it, and lands on a wall steeper than the one you left — the swings grow, and the walk can tear itself apart. Between the two extremes lives a working band, and inside that band the loop has a built-in brake: as the ground flattens near the bottom, the slope itself shrinks, so the steps shorten on their own without anyone touching the dial.",
        "One honest question remains: why loop at all — why not just solve for the bottom in one go, the way the last lesson solved f′ = 0? For the friendly bowls of that lesson you can. But a real network's loss story tangles millions of knobs together, and the flat-point equations for that story have no closed form anyone can write down, let alone solve. The loop survives because it demands so little: only the local slope, which can always be computed. And in real training even the slope is estimated from a random handful of examples each round — cheaper, noisier, and good enough — which is the 'stochastic' in stochastic gradient descent.",
      ],

      terminology: [
        {
          term: "Learning rate",
          symbol: "η",
          plain: "The stride-length dial: how far each step walks against the slope.",
          formal: "The constant η that scales the step against the gradient in the update rule.",
        },
        {
          term: "Update rule",
          symbol: "θₙ₊₁ = θₙ − η∇f(θₙ)",
          plain: "The recipe itself: read the slope, step against it, scaled by the stride length.",
          formal: "The iteration defining gradient descent; θₙ is the parameter vector after n rounds.",
        },
        {
          term: "Parameter vector",
          symbol: "θ",
          plain: "The full bundle of knobs being turned, treated as one object (c-01's vectors).",
          formal: "The vector of all adjustable variables of the model; the loop updates it as a whole.",
        },
        {
          term: "Iteration",
          symbol: "θₙ",
          plain: "One round of the loop — read the slope, move, count it.",
          formal: "One application of the update rule; n counts the rounds so far.",
        },
        {
          term: "Convergence",
          plain: "The swings shrink and the walk settles onto a flat spot.",
          formal: "θₙ approaches a limit point where ∇f ≈ 0 as the number of rounds grows.",
        },
        {
          term: "Stochastic gradient descent",
          symbol: "SGD",
          plain: "Feel the slope from a random handful of examples each round instead of all of them.",
          formal: "Descent whose per-round gradient is estimated from a random subsample (a mini-batch) of the data.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "gradient-descent",
          title:
            "THE flagship: sweep the learning-rate slider — a timid η crawls toward the bottom, a working η locks onto it, a reckless η ricochets across the valley — the three regimes of this lesson in a single knob",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram(["compute gradient", "step against it", "repeat"]),
            caption:
              "The learning loop as a circuit: the gradient is computed at the current position, the parameters are stepped against it, and the result is fed back around to the top. One full lap is one iteration of training — and this three-box diagram, repeated millions of times, is how models as large as language models are actually trained.",
            alt: "A flow diagram of three boxes in a cycle: compute gradient, then step against it, then repeat, looping back to the first box.",
          },
        },
      ],

      derivation: {
        title: "The update rule, built and then tested on a bowl",
        intro:
          "We build the rule from two facts already earned — the gradient points uphill (d-08), and the best points are flat (d-10) — then we test it on the one bowl simple enough to follow exactly, where every learning-rate regime can be read off a single multiplier.",
        steps: [
          {
            do: "Stand on the loss hillside at parameter value θₙ and measure the slope in every dial's direction at once.",
            math: "∇f(θₙ) = (∂f/∂x, ∂f/∂y, …) — the uphill arrow (d-08)",
          },
          {
            do: "Flip it: the downhill direction is the negated arrow.",
            math: "downhill direction:  −∇f(θₙ)",
            why: "The gradient is the steepest-climb arrow; negating a vector (c-01) keeps its line and reverses its aim.",
          },
          {
            do: "Scale the step by the learning rate η — the stride-length dial.",
            math: "step = −η · ∇f(θₙ)",
            why: "η trades caution for speed: tiny strides waste the torch battery, reckless ones overshoot the stream.",
          },
          {
            do: "Move: new position = old position + step. That is the whole machine.",
            math: "θₙ₊₁ = θₙ − η∇f(θₙ)",
          },
          {
            do: "Test it on the one-knob bowl f(θ) = θ², whose gradient is 2θ.",
            math: "θₙ₊₁ = θₙ − η · 2θₙ = (1 − 2η) · θₙ",
            why: "Substitute ∇f = 2θ and factor θₙ out — legal because the rule is linear in θₙ for this bowl.",
          },
          {
            do: "Read the multiplier: every step multiplies the distance to the bottom by the fixed number 1 − 2η.",
            math: "a number with |1 − 2η| < 1, multiplied over and over, marches to 0 — so the walk settles exactly when 0 < η < 1",
          },
          {
            do: "Name the three regimes off the multiplier.",
            math: "η = 0.1 → ×0.80 per step (crawl);   η = 0.5 → ×0.00 (bottom in one stride);   η = 1.05 → ×(−1.10) (swings grow — apart)",
          },
        ],
        result:
          "θₙ₊₁ = θₙ − η∇f(θₙ): walk a small step η against the gradient. On the test bowl f(θ) = θ² the distance to the bottom is multiplied by (1 − 2η) at every step — it dies when 0 < η < 1, dies fastest at η = 0.5, and the walk blows apart when η ≥ 1. The learning rate is the single dial that chooses which regime you live in.",
      },

      examples: [
        {
          title: "Example 1 — Three steps by hand",
          problem:
            "Run the update rule by hand on the bowl f(θ) = θ² starting from θ₀ = 10 with learning rate η = 0.1. (a) Compute θ₁, θ₂, θ₃ and the loss at each. (b) What single number multiplies the distance to the bottom at every step? (c) Roughly where does the walk sit after 20 steps?",
          steps: [
            { do: "The bowl's gradient is 2θ; the rule steps against it.", math: "θ₁ = 10 − 0.1 × 20 = 8" },
            { do: "Repeat from θ₁, then from θ₂.", math: "θ₂ = 8 − 0.1 × 16 = 6.4;   θ₃ = 6.4 − 0.1 × 12.8 = 5.12" },
            { do: "Watch the loss — the height of the story — fall with it.", math: "losses: 100 → 64 → 40.96 → 26.2144" },
            { do: "The multiplier and the forecast: each step computes θ − 0.2θ = 0.8θ.", math: "θ₂₀ = 10 × 0.8²⁰ ≈ 0.115 — the walk has closed 99% of the gap" },
          ],
          answer:
            "The walk goes 10 → 8 → 6.4 → 5.12 with losses 100 → 64 → 40.96 → 26.2144: every step multiplies the distance to the bottom by 1 − 2η = 0.8, a 20% cut per round. After 20 steps the walk sits at 10 × 0.8²⁰ ≈ 0.115 — a loss of about 0.013, down from 100. Nobody solved anything; the loop simply learned.",
          check: {
            code: "t = 10.0\nprint('f(t) = t^2, start t = 10, eta = 0.1')\nfor step in range(4):\n    print(f'step {step}: t = {t:.4f}  loss = {t * t:.4f}')\n    t = t - 0.1 * (2 * t)\nprint('after 20 steps: 10 * 0.8^20 =', round(10 * 0.8 ** 20, 6))",
            output: "f(t) = t^2, start t = 10, eta = 0.1\nstep 0: t = 10.0000  loss = 100.0000\nstep 1: t = 8.0000  loss = 64.0000\nstep 2: t = 6.4000  loss = 40.9600\nstep 3: t = 5.1200  loss = 26.2144\nafter 20 steps: 10 * 0.8^20 = 0.115292",
          },
        },
        {
          title: "Example 2 — Too far: the three faces of a large stride",
          problem:
            "Stay on the bowl f(θ) = θ² from θ₀ = 10, and sweep the learning rate across the top of its working band: η = 0.5, 1.0 and 1.1. (a) Track the first three steps for each. (b) Explain each behaviour with the multiplier 1 − 2η. (c) Why is 'too large' qualitatively different from 'too small'?",
          steps: [
            { do: "η = 0.5: the multiplier is 1 − 2 × 0.5 = 0 — the bottom in a single stride.", math: "10 → 0 → 0 → 0" },
            { do: "η = 1.0: the multiplier is −1 — a perfect ping-pong that never settles.", math: "10 → −10 → 10 → −10 → …" },
            { do: "η = 1.1: the multiplier is −1.1 — each swing 10% wider than the last.", math: "10 → −12 → 14.4 → −17.28 → …" },
            { do: "The regimes side by side.", math: "×0.00 lands;   ×(−1) oscillates forever;   ×(−1.1) diverges — the swings grow without bound" },
          ],
          answer:
            "η = 0.5 happens to be this bowl's perfect stride (the multiplier is exactly 0, so one step lands on the bottom); η = 1.0 bounces between +10 and −10 forever; η = 1.1 swings 10% wider each round and never comes back. Too small merely wastes time — the walk still converges — but past the top of the band the loop is broken in kind, not in degree: the loss grows instead of shrinks. That cliff edge is why learning-rate tuning is treated with respect.",
          check: {
            code: "for eta in (0.5, 1.0, 1.1):\n    t = 10.0\n    row = [t]\n    for _ in range(3):\n        t = t - eta * 2 * t\n        row.append(t)\n    print(f'eta = {eta:.1f}: ' + '  '.join(f'{v:+.2f}' for v in row))",
            output: "eta = 0.5: +10.00  +0.00  +0.00  +0.00\neta = 1.0: +10.00  -10.00  +10.00  -10.00\neta = 1.1: +10.00  -12.00  +14.40  -17.28",
          },
        },
      ],

      programming: {
        intro:
          "The learning-rate regimes, made executable: run ten steps of the update rule on the test bowl f(θ) = θ² from θ₀ = 10, for six values of η from timid to reckless, and print the arrival point next to the per-step multiplier that explains it. Every regime of the lesson appears in one short table.",
        code: "def descend(eta, theta=10.0, steps=10):\n    for _ in range(steps):\n        theta -= eta * 2 * theta      # the update rule on f(t) = t^2\n    return theta\n\nprint('f(t) = t^2 from t = 10: where is t after ten steps?')\nfor eta in (0.01, 0.1, 0.5, 0.75, 1.0, 1.05):\n    t = descend(eta)\n    print(f'  eta = {eta:4.2f}:  t = {t:10.6f}   multiplier per step = {1 - 2 * eta:+.2f}')",
        output: "f(t) = t^2 from t = 10: where is t after ten steps?\n  eta = 0.01:  t =   8.170728   multiplier per step = +0.98\n  eta = 0.10:  t =   1.073742   multiplier per step = +0.80\n  eta = 0.50:  t =   0.000000   multiplier per step = +0.00\n  eta = 0.75:  t =   0.009766   multiplier per step = -0.50\n  eta = 1.00:  t =  10.000000   multiplier per step = -1.00\n  eta = 1.05:  t =  25.937425   multiplier per step = -1.10",
        explanation: [
          "η = 0.01 crawls — ten steps close less than a fifth of the gap (t still at 8.17); η = 0.1 closes 89% of it (t = 1.07). Same bowl, same rule, tenfold difference in stride.",
          "η = 0.5 is the perfect stride for this bowl: the multiplier is exactly 0, so t = 0.000000 after one step, never mind ten. η = 0.75 also converges, but with a signature: multiplier −0.50 flips the sign each step, so the walk zig-zags down the walls to 0.009766.",
          "η = 1.00 is a permanent ping-pong (t returns to exactly 10.000000 after an even number of steps), and η = 1.05 ends at 25.94 — farther from the bottom than where it started. Past the band's top, the loop is not slower; it is broken.",
        ],
      },

      mlConnection: {
        title: "Where machine learning feels this lesson",
        body: [
          "This loop, at scale, IS training. The 'compute gradient' box is backpropagation: the chain rule of d-06 run backwards through the network's layers, delivering the loss gradient with respect to every weight in one sweep — millions of partial derivatives per round, which is exactly what the update rule consumes. Every epoch of every deep network ever trained is this lesson's loop with bigger vector arithmetic.",
          "The optimizers you will meet in every library are this loop with upgrades. SGD runs it on a random mini-batch per round. Momentum keeps a decaying running total of past gradients (an accumulator, d-09's idea) so the walk rolls through ravines instead of ricocheting. Adam gives each weight its own effective stride based on that weight's recent gradient history — per-knob learning rates, which is why it is the default in most modern training runs. Learning-rate schedules walk η itself down over training: warm up, then decay.",
          "The honest limits: the loop finds a flat spot, not necessarily the best flat spot — non-convex loss landscapes hold many valleys, so practice leans on restarts, schedules and careful initialization. And the loop is not only for deep nets: logistic regression is trained by gradient descent on its convex loss, and Word2Vec learned its famous word embeddings by running SGD over billions of word pairs — the same four beats, no map, one stride at a time.",
        ],
        usedBy: [
          "backpropagation (the 'compute gradient' box)",
          "SGD (stochastic gradient descent)",
          "momentum (accumulated past gradients)",
          "Adam (per-weight stride adaptation)",
          "learning-rate schedules (warmup, decay)",
          "Word2Vec embeddings (SGD over word pairs)",
          "logistic regression training (descent on a convex loss)",
        ],
      },

      exercises: [
        {
          id: "d-11-e1",
          tier: "beginner",
          title: "Your first three steps downhill",
          prompt:
            "Run the update rule by hand on the bowl f(θ) = θ² starting from θ₀ = 5 with learning rate η = 0.1. (a) Compute θ₁, θ₂ and θ₃, and the loss at each. (b) What number multiplies the distance to the bottom at every step, and where does it come from? (c) Where will the walk be after 10 steps? (d) Why does the loss fall proportionally faster than the distance to the bottom (compare 5 → 2.56 with 25 → 6.5536)?",
          hint: "On this bowl the rule reads θₙ₊₁ = θₙ − 0.1 · 2θₙ; factor out θₙ to see the multiplier.",
          solution: {
            approach:
              "Apply the update rule three times by hand, keeping the loss (the square of the position) beside each position; then factor the rule to expose the fixed multiplier, project it ten steps ahead, and compare how fast position and loss shrink relative to each other.",
            steps: [
              { do: "The gradient of the bowl is 2θ; the rule steps against it.", math: "θ₁ = 5 − 0.1 × 10 = 4" },
              { do: "Repeat twice more.", math: "θ₂ = 4 − 0.1 × 8 = 3.2;   θ₃ = 3.2 − 0.1 × 6.4 = 2.56" },
              { do: "The multiplier: each step computes θ − 0.2θ = 0.8θ.", math: "θₙ₊₁ = 0.8 · θₙ — the distance to the bottom shrinks 20% per step" },
              { do: "Ten steps ahead, and the loss comparison.", math: "θ₁₀ = 5 × 0.8¹⁰ ≈ 0.5369;   losses: 25 → 16 → 10.24 → 6.5536 — the loss is the SQUARE of the distance, so it shrinks by 0.8² = 0.64 per step" },
            ],
            answer:
              "The walk goes 5 → 4 → 3.2 → 2.56 with losses 25 → 16 → 10.24 → 6.5536. Every step multiplies the distance to the bottom by 1 − 2η = 0.8, so after ten steps the walk sits at 5 × 0.8¹⁰ ≈ 0.5369. The loss appears to fall faster than the position because it is the square of the distance: a factor of 0.8 per step in position becomes 0.64 per step in loss.",
            check: {
              code: "t = 5.0\nprint('f(t) = t^2, start t = 5, eta = 0.1')\nfor step in range(4):\n    print(f'step {step}: t = {t:.4f}  loss = {t * t:.4f}')\n    t = t - 0.1 * (2 * t)\nprint('after 10 steps: 5 * 0.8^10 =', round(5 * 0.8 ** 10, 6))",
              output: "f(t) = t^2, start t = 5, eta = 0.1\nstep 0: t = 5.0000  loss = 25.0000\nstep 1: t = 4.0000  loss = 16.0000\nstep 2: t = 3.2000  loss = 10.2400\nstep 3: t = 2.5600  loss = 6.5536\nafter 10 steps: 5 * 0.8^10 = 0.536871",
            },
          },
        },
        {
          id: "d-11-e2",
          tier: "intermediate",
          title: "The window of stability",
          prompt:
            "On the bowl f(θ) = θ² the update rule reads θₙ₊₁ = (1 − 2η)·θₙ: each step multiplies the distance to the bottom by the fixed number m = 1 − 2η. (a) Show that the walk converges to the bottom exactly when 0 < η < 1, by solving |m| < 1. (b) Which single value of η reaches the bottom from ANY starting point in exactly one step? (c) Run 20 steps from θ₀ = 10 for η = 0.05, 0.5, 0.99, 1.0 and 1.02, and name the regime each lands in. (d) What does the pair η = 0.99, η = 1.02 say about the edge of the window?",
          hint: "Peel the absolute value into a double inequality, subtract 1 everywhere, then divide by −2 — remembering to flip the inequality signs.",
          solution: {
            approach:
              "Translate 'shrinking swings' into the size of the multiplier sitting below 1, peel the absolute value into a solvable double inequality, read off the one-step stride as the multiplier-zero value, then run the census of learning rates and name each regime from where the walk ends.",
            steps: [
              { do: "Demand shrinking swings: the multiplier's size must sit below 1.", math: "|1 − 2η| < 1" },
              { do: "Peel the absolute value into a double inequality.", math: "−1 < 1 − 2η < 1" },
              { do: "Subtract 1 everywhere, then divide by −2 (flipping both inequality signs).", math: "−2 < −2η < 0   →   0 < η < 1" },
              { do: "The one-step stride: the multiplier must be exactly 0.", math: "1 − 2η = 0   →   η = 0.5" },
              { do: "The 20-step census from θ₀ = 10.", math: "η = 0.05 → 1.215767 (crawl);   0.5 → 0.000000 (landed);   0.99 → 6.676080 (slow zig-zag);   1.0 → 10.000000 (ping-pong);   1.02 → 21.911231 (apart)" },
            ],
            answer:
              "Convergence exactly when 0 < η < 1 (from |1 − 2η| < 1), and the one-step stride from any start is η = 0.5 — the multiplier-zero value. The census: 0.05 crawls to 1.2158, 0.5 lands on 0.000000, 0.99 zig-zags down to only 6.6761, 1.0 ping-pongs forever at ±10, and 1.02 ends at 21.91 — farther from the bottom than the start. The window's edge is sharp: η = 0.99 still works, η = 1.02 explodes; there is no gentle slope off the cliff.",
            check: {
              code: "for eta in (0.05, 0.5, 0.99, 1.0, 1.02):\n    t = 10.0\n    for _ in range(20):\n        t = t - eta * 2 * t\n    print(f'eta = {eta:4.2f}: after 20 steps t = {t:9.6f}   multiplier {1 - 2 * eta:+.2f}')",
              output: "eta = 0.05: after 20 steps t =  1.215767   multiplier +0.90\neta = 0.50: after 20 steps t =  0.000000   multiplier +0.00\neta = 0.99: after 20 steps t =  6.676080   multiplier -0.98\neta = 1.00: after 20 steps t = 10.000000   multiplier -1.00\neta = 1.02: after 20 steps t = 21.911231   multiplier -1.04",
            },
          },
        },
        {
          id: "d-11-e3",
          tier: "advanced",
          title: "The ravine: one stride, two curvatures",
          prompt:
            "The stretched bowl f(x, y) = x² + 3y² is a ravine: steep across the valley (the y dial, curvature 6) and gentle along it (the x dial, curvature 2). Run gradient descent from (2, 3) with η = 0.3 for seven printed steps (0 through 6). (a) Show that each step multiplies x by 1 − 2η and y by 1 − 6η, and give both multipliers. (b) From the printed table, explain why y flips sign every step while x slides smoothly toward zero. (c) Halving η to 0.15 calms the ricochet — what does that halving cost the x dial's progress? (d) Why do optimizers like Adam, which give each dial its own effective stride, exist?",
          hint: "The two dials feel different curvatures but must share the one learning rate — ask which dial the shared η is really serving.",
          solution: {
            approach:
              "Write the update rule per dial, factor each into its own multiplier, run the seven steps to see the ricochet in the table, then examine what happens to each multiplier when η is halved — one dial calms while the other slows — and connect the conflict to per-dial optimizers.",
            steps: [
              { do: "The gradient of the bowl is (2x, 6y); each dial keeps its own leftover after the step.", math: "xₙ₊₁ = x − 0.3·2x = 0.4·xₙ;   yₙ₊₁ = y − 0.3·6y = −0.8·yₙ" },
              { do: "The seven-step table.", math: "x: 2 → 0.8 → 0.32 → 0.128 → 0.0512 → 0.02048 → 0.008192;   y: +3 → −2.4 → +1.92 → −1.536 → +1.2288 → −0.98304 → +0.786432" },
              { do: "Read the signs: y's multiplier is negative (−0.8), so y flips sign each step — overshoot and ricochet across the valley walls; x's multiplier (+0.4) keeps its sign — a smooth slide along the valley floor.", math: "loss: 31 → 17.92 → 11.1616 → 7.0943 → 4.5325 → 2.8995 → 1.8555" },
              { do: "Halve η: the y-multiplier becomes 1 − 0.9 = 0.1 (calm, quick) but the x-multiplier becomes 1 − 0.3 = 0.7 (a crawl, versus 0.4 before).", math: "one shared η cannot serve curvatures 2 and 6 equally well" },
              { do: "The moral: per-dial strides fix exactly this — Adam-style optimizers adapt each dial's effective stride from its own gradient history, calming steep dials without slowing gentle ones.", math: "Adam ≈ a learning rate per knob" },
            ],
            answer:
              "Multipliers: x is scaled by 1 − 2η = 0.4 each step, y by 1 − 6η = −0.8. The negative y-multiplier is the ricochet: y overshoots the valley floor and flips sign every step (+3, −2.4, +1.92, −1.536, …) while x slides monotonically to 0.008192, the loss falling 31 → 1.8555. Halving η to 0.15 turns y's multiplier into +0.1 (calm) but slows x's to 0.7 (a crawl) — one shared stride cannot serve two curvatures, which is precisely the problem per-knob optimizers like Adam were built to solve.",
            check: {
              code: "x, y = 2.0, 3.0\nprint('f(x, y) = x^2 + 3y^2, eta = 0.3, start (2, 3)')\nfor step in range(7):\n    print(f'step {step}: x = {x: .4f}  y = {y: .4f}  loss = {x * x + 3 * y * y:.4f}')\n    x, y = x - 0.3 * 2 * x, y - 0.3 * 6 * y\nprint(f'per-dial multipliers: x = {1 - 2 * 0.3:+.2f}   y = {1 - 6 * 0.3:+.2f}')",
              output: "f(x, y) = x^2 + 3y^2, eta = 0.3, start (2, 3)\nstep 0: x =  2.0000  y =  3.0000  loss = 31.0000\nstep 1: x =  0.8000  y = -2.4000  loss = 17.9200\nstep 2: x =  0.3200  y =  1.9200  loss = 11.1616\nstep 3: x =  0.1280  y = -1.5360  loss = 7.0943\nstep 4: x =  0.0512  y =  1.2288  loss = 4.5325\nstep 5: x =  0.0205  y = -0.9830  loss = 2.8995\nstep 6: x =  0.0082  y =  0.7864  loss = 1.8555\nper-dial multipliers: x = +0.40   y = -0.80",
            },
          },
        },
      ],

      quiz: [
        {
          id: "d-11-q1",
          prompt: "In the update rule θₙ₊₁ = θₙ − η∇f(θₙ), the minus sign is there because:",
          options: [
            "minus signs make the steps smaller",
            "∇f points uphill, and we want to walk downhill",
            "the loss must stay positive",
            "it corrects for the curvature of the bowl",
          ],
          correctIndex: 1,
          explanation:
            "The gradient is the steepest-climb arrow (d-08); flipping it gives the steepest-descent direction. The minus sign IS the word 'descent' in gradient descent — following ∇f itself would climb the loss hill the wrong way.",
        },
        {
          id: "d-11-q2",
          prompt: "On the bowl f(θ) = θ², a learning rate of η = 1.05 produces steps that:",
          options: [
            "swing wider with every step — the walk blows apart",
            "converge, but slowly",
            "reach the bottom in exactly one step",
            "stay perfectly still at the start",
          ],
          correctIndex: 0,
          explanation:
            "The per-step multiplier is 1 − 2η = −1.1: bigger than 1 in size, and negative, so each swing is 10% wider than the last and flips sides — 10 → −12 → 14.4 → −17.28. Past η = 1 the loop is not slow, it is divergent.",
        },
        {
          id: "d-11-q3",
          prompt: "Real network training runs descent loops rather than solving ∇f = 0 directly because:",
          options: [
            "gradients are impossible to compute for neural networks",
            "solving exactly is forbidden by the training frameworks",
            "the flat-point equations for millions of tangled knobs have no closed form, while the loop needs only the local slope",
            "descent always reaches the global minimum and solving does not",
          ],
          correctIndex: 2,
          explanation:
            "Solving demands the whole landscape's flat-point equations at once — for a real network, a system with millions of variables and no closed form. The loop survives on local information alone, which backprop computes. (And descent finds a flat spot, not a guaranteed global minimum.)",
        },
      ],

      misconceptions: [
        {
          myth: "The learning rate only controls speed — bigger η, faster training, nothing else.",
          why: "The dial is literally a step size, and a step size sounds like a speed.",
          reality:
            "Past the top of the stability window the walk does not slow — it breaks: η = 1.05 on the test bowl multiplies each swing by 1.10. Tuning η is tuning the line between crawling and diverging, which is why libraries ship learning-rate schedules.",
        },
        {
          myth: "Gradient descent follows the gradient.",
          why: "The name says gradient, and the prominent arrow in every picture is the gradient.",
          reality:
            "It steps AGAINST the gradient — the minus sign in θₙ₊₁ = θₙ − η∇f(θₙ) is the whole point. Following ∇f would climb the loss hill, raising the error at every step.",
        },
        {
          myth: "Each step moves the knobs a fixed distance η.",
          why: "η is called the step size, so every step sounds equally long.",
          reality:
            "The step vector is η·∇f, so its length is η × ‖∇f‖. As the ground flattens near the bottom, the gradient shrinks and the steps shorten automatically — the loop carries its own brakes.",
        },
        {
          myth: "Descent is a workaround; real practitioners just solve for the minimum.",
          why: "For the parabolas in this part, solving f′ = 0 is genuinely easy, so the loop can look like stubbornness.",
          reality:
            "A network's loss story tangles millions of knobs; its flat-point equations have no closed form. The loop is not a workaround — it is the only method that scales, because it asks for nothing but the local slope.",
        },
      ],

      takeaways: [
        "The learning loop is four beats: measure the loss, compute the gradient, step against it, repeat — θₙ₊₁ = θₙ − η∇f(θₙ).",
        "The learning rate η is the regime dial: too small crawls, the window converges, too large bounces apart — on f(θ) = θ² the window is 0 < η < 1.",
        "The step length is η·‖∇f‖, so the steps shrink as the slope flattens — the loop brakes for the bottom on its own.",
        "Descent beats solving for real networks: no closed form exists for ∇f = 0 there, but backprop delivers the local slope every round.",
        "Stochastic descent estimates that slope from a random handful of examples per round — cheaper, noisier, and how real training actually runs.",
      ],
    },
  ],

  // -------------------------------------------------------------------------
  // Part D assessment — the checkpoint after the eleven lessons
  // -------------------------------------------------------------------------
  assessment: {
    questions: [
      {
        id: "d-as-1",
        prompt: "As x drifts closer and closer to 2 (never landing on it), the fraction (x² − 4)/(x − 2) heads toward:",
        options: [
          "0 — the top and bottom both shrink to nothing",
          "4",
          "nowhere — the fraction is 0/0 at x = 2, so it has no destination",
          "2, the spot x is approaching",
        ],
        correctIndex: 1,
        explanation:
          "Factor the top: (x − 2)(x + 2)/(x − 2) = x + 2 away from the hole, and x + 2 drifts to 4. The hole at x = 2 is one missing snapshot, not a missing destination — the values march to 4 from both sides, which is d-02's whole point.",
      },
      {
        id: "d-as-2",
        prompt: "For f(x) = x², the derivative is f′(x) = 2x. At x = 3, this tells you:",
        options: [
          "the story's steepness there is 6 — a rise of 6 for every run of 1",
          "the value of the story there is 6",
          "the story is exactly three times as tall as at x = 1",
          "the total area collected up to x = 3 is 6",
        ],
        correctIndex: 0,
        explanation:
          "The derivative is a slope, not a height: f(3) = 9 is the value, f′(3) = 6 is the tilt — 6 units up per 1 unit along, exactly the tangent line's steepness in the lab from d-04. Confusing the two outputs of the slope machine is the classic slip.",
      },
      {
        id: "d-as-3",
        prompt: "By the power rule, the derivative of x⁵ is:",
        options: [
          "x⁴ — drop the power by one",
          "5x⁵ — bring the power down and keep it",
          "4x⁵ — one less than the power, kept as a multiplier",
          "5x⁴ — bring the power down as a multiplier, then drop it by one",
        ],
        correctIndex: 3,
        explanation:
          "The power rule does two jobs in one move: the exponent comes down in front as a multiplier AND drops by one — x² → 2x, x³ → 3x², x⁵ → 5x⁴. The other options each do half the job, which is exactly how the slip shows up in exams.",
      },
      {
        id: "d-as-4",
        prompt: "By the chain rule, the derivative of sin(x²) is:",
        options: [
          "cos(x²) · 2x — outer derivative at the inner value, times the inner derivative",
          "cos(2x) — the derivative of sine applied to the derivative of x²",
          "2x · cos(x) — differentiate both machines and multiply, ignoring where they sit",
          "sin(2x) — push the derivative through the outside only",
        ],
        correctIndex: 0,
        explanation:
          "Machines in series multiply their local rates: the outer sine tilts as cos evaluated AT x² (not at 2x), and the inner squarer tilts as 2x — so cos(x²)·2x. Forgetting the inner factor leaves cos(x²); differentiating the wrong inner value gives cos(2x).",
      },
      {
        id: "d-as-5",
        prompt: "Standing at a point on a smooth loss hill, the gradient ∇f there always points:",
        options: [
          "toward the nearest local minimum",
          "in the direction of steepest descent",
          "along the level contour — flat ground",
          "in the direction of steepest climb",
        ],
        correctIndex: 3,
        explanation:
          "The gradient is the uphill arrow: the steepest-ascent direction, assembled from both dials' partials. Flip it (−∇f) for the steepest way down — and remember it knows only the local slope, not where any minimum lives.",
      },
      {
        id: "d-as-6",
        prompt: "On the bowl f(θ) = θ², each gradient-descent step multiplies the distance to the bottom by 1 − 2η. With η = 1.1, the walk will:",
        options: [
          "converge to the bottom, just more slowly than with η = 0.1",
          "swing 10% wider every step — the loss grows and the walk blows apart",
          "stop exactly at the bottom in a single stride",
          "freeze in place, unable to move",
        ],
        correctIndex: 1,
        explanation:
          "The multiplier is 1 − 2.2 = −1.1: each swing is 10% wider than the last and flips sides — 10 → −12 → 14.4 → −17.28. Past η = 1 the loop is not slow, it is divergent — d-11's bounce-apart regime, the reason learning-rate tuning is treated with respect.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  // Part D workshop — the capstone project
  // -------------------------------------------------------------------------
  workshop: {
    title: "Workshop D — Train It Yourself: Gradient Descent in 20 Lines",
    brief:
      "You have read the loop, felt the learning-rate regimes in the lab, and run the rule by hand on a one-dial bowl. Now write the real thing: a gradient-descent trainer, from scratch, in twenty lines of pure Python. The loss surface is the tilted bowl f(x, y) = (x−1)² + (y+2)² + 0.2·x·y — two knobs and a small cross-term that couples them, so the two dials cannot be slid home independently (you will feel the coupling in the path the walk takes). Your program starts at the origin, runs 20 iterations with a fixed learning rate, and prints its position and loss every 5th step; you will watch the loss fall from 5 to within two hundred-thousandths of the best value algebra can certify. The exact minimum solves ∇f = 0 at (40/33, −70/33) ≈ (1.2121, −2.1212) with loss −5/11 ≈ −0.454545 — yes, negative: the cross-term digs the floor slightly below zero, and your descent should end standing on it. Standard library only, no numpy, no frameworks: the loop that trains every model, demystified one honest line at a time.",
    requirements: [
      "Define loss(x, y) for f(x, y) = (x−1)² + (y+2)² + 0.2·x·y, and grad(x, y) returning the two partial derivatives as a tuple — the analytic gradient is given in the starter's comments; no numerical approximations.",
      "Start from (x, y) = (0, 0) and run exactly 20 iterations of the update rule with the fixed learning rate η = 0.15.",
      "Print the position and the loss at step 0 and every 5th step (5, 10, 15, 20), as a readable aligned table.",
      "Stay deterministic and stdlib-only: no randomness, no clock, no input() — the same run must always print the same table.",
      "Keep the whole trainer to about 20 lines: loss, grad, the loop, the printing.",
      "Sanity-check the destination against the certificate from ∇f = 0: the step-20 row must land within 0.01 of (1.2121, −2.1212) and within 0.001 of the loss −0.454545.",
    ],
    steps: [
      "Write loss(x, y) first and print the starting row: loss(0, 0) must read 5.000000, because (0−1)² + (0+2)² + 0 is 1 + 4.",
      "Turn the two frozen-dial recipes from d-07 into grad(x, y): ∂f/∂x = 2(x−1) + 0.2y and ∂f/∂y = 2(y+2) + 0.2x — both are waiting in the starter's comments.",
      "Write the loop: for each of 20 steps, unpack the gradient and move both knobs against it — x, y = x − η·gx, y − η·gy with η = 0.15.",
      "Print every 5th step with the same format as step 0; an f-string with :.6f keeps the columns aligned, and {step:>2} keeps the step numbers right-aligned.",
      "Run it and read the table against the algebra's certificate: the position should close in on (1.2121, −2.1212) and the loss on −0.454545, the bottom that solving ∇f = 0 hands you exactly.",
      "Experiment outside the deliverable: try η = 0.05 (a crawl — 20 steps barely arrive) and η = 0.9 (a ricochet — the swings grow), then return η to 0.15. You have now personally tuned a learning rate.",
    ],
    starter:
      "def loss(x, y):\n    return (x - 1) ** 2 + (y + 2) ** 2 + 0.2 * x * y\n\n# analytic gradient, derived by the frozen-dial rule (d-07):\n#   df/dx = 2*(x - 1) + 0.2*y\n#   df/dy = 2*(y + 2) + 0.2*x\n\ndef grad(x, y):\n    # TODO: return the two partial derivatives above as a tuple\n    ...\n\neta = 0.15\nx, y = 0.0, 0.0\nprint(f'step  0: x = {x:.6f}  y = {y:.6f}  loss = {loss(x, y):.6f}')\nfor step in range(1, 21):\n    # TODO: read the gradient at the current position\n    # TODO: step both knobs against it (the update rule from d-11)\n    ...\n    if step % 5 == 0:\n        print(f'step {step:>2}: x = {x:.6f}  y = {y:.6f}  loss = {loss(x, y):.6f}')",
    solution:
      "def loss(x, y):\n    return (x - 1) ** 2 + (y + 2) ** 2 + 0.2 * x * y\n\ndef grad(x, y):\n    return (2 * (x - 1) + 0.2 * y, 2 * (y + 2) + 0.2 * x)\n\neta = 0.15\nx, y = 0.0, 0.0\nprint(f'step  0: x = {x:.6f}  y = {y:.6f}  loss = {loss(x, y):.6f}')\nfor step in range(1, 21):\n    gx, gy = grad(x, y)\n    x, y = x - eta * gx, y - eta * gy\n    if step % 5 == 0:\n        print(f'step {step:>2}: x = {x:.6f}  y = {y:.6f}  loss = {loss(x, y):.6f}')",
    expectedOutput: "step  0: x = 0.000000  y = 0.000000  loss = 5.000000\nstep  5: x = 0.927979  y = -1.714331  loss = -0.231379\nstep 10: x = 1.148780  y = -2.041299  loss = -0.445160\nstep 15: x = 1.198391  y = -2.105245  loss = -0.454146\nstep 20: x = 1.209194  y = -2.117983  loss = -0.454528",
    concepts: [
      "partial derivatives (the frozen-dial rule from d-07)",
      "the gradient ∇f and the descent direction −∇f (d-08)",
      "the update rule θₙ₊₁ = θₙ − η∇f(θₙ) (d-11)",
      "the learning rate as the regime dial: crawl, converge, bounce apart",
      "loss functions as bowls to be stood on (d-10)",
      "convergence toward the certificate ∇f = 0",
    ],
  },
};
