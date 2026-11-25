/**
 * Curated roadmaps — dependency-honest staged journeys.
 *
 * validate.ts enforces the two roadmap invariants:
 *   1. every hard prerequisite of a roadmap subject is itself in the
 *      roadmap (ROADMAP_PREREQ_MISSING), and
 *   2. never staged AFTER the subject that needs it (ROADMAP_PREREQ_ORDER).
 *
 * The "full-academy" roadmap is generated from the dependency graph
 * (see data/index.ts) so it stays complete as subjects are added.
 */
import type { RoadmapDef } from "../types";

/**
 * The recommended Data Scientist roadmap — the academy's flagship path.
 * 68 subjects across 10 stages; mathematics and statistics always arrive
 * before the machine learning that depends on them.
 */
export const DATA_SCIENTIST_ROADMAP: RoadmapDef = {
  slug: "data-scientist",
  title: "The Data Scientist Roadmap",
  audience: "Career changers and students who want a complete, dependency-honest path from zero to data scientist",
  description:
    "The complete recommended journey through DataVerse Academy: programming first, then the mathematics and statistics every analyst needs, the Python data stack, honest exploration and inference, applied machine learning on top of the math, deep learning, and finally the career school that turns it into offers. Every stage unlocks exactly when its prerequisites are mastered — placement tests can waive any subject you already know.",
  outcomes: [
    "Write confident Python and build complete data analyses in pandas",
    "Reason with the statistics and mathematics that models are built on",
    "Train, evaluate, and interpret machine learning models honestly",
    "Ship a portfolio and interview for data roles with a defensible record",
  ],
  stages: [
    {
      title: "First Tools",
      focus: "Programming, version control and notebooks — the daily instruments of data work",
      subjects: ["python", "programming-fundamentals", "git-github", "jupyter-notebook"],
    },
    {
      title: "Mathematical Foundations",
      focus: "The school-day math you actually need, rebuilt for data work",
      subjects: [
        "arithmetic-foundations",
        "fractions-percentages",
        "algebra-fundamentals",
        "equations-inequalities",
        "functions-graphs",
        "exponents-logarithms",
      ],
    },
    {
      title: "Data Bootstrapping",
      focus: "Arrays, DataFrames, and the analyst's workflow from raw files to analysis-ready tables",
      subjects: [
        "numpy",
        "pandas",
        "data-analytics-fundamentals",
        "data-collection",
        "data-cleaning",
        "data-transformation",
      ],
    },
    {
      title: "Describing and Exploring",
      focus: "Summaries, shape, charts and questions — seeing what the data actually says",
      subjects: [
        "descriptive-statistics",
        "exploratory-data-analysis",
        "visualization-principles",
        "statistical-charts",
        "matplotlib",
        "seaborn",
      ],
    },
    {
      title: "Probability and Inference",
      focus: "From randomness to defensible conclusions — the statistics that gate the modeling core",
      subjects: [
        "statistics-thinking",
        "probability",
        "probability-distributions",
        "sampling",
        "confidence-intervals",
        "hypothesis-testing",
        "correlation",
        "regression",
        "statistical-inference",
      ],
    },
    {
      title: "Analysis in Practice",
      focus: "Business framing, analytical thinking and full case studies — doing the work end to end",
      subjects: [
        "business-analytics",
        "analytical-thinking",
        "case-studies",
        "dashboard-design",
        "data-storytelling",
        "power-bi",
      ],
    },
    {
      title: "The Modeling Core",
      focus: "Linear algebra, calculus and optimization — then machine learning built on top of them",
      subjects: [
        "vectors-matrices",
        "linear-algebra",
        "calculus",
        "optimization",
        "ml-fundamentals",
        "supervised-learning",
        "unsupervised-learning",
      ],
    },
    {
      title: "Applied Machine Learning",
      focus: "The scikit-learn workbench, honest evaluation, and the craft choices around models",
      subjects: [
        "scikit-learn",
        "feature-engineering",
        "ml-regression",
        "classification",
        "clustering",
        "ensemble-learning",
        "model-evaluation",
        "model-selection",
        "hyperparameter-tuning",
        "model-interpretation",
      ],
    },
    {
      title: "Deep Learning and AI",
      focus: "Neural networks from the first neuron to Transformers, and shipping what you train",
      subjects: [
        "neural-networks",
        "backpropagation",
        "deep-learning-optimization",
        "pytorch",
        "computer-vision",
        "nlp",
        "transformers",
        "model-deployment",
      ],
    },
    {
      title: "Career Launch",
      focus: "Portfolio, GitHub, resume, interviews and the graduation capstone",
      subjects: [
        "portfolio-projects",
        "github-portfolio",
        "interview-preparation",
        "resume-preparation",
        "practical-assessments",
        "capstone-projects",
      ],
    },
  ],
};

