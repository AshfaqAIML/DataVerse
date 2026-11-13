/**
 * School metadata — all nine DataVerse Academy schools (A–I).
 *
 * A school maps to a Subject row in the database; its subjects (courses)
 * carry the registry SubjectDef slugs. Colors/icons are design tokens from
 * docs/design/DESIGN_SYSTEM.md.
 */
import type { CurriculumSchool } from "../types";

export const SCHOOLS: CurriculumSchool[] = [
  {
    code: "A",
    slug: "programming",
    name: "Programming",
    tagline: "Python, SQL, Git and Jupyter — the tools every data workflow is built on.",
    description:
      "Write your first line of code, then go all the way to confident, idiomatic programming. The language of data, query engines, version control and computational notebooks — taught from zero.",
    color: "#10b981",
    icon: "code",
  },
  {
    code: "B",
    slug: "mathematics",
    name: "Mathematics",
    tagline: "The math you skipped in school, rebuilt for data work.",
    description:
      "Arithmetic through calculus, rebuilt around intuition first: every formula is derived, every symbol is explained, every idea is anchored to a question data people actually ask.",
    color: "#6366f1",
    icon: "sigma",
  },
  {
    code: "C",
    slug: "statistics",
    name: "Statistics",
    tagline: "From describing data to reasoning under uncertainty.",
    description:
      "Descriptive statistics, probability, inference and Bayesian thinking — the discipline that turns numbers into defensible conclusions.",
    color: "#f43f5e",
    icon: "bar-chart",
  },
  {
    code: "D",
    slug: "data-analysis",
    name: "Data Analysis",
    tagline: "Collect, clean, transform, explore, explain.",
    description:
      "The craft of turning raw, messy reality into clean tables and honest answers — Excel, analytical thinking and end-to-end case studies included.",
    color: "#14b8a6",
    icon: "table",
  },
  {
    code: "E",
    slug: "python-libraries",
    name: "Python Libraries",
    tagline: "NumPy, pandas and the scientific stack, hands on keyboards.",
    description:
      "The libraries that make Python a data power tool — arrays, dataframes, statistics, plotting and machine learning utilities, each with real datasets and honest performance guidance.",
    color: "#0ea5e9",
    icon: "boxes",
  },
  {
    code: "F",
    slug: "machine-learning",
    name: "Machine Learning",
    tagline: "How models learn, evaluate and mislead.",
    description:
      "Supervised and unsupervised learning end to end — always with the math underneath, the evaluation discipline alongside, and the failure modes in plain sight.",
    color: "#ea580c",
    icon: "brain",
  },
  {
    code: "G",
    slug: "deep-learning-ai",
    name: "Deep Learning & AI",
    tagline: "Neural networks, Transformers and shipping models.",
    description:
      "From the first artificial neuron to modern attention architectures and deployment — the engine room of modern AI, taught without magic.",
    color: "#8b5cf6",
    icon: "network",
  },
  {
    code: "H",
    slug: "data-visualization-bi",
    name: "Data Visualization & BI",
    tagline: "Charts, dashboards and stories that tell the truth.",
    description:
      "Visualization principles, statistical charts, dashboard design, data storytelling and the BI tools the industry pays for.",
    color: "#f59e0b",
    icon: "chart-line",
  },
  {
    code: "I",
    slug: "career-development",
    name: "Career Development",
    tagline: "Portfolio, resume, interviews, graduation.",
    description:
      "Turn skills into offers: portfolio projects that prove you can do the work, GitHub presence, interview and resume preparation, and a graduation project.",
    color: "#64748b",
    icon: "briefcase",
  },
];
