/**
 * Matplotlib Final — the end-of-subject assessment promised by the subject
 * registry (exam("Matplotlib Final", 45, 20): 45 minutes, 20 questions,
 * pass mark 80%).
 *
 * Structure (machine-checkable via MPL_FINAL_EXAM_COVERAGE):
 *   - Questions mfx-1 … mfx-18: one question standing for each part A–R,
 *     in course order, rising from concept recognition to practical
 *     decision-making.
 *   - Questions mfx-19 and mfx-20: two INTEGRATIVE questions, each
 *     combining several parts (see their coverage entries).
 *
 * Every question has exactly one defensible correct answer, plausible
 * distractors, feedback on every option, and a takeaway explanation —
 * the paper teaches as it tests. All scenarios and API behavior come
 * from the course's 78 published lessons (mp-01 … mp-78); nothing here
 * depends on material the course never taught.
 *
 * These 20 exam questions are SEPARATE from the 144 lesson assessment
 * questions (mpx-as-1..8 across 18 parts) — separate registries, never
 * merged or double-counted.
 */
import type { FinalExam } from "@/lib/finalcourse/types";

export const MPL_FINAL_EXAM: FinalExam = {
  title: "Matplotlib Final",
  minutes: 45,
  passMark: 80,
  questions: [
    // ----- Part A: first light (mp-01..mp-04) -----
    {
      id: "mfx-1",
      prompt:
        "A teammate hands you `fig, ax = plt.subplots()` and says \"the Figure and the Axes are basically the same thing.\" What is the actual relationship on this build?",
      options: [
        { text: "The Figure is the whole canvas (size, dpi, background); each Axes is one plotting region with its own data coordinates, spines and artists — a Figure holds one or more Axes.", correct: true, feedback: "Correct — mp-03's hierarchy: Figure contains Axes, Axes contains Axis and Artists. Almost every customization call you will ever make is on the Axes." },
        { text: "They are the same object under two names; ax is just shorthand for fig.", correct: false, feedback: "They are different classes with different jobs — confusing them is why calls like fig.set_xlabel() fail while ax.set_xlabel() works." },
        { text: "The Axes is the canvas and the Figure is one region inside it.", correct: false, feedback: "Inverted: the Figure is the outer container; an Axes cannot contain a Figure." },
        { text: "The Figure draws the data and the Axes draws the decorations.", correct: false, feedback: "Both data (lines, bars) and decorations (title, legend) live ON the Axes; the Figure hosts panels and figure-level text like suptitle (mp-20)." },
      ],
      explanation:
        "Figure = canvas, Axes = plot region, Artist = everything drawn. That three-layer hierarchy (mp-03) navigates the whole library.",
    },
    // ----- Part B: the core chart calls (mp-05..mp-08) -----
    {
      id: "mfx-2",
      prompt:
        "You have 40 product prices — independent observations, no meaningful order — and want to see how they spread. Which core call, and why?",
      options: [
        { text: "ax.plot(prices) — a line connects the dots so the eye can follow the values.", correct: false, feedback: "Connecting independent observations implies an order or continuity that does not exist — mp-05's first warning about line charts." },
        { text: "ax.hist(prices) — a histogram, because the question is about the distribution of one variable, and binning independent observations is exactly what it does.", correct: true, feedback: "Correct — mp-08: distributions are histogram territory. A scatter of index-vs-price would show a meaningless left-to-right pattern." },
        { text: "ax.scatter with x=range(40) — points show each value without implying order.", correct: false, feedback: "Closer, but the x positions are meaningless indices; the histogram answers the actual question (how values distribute) directly." },
        { text: "ax.bar with one bar per price.", correct: false, feedback: "Forty bars of unlabeled categories is chart soup — bars need categories, prices are a continuous variable (mp-07)." },
      ],
      explanation:
        "Match the call to the question: distributions get histograms, trends get lines, individual observations get scatter, categories get bars.",
    },
    // ----- Part C: customization (mp-09..mp-14) -----
    {
      id: "mfx-3",
      prompt:
        "A bar chart of monthly sales shows y ticks 0, 25, 50, 75, 100 but the largest bar is 98 with small differences that matter. What is the professional fix?",
      options: [
        { text: "Switch to a log y-scale, which handles all small-difference problems.", correct: false, feedback: "Log scales compare RATIOS (mp-10) — monthly sales near 100 are ratio-close, and a zero baseline is impossible on log anyway." },
        { text: "Crop the y-axis to start at 90 so the differences fill the panel.", correct: false, feedback: "For BAR charts a nonzero baseline fabricates ratios — a 98-vs-95 pair becomes a six-fold visual lie (mp-07's cardinal example)." },
        { text: "Set explicit, coarser tick spacing on a scale chosen for the data — e.g. ax.set_yticks with steps the differences are visible against — while keeping the zero baseline for a bar chart.", correct: true, feedback: "Correct — mp-10's tick discipline plus mp-07's zero-baseline rule: you choose the ruler, and for counts-from-zero bars the baseline is not negotiable." },
        { text: "Add a grid and let the default ticks decide.", correct: false, feedback: "Defaults serve the autoscale range, not your question; the ruler is the author's decision (mp-09..mp-10)." },
      ],
      explanation:
        "The ruler is content: choose ticks and limits for the question, keep the honest baseline, and let differences be readable without lying.",
    },
    // ----- Part D: colour and accessibility (mp-15..mp-18) -----
    {
      id: "mfx-4",
      prompt:
        "A heatmap encodes temperature deviation from zero (negative to positive). Which colormap, and what must accompany it?",
      options: [
        { text: "tab10, one color per cell, with a legend.", correct: false, feedback: "A qualitative map on continuous data destroys ordering entirely — categories need distinct colors, values need ordered ones." },
        { text: "A sequential map like viridis — it is perceptually uniform, so it fits every dataset.", correct: false, feedback: "Perceptual uniformity is good, but it encodes magnitude ONE direction; centered data's negative and positive extremes would look equally 'extreme' in the same hue family (mp-16)." },
        { text: "jet — the classic scientific map.", correct: false, feedback: "jet's nonuniform brightness invents boundaries and its red-green path fails colorblind readers (mp-16, mp-18) — the course retires it." },
        { text: "A diverging colormap like RdBu or coolwarm centered at the data's meaningful midpoint (zero), with a colorbar — the center encodes 'no deviation' and both directions read symmetrically.", correct: true, feedback: "Correct — mp-16..mp-17: diverging data needs a diverging map with a stated center, and a colorbar is the decoder ring for any mapped value." },
      ],
      explanation:
        "Match the map to the data's structure: sequential for magnitude, diverging for two-sided deviation around a center, qualitative for categories — always with a colorbar.",
    },
    // ----- Part E: layouts (mp-19..mp-22) -----
    {
      id: "mfx-5",
      prompt:
        "A 4-row, 1-column grid of monthly panels should read as one story across months. What does plt.subplots(4, 1, sharex=True) actually buy you, and what still needs doing?",
      options: [
        { text: "Every panel shares one x scale and only the bottom row draws x tick labels — but you still add the figure-level title (suptitle) and per-panel titles yourself.", correct: true, feedback: "Correct — mp-19..mp-20: sharing removes repeated ink and aligns the panels into one readable column; figure-level text stays the author's job." },
        { text: "It merges the four panels into one axes automatically.", correct: false, feedback: "Sharing aligns scales — it never merges panels; each row is still its own Axes with its own y-scale." },
        { text: "It also shares the y axes, which is what makes the story.", correct: false, feedback: "sharex is the x only; sharing y when the months have different ranges would flatten three panels to serve one." },
        { text: "Nothing — it only saves typing versus add_subplot four times.", correct: false, feedback: "The alignment and de-duplicated ticks ARE the feature: unshared x-axes on stacked panels is mp-19's poster child for silent misreading." },
      ],
      explanation:
        "sharex/sharey align the grid into one visual sentence; figure-level titles and per-panel context remain deliberately yours.",
    },
    // ----- Part F: statistical visualization (mp-23..mp-27) -----
    {
      id: "mfx-6",
      prompt:
        "A box plot's box spans the interquartile range with the median as a line. A point sits far above the top whisker. What is that point, under the standard 1.5-IQR rule?",
      options: [
        { text: "The maximum of the dataset, always drawn as a point.", correct: false, feedback: "The maximum is the whisker's end when it is within the rule; only beyond-rule values become points." },
        { text: "A flier (outlier candidate): a value beyond 1.5 times the IQR from the nearest quartile — shown as an individual point, and something to investigate before deleting.", correct: true, feedback: "Correct — mp-24's whisker rule: box = middle 50%, whiskers = 1.5 IQR, points beyond are fliers, each drawn and each worth a story." },
        { text: "The mean, marked separately from the median.", correct: false, feedback: "The mean is not drawn by default; the in-box line is the median, and mean markers are an explicit option." },
        { text: "A rendering artifact of the agg backend.", correct: false, feedback: "It is computed statistics, not a drawing bug — the same point appears on every backend because the rule is arithmetic." },
      ],
      explanation:
        "Every mark on a box is a statistic: box = IQR, line = median, whiskers = 1.5 IQR, dots = beyond-rule values demanding explanation.",
    },
    // ----- Part G: annotations (mp-28..mp-32) -----
    {
      id: "mfx-7",
      prompt:
        "You must label a spike at (week 10, 297 orders) with a short arrow pointing at it. Which call, and what is the coordinate trap to avoid?",
      options: [
        { text: "A legend entry — 'supply disruption' as a labeled series.", correct: false, feedback: "Legends classify series, they do not point at events; the annotation is the tool for 'this, here, why' (mp-28..29)." },
        { text: "ax.text(10, 297, 'supply disruption') — text at the point replaces an arrow.", correct: false, feedback: "Text ON the spike overlaps the data; pointing needs the arrow pair xy/xytext that ax.text cannot express." },
        { text: "ax.annotate('supply disruption', xy=(10, 297), xytext=(10.5, 230), arrowprops=...) — xy in data coordinates, xytext in data by default; the trap is mixing coordinate systems (xycoords/xytext default to 'data' while axes-fraction text needs explicit coords).", correct: true, feedback: "Correct — mp-29's pointing lesson: annotate ties the arrow's tip to data and the label near it; the classic bug is assuming fraction coordinates where data was used." },
        { text: "Adding a grid so readers can trace week 10 themselves.", correct: false, feedback: "Making the reader do the pointing is the opposite of information design — the annotation exists precisely to save that work." },
      ],
      explanation:
        "annotate is the pointing tool: tip at the data, text nearby, coordinate systems stated rather than assumed.",
    },
    // ----- Part H: advanced plot types (mp-33..mp-37) -----
    {
      id: "mfx-8",
      prompt:
        "A scatter of 200,000 points renders as a solid blue rectangle. Which Part H tool is built for exactly this?",
      options: [
        { text: "A histogram of y — one margin at a time.", correct: false, feedback: "Marginal histograms lose the JOINT structure — where dense regions sit relative to each other — which is exactly what hexbin preserves." },
        { text: "Larger markers with alpha=1 — spread the ink.", correct: false, feedback: "Larger opaque markers make the rectangle worse; alpha helps at moderate n, but 200k points wants binning (mp-33's threshold discussion)." },
        { text: "ax.plot instead of ax.scatter — lines draw faster.", correct: false, feedback: "Faster drawing of a meaningless line through unconnected observations — performance is Part P's topic, honesty is Part H's." },
        { text: "ax.hexbin — bins the density into hexagonal cells with a color scale, so overlapping mass becomes a readable gradient instead of ink.", correct: true, feedback: "Correct — mp-33: density plotting replaces overplotting; the colorbar then reads 'how many points per cell'." },
      ],
      explanation:
        "When overplotting erases structure, change the representation: density bins (hexbin), contours, or 2D histograms — not marker cosmetics.",
    },
    // ----- Part I: images (mp-38..mp-41) -----
    {
      id: "mfx-9",
      prompt:
        "ax.imshow(arr) draws your matrix upside down compared to the textbook figure. Why, and what are the two standard fixes?",
      options: [
        { text: "imshow places row 0 at the TOP by default (origin='upper'); pass origin='lower' to flip it, or set extent so the array maps onto your data coordinates the way you mean.", correct: true, feedback: "Correct — mp-39: the row-0-at-top convention comes from image display; data grids usually want origin='lower' or an explicit extent." },
        { text: "The array must be transposed first: arr.T.", correct: false, feedback: "Transposing swaps axes (rows for columns), not the vertical direction — the flip is origin, not orientation." },
        { text: "It is a backend rendering difference; switch to svg.", correct: false, feedback: "The placement rule is identical on every backend — it is a convention, not a rendering quirk." },
        { text: "Pass interpolation='nearest' and the direction fixes itself.", correct: false, feedback: "Interpolation smooths between cells (mp-39's other lesson); it never moves row 0." },
      ],
      explanation:
        "imshow is an image displayer with image conventions: origin and extent are how you bend it to data-grid semantics.",
    },
    // ----- Part J: pandas integration (mp-42..mp-46) -----
    {
      id: "mfx-10",
      prompt:
        "df.plot(kind='bar') and ax.bar(...) can draw the same chart. What does the pandas spelling give you that raw matplotlib does not?",
      options: [
        { text: "Automatic labeling from the DataFrame's structure, but the returned object is pandas-specific — matplotlib calls like ax.set_title() no longer work on it.", correct: false, feedback: "The labels part is right, the object part is wrong: df.plot returns a genuine matplotlib Axes (mp-42) — every Part C customization still applies." },
        { text: "The chart is rendered by pandas' own drawing engine, independent of matplotlib.", correct: false, feedback: "pandas does not draw — it CALLS matplotlib and hands you back the Axes (mp-42); the engine underneath is the one you already know." },
        { text: "Automatic labeling from the DataFrame's structure (index as categories, columns as labeled series), returning a genuine matplotlib Axes for further customization.", correct: true, feedback: "Correct — mp-42's whole point: the plot methods are a translation layer; labels come free and the Axes you get is the same class Part C taught you to command." },
        { text: "Better default colors that cannot be overridden.", correct: false, feedback: "The colors come from matplotlib's prop cycle and are fully overridable — nothing about the integration locks style decisions." },
      ],
      explanation:
        "pandas plots ARE matplotlib plots with the labeling done for you: same Axes, same customization, one less step.",
    },
    // ----- Part K: time series (mp-47..mp-51) -----
    {
      id: "mfx-11",
      prompt:
        "A year of daily readings renders with unreadable, overlapping date ticks. What is the Part K fix?",
      options: [
        { text: "Rotate every tick label 90 degrees.", correct: false, feedback: "Rotation fights the symptom — neck-straining vertical text instead of fewer, better ticks (mp-47 teaches this as the amateur move)." },
        { text: "A date locator plus a formatter — e.g. mdates.MonthLocator() with a ConciseDateFormatter or DateFormatter — so ticks land at meaningful calendar positions with compact labels.", correct: true, feedback: "Correct — mp-47: AutoDateLocator tries, but explicit locators/formatters are how professional time axes are made; the concise formatter was designed for exactly this." },
        { text: "Plot the dates as strings and let categories handle it.", correct: false, feedback: "String categories destroy the axis's temporal arithmetic — gaps, weekends and irregular stamps can no longer position themselves (mp-50)." },
        { text: "Increase the figure width until the default ticks fit.", correct: false, feedback: "A meter-wide figure to fit 365 ticks is not a solution; the locator chooses WHICH ticks, and that is the actual lever." },
      ],
      explanation:
        "Time axes are a tick-CHOICE problem: locators decide where, formatters decide what it says — together they make a year readable at any width.",
    },
    // ----- Part L: 3D (mp-52..mp-55) -----
    {
      id: "mfx-12",
      prompt:
        "A surface plot of a perfectly square grid looks squashed and stretched. Which call restores honest proportions, and what deeper rule does it serve?",
      options: [
        { text: "Nothing — 3D projections cannot preserve aspect.", correct: false, feedback: "They can, with set_box_aspect; and when they genuinely cannot (perspective caveats from mp-55), the course says to state the limit, not ignore it." },
        { text: "A wider figsize — give the surface more room.", correct: false, feedback: "Figure size changes the canvas, not the ratio between the three data axes; the squash survives at any width." },
        { text: "view_init with a higher elevation.", correct: false, feedback: "view_init rotates the camera (mp-55's viewing-angle lesson) — a different view of the same distorted box is still distorted." },
        { text: "ax.set_box_aspect((1, 1, 1)) — equal aspect on all three axes, serving the same honesty rule as equal x/y scales in 2D: geometry should not fabricate relationships.", correct: true, feedback: "Correct — mp-52/55: an unequally boxed 3D axes visually stretches one dimension, and set_box_aspect is the 3D cousin of set_aspect('equal')." },
      ],
      explanation:
        "Aspect honesty generalizes to 3D: set_box_aspect stops the box from inventing a dominant dimension.",
    },
    // ----- Part M: animation (mp-56..mp-58) -----
    {
      id: "mfx-13",
      prompt:
        "Under FuncAnimation, what must the frames function you pass actually do, per mp-56?",
      options: [
        { text: "Take the frame number, mutate or replace the existing artists to that frame's state, and return the (possibly empty) list of artists that changed — the blitting contract.", correct: true, feedback: "Correct — mp-56: FuncAnimation calls your function once per frame; what it returns is the redraw set, and with blit=True only those artists are refreshed." },
        { text: "Save the frame to a file for later assembly.", correct: false, feedback: "Saving is the animation's job at .save() time through a writer (mp-57) — never the frame function's." },
        { text: "Create a brand-new figure for each frame.", correct: false, feedback: "New figures per frame is the anti-pattern: the registry explodes and nothing accumulates into one animation." },
        { text: "Nothing — FuncAnimation samples the figure automatically.", correct: false, feedback: "The library schedules the calls; YOUR function is what changes the picture — there is no automatic 'sampling' of anything." },
      ],
      explanation:
        "FuncAnimation = your per-frame artist mutations + its scheduler: the function's contract is mutate-and-return-changed.",
    },
    // ----- Part N: interactivity (mp-59..mp-61) -----
    {
      id: "mfx-14",
      prompt:
        "A Slider widget's callback updates the line, but nothing moves on screen until the mouse returns to the canvas. What does Part N say is happening?",
      options: [
        { text: "Callbacks must be decorated with @interactive.", correct: false, feedback: "No such decorator exists; connection is fig.canvas.mpl_connect / slider.on_changed (mp-59, mp-60)." },
        { text: "The slider is broken and needs reinstalling.", correct: false, feedback: "The widget fires fine — the missing piece is telling the canvas to repaint after the mutation." },
        { text: "The update changed artist data without scheduling a redraw — the callback must call fig.canvas.draw_idle() (or draw) so the event loop repaints; sliders also need a draw before their own callbacks connect cleanly.", correct: true, feedback: "Correct — mp-60's widget rule: data mutation is invisible until a draw is requested; draw_idle() coalesces requests cheaply." },
        { text: "The line needs to be re-created each event.", correct: false, feedback: "Re-creating artists per event leaks and flickers — set_data plus a redraw is the dynamic-update pattern (mp-61)." },
      ],
      explanation:
        "Events change state; draws show it: an interactive update is data mutation plus an explicit canvas repaint request.",
    },
    // ----- Part O: publication (mp-62..mp-65) -----
    {
      id: "mfx-15",
      prompt:
        "Your team must ship figures with ONE house identity (sizes, colors, fonts) across every notebook this quarter. What is the Part O mechanism, and its reproducibility caveat?",
      options: [
        { text: "Copy-paste the set_* calls into every cell for consistency.", correct: false, feedback: "Copy-paste drift is Part Q's opening disease — one shared style set once is both more consistent and less work." },
        { text: "A style applied through rcParams (style sheets or rc_context), set once per session — and for byte-reproducible exports the SVG recipe from mp-72: a fixed hashsalt plus Date suppression at every save.", correct: true, feedback: "Correct — mp-65: rcParams are the session-wide identity, and styling interacts with export determinism exactly through the measured recipe." },
        { text: "A post-processing script that rewrites exported files.", correct: false, feedback: "Fixing figures after export is editing bytes instead of authoring intent — the style belongs upstream at creation." },
        { text: "rcParams cannot affect figures already created, so styling is impossible for old notebooks.", correct: false, feedback: "True that rcParams apply at creation — which is WHY the rule is style-first — but new figures in any notebook pick it up the moment the style loads." },
      ],
      explanation:
        "Style once, upstream: rcParams/style sheets give every figure the identity, and the export recipe keeps the artifacts comparable byte-for-byte.",
    },
    // ----- Part P: performance (mp-66..mp-69) -----
    {
      id: "mfx-16",
      prompt:
        "A figure mixes 500,000 points (rendered) with a few crisp annotation vectors, and must export as ONE vector PDF. What is Part P's combination?",
      options: [
        { text: "A headless render is faster, so switch backends for speed.", correct: false, feedback: "Backend choice (mp-68) is about WHERE it renders, not file size — the agg canvas writes the same PDF content path." },
        { text: "Export the whole figure as PNG — consistency over quality.", correct: false, feedback: "That abandons vector text for the entire figure; selective rasterization keeps both (and mp-63's format table says vector is print's format)." },
        { text: "Downsample the data until the PDF is small.", correct: false, feedback: "Downsampling changes WHAT IS SHOWN (mp-66 teaches honest ways when needed); rasterizing the dense layer changes how it is stored, keeping every point." },
        { text: "Rasterize only the dense layer — the points drawn with rasterized=True (above set_rasterization_zorder if needed) — while titles, arrows and axes stay vector, so one PDF carries small dense mass plus crisp text.", correct: true, feedback: "Correct — mp-67's selective rasterization: zorder + rasterized=True bakes only the heavy layer into an embedded bitmap; everything else stays infinitely sharp." },
      ],
      explanation:
        "Selective rasterization is the mixed-figure answer: dense layers become pixels inside the vector file; labels and arrows stay true vectors.",
    },
    // ----- Part Q: testing and workflows (mp-70..mp-73) -----
    {
      id: "mfx-17",
      prompt:
        "Which test assertion style does Part Q teach as the professional default for plot code?",
      options: [
        { text: "Property assertions on real objects — the axis covers the data, the artist count and labels are right, the numbers came from the arrays — checked from the figure's own artists, never from pinned pixel output.", correct: true, feedback: "Correct — mp-71: properties survive legitimate change (new data, restyled theme) and fail when the contract breaks; pixels and exact margins are build properties that rot." },
        { text: "Exact-everything: assert get_ylim() == (0.0, 327.6).", correct: false, feedback: "mp-71's anti-example: pinned computed values fail on week nine's data — tests that fight change get deleted." },
        { text: "Visual inspection by a reviewer each release.", correct: false, feedback: "Human review does not scale with the suite; the runnable properties do — that is the whole point of chart-code tests." },
        { text: "Comparing rendered PNG bytes against a golden file.", correct: false, feedback: "Byte-comparison of rasters fails on fonts, versions and dpi — mp-71 names exactly which facts are stable to assert instead." },
      ],
      explanation:
        "Assert relationships, not artifacts: coverage, counts, labels, provenance — the properties a chart must keep, verified from its artists.",
    },
    // ----- Part R: the capstone (mp-74..mp-78) -----
    {
      id: "mfx-18",
      prompt:
        "Publication is tomorrow 09:00. Under Part R's workflow, what happens BEFORE any data lands on the dashboard's canvas?",
      options: [
        { text: "The data load — everything else follows the arrays.", correct: false, feedback: "Data loads early in mp-75, but AFTER the plan; a grid that ignores the questions is the accidental dashboard mp-74 exists to prevent." },
        { text: "The plan: the brief's questions become a panel table, the panels become grid geometry (spans and ratios) printed as figure fractions, the destination fixes the canvas — and a wireframe proves the allocation before data exists.", correct: true, feedback: "Correct — mp-74's order: questions → panels → allocation → canvas → wireframe. Data is furniture; the floor plan comes first." },
        { text: "The export — you need to know the file size budget.", correct: false, feedback: "The destination informs the CANVAS (size, dpi) at planning; actual export and QC are mp-77's stage, after build and story." },
        { text: "The tests — write them first, always.", correct: false, feedback: "Testing is Part Q's discipline and the project's gate, but even tests come after knowing WHAT to build — the plan." },
      ],
      explanation:
        "Capstone order: plan (mp-74), build (mp-75), tell honestly (mp-76), export and verify (mp-77), review and certify (mp-78).",
    },
    // ----- Integrative 1: J + F + O + Q -----
    {
      id: "mfx-19",
      prompt:
        "You receive a year of daily sales as a pandas Series with missing days, and must deliver a monthly-comparison figure whose export is byte-reproducible. Which sequence matches the course's integrated workflow?",
      options: [
        { text: "Drop missing days silently, average everything into one number, and draw a single bar.", correct: false, feedback: "Silent drops change the data's meaning (mp-50's gap lesson) and one average erases the comparison the brief asked for." },
        { text: "Plot the raw series as a line, screenshot the figure, and email the PNG.", correct: false, feedback: "Screenshots are uncalibrated artifacts; a year of raw days answers none of the month-comparison question, and nothing is reproducible." },
        { text: "Reindex onto a complete date range to expose the gaps, resample by month, draw box plots of daily values per month on one shared scale, then export under the SVG recipe (hashsalt, Date None, settled layout) and verify the two exports byte-match.", correct: true, feedback: "Correct — the integration: mp-50's reindex honesty, mp-49/J's resample, mp-24/27's shared-scale boxes, mp-72/77's recipe plus the comparison gate. Every stage is a course lesson." },
        { text: "Group by month, plot 12 histograms side by side, each with its own auto-scaled axes.", correct: false, feedback: "Independent axes kill the comparison (mp-27) — the right instinct (distributions per month) with the wrong ruler." },
      ],
      explanation:
        "One workflow, five lessons: complete the index, aggregate, compare on one ruler, export with the recipe, and let two identical byte sequences certify it.",
    },
    // ----- Integrative 2: E + D + P + R -----
    {
      id: "mfx-20",
      prompt:
        "A stakeholder wants a projected dashboard comparing three sensor streams (millions of samples each) plus a colorblind-safe status panel. Which integrated set of decisions is the course's answer?",
      options: [
        { text: "Refuse the density: pre-aggregate elsewhere and draw three summary numbers only.", correct: false, feedback: "Aggregation for display is right (mp-66) — but refusing every distribution shape throws away the story three box panels would tell honestly." },
        { text: "Plot all samples, use red/green for pass/fail, and export a huge PNG.", correct: false, feedback: "Every clause fails a course rule: unmanaged overplotting, the classic CVD trap, and a raster for a projected multi-panel figure." },
        { text: "Animate the streams so density reads as motion, with jet colormap.", correct: false, feedback: "Animation is for temporal STORIES (Part M), not density management; and jet fails both perceptual uniformity and CVD safety (mp-16/18)." },
        { text: "Downsample or aggregate for display (never silently claim raw density), give the dense streams a colorblind-safe categorical palette from the start, allocate the trend panel as the wide top band, and rasterize the dense layers inside the exported vector figure.", correct: true, feedback: "Correct — mp-66's honest downsampling, mp-18's palette rule, mp-74's allocation, mp-67's selective rasterization: four parts, one dashboard." },
      ],
      explanation:
        "Capstone integration: honest density, safe palette from the start, allocation that ranks the questions, and the right raster/vector mix in the artifact.",
    },
  ],
};