/* =====================================================================
 * Curated companion roadmaps — one per academy programme. All of them
 * obey the same two invariants (prerequisite presence + staging order)
 * and stay in the registry's dependency truth: nothing appears before
 * the subject that hard-gates it.
 * ===================================================================== */

/** The Data Analyst path — tools, the number sense, the pipeline, the
 *  dashboard craft and the business translation. */
export const DATA_ANALYST_ROADMAP: RoadmapDef = {
  slug: "data-analyst",
  title: "The Data Analyst Roadmap",
  audience: "Learners heading for analyst roles — spreadsheet-fluent, SQL-adjacent, comfortable turning messy tables into decisions",
  description:
    "The complete analyst journey: the daily tools first (spreadsheets, Python, Git), the descriptive mathematics an analyst is actually asked about, the collection-cleaning-transformation pipeline, exploration and honest charting, dashboard craft in Power BI, and finally the business translation and case studies that interviews actually probe. Placement tests can waive anything you already know.",
  outcomes: [
    "Answer business questions with clean, well-modelled tables",
    "Choose and build the right chart — and defend the choice",
    "Ship dashboards decision-makers actually open",
    "Walk an interviewer through a full case study end to end",
  ],
  stages: [
    {
      title: "The Analyst's Toolkit",
      focus: "Spreadsheets, structured thinking, Python and version control — the instruments of the trade",
      subjects: ["excel", "analytical-thinking", "statistics-thinking", "python", "git-github"],
    },
    {
      title: "The Data Spine",
      focus: "Arrays and DataFrames — the analyst's workflow from raw files to analysis-ready tables",
      subjects: ["numpy", "data-analytics-fundamentals", "pandas"],
    },
    {
      title: "Numbers That Describe",
      focus: "The school math an analyst is really asked about: ratios, algebra, functions, and describing distributions",
      subjects: ["arithmetic-foundations", "fractions-percentages", "algebra-fundamentals", "functions-graphs", "descriptive-statistics"],
    },
    {
      title: "From Raw to Ready",
      focus: "Collection, cleaning and transformation — where analysts spend most of their working week",
      subjects: ["data-collection", "data-cleaning", "data-transformation"],
    },
    {
      title: "Exploring and Seeing",
      focus: "EDA and the charting canon — seeing what the data actually says before claiming anything",
      subjects: ["visualization-principles", "exploratory-data-analysis", "statistical-charts", "matplotlib"],
    },
    {
      title: "Dashboards and Business",
      focus: "Dashboard design, Power BI and storytelling — turning analysis into something people use",
      subjects: ["dashboard-design", "power-bi", "data-storytelling", "business-analytics"],
    },
    {
      title: "Analyst in Practice",
      focus: "Case studies, portfolio and the GitHub record that gets you the interview",
      subjects: ["case-studies", "portfolio-projects", "github-portfolio", "practical-assessments"],
    },
  ],
};

/** The Machine Learning Engineer path — the longest, most mathematical
 *  journey: full math spine, statistics, the data stack, ML craft, deep
 *  learning and deployment. */
