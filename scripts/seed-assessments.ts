/**
 * Additive assessment seed — final exams, timed quizzes and the new
 * question kinds (NUMERICAL, MULTI_SELECT) that the redesigned Assessment
 * Center renders. Idempotent: skips any quiz title that already exists.
 *
 *   bun scripts/seed-assessments.ts
 */
import { db } from "../src/lib/db";

type OptionSpec = { text: string; correct?: boolean; feedback?: string };
type QuestionSpec = {
  prompt: string;
  kind: "MCQ" | "MULTI_SELECT" | "TRUE_FALSE" | "SHORT_ANSWER" | "NUMERICAL";
  points?: number;
  explanation: string;
  options: OptionSpec[];
};
type QuizSpec = {
  title: string;
  description?: string;
  kind: "CHECKPOINT" | "FINAL_EXAM";
  passingScore: number;
  maxAttempts: number | null;
  timeLimitMinutes?: number;
  courseSlug: string;
  lessonTitle: string;
  questions: QuestionSpec[];
};

const QUIZZES: QuizSpec[] = [
  {
    title: "Final Examination: Python Foundations",
    description: "The comprehensive final for Python Foundations — variables, types, control flow, collections, functions and files. Three attempts, best score counts.",
    kind: "FINAL_EXAM",
    passingScore: 80,
    maxAttempts: 3,
    courseSlug: "python-foundations",
    lessonTitle: "Mini-project: Sales Summary",
    questions: [
      {
        prompt: "What does `print(7 // 2)` output in Python 3?",
        kind: "MCQ",
        points: 2,
        explanation: "`//` is floor division: it divides and rounds toward negative infinity, so 7 // 2 is 3.",
        options: [
          { text: "3", correct: true, feedback: "Exactly — floor division drops the fractional part." },
          { text: "3.5", feedback: "That is what `7 / 2` produces; `//` floors the result." },
          { text: "4", feedback: "Floor division rounds down, not up." },
          { text: "TypeError", feedback: "Both operands are ints — `//` between ints is perfectly legal." },
        ],
      },
      {
        prompt: "Which expression evaluates to `\"verse\"` given `s = \"dataverse\"`?",
        kind: "MCQ",
        points: 2,
        explanation: "Slicing `s[4:]` starts at index 4 (`v`) and runs to the end — the slice bounds are start-inclusive, stop-exclusive.",
        options: [
          { text: "s[4:]", correct: true, feedback: "From index 4 to the end — that is \"verse\"." },
          { text: "s[3:]", feedback: "Index 3 is `a`, so this yields \"averse\"." },
          { text: "s[:4]", feedback: "That is the first four characters: \"data\"." },
          { text: "s[4:-1]", feedback: "A negative stop excludes the last character, giving \"vers\"." },
        ],
      },
      {
        prompt: "In Python, strings are immutable — once created, their characters cannot be changed in place.",
        kind: "TRUE_FALSE",
        points: 2,
        explanation: "True. `s[0] = \"x\"` raises a TypeError; string methods always return new strings.",
        options: [
          { text: "True", correct: true, feedback: "Right — every string method returns a new string." },
          { text: "False", feedback: "Try `s[0] = \"x\"` in the lab — Python raises a TypeError." },
        ],
      },
      {
        prompt: "What number does `len(\"data\") + len(\"verse\")` print? Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "`\"data\"` has 4 characters, `\"verse\"` has 5 — the sum is 9.",
        options: [
          { text: "9", correct: true, feedback: "4 + 5 = 9." },
          { text: "8", feedback: "\"verse\" has five letters, not four." },
        ],
      },
      {
        prompt: "Given `d = {\"a\": 1, \"b\": 2}`, what does `d.get(\"z\", 0)` return?",
        kind: "MCQ",
        points: 2,
        explanation: "`.get` returns the default (here 0) when the key is missing, instead of raising KeyError.",
        options: [
          { text: "0", correct: true, feedback: "The second argument of `.get` is the default." },
          { text: "None", feedback: "Only when no default is provided." },
          { text: "KeyError", feedback: "That is what `d[\"z\"]` raises — `.get` never raises." },
          { text: "\"z\"", feedback: "The key is not returned; the default is." },
        ],
      },
      {
        prompt: "Which of these are valid Python variable names? (Select all that apply.)",
        kind: "MULTI_SELECT",
        points: 2,
        explanation: "Names may contain letters, digits and underscores, and cannot start with a digit or be a keyword.",
        options: [
          { text: "total_2026", correct: true, feedback: "Letters, digits, underscore, starts with a letter — valid." },
          { text: "_hidden", correct: true, feedback: "Starting with an underscore is legal (a convention for \"internal\" names)." },
          { text: "2nd_place", feedback: "Names cannot start with a digit." },
          { text: "class", feedback: "`class` is a reserved keyword." },
        ],
      },
      {
        prompt: "What is the value of `sum(range(4))`? Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "`range(4)` produces 0, 1, 2, 3; their sum is 6.",
        options: [
          { text: "6", correct: true, feedback: "0 + 1 + 2 + 3 = 6." },
          { text: "10", feedback: "That would be `range(5)` — 0 through 4." },
        ],
      },
      {
        prompt: "Which keyword defines a function in Python? (one word)",
        kind: "SHORT_ANSWER",
        points: 2,
        explanation: "`def` starts every function definition, e.g. `def greet(name): ...`.",
        options: [
          { text: "def", correct: true, feedback: "Yes — def, then the name, then parameters." },
          { text: "function", feedback: "Python uses the shorter keyword `def`." },
        ],
      },
    ],
  },
  {
    title: "Final Examination: SQL Foundations",
    description: "The comprehensive final for SQL Foundations — SELECT, WHERE, GROUP BY, JOINs and safe-query habits. Three attempts, best score counts.",
    kind: "FINAL_EXAM",
    passingScore: 80,
    maxAttempts: 3,
    courseSlug: "sql-foundations",
    lessonTitle: "Writing Safe Queries",
    questions: [
      {
        prompt: "Which is the correct clause order in a SELECT statement?",
        kind: "MCQ",
        points: 2,
        explanation: "The logical order is SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY; LIMIT comes last.",
        options: [
          { text: "SELECT ... FROM ... WHERE ... GROUP BY ... ORDER BY", correct: true, feedback: "That is the required logical order." },
          { text: "SELECT ... WHERE ... FROM ... GROUP BY ... ORDER BY", feedback: "FROM must come before WHERE." },
          { text: "SELECT ... GROUP BY ... WHERE ... FROM ... ORDER BY", feedback: "WHERE filters rows before grouping can happen." },
          { text: "FROM ... SELECT ... WHERE ... ORDER BY ... GROUP BY", feedback: "SELECT starts the statement in SQL." },
        ],
      },
      {
        prompt: "In PostgreSQL, what does `SELECT 7 / 2;` return?",
        kind: "MCQ",
        points: 2,
        explanation: "Integer / integer is integer division in PostgreSQL: 7 / 2 is 3. Write `7.0 / 2` or `7 / 2.0` for 3.5.",
        options: [
          { text: "3", correct: true, feedback: "int / int truncates toward zero in PostgreSQL." },
          { text: "3.5", feedback: "That requires at least one numeric operand, e.g. 7.0 / 2." },
          { text: "4", feedback: "It truncates, not rounds." },
          { text: "An error", feedback: "Integer division is well-defined — no error." },
        ],
      },
      {
        prompt: "COUNT(column) and COUNT(*) always return the same number.",
        kind: "TRUE_FALSE",
        points: 2,
        explanation: "False. COUNT(*) counts every row; COUNT(column) skips rows where that column is NULL.",
        options: [
          { text: "False", correct: true, feedback: "Right — NULLs are the difference between the two." },
          { text: "True", feedback: "Only when the column has no NULLs; COUNT(col) skips NULL rows." },
        ],
      },
      {
        prompt: "A LEFT JOIN returns …",
        kind: "MCQ",
        points: 2,
        explanation: "A LEFT JOIN keeps every row of the left table; where the right side has no match its columns are NULL.",
        options: [
          { text: "all rows from the left table, with NULLs where the right table has no match", correct: true, feedback: "That is exactly the LEFT JOIN contract." },
          { text: "only rows present in both tables", feedback: "That is an INNER JOIN." },
          { text: "all rows from both tables, deduplicated", feedback: "That is closer to a FULL JOIN." },
          { text: "all rows from the right table", feedback: "That is a RIGHT JOIN." },
        ],
      },
      {
        prompt: "Which of these are SQL aggregate functions? (Select all that apply.)",
        kind: "MULTI_SELECT",
        points: 2,
        explanation: "SUM, AVG and MAX collapse many rows into one; UPPER transforms a single value per row.",
        options: [
          { text: "SUM", correct: true, feedback: "Adds values across the group." },
          { text: "AVG", correct: true, feedback: "Averages values across the group." },
          { text: "MAX", correct: true, feedback: "Finds the largest value in the group." },
          { text: "UPPER", feedback: "UPPER is a scalar string function, not an aggregate." },
        ],
      },
      {
        prompt: "Rows are filtered AFTER grouping using which clause? (one word)",
        kind: "SHORT_ANSWER",
        points: 2,
        explanation: "HAVING filters groups; WHERE filters individual rows before grouping.",
        options: [
          { text: "HAVING", correct: true, feedback: "HAVING acts on group results." },
          { text: "WHERE", feedback: "WHERE runs before the grouping, so aggregates are not yet computed." },
        ],
      },
      {
        prompt: "Your query returns duplicated supplier rows after a join. What is the most likely cause?",
        kind: "MCQ",
        points: 2,
        explanation: "A one-to-many join fans out rows: one supplier with five orders appears five times. Check the join keys — or use DISTINCT deliberately.",
        options: [
          { text: "A one-to-many relationship fanning out rows", correct: true, feedback: "The classic fan-out — inspect the join keys." },
          { text: "PostgreSQL caching old results", feedback: "PostgreSQL never returns stale rows." },
          { text: "Using WHERE instead of ON", feedback: "A WHERE-based join changes semantics but not row multiplicity by itself." },
          { text: "Too many columns in SELECT", feedback: "Column count never duplicates rows." },
        ],
      },
      {
        prompt: "What does `ORDER BY revenue DESC NULLS LAST` guarantee in PostgreSQL?",
        kind: "MCQ",
        points: 2,
        explanation: "DESC sorts high-to-low, and NULLS LAST places missing values at the end (by default DESC puts NULLs first).",
        options: [
          { text: "Highest revenue first, NULL revenues at the end", correct: true, feedback: "Exactly what an analyst usually wants." },
          { text: "Lowest revenue first, NULLs first", feedback: "That would be ASC NULLS FIRST." },
          { text: "Highest revenue first, NULLs first", feedback: "That is the DESC default — the clause changes it." },
          { text: "An error — NULLS LAST is not valid syntax", feedback: "NULLS FIRST / NULLS LAST is PostgreSQL-standard syntax." },
        ],
      },
    ],
  },
  {
    title: "Timed Final: pandas Analysis Sprint",
    description: "A timed final — 25 minutes on the clock. DataFrames, selection, cleaning, aggregation and joins under exam conditions. Two attempts.",
    kind: "FINAL_EXAM",
    passingScore: 80,
    maxAttempts: 2,
    timeLimitMinutes: 25,
    courseSlug: "data-analysis-pandas",
    lessonTitle: "Capstone Walkthrough: Taxi Trips",
    questions: [
      {
        prompt: "`pd.DataFrame({\"city\": [\"Paris\", \"Lyon\"], \"pop\": [2.1, 0.5]})` — how many rows does it have? Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "Each list has two elements, so the DataFrame has 2 rows (and 2 columns).",
        options: [
          { text: "2", correct: true, feedback: "Two list entries → two rows." },
          { text: "4", feedback: "That is the total number of cells, not the row count." },
        ],
      },
      {
        prompt: "Which indexer selects rows and columns BY LABEL (not by position)?",
        kind: "MCQ",
        points: 2,
        explanation: "`.loc` is label-based; `.iloc` is integer-position-based.",
        options: [
          { text: "df.loc[rows, cols]", correct: true, feedback: "loc = labels — index and column names." },
          { text: "df.iloc[rows, cols]", feedback: "iloc is purely positional." },
          { text: "df.at_position[rows, cols]", feedback: "Not a pandas method." },
          { text: "df.ix[rows, cols]", feedback: "`ix` was removed in pandas 1.0." },
        ],
      },
      {
        prompt: "By default `df.dropna()` returns a new DataFrame with every row that contains a NaN removed.",
        kind: "TRUE_FALSE",
        points: 2,
        explanation: "True — default `how=\"any\"` drops any row containing at least one missing value, and the original is untouched.",
        options: [
          { text: "True", correct: true, feedback: "Right — and it returns a copy rather than editing in place." },
          { text: "False", feedback: "Check the docs: default how=\"any\" removes such rows." },
        ],
      },
      {
        prompt: "Given `df.groupby(\"region\")[\"sales\"].mean()`, what is the result?",
        kind: "MCQ",
        points: 2,
        explanation: "One mean of sales per region — a Series indexed by region.",
        options: [
          { text: "One average sales value per region", correct: true, feedback: "Group → select column → aggregate: one value per group." },
          { text: "The average of all sales, ignoring region", feedback: "That would be df[\"sales\"].mean() with no groupby." },
          { text: "Every original row with a new column", feedback: "That is a transform, not an aggregation." },
          { text: "An error — you cannot chain mean()", feedback: "Chaining on a groupby selection is idiomatic pandas." },
        ],
      },
      {
        prompt: "Which expressions return a Series (not a DataFrame or scalar)? (Select all that apply.)",
        kind: "MULTI_SELECT",
        points: 2,
        explanation: "Single-column selection and per-group size() return Series; double brackets return a DataFrame and .sum() collapses to a scalar.",
        options: [
          { text: "df[\"price\"]", correct: true, feedback: "Single bracket = one column = a Series." },
          { text: "df.groupby(\"c\").size()", correct: true, feedback: "One count per group — a Series indexed by group key." },
          { text: "df[[\"price\"]]", feedback: "Double brackets always return a DataFrame." },
          { text: "df[\"price\"].sum()", feedback: "That collapses the column to a single scalar." },
        ],
      },
      {
        prompt: "In `pd.merge(orders, customers, on=\"customer_id\", how=\"left\")`, orders has 10 rows and 3 have no matching customer. How many rows does the result have? Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "A left join keeps every order — 10 rows, with NULLs on the customer side for the 3 unmatched.",
        options: [
          { text: "10", correct: true, feedback: "Left joins never lose left-table rows." },
          { text: "7", feedback: "That would be an inner join." },
          { text: "13", feedback: "No fan-out here — customers are matched by a unique key." },
        ],
      },
      {
        prompt: "Which method merges two DataFrames on shared column names by default? (one word)",
        kind: "SHORT_ANSWER",
        points: 2,
        explanation: "`merge` is the SQL-style join; `concat` stacks instead.",
        options: [
          { text: "merge", correct: true, feedback: "pd.merge performs a database-style join." },
          { text: "concat", feedback: "concat stacks rows or columns; it does not match keys." },
        ],
      },
      {
        prompt: "A column `\"price\"` is read as strings like `\"12.5\"`. What converts it to floats?",
        kind: "MCQ",
        points: 2,
        explanation: "`df[\"price\"] = df[\"price\"].astype(float)` — or `pd.to_numeric(df[\"price\"])`.",
        options: [
          { text: "df[\"price\"].astype(float)", correct: true, feedback: "astype casts the whole column." },
          { text: "float(df[\"price\"])", feedback: "float() cannot convert a whole Series." },
          { text: "df[\"price\"].round(2)", feedback: "round needs numeric input already." },
          { text: "df.astype({\"price\": \"str\"})", feedback: "That casts TO strings — the wrong direction." },
        ],
      },
    ],
  },
  {
    title: "Timed Checkpoint: Distributions",
    description: "A 10-minute timed checkpoint on means, medians, spread and the normal curve — numbers first.",
    kind: "CHECKPOINT",
    passingScore: 75,
    maxAttempts: null,
    timeLimitMinutes: 10,
    courseSlug: "statistics-essentials",
    lessonTitle: "Distributions & the Normal Curve",
    questions: [
      {
        prompt: "What is the mean of 2, 4, 6, 8, 10? Enter the number.",
        kind: "NUMERICAL",
        points: 1,
        explanation: "Sum is 30 over 5 values → 6.",
        options: [
          { text: "6", correct: true, feedback: "30 / 5 = 6." },
          { text: "5", feedback: "That is the median of 1..9, not this set — recount." },
        ],
      },
      {
        prompt: "What is the median of 3, 1, 4, 1, 5, 9? Enter the number.",
        kind: "NUMERICAL",
        points: 1,
        explanation: "Sorted: 1, 1, 3, 4, 5, 9 — the middle two are 3 and 4, so the median is 3.5.",
        options: [
          { text: "3.5", correct: true, feedback: "Even count → average of the two middle values." },
          { text: "3", feedback: "3 is the lower middle; with six values you must average 3 and 4." },
        ],
      },
      {
        prompt: "Which measure of centre is MOST affected by a single extreme outlier?",
        kind: "MCQ",
        points: 1,
        explanation: "The mean is dragged toward the outlier; the median resists it — that is the classic reason analysts report both.",
        options: [
          { text: "The mean", correct: true, feedback: "One huge value can move the mean arbitrarily far." },
          { text: "The median", feedback: "The median only depends on the middle order statistics." },
          { text: "The mode", feedback: "The mode depends on frequency, not magnitude." },
          { text: "All equally", feedback: "Not even close — resistance differs wildly." },
        ],
      },
      {
        prompt: "In a standard normal distribution, what proportion of values lie above 0? Enter a decimal between 0 and 1.",
        kind: "NUMERICAL",
        points: 1,
        explanation: "The normal curve is symmetric around its mean; for a standard normal, P(Z > 0) = 0.5.",
        options: [
          { text: "0.5", correct: true, feedback: "Symmetry: half above the mean, half below." },
          { text: "0.68", feedback: "68% is the within-one-σ band, not the half above the mean." },
        ],
      },
      {
        prompt: "According to the empirical rule, roughly what percentage of a normal distribution's values fall within one standard deviation of the mean? Enter a whole number (0-100).",
        kind: "NUMERICAL",
        points: 1,
        explanation: "The 68–95–99.7 rule: about 68% within one σ, 95% within two, 99.7% within three.",
        options: [
          { text: "68", correct: true, feedback: "68% — the first band of the empirical rule." },
          { text: "95", feedback: "95% is within two standard deviations." },
        ],
      },
      {
        prompt: "A sample of four values is 2, 4, 6, 8. What is the sample standard deviation, rounded to 2 decimal places? Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "Mean = 5; squared deviations 9, 1, 1, 9 sum to 20; sample variance 20 / 3 ≈ 6.667; s ≈ 2.58.",
        options: [
          { text: "2.58", correct: true, feedback: "Divide by n−1 = 3, then take the square root." },
          { text: "2.24", feedback: "That uses the population formula (divide by n = 4)." },
        ],
      },
    ],
  },
  {
    title: "Timed Checkpoint: Python Under Pressure",
    description: "A 10-minute timed drill — types, slices, loops and functions at exam pace. Unlimited attempts, best score counts.",
    kind: "CHECKPOINT",
    passingScore: 75,
    maxAttempts: null,
    timeLimitMinutes: 10,
    courseSlug: "python-foundations",
    lessonTitle: "Loops",
    questions: [
      {
        prompt: "What does `len([1, 2, 3]) * 2` evaluate to? Enter the number.",
        kind: "NUMERICAL",
        points: 1,
        explanation: "The list has 3 elements; 3 * 2 is 6.",
        options: [
          { text: "6", correct: true, feedback: "len is 3, doubled is 6." },
          { text: "5", feedback: "That is len + 2, not len * 2." },
        ],
      },
      {
        prompt: "How many times does the loop body run? `for i in range(2, 10, 3): print(i)` — Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "range(2, 10, 3) yields 2, 5, 8 — three values.",
        options: [
          { text: "3", correct: true, feedback: "2, 5, 8 — the stop value 10 is excluded." },
          { text: "4", feedback: "Count on your fingers: 2, 5, 8 — then 11 exceeds 10." },
        ],
      },
      {
        prompt: "What does the loop print? `for x in \"ab\": print(x.upper(), end=\"\")`",
        kind: "MCQ",
        points: 1,
        explanation: "Each character is uppercased and printed without a separator: AB.",
        options: [
          { text: "AB", correct: true, feedback: "a→A, b→B, no spaces (end=\"\")." },
          { text: "ab", feedback: "upper() capitalises each character." },
          { text: "A B", feedback: "end=\"\" removes the default newline, but no space is added either." },
          { text: "['A', 'B']", feedback: "print outputs the characters, not a list." },
        ],
      },
      {
        prompt: "A `while` loop whose condition never becomes false will run forever (until the process is killed).",
        kind: "TRUE_FALSE",
        points: 1,
        explanation: "True — that is why every while loop needs something inside it that can flip the condition.",
        options: [
          { text: "True", correct: true, feedback: "Which is why the lab kills infinite loops after 20 seconds." },
          { text: "False", feedback: "Python has no built-in iteration limit for while loops." },
        ],
      },
      {
        prompt: "What does this function return? `def f(n): return n if n > 0 else -n` — call `f(-7)`. Enter the number.",
        kind: "NUMERICAL",
        points: 2,
        explanation: "n is -7, so `n > 0` is false and -n = 7 is returned.",
        options: [
          { text: "7", correct: true, feedback: "The conditional expression picks -n for negative inputs." },
          { text: "-7", feedback: "That would require the condition to be true — it is not." },
        ],
      },
      {
        prompt: "Which keyword exits a loop early, skipping the rest of the body? (one word)",
        kind: "SHORT_ANSWER",
        points: 1,
        explanation: "`break` leaves the nearest enclosing loop immediately; `continue` skips to the next iteration instead.",
        options: [
          { text: "break", correct: true, feedback: "break exits; continue skips." },
          { text: "continue", feedback: "continue skips one iteration but does not exit the loop." },
        ],
      },
    ],
  },
];

