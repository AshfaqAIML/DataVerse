/**
 * SCHOOL E — PYTHON LIBRARIES (E1 excerpt)
 *
 * Subjects authored so far: numpy. Remaining School E subjects (pandas,
 * polars, scipy, statsmodels, matplotlib, seaborn, plotly, scikit-learn)
 * are queued curriculum authoring through the same pipeline.
 */
import { ch, exam, L, mod, proj } from "../../dsl";
import type { SubjectDef } from "../../types";

export const schoolE: SubjectDef[] = [
  {
    slug: "numpy",
    school: "E",
    code: "E1",
    title: "NumPy: Arrays from the Ground Up",
    blurb: "The array library underneath all of data science — what it is, why it is fast, and how to think in axes.",
    difficulty: "intermediate",
    track: "foundation",
    prerequisites: ["python"],
    softPrerequisites: ["descriptive-statistics"],
    objectives: [
      "Create NumPy arrays from lists, files and generator functions",
      "Read and manipulate shape, dtype and axes with confidence",
      "Replace slow Python loops with vectorized operations",
      "Filter and aggregate arrays with boolean masks and axis arguments",
      "Judge when NumPy is — and is not — the right tool",
    ],
    outcomes: [
      "A learner can convert a data task into array operations without a single explicit loop",
      "A learner can predict the shape of an operation's result before running it",
      "A learner can measure and explain a NumPy speedup over pure Python",
    ],
    modules: [
      mod(
        "From Lists to Arrays",
        "What an array is, why it exists, and how to build your own.",
        ["Create arrays from lists and files", "Inspect and control dtype and shape"],
        ["write-code", "predict-output", "concept-check", "debug"],
        [
          ch("Why NumPy Exists", "The problem arrays solve", [
            L("Why NumPy Exists", 35, ["ndarray", "vectorization", "homogeneous"], "What arrays are, why they beat lists for numeric work, and how to make your first one."),
            L("Creating Arrays", 30, ["np.array", "np.arange", "np.zeros"], "From lists, ranges and constant shapes — the constructors you will use daily."),
            L("Array Data Types", 30, ["dtype", "upcasting", "float64"], "Why every element must share a type, and what happens when they don't."),
          ]),
          ch("Array Anatomy", "Shape, dimensions and memory order", [
            L("Shape and Dimensions", 30, ["shape", "ndim", "axis"], "1-D, 2-D, n-D — what shape really encodes."),
            L("Indexing and Slicing Arrays", 35, ["indexing", "slicing", "view"], "Reaching into arrays — and the copy-versus-view trap."),
            L("Reshaping and Stacking", 30, ["reshape", "concatenate", "stack"], "Same data, different shape: reshape, ravel and stack."),
          ]),
        ]
      ),
      mod(
        "Computing with Arrays",
        "Arithmetic without loops: the heart of NumPy.",
        ["Apply elementwise operations and ufuncs", "Aggregate along axes with masks"],
        ["write-code", "predict-output", "dataset-task", "debug"],
        [
          ch("Array Arithmetic", "Math that used to need a for loop", [
            L("Elementwise Operations", 30, ["elementwise", "arithmetic", "vectorization"], "Add, multiply, compare whole arrays in one expression."),
            L("Universal Functions", 30, ["ufunc", "np.sqrt", "np.exp"], "The math functions that map over arrays at C speed."),
            L("Broadcasting", 35, ["broadcasting", "scalar", "shape rule"], "The rule that lets a scalar meet a matrix — and where it bites."),
          ]),
          ch("Aggregation", "Summaries along an axis", [
            L("Summaries: sum, mean, std", 30, ["np.sum", "np.mean", "np.std"], "The descriptive-statistics workhorses, one call each."),
            L("Axis: Computing by Row and Column", 35, ["axis", "keepdims", "reduction"], "axis=0 or axis=1 — the question every NumPy user learns to answer slowly, then instantly."),
            L("Boolean Masks and Filtering", 35, ["mask", "filtering", "np.where"], "Select with conditions instead of loops."),
          ]),
        ]
      ),
      mod(
        "Arrays in Practice",
        "Real datasets, real comparisons, real decisions.",
        ["Load real data into arrays and summarize it", "Decide between lists, arrays and dataframes with reasons"],
        ["dataset-task", "write-code", "case-analysis", "interpret-results"],
        [
          ch("Data In, Insights Out", "From CSV to summary", [
            L("Loading Data into Arrays", 30, ["np.genfromtxt", "delimiter", "missing values"], "Text to arrays: parsing, delimiters and the masked-value problem."),
            L("Case Study: Iris Measurements", 35, ["iris", "sepal", "petal"], "A 150-row botanical classic, summarized in ten lines of NumPy."),
            L("Comparing NumPy to Lists and pandas", 30, ["list", "dataframe", "when to switch"], "The honest comparison: memory, speed, readability and the next tool up."),
          ]),
          ch("Performance", "Why it is fast — and when it is not", [
            L("Why NumPy Is Fast", 30, ["contiguous memory", "vectorized C loop", "cache"], "The three reasons: types, memory layout and one C loop instead of many."),
            L("When NumPy Is Not the Right Tool", 30, ["overhead", "small arrays", "dictionaries"], "Small inputs, object data, growing lists — where arrays lose."),
          ]),
        ]
      ),
      mod(
        "NumPy in the Data Workflow",
        "Randomness, persistence and a capstone.",
        ["Generate reproducible random data", "Save and reload arrays reliably"],
        ["write-code", "dataset-task", "case-analysis", "concept-check"],
        [
          ch("Randomness and Persistence", "Two everyday tools", [
            L("Random Numbers and Simulation", 35, ["np.random", "seed", "simulation"], "Reproducible randomness: seeds, generators and a bootstrap in ten lines."),
            L("Saving and Sharing Arrays", 30, ["np.save", "np.load", "npy"], ".npy files: the fastest way to move numeric data between sessions."),
          ]),
          ch("Capstone", "Everything at once", [
            L("Capstone: Analyzing Sensor Data", 45, ["timeseries", "mask", "rolling window"], "A week of temperature readings: load, clean, filter, summarize, chart."),
          ]),
        ]
      ),
    ],
    finalExam: exam("NumPy Final", 45, 20),
    projects: [
      proj(
        "Array Composer",
        "Build a small utility module: functions that accept arrays, document dtype and shape contracts, and avoid explicit loops. Include a benchmark comparing one function against its pure-Python twin.",
        8,
        "independent",
        ["A module with at least four documented array functions", "A benchmark script with measured timings", "A short written explanation of each speedup"],
        ["No explicit loops in the array logic", "Shape/dtype contracts documented per function", "Benchmark numbers are real, measured and reproducible"],
        ["Python", "NumPy"]
      ),
    ],
    placementEligible: true,
    keywords: ["numpy", "array", "vectorization", "broadcasting", "dtype", "shape"],
  },
];