export const ML_ENGINEER_ROADMAP: RoadmapDef = {
  slug: "ml-engineer",
  title: "The Machine Learning Engineer Roadmap",
  audience: "Learners who want to build and ship models — the full mathematical spine, the engineering craft and the deployment discipline",
  description:
    "The engineering route into ML: instruments first, then the complete mathematics spine (algebra through optimization), the statistics inference rests on, the NumPy/pandas stack, the full supervised/unsupervised craft with honest evaluation, deep learning from the first neuron to Transformers, and the deployment habits that make models live in production rather than notebooks.",
  outcomes: [
    "Argue about models with the mathematics they are built on",
    "Train, evaluate and tune models without fooling yourself",
    "Build training pipelines in PyTorch that other people can run",
    "Deploy a model and keep it honest in production",
  ],
  stages: [
    {
      title: "Engineer's Toolkit",
      focus: "Python, notebooks, version control and programming fundamentals",
      subjects: ["python", "jupyter-notebook", "git-github", "programming-fundamentals"],
    },
    {
      title: "Mathematics for Machine Learning",
      focus: "The complete spine: arithmetic to algebra, functions, vectors, linear algebra, calculus, optimization",
      subjects: [
        "arithmetic-foundations", "fractions-percentages", "algebra-fundamentals",
        "functions-graphs", "exponents-logarithms", "equations-inequalities",
        "vectors-matrices", "linear-algebra", "calculus", "optimization",
      ],
    },
    {
      title: "Statistics for Machine Learning",
      focus: "Description, chance, sampling and inference — what evaluation is actually made of",
      subjects: [
        "descriptive-statistics", "probability", "probability-distributions",
        "sampling", "confidence-intervals", "hypothesis-testing",
        "correlation", "regression",
      ],
    },
    {
      title: "The Data Stack",
      focus: "NumPy, pandas, SciPy and Matplotlib — the engineering substrate",
      subjects: ["numpy", "pandas", "scipy", "matplotlib"],
    },
    {
      title: "Machine Learning",
      focus: "The scikit-learn workbench, the model families, and evaluation done honestly",
      subjects: [
        "ml-fundamentals", "supervised-learning", "unsupervised-learning",
        "ml-regression", "classification", "clustering", "ensemble-learning",
        "feature-engineering", "model-evaluation", "model-selection",
        "hyperparameter-tuning", "model-interpretation",
      ],
    },
    {
      title: "Deep Learning",
      focus: "Neural networks from the first neuron to Transformers — and shipping what you train",
      subjects: [
        "neural-networks", "backpropagation", "deep-learning-optimization",
        "pytorch", "computer-vision", "nlp", "transformers", "model-deployment",
      ],
    },
    {
      title: "Career",
      focus: "The portfolio and the interview record",
      subjects: ["portfolio-projects", "interview-preparation"],
    },
  ],
};

/** The Classical AI path — the symbolic half of the field, end to end. */
export const CLASSICAL_AI_ROADMAP: RoadmapDef = {
  slug: "classical-ai",
  title: "The Classical AI Roadmap",
  audience: "Python-literate learners who want the symbolic foundations — search, games, constraints, logic, planning and expert systems",
  description:
    "The symbolic half of artificial intelligence as one journey: instruments, then problem-solving as search, adversarial games, constraint satisfaction, knowledge representation and reasoning, classical planning and expert systems under uncertainty — every algorithm implemented by hand — closing with the portfolio that proves it.",
  outcomes: [
    "Formulate problems as state spaces and search them with the right algorithm",
    "Build game-playing, CSP-solving and planning systems from scratch",
    "Represent knowledge and reason over it with logic you can inspect",
    "Ship a portfolio of hand-built classical-AI systems",
  ],
  stages: [
    {
      title: "Instruments",
      focus: "Python fluency, notebooks and version control — the tools the course writes everything in",
      subjects: ["python", "jupyter-notebook", "git-github"],
    },
    {
      title: "Search, Games and Constraints",
      focus: "State spaces, informed and adversarial search, and constraint satisfaction",
      subjects: ["search-problem-solving", "adversarial-search-games", "constraint-satisfaction"],
    },
    {
      title: "Knowledge, Planning and Uncertainty",
      focus: "Representation and reasoning, STRIPS planning, and expert systems with uncertain belief",
      subjects: ["knowledge-representation", "classical-planning", "expert-systems-uncertainty"],
    },
    {
      title: "Ship the Work",
      focus: "The data tools a portfolio needs, then the portfolio itself",
      subjects: ["numpy", "pandas", "matplotlib", "portfolio-projects", "github-portfolio"],
    },
  ],
};

