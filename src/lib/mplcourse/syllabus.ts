/**
 * The pinned syllabus for "Matplotlib: The Complete Course".
 *
 * The single source of truth for the course's full 18-part plan (Parts A–R,
 * 78 lessons, slugs mp-01 … mp-78 continuing across parts). Used by:
 *
 *   - scripts/verify-mpl-outputs.ts — every shipped part's lesson slugs and
 *     titles must match this table exactly (no invented identifiers).
 *   - the course home view — published parts render live; the remaining
 *     syllabus entries render honestly as "not yet published" (never as
 *     content that exists).
 *
 * Parts ship serially; a part appears in MPL_COURSE.parts only when its
 * content is complete and verified. Do not renumber slugs — lessons cross-
 * reference each other by slug.
 */

export interface SyllabusLesson {
  slug: string;
  title: string;
  minutes: number;
}

export interface SyllabusPart {
  letter: string;
  title: string;
  tagline: string;
  lessons: SyllabusLesson[];
}

export const MPL_SYLLABUS: SyllabusPart[] = [
  {
    letter: "A",
    title: "First Light: Seeing Data",
    tagline: "What visualization is, why it works, and your first honest chart",
    lessons: [
      { slug: "mp-01", title: "What Data Visualization Is, and Why It Matters", minutes: 30 },
      { slug: "mp-02", title: "Meet Matplotlib", minutes: 35 },
      { slug: "mp-03", title: "Figures, Axes and Artists: The Architecture", minutes: 40 },
      { slug: "mp-04", title: "Your First Complete Figure", minutes: 35 },
    ],
  },
  {
    letter: "B",
    title: "The Core Chart Calls",
    tagline: "Lines, points, bars and histograms — the four charts everything builds on",
    lessons: [
      { slug: "mp-05", title: "Line Charts in Depth", minutes: 40 },
      { slug: "mp-06", title: "Scatter Plots", minutes: 35 },
      { slug: "mp-07", title: "Bar Charts", minutes: 40 },
      { slug: "mp-08", title: "Histograms and Distributions", minutes: 40 },
    ],
  },
  {
    letter: "C",
    title: "Customizing Figures and Axes",
    tagline: "Turning default charts into charts people can actually read",
    lessons: [
      { slug: "mp-09", title: "Titles, Labels and Legends", minutes: 30 },
      { slug: "mp-10", title: "Axis Limits, Scales and Ticks", minutes: 35 },
      { slug: "mp-11", title: "Grids, Spines and Reference Lines", minutes: 30 },
      { slug: "mp-12", title: "Colors, Markers and Line Styles", minutes: 35 },
      { slug: "mp-13", title: "Figure Size, DPI and Aspect", minutes: 30 },
      { slug: "mp-14", title: "Typography and Text", minutes: 30 },
    ],
  },
  {
    letter: "D",
    title: "Colour, Colormaps and Accessibility",
    tagline: "Choosing color that communicates — for every reader",
    lessons: [
      { slug: "mp-15", title: "Named Colors, Hex and RGB(A)", minutes: 30 },
      { slug: "mp-16", title: "Colormaps: Sequential, Diverging, Qualitative", minutes: 35 },
      { slug: "mp-17", title: "Normalization and Colorbars", minutes: 35 },
      { slug: "mp-18", title: "Colorblind-Safe Design", minutes: 30 },
    ],
  },
  {
    letter: "E",
    title: "Multiple Plots and Layouts",
    tagline: "One figure, many panels — grids that read as one story",
    lessons: [
      { slug: "mp-19", title: "subplots() and Grids", minutes: 35 },
      { slug: "mp-20", title: "Sharing Axes and Figure-Level Titles", minutes: 30 },
      { slug: "mp-21", title: "GridSpec, Mosaics and Nested Layouts", minutes: 40 },
      { slug: "mp-22", title: "Layout Engines: constrained and tight", minutes: 30 },
    ],
  },
  {
    letter: "F",
    title: "Statistical Visualization",
    tagline: "Showing distributions, uncertainty and relationships honestly",
    lessons: [
      { slug: "mp-23", title: "Histograms as Distributions", minutes: 35 },
      { slug: "mp-24", title: "Box Plots and Violin Plots", minutes: 35 },
      { slug: "mp-25", title: "Error Bars and Confidence Intervals", minutes: 35 },
      { slug: "mp-26", title: "Scatter with Regression Lines", minutes: 35 },
      { slug: "mp-27", title: "Comparing Groups Honestly", minutes: 35 },
    ],
  },
  {
    letter: "G",
    title: "Annotations and Information Design",
    tagline: "Directing attention without overcrowding the chart",
    lessons: [
      { slug: "mp-28", title: "Text and Mathematical Labels", minutes: 30 },
      { slug: "mp-29", title: "Arrows, Callouts and Pointing", minutes: 30 },
      { slug: "mp-30", title: "Highlighting Regions and Shaded Intervals", minutes: 30 },
      { slug: "mp-31", title: "Legends and Custom Handles", minutes: 30 },
      { slug: "mp-32", title: "Data Labels on Charts", minutes: 30 },
    ],
  },
  {
    letter: "H",
    title: "Advanced Plot Types",
    tagline: "Densities, contours, heatmaps, vector fields and polar charts",
    lessons: [
      { slug: "mp-33", title: "Hexbin and Density Plots", minutes: 35 },
      { slug: "mp-34", title: "Contour and Filled Contour Plots", minutes: 40 },
      { slug: "mp-35", title: "Heatmaps and Matrix Views", minutes: 35 },
      { slug: "mp-36", title: "Quiver and Stream Plots", minutes: 35 },
      { slug: "mp-37", title: "Polar Plots and Specialized Charts", minutes: 35 },
    ],
  },
  {
    letter: "I",
    title: "Images and Colormapped Data",
    tagline: "How NumPy arrays become pictures",
    lessons: [
      { slug: "mp-38", title: "imshow and Array Display", minutes: 35 },
      { slug: "mp-39", title: "Interpolation, Origin and Extent", minutes: 35 },
      { slug: "mp-40", title: "Colorbars Done Right", minutes: 30 },
      { slug: "mp-41", title: "Image Overlays and Composites", minutes: 35 },
    ],
  },
  {
    letter: "J",
    title: "Matplotlib with NumPy and Pandas",
    tagline: "The two libraries matplotlib is always used with",
    lessons: [
      { slug: "mp-42", title: "Plotting Series and DataFrames", minutes: 35 },
      { slug: "mp-43", title: "Visualizing Grouped and Aggregated Data", minutes: 35 },
      { slug: "mp-44", title: "Datetime Indexes and Time Series", minutes: 35 },
      { slug: "mp-45", title: "Mixing Pandas Plots with Matplotlib Axes", minutes: 35 },
      { slug: "mp-46", title: "Choosing the Plotting Approach", minutes: 30 },
    ],
  },
  {
    letter: "K",
    title: "Time-Series Visualization",
    tagline: "Accurate temporal axes, from daily readings to yearly trends",
    lessons: [
      { slug: "mp-47", title: "Date Axes: Locators and Formatters", minutes: 40 },
      { slug: "mp-48", title: "Multiple Series and Range Selection", minutes: 30 },
      { slug: "mp-49", title: "Rolling Statistics and Trends", minutes: 35 },
      { slug: "mp-50", title: "Irregular Timestamps and Gaps", minutes: 30 },
      { slug: "mp-51", title: "Time-Based Annotations", minutes: 30 },
    ],
  },
  {
    letter: "L",
    title: "3D Visualization",
    tagline: "Surfaces, wireframes and the honest limits of 3D",
    lessons: [
      { slug: "mp-52", title: "3D Axes and Scatter Plots", minutes: 35 },
      { slug: "mp-53", title: "Surface and Wireframe Plots", minutes: 40 },
      { slug: "mp-54", title: "Contour Projections and 3D Bars", minutes: 35 },
      { slug: "mp-55", title: "Viewing Angles and the Limits of 3D", minutes: 30 },
    ],
  },
  {
    letter: "M",
    title: "Animation",
    tagline: "Figures that move — carefully, and with export limits stated",
    lessons: [
      { slug: "mp-56", title: "FuncAnimation Fundamentals", minutes: 40 },
      { slug: "mp-57", title: "Timing, Blitting and Saving", minutes: 35 },
      { slug: "mp-58", title: "Animating Statistical Processes", minutes: 35 },
    ],
  },
  {
    letter: "N",
    title: "Interactive Matplotlib",
    tagline: "Events, picks and widgets — what native interactivity really is",
    lessons: [
      { slug: "mp-59", title: "Event Handling and Picking", minutes: 35 },
      { slug: "mp-60", title: "Widgets: Sliders and Buttons", minutes: 40 },
      { slug: "mp-61", title: "Dynamic Data Updates", minutes: 35 },
    ],
  },
  {
    letter: "O",
    title: "Professional Design and Publication",
    tagline: "Figures that survive print, projection and peer review",
    lessons: [
      { slug: "mp-62", title: "Publication-Quality Figures", minutes: 35 },
      { slug: "mp-63", title: "Raster versus Vector Output", minutes: 35 },
      { slug: "mp-64", title: "Sizing Charts for Their Destination", minutes: 30 },
      { slug: "mp-65", title: "Reproducible Styling with rcParams", minutes: 35 },
    ],
  },
  {
    letter: "P",
    title: "Performance and Advanced Techniques",
    tagline: "Millions of points, headless servers, tight memory budgets",
    lessons: [
      { slug: "mp-66", title: "Large Datasets and Downsampling", minutes: 35 },
      { slug: "mp-67", title: "Rasterization and Collections", minutes: 35 },
      { slug: "mp-68", title: "Backends and Headless Rendering", minutes: 35 },
      { slug: "mp-69", title: "Figure Lifecycle and Artist Management", minutes: 30 },
    ],
  },
  {
    letter: "Q",
    title: "Testing and Professional Workflows",
    tagline: "Charts as code: tested, reviewed and reproducible",
    lessons: [
      { slug: "mp-70", title: "Reusable Plotting Functions", minutes: 35 },
      { slug: "mp-71", title: "Automated Plot Testing", minutes: 40 },
      { slug: "mp-72", title: "Reproducibility and Notebooks", minutes: 30 },
      { slug: "mp-73", title: "The End-to-End Workflow", minutes: 35 },
    ],
  },
  {
    letter: "R",
    title: "The Capstone: Publication Day",
    tagline: "One dataset, one dashboard, one portfolio-grade figure set",
    lessons: [
      { slug: "mp-74", title: "Planning a Multi-Panel Figure", minutes: 35 },
      { slug: "mp-75", title: "Building the Analysis Dashboard", minutes: 45 },
      { slug: "mp-76", title: "Statistical Storytelling with Charts", minutes: 35 },
      { slug: "mp-77", title: "Exporting and Quality Control", minutes: 30 },
      { slug: "mp-78", title: "The Portfolio Figure Review", minutes: 40 },
    ],
  },
];

export const MPL_SYLLABUS_TOTAL_LESSONS = MPL_SYLLABUS.reduce((n, p) => n + p.lessons.length, 0);

/** Total planned minutes across the whole syllabus (published or not). */
export const MPL_SYLLABUS_TOTAL_MINUTES = MPL_SYLLABUS.reduce(
  (n, p) => n + p.lessons.reduce((m, l) => m + l.minutes, 0),
  0,
);

/** The syllabus entry for a part letter (or null). */
export function syllabusPart(letter: string): SyllabusPart | null {
  return MPL_SYLLABUS.find((p) => p.letter === letter.toUpperCase()) ?? null;
}