async function main() {
  let created = 0;
  let skipped = 0;

  for (const spec of QUIZZES) {
    const existing = await db.quiz.findFirst({ where: { title: spec.title } });
    if (existing) {
      skipped += 1;
      console.log(`skip (exists): ${spec.title}`);
      continue;
    }
    const course = await db.course.findUnique({ where: { slug: spec.courseSlug } });
    if (!course) {
      console.log(`skip (no course): ${spec.courseSlug}`);
      continue;
    }
    const lesson = await db.lesson.findFirst({
      where: { title: spec.lessonTitle, chapter: { module: { courseId: course.id } } },
    });
    if (!lesson) {
      console.log(`skip (no lesson): ${spec.courseSlug} / ${spec.lessonTitle}`);
      continue;
    }

    const quiz = await db.quiz.create({
      data: {
        lessonId: lesson.id,
        title: spec.title,
        description: spec.description,
        kind: spec.kind,
        passingScore: spec.passingScore,
        maxAttempts: spec.maxAttempts,
        timeLimitMinutes: spec.timeLimitMinutes ?? null,
      },
    });

    for (const [qi, q] of spec.questions.entries()) {
      const question = await db.quizQuestion.create({
        data: {
          quizId: quiz.id,
          prompt: q.prompt,
          kind: q.kind,
          points: q.points ?? 1,
          explanation: q.explanation,
          orderIndex: qi,
        },
      });
      for (const [oi, opt] of q.options.entries()) {
        await db.answerOption.create({
          data: {
            questionId: question.id,
            text: opt.text,
            isCorrect: !!opt.correct,
            feedback: opt.feedback ?? null,
            orderIndex: oi,
          },
        });
      }
    }
    created += 1;
    console.log(`created: ${spec.title} (${spec.questions.length} questions${spec.timeLimitMinutes ? `, timed ${spec.timeLimitMinutes}m` : ""})`);
  }

  console.log(`\nDone. created=${created} skipped=${skipped}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