/** The Mathematics programme — school B in dependency order. */
export const MATHEMATICS_ROADMAP: RoadmapDef = {
  slug: "mathematics",
  title: "The Mathematics Roadmap",
  audience: "Learners rebuilding their mathematical foundations from first principles — for data work, ML or their own rigour",
  description:
    "The whole mathematics school as one dependency-honest path: numbers and algebra first, then functions and growth, geometry and vectors, linear algebra, calculus, and finally optimization — every formula derived, every symbol explained.",
  outcomes: [
    "Read and write the notation data work is written in",
    "Reason with functions, vectors and matrices fluently",
    "Differentiate and optimize with understanding, not recipes",
    "Walk into any quantitative course with the prerequisites actually in place",
  ],
  stages: [
    {
      title: "Numbers and Algebra",
      focus: "Arithmetic rebuilt for adults, fractions and percentages, and algebra that finally clicks",
      subjects: ["arithmetic-foundations", "fractions-percentages", "algebra-fundamentals"],
    },
    {
      title: "Functions and Growth",
      focus: "Equations, functions and their graphs, exponents and logarithms",
      subjects: ["functions-graphs", "exponents-logarithms", "equations-inequalities"],
    },
    {
      title: "Geometry of Data",
      focus: "Basic trigonometry and the vector-matrix picture",
      subjects: ["trigonometry", "vectors-matrices"],
    },
    {
      title: "Linear Algebra",
      focus: "Spaces, transformations and the matrix machinery under every model",
      subjects: ["linear-algebra"],
    },
    {
      title: "Calculus",
      focus: "Change, accumulation and the derivative's meaning",
      subjects: ["calculus"],
    },
    {
      title: "Optimization",
      focus: "Where linear algebra meets calculus — how learning actually learns",
      subjects: ["optimization"],
    },
  ],
};

/** The Statistics programme — school C in dependency order. */
export const STATISTICS_ROADMAP: RoadmapDef = {
  slug: "statistics",
  title: "The Statistics Roadmap",
  audience: "Learners who want the full inference arc — description, chance, sampling, testing and Bayesian reasoning",
  description:
    "The statistics school as one path: the mathematical base, describing distributions, the rules of chance, sampling and inference, relationships through correlation and regression, and finally Bayesian reasoning — every concept built from first principles with worked examples.",
  outcomes: [
    "Describe a distribution honestly and completely",
    "Reason with probability and distributions",
    "Test hypotheses and build intervals you can defend",
    "Model relationships and update beliefs the Bayesian way",
  ],
  stages: [
    {
      title: "Mathematical Base",
      focus: "The algebra and functions statistics is written in",
      subjects: ["arithmetic-foundations", "fractions-percentages", "algebra-fundamentals", "functions-graphs"],
    },
    {
      title: "Describing Data",
      focus: "Statistical thinking and descriptive statistics",
      subjects: ["statistics-thinking", "descriptive-statistics"],
    },
    {
      title: "Chance",
      focus: "Probability and the great distributions",
      subjects: ["probability", "probability-distributions"],
    },
    {
      title: "Inference",
      focus: "Sampling, confidence intervals and hypothesis testing",
      subjects: ["sampling", "confidence-intervals", "hypothesis-testing"],
    },
    {
      title: "Relationships",
      focus: "Correlation, regression and the unified inference view",
      subjects: ["correlation", "regression", "statistical-inference"],
    },
    {
      title: "Bayesian Thinking",
      focus: "Prior belief, evidence and posterior reasoning",
      subjects: ["bayesian-statistics"],
    },
  ],
};

/** The Python Programming path — the language, the craft and the tools. */
export const PYTHON_PROGRAMMING_ROADMAP: RoadmapDef = {
  slug: "python-programming",
  title: "The Python Programming Roadmap",
  audience: "Learners who want complete, confident Python — the language itself, the craft, and the professional tools around it",
  description:
    "The programming route: Python from zero to advanced, programming fundamentals that transfer to any language, notebooks, SQL and version control, then the NumPy and pandas interfaces that make Python the language of data.",
  outcomes: [
    "Write idiomatic, confident Python from scratch",
    "Reason about programs the way engineers do",
    "Work comfortably in notebooks, SQL and Git",
    "Pick up the data-stack interfaces when you need them",
  ],
  stages: [
    {
      title: "First Steps",
      focus: "Python from zero — variables, control flow, collections, functions",
      subjects: ["python"],
    },
    {
      title: "The Craft",
      focus: "Programming fundamentals and the notebook workflow",
      subjects: ["programming-fundamentals", "jupyter-notebook"],
    },
    {
      title: "Professional Tools",
      focus: "Version control and query languages — the instruments around the language",
      subjects: ["git-github", "sql"],
    },
    {
      title: "The Data Interfaces",
      focus: "NumPy and pandas — where Python meets data",
      subjects: ["numpy", "pandas"],
    },
  ],
};