/**
 * Machine-checkable coverage map for the Matplotlib Final.
 *
 * - One entry per exam question, in paper order.
 * - `part` is the single part letter a question stands for
 *   (questions mfx-1..mfx-18 map to A..R).
 * - `integrative` lists the parts an integrative question combines
 *   (mfx-19, mfx-20); their `part` field is "INT".
 *
 * Verified by tests/unit/mpl-viz.test.ts: 18 part questions covering
 * A..R exactly once, plus exactly 2 integrative questions with
 * multi-part coverage — 20 questions total.
 */
export const MPL_FINAL_EXAM_COVERAGE: Array<{
  id: string;
  part: string;
  integrative?: string[];
}> = [
  { id: "mfx-1", part: "A" },
  { id: "mfx-2", part: "B" },
  { id: "mfx-3", part: "C" },
  { id: "mfx-4", part: "D" },
  { id: "mfx-5", part: "E" },
  { id: "mfx-6", part: "F" },
  { id: "mfx-7", part: "G" },
  { id: "mfx-8", part: "H" },
  { id: "mfx-9", part: "I" },
  { id: "mfx-10", part: "J" },
  { id: "mfx-11", part: "K" },
  { id: "mfx-12", part: "L" },
  { id: "mfx-13", part: "M" },
  { id: "mfx-14", part: "N" },
  { id: "mfx-15", part: "O" },
  { id: "mfx-16", part: "P" },
  { id: "mfx-17", part: "Q" },
  { id: "mfx-18", part: "R" },
  { id: "mfx-19", part: "INT", integrative: ["J", "F", "K", "O", "Q"] },
  { id: "mfx-20", part: "INT", integrative: ["E", "D", "P", "R"] },
];
