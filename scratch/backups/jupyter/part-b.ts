/**
 * PART B — NOTEBOOK WORKFLOWS (Module 2 of the Jupyter Notebook course)
 *
 * Lessons b-01 … b-04 follow the registry's binding course plan:
 *   Chapter 2.1 — Data in Notebooks
 *     b-01  Reading Files and Inspecting Data   [code,    30 min]
 *     b-02  Plotting Inline                    [code,    30 min]
 *   Chapter 2.2 — Sharing and Reproducibility
 *     b-03  Exporting to HTML and PDF          [concept, 25 min]
 *     b-04  Best Practices Checklist          [review,  30 min]
 *
 * Every notebook session, every nbconvert command, and every error in
 * this file is REAL: scripts/verify-jupyter-outputs.py executed each on
 * a live Jupyter kernel (JupyterLab 4.5.2, ipykernel) or a real shell
 * (nbconvert 7.17.1) — including the honest failure when PDF export
 * meets a machine without LaTeX. Nothing is invented; what a text page
 * cannot show (a rendered chart) is marked as such.
 */
import type { Part } from "@/lib/course/types";

export const PART_B: Part = {
  letter: "B",
  title: "Notebook Workflows",
  tagline: "Real data work: files, plots, and sharing finished analysis.",
  description:
    "Leave toy cells behind: load a real dataset with pure Python and give it the honest first look, draw the chart right under the code that builds it, turn the finished notebook into a document anyone can open — meeting the real PDF story, LaTeX and all — and close with the checklist that separates reproducible notebooks from nightmares.",
  lessons: [
    // ------------------------------------------------------------- b-01
    {
      slug: "b-01",
      title: "Reading Files and Inspecting Data",
      minutes: 30,
      summary:
        "Load a CSV with pure Python and take a first honest look — columns, rows, first records, and the simplest summaries that anchor every question you ask next.",
      kind: "coding",
      objectives: [
        "Read a CSV file with Python's csv module and list its columns, row count and first record",
        "Explain why CSV values arrive as strings and convert them deliberately before computing",
        "Compute max, min and mean over one column with pure Python and sanity-check the results",
        "Diagnose the two classic file errors (wrong name, wrong folder) from their tracebacks",
      ],
      why: "Every analysis that has ever gone wrong went wrong before the first chart: nobody looked at the data. How many rows? What columns? What does one record actually contain? Are the numbers even numbers? A ten-second honest look answers all of it and silently kills a whole family of downstream bugs — the mis-parsed column, the string-sorted maximum, the off-by-one header. This lesson builds that look into muscle memory, in the notebook where it naturally lives.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "All of Module A: cells and outputs (a-01), kernel state (a-02), run order (a-03), markdown narration (a-04). From A1 Python: files, dictionaries, list comprehensions (re-anchored below where used).",
        },
        {
          kind: "heading",
          text: "Meeting the dataset",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Meeting a person, not reading a file",
          text: "You would not ask a stranger to marry you. First you learn their name, roughly how old they are, and one or two concrete facts — then the deeper questions have somewhere to stand. A dataset is the same: name (what are the columns?), age (how many rows?), one fact (show me one record). Only then do you propose an analysis.",
        },
        {
          kind: "text",
          text: "The course's practice dataset is `temps.csv` — one week of daily high and low temperatures for Kyoto, November 2026, one row per day. Small enough to reason about, honest enough to be real work. This is the actual file, exactly as the verifier wrote it to disk:",
        },
        {
          kind: "code",
          title: "The data file — temps.csv, as it sits on disk",
          lang: "text",
          code: `date,high_c,low_c
2026-11-09,21,12
2026-11-10,24,14
2026-11-11,19,11
2026-11-12,17,10
2026-11-13,18,11
2026-11-14,22,13
2026-11-15,25,15`,
          outputNote:
            "The real practice file created by scripts/verify-jupyter-outputs.py. Seven data rows, three columns, one header line — the shape CSV always has.",
          explain: [
            "Line 1 is the **header row**: the column names, comma-separated.",
            "Each later line is one **record** — one day: its date, its high, its low.",
            "CSV = comma-separated values: the universal plain-text table format that every tool on Earth can read and write.",
          ],
        },
        {
          kind: "heading",
          text: "Reading it in: csv.DictReader",
        },
        {
          kind: "text",
          text: "Python's standard library ships a `csv` module — no installation, no imports beyond the language itself. Its `DictReader` turns each row into a **dictionary** mapping column name → value (re-anchored from A1: a dictionary is a lookup of keys to values, like a contact card of labeled fields). Here is the analysis notebook's first cell, run for real:",
        },
        {
          kind: "code",
          title: "Notebook session — explore.ipynb, cell 1: open and look",
          lang: "python",
          code: `import csv

with open('temps.csv', newline='') as f:
    reader = csv.DictReader(f)
    rows = list(reader)

print('columns:', reader.fieldnames)
print('rows:', len(rows))
print('first row:', rows[0])`,
          output: `columns: ['date', 'high_c', 'low_c']
rows: 7
first row: {'date': '2026-11-09', 'high_c': '21', 'low_c': '12'}`,
          outputNote:
            "Real executed session on a live kernel (scripts/verify-jupyter-outputs.py) — the genuine values this exact code produced.",
          explain: [
            "`open('temps.csv', newline='')` — the file sits next to the notebook; `newline=''` is the csv module's standard companion.",
            "`DictReader` reads the header row itself and keys every row by column name.",
            "`reader.fieldnames` — the column names, learned from the header: the dataset's name-tag answers.",
            "`len(rows)` — the row count: seven days. The age question.",
            "`rows[0]` — one whole record: the first concrete fact. Read it carefully — the next heading is about the quotes in it.",
          ],
        },
        {
          kind: "heading",
          text: "The strings trap — the single most important observation",
        },
        {
          kind: "text",
          text: "Look again at that first row: `{'date': '2026-11-09', 'high_c': '21', 'low_c': '12'}`. The high is `'21'` — **in quotes**. A CSV file is plain text; nothing in it knows that `21` is a number. `DictReader` hands every value to you as a **string**. Compute with them unthinkingly and Python will not crash — it will do something worse: it will compare them *as text*. `'9' > '25'` is `True` in string-land, because `'9'` sorts after `'2'`. A silent wrong answer, the most expensive kind. The rule: convert deliberately, the moment you read.",
        },
        {
          kind: "code",
          title: "Notebook session — explore.ipynb, cell 2: convert, then summarize",
          lang: "python",
          code: `highs = [int(r['high_c']) for r in rows]
print('highs:', highs)
print('max high:', max(highs))
print('min high:', min(highs))
print('mean high:', round(sum(highs) / len(highs), 1))`,
          output: `highs: [21, 24, 19, 17, 18, 22, 25]
max high: 25
min high: 17
mean high: 20.9`,
          outputNote: "Real executed session, same live kernel: these are the genuine computed values for the real file above.",
          explain: [
            "`[int(r['high_c']) for r in rows]` — a list comprehension (A1 re-anchor: build a new list by transforming each element of an old one): pull each row's `high_c` string and convert with `int()`.",
            "`max`, `min`, `sum` — pure Python over a list of real integers; no library needed at this size.",
            "The mean is the classic formula from lesson a-05's display math, computed in plain words: sum divided by count, rounded to one decimal.",
            "The sanity check writes itself: highs between 17 and 25 for November in Kyoto — plausible. A high of `951` would have stopped you here.",
          ],
        },
        {
          kind: "heading",
          text: "Answering a real question with the same tools",
        },
        {
          kind: "text",
          text: "Which day was hottest? Which night coldest? `max` and `min` answer both — with their `key=` argument (A1 re-anchor: a function that tells max/min *what to compare on*). One more real cell closes the first honest look:",
        },
        {
          kind: "code",
          title: "Notebook session — explore.ipynb, cell 3: which day, which night",
          lang: "python",
          code: `hottest = max(rows, key=lambda r: int(r['high_c']))
coolest = min(rows, key=lambda r: int(r['low_c']))
print('hottest day:', hottest['date'], 'at', hottest['high_c'], 'C')
print('coolest night:', coolest['date'], 'at', coolest['low_c'], 'C')`,
          output: `hottest day: 2026-11-15 at 25 C
coolest night: 2026-11-12 at 10 C`,
          outputNote: "Real executed session: the genuine answers for the practice dataset.",
          explain: [
            "`lambda r: int(r['high_c'])` — a one-line unnamed function: \"for each row, compare by its high, converted to a number.\"",
            "`max(rows, key=…)` returns the whole winning record, not just its number — then `hottest['date']` names the day.",
            "Three cells, one story: shape → conversion → question. That is the honest first look, complete.",
          ],
        },
        {
          kind: "heading",
          text: "The two classic file errors, met honestly",
        },
        {
          kind: "text",
          text: "Two errors account for most first-week file failures, and both are *information*, not catastrophe. Meet them now, in a safe place, with the genuine tracebacks — a real kernel produced both of these. First, the typo'd or missing file name:",
        },
        {
          kind: "code",
          title: "Notebook session — the missing file, real error",
          lang: "python",
          code: `open('missing.csv')`,
          expectError: "FileNotFoundError: [Errno 2] No such file or directory: 'missing.csv'",
          outputNote:
            "Real executed session on a live kernel (scripts/verify-jupyter-outputs.py): the call raises, and the traceback points at Cell In[1], line 1 → open('missing.csv') → FileNotFoundError: [Errno 2] No such file or directory: 'missing.csv'.",
          explain: [
            "Python names the error type (`FileNotFoundError`), the line, and the exact name it could not find.",
            "The cause is one of two: the name is wrong, or the file is in a different folder than the notebook (remember lesson a-05: paths are notebook-relative).",
            "The fix path: check the spelling, then check the folder beside the notebook in the file browser.",
          ],
        },
        {
          kind: "text",
          text: "The second classic comes later in real work: a `KeyError` when a column name is mistyped (`r['highs']` for `r['high_c']`) — the traceback then names the key Python could not find. Same discipline: read the name in the error, compare it letter by letter with `reader.fieldnames` from cell 1. Errors that name what they wanted are helpers wearing scary costumes.",
        },
        {
          kind: "heading",
          text: "Step by step: your own honest first look",
        },
        {
          kind: "steps",
          title: "The four-question ritual, on any CSV",
          items: [
            "Put the data file next to your notebook (same folder — the a-05 path rule), and open the notebook with a markdown title cell saying what the data is and where it came from.",
            "Cell 1 — the ritual: open with csv.DictReader, print `fieldnames`, `len(rows)`, and `rows[0]`. Read the output; say out loud what the columns mean.",
            "Check the quotes in `rows[0]`: every value is a string. Decide which columns you will need as numbers.",
            "Cell 2 — convert deliberately (a comprehension with int() or float()) and print the converted list once, so the conversion is visible and checkable.",
            "Cell 3 — the simplest summaries for your question: max, min, mean. Sanity-check each against what you know about the world.",
            "Cell 4 — one real question answered with `key=`. Then a markdown cell under it stating the answer in plain words with the actual numbers (the a-04 pattern).",
            "Restart & Run All. The ritual ends the way every notebook session should: clean from cold.",
          ],
        },
      ],
      terms: [
        { term: "CSV", definition: "Comma-separated values: plain-text tabular data — one header line of column names, then one line per record, fields separated by commas. The universal exchange format for tables." },
        { term: "header row", definition: "The first line of a CSV: the column names. DictReader consumes it automatically and uses it to key every record." },
        { term: "DictReader", definition: "The csv module reader that turns each row into a dictionary of column-name → string value, so fields are accessed by name, not position." },
        { term: "fieldnames", definition: "The list of column names a DictReader learned from the header row — the dataset's name-tag, worth printing on every first look." },
        { term: "key= argument", definition: "The parameter of max()/min() naming what to compare on — a function applied to each candidate; the winner itself is returned." },
      ],
      mistakes: [
        {
          mistake: "Computing with CSV values straight out of the reader.",
          why: "Every value arrives as a string; comparisons and sorts then happen in text order ('9' > '25'), producing silent wrong answers.",
          fix: "Convert deliberately at read time — one comprehension with int()/float() per numeric column, printed once so the conversion is visible.",
        },
        {
          mistake: "Opening the data with a path from your home folder.",
          why: "Notebook file access is notebook-relative (lesson a-05's rule); `open('data/temps.csv')` resolves beside the .ipynb, not beside wherever you downloaded from.",
          fix: "Keep data files next to the notebook; check paths in the file browser when FileNotFoundError appears.",
        },
        {
          mistake: "Skipping the first-look ritual and jumping to charts.",
          why: "Wrong row counts, mis-typed column names and surprise strings all surface in the ritual's three prints — or in your final chart, where they are ten times harder to spot.",
          fix: "fieldnames, len, rows[0] — every dataset, every time. Ten seconds now, an afternoon saved later.",
        },
        {
          mistake: "Assuming one bad value means the file is corrupt.",
          why: "A single malformed row (an extra comma, a missing field) raises on that row only; the rest is usually fine.",
          fix: "Read the traceback's row context; open the file at that line and look. Fix or skip deliberately, and note the decision in a markdown cell.",
        },
      ],
      takeaways: [
        "The honest first look is three prints: fieldnames (name), len(rows) (age), rows[0] (one concrete fact) — before any question is asked.",
        "CSV values arrive as strings; convert deliberately with int()/float() the moment you read, or comparisons happen in text order.",
        "Pure Python answers real questions at this scale: comprehensions to convert, max/min/sum to summarize, key= to answer which-one questions.",
        "FileNotFoundError and KeyError name exactly what they wanted — read the name, check spelling, check the notebook-relative path.",
        "Keep the data file beside the notebook; the ritual ends with Restart & Run All clean from cold.",
      ],
      quiz: [
        {
          id: "b-01-q1",
          prompt: "Right after `rows = list(csv.DictReader(open('temps.csv')))` you run `max(r['high_c'] for r in rows)` and get '25'. A teammate warns the result cannot be trusted yet. Why?",
          options: [
            { text: "max() cannot work on generator expressions", correct: false, feedback: "It can — the problem is what is being compared, not the machinery." },
            { text: "CSV values are strings, so the comparison happened in text order — correct here by luck, wrong the day the data contains a 9 versus a 25", correct: true, feedback: "Exactly: '25' vs '17' compared as text happened to work, but '9' > '25' as strings. Convert with int() first — always." },
            { text: "The file must be closed before max() is safe", correct: false, feedback: "Unrelated to correctness of the comparison." },
            { text: "DictReader sorts rows automatically, breaking max()", correct: false, feedback: "DictReader preserves file order; it sorts nothing." },
          ],
          explanation: "The strings trap: unconverted CSV values compare as text. The fix is deliberate conversion at read time — one comprehension, printed once.",
        },
        {
          id: "b-01-q2",
          prompt: "What does `reader.fieldnames` give you, and why print it on every first look?",
          options: [
            { text: "The number of rows — the dataset's size", correct: false, feedback: "Size is len(rows); fieldnames is about identity, not quantity." },
            { text: "The column names learned from the header row — the dataset's identity, and the exact spellings your later code must use", correct: true, feedback: "Right: names AND their exact spellings — the reference for every r['column'] access and for diagnosing KeyError." },
            { text: "The first data row of the file", correct: false, feedback: "That is rows[0] — a different question of the ritual." },
            { text: "The file's path on disk", correct: false, feedback: "Fieldnames carry no location information." },
          ],
          explanation: "fieldnames answers the name question of the first look — and doubles as the spell-check reference for every column access that follows.",
        },
        {
          id: "b-01-q3",
          prompt: "`open('missing.csv')` raises FileNotFoundError. Following this lesson's diagnosis order, what do you check first, and second?",
          options: [
            { text: "Reinstall Python, then restart the kernel", correct: false, feedback: "The error named the file it could not find — the answer is in the error, not the installation." },
            { text: "The spelling of the name in the error versus the file browser; then whether the file sits in a different folder than the notebook", correct: true, feedback: "Exactly: read the name it wanted, verify spelling, then apply the notebook-relative path rule (lesson a-05)." },
            { text: "Whether the CSV has a header row", correct: false, feedback: "The open() call failed before any CSV parsing — the format has not even been read yet." },
            { text: "Whether the kernel needs more memory", correct: false, feedback: "FileNotFoundError is about location and naming, never resources." },
          ],
          explanation: "Tracebacks that name what they wanted are instructions: check the name, then the path. Both live in the file browser beside the notebook.",
        },
      ],
    },

    // ------------------------------------------------------------- b-02
    {
      slug: "b-02",
      title: "Plotting Inline",
      minutes: 30,
      summary:
        "Render charts directly under the cells that make them — matplotlib in the notebook, labeled honestly, saved as files.",
      kind: "coding",
      objectives: [
        "Draw a labeled line chart with matplotlib that renders inline beneath its cell",
        "Explain what the inline backend is and what it changes about how figures appear",
        "Save any figure to a PNG file with savefig and re-display it with Image()",
        "Apply the minimum labeling standard: title, x-label, y-label — before showing anyone",
      ],
      why: "A number says how much; a picture says which way. Trends, spikes, gaps and seasonality hide in tables and jump out of charts — which is why nearly every exploratory session ends up plotting. The notebook's inline plotting makes the chart grow directly under the code that produced it, so seeing and computing stay one act. This lesson covers the mechanics and, just as deliberately, the labeling standard: an unlabeled chart is an unsupported claim.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson b-01 (the temps.csv first look — its cells are this lesson's starting point) and lesson a-05 (displaying images with Image()). From A1 Python: importing modules, calling functions with keyword arguments. No prior matplotlib is assumed — the course teaches it from zero; the full charting discipline is School H's Data Visualization course, which this lesson hands you toward.",
        },
        {
          kind: "heading",
          text: "The Polaroid developing under the camera",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Develop in place",
          text: "Old Polaroid cameras pushed the picture out the front, and it developed *right there*, in your hand, seconds after the shutter — the moment and the picture never separated. Inline plotting is that: the chart develops directly under the cell that took it. In a script, chart code and chart output live in different worlds; in a notebook they stay one continuous page — the code, then the picture it produced.",
        },
        {
          kind: "heading",
          text: "The inline backend",
        },
        {
          kind: "text",
          text: "**matplotlib** is Python's foundational plotting library — the one every other charting tool builds on. In a notebook, it runs in a mode called the **inline backend**: when a cell finishes, any figure it created is automatically rendered into that cell's output area, as a real image/png output, captured into the .ipynb file exactly like printed text. (Older tutorials type `%matplotlib inline` at the top; in current Jupyter this is the default behavior — the line is harmless history.) Here is the analysis continuing from b-01, one real cell at a time:",
        },
        {
          kind: "code",
          title: "Notebook session — plot.ipynb, cell 2: prepare the series",
          lang: "python",
          code: `import csv
import matplotlib.pyplot as plt

with open('temps.csv', newline='') as f:
    rows = list(csv.DictReader(f))
days = [r['date'][8:] for r in rows]      # day-of-month
highs = [int(r['high_c']) for r in rows]
print('ready to plot', len(highs), 'days')`,
          output: `ready to plot 7 days`,
          outputNote: "Real executed session (scripts/verify-jupyter-outputs.py). r['date'][8:] slices the day-of-month out of '2026-11-09' — characters 8 onward: '09'.",
          explain: [
            "`import matplotlib.pyplot as plt` — the conventional alias; the entire plotting world uses `plt`.",
            "`r['date'][8:]` — string slicing (A1 re-anchor: take characters from position 8 to the end): turns full dates into short day labels.",
            "`highs` — the converted numbers from b-01's ritual. Charts need real numbers; strings would plot as categories, wrongly ordered.",
          ],
        },
        {
          kind: "code",
          title: "Notebook session — plot.ipynb, cell 3: the chart, built and saved",
          lang: "python",
          code: `fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(days, highs, marker='o', color='#117488')
ax.set_title('Daily high temperatures, Kyoto, Nov 2026')
ax.set_xlabel('Day of month')
ax.set_ylabel('High (°C)')
fig.savefig('kyoto-highs.png', dpi=100)
print('chart built; saved a copy as kyoto-highs.png')`,
          output: `chart built; saved a copy as kyoto-highs.png
[(image/png output — the picture renders inline in the notebook)]`,
          outputNote:
            "Real executed session. The second line is the course's honest marker for a genuine image/png output — in the notebook, the actual chart appears right here, under this cell (the saved file: kyoto-highs.png, 23,991 bytes, confirmed by ls in the same session).",
          explain: [
            "`fig, ax = plt.subplots(figsize=(6, 3))` — make the page and the panel: a **figure** (the whole canvas) and one **axes** (the plotting panel with its ticks and labels), six by three inches.",
            "`ax.plot(days, highs, marker='o')` — the line chart: x from `days`, y from `highs`, a dot at each day (with only 7 points, markers make values readable).",
            "`set_title / set_xlabel / set_ylabel` — the labeling standard, all three, always. A chart without these is a claim without evidence.",
            "`fig.savefig('kyoto-highs.png', dpi=100)` — the same figure ALSO lands on disk as a file: the shareable, reusable copy.",
            "The print is your audit trail; the image output is the deliverable.",
          ],
        },
        {
          kind: "text",
          text: "What the chart shows (read it like a reader would): the week starts at 21 °C, dips mid-week to a low of 17 on the 12th, then climbs steadily to the warmest day, 25 °C, on the 15th — a cool start, a mid-week dip, a warming finish. That one sentence is the chart's interpretation, and it belongs in a markdown cell directly beneath the chart — the a-04 pattern, applied to pictures.",
        },
        {
          kind: "heading",
          text: "The saved file, re-displayed",
        },
        {
          kind: "text",
          text: "`savefig` wrote a real PNG next to the notebook. Lesson a-05's second door re-displays any such file as output — useful in a later cell, or in a different notebook summarizing several charts:",
        },
        {
          kind: "code",
          title: "Notebook session — plot.ipynb, cell 4: re-display the saved figure",
          lang: "python",
          code: `from IPython.display import Image
Image(filename='kyoto-highs.png')`,
          output: `[(image/png output — the picture renders inline in the notebook)]`,
          outputNote: "Real executed session: the genuine saved file, re-displayed as image/png output. Terminal, same session: ls -la kyoto-highs.png → 23,991 bytes.",
          explain: [
            "The chart is now *both* things at once: captured output in the notebook, and a standalone file on disk.",
            "The file copy is what you attach to a report, embed in a slide, or commit to a repository.",
          ],
        },
        {
          kind: "heading",
          text: "The minimum labeling standard",
        },
        {
          kind: "table",
          title: "Before you show any chart to anyone",
          headers: ["Element", "Provided by", "Answers the reader's question"],
          rows: [
            ["Title", "`ax.set_title(…)`", "What is this a picture of?"],
            ["x-axis label", "`ax.set_xlabel(…)`", "What do left-to-right positions mean?"],
            ["y-axis label", "`ax.set_ylabel(…)`", "What do up-and-down positions measure, in what units?"],
          ],
          caption: "Three lines of code, three questions answered. A chart missing any of the three is unfinished — not a style opinion, a work standard.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Charts in notebooks still follow run order",
          text: "The chart output belongs to the cell that ran — the a-03 discipline unchanged. Edit the chart code, forget to re-run, and the picture under the cell is the *old* chart. The final check is the same: Restart & Run All, then read the page.",
        },
        {
          kind: "heading",
          text: "Step by step: from table to picture",
        },
        {
          kind: "steps",
          title: "Your first inline chart, on your own data",
          items: [
            "Continue your b-01 notebook (or rebuild its cells): the ritual first — fieldnames, len, rows[0] — then the converted numeric column.",
            "New cell: `import matplotlib.pyplot as plt`, and prepare x (labels or positions) and y (numbers) lists. Print both once — the b-01 honesty habit.",
            "Build the figure: `fig, ax = plt.subplots(figsize=(6, 3))`, then `ax.plot(x, y, marker='o')`.",
            "Label all three: title, xlabel, ylabel — write them as full sentences with units. Run the cell; the chart develops underneath.",
            "Read the chart and write its one-sentence interpretation in a markdown cell directly beneath (numbers included — the a-04 pattern).",
            "Save the file: `fig.savefig('my-chart.png', dpi=100)`; confirm with `ls` in a terminal (or the file browser).",
            "Restart & Run All — the last chart on the page must be the one the current code produces.",
          ],
        },
      ],
      terms: [
        { term: "matplotlib", definition: "Python's foundational plotting library; every other Python charting tool builds on or interoperates with it. Conventionally imported as plt." },
        { term: "inline backend", definition: "matplotlib's notebook mode: when a cell finishes, its figures render automatically into that cell's output area as image/png outputs, captured into the .ipynb file." },
        { term: "figure", definition: "The whole canvas of one matplotlib drawing — the object savefig() writes to disk and the notebook renders." },
        { term: "axes", definition: "One plotting panel inside a figure: the lines, points, ticks and labels. Where plot() and set_xlabel() do their work." },
        { term: "savefig", definition: "The figure method that writes the chart to a file (PNG with dpi=100 by default choices in this course) — the shareable copy beside the captured output." },
      ],
      mistakes: [
        {
          mistake: "Plotting the raw string column (`ax.plot(days, r['high_c'])`) because the conversion cell was skipped.",
          why: "Strings become category positions — order and spacing go wrong silently (and matplotlib may warn about categorical data).",
          fix: "The b-01 ritual stands: convert to numbers first, print the converted list, then plot. Chart code is downstream of clean data.",
        },
        {
          mistake: "Showing a chart with no title or axis labels because \"it's obvious from context\".",
          why: "Context lives in your head, not the reader's — and it evaporates in a week. Unlabeled charts cannot support claims.",
          fix: "The three-label standard, every time; write labels with units (\"High (°C)\").",
        },
        {
          mistake: "Editing the chart code and trusting the old picture beneath the cell.",
          why: "The displayed chart is the output of the last run — the a-03 discipline applies to pictures exactly as to numbers.",
          fix: "Re-run after every edit; close with Restart & Run All.",
        },
        {
          mistake: "Creating many figures in a loop without closing them, then wondering why memory climbs.",
          why: "Every figure matplotlib makes stays alive (and in kernel memory) until closed or the kernel restarts — lesson a-02's lesson, wearing chart clothes.",
          fix: "For throwaway loops, call `plt.close(fig)` after saving; for the small number of charts a report needs, one figure per cell is naturally tidy.",
        },
      ],
      takeaways: [
        "The inline backend renders each cell's figures automatically into its output area — code above, picture below, one act.",
        "The chart recipe: subplots for canvas and panel, plot for the line, three labels (title, x, y) before anyone sees it.",
        "savefig writes the same figure to disk — the shareable file; Image() re-displays any saved figure as output.",
        "Charts obey run order like everything else: re-run after edits, and finish with Restart & Run All.",
        "Under every chart, one markdown sentence interpreting it with real numbers — a chart without its reading is half a deliverable.",
      ],
      quiz: [
        {
          id: "b-02-q1",
          prompt: "What does it mean to say matplotlib uses the *inline backend* in a notebook?",
          options: [
            { text: "Charts are drawn as ASCII art inside code cells", correct: false, feedback: "Charts are real rendered images, not text art." },
            { text: "When a cell finishes, its figures automatically render into that cell's output area as image outputs captured in the .ipynb file", correct: true, feedback: "Exactly — code above, picture below, saved with the notebook." },
            { text: "matplotlib code must be written on one line", correct: false, feedback: "Inline refers to where figures appear, not how code is written." },
            { text: "Charts only display while the kernel is busy", correct: false, feedback: "Captured outputs persist in the file; they display any time the notebook is opened." },
          ],
          explanation: "Inline = figures develop under the cell that made them, as captured image outputs — the Polaroid property that makes notebook plotting feel immediate.",
        },
        {
          id: "b-02-q2",
          prompt: "The three-label standard from this lesson is…",
          options: [
            { text: "Figure size, dpi, and marker style", correct: false, feedback: "Those are appearance choices; the standard is about what the reader can understand." },
            { text: "Title, x-axis label, y-axis label — with units", correct: true, feedback: "Correct: what is this, what do horizontal positions mean, what does vertical position measure. Three lines of code, three questions answered." },
            { text: "Legend, gridlines, and a caption", correct: false, feedback: "Good additions later (School H teaches them), but the minimum standard is the three labels." },
            { text: "Data source, author, and date", correct: false, feedback: "Metadata matters for sharing (b-04's checklist) but does not make a chart readable on its own." },
          ],
          explanation: "Title, xlabel, ylabel — the reader's three questions. Everything else is refinement on top of a readable base.",
        },
        {
          id: "b-02-q3",
          prompt: "You run a cell that builds and saves a chart, but edit it afterwards to change the color, without re-running. What does the notebook page show?",
          options: [
            { text: "The new color — cells re-render on save", correct: false, feedback: "Nothing re-renders on save; outputs change only when cells run." },
            { text: "The old chart — the output still belongs to the last run, and only re-running updates it", correct: true, feedback: "Right — a-03's discipline applied to pictures. Re-run the cell, and close sessions with Restart & Run All." },
            { text: "An error about a stale figure", correct: false, feedback: "No error — that silence is exactly the danger." },
            { text: "Both charts, stacked", correct: false, feedback: "One cell holds one output set: the last run's." },
          ],
          explanation: "Chart outputs are outputs: they belong to runs, not to the current code text. Edit without re-run equals stale picture.",
        },
      ],
    },

    // ------------------------------------------------------------- b-03
    {
      slug: "b-03",
      title: "Exporting to HTML and PDF",
      minutes: 25,
      summary:
        "Turn a notebook into a document anyone can open — and meet the PDF story honestly: what works, what it needs, and what to do when it doesn't.",
      kind: "concept",
      objectives: [
        "Export a notebook to a self-contained HTML file with nbconvert and verify the result exists",
        "Explain why PDF export needs LaTeX, recognize its honest failure, and name the practical alternatives",
        "Export a notebook to a plain .py script and say when that is the right destination",
        "Choose the right destination format for a given audience: colleague, manager, or machine",
      ],
      why: "Analysis that stays a .ipynb file reaches only people with the whole Jupyter world installed. The moment a result matters, it has to travel: to a colleague who wants to read it in a browser, a manager who wants a PDF for a plane ride, or a pipeline that wants plain Python. Jupyter ships one tool for all three destinations — nbconvert — and it is a terminal command, which makes this lesson also your first honest look at notebooks-from-the-outside.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons b-01 and b-02 (the explored-and-plotted temps notebook is the artifact we will export) and a-01's memory that a notebook is a JSON file. Terminals were met in lesson a-01's version check; no deeper shell skills are assumed.",
        },
        {
          kind: "heading",
          text: "Sending the lab notebook by mail",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The photocopy and the bound print",
          text: "You cannot mail someone your laboratory. You mail the *record*: a photocopy anyone can read (HTML — opens in any browser, looks exactly like the notebook page), or a bound print for formal reading (PDF — fixed layout, ready for a meeting or a regulator). nbconvert is the copier: it takes the .ipynb and produces the readable artifact.",
        },
        {
          kind: "heading",
          text: "nbconvert: the one command, three destinations",
        },
        {
          kind: "text",
          text: "**nbconvert** is Jupyter's conversion tool, run from the terminal: `jupyter nbconvert --to <format> <notebook.ipynb>`. The work of this lesson is one notebook — the finished `explore.ipynb` from lessons b-01 and b-02 — and three destinations. First, HTML, the universal one. This is a real run:",
        },
        {
          kind: "code",
          title: "Terminal — export explore.ipynb to HTML",
          lang: "bash",
          code: `jupyter nbconvert --to html explore.ipynb`,
          output: `[NbConvertApp] Converting notebook explore.ipynb to html
[NbConvertApp] Writing 283938 bytes to explore.html`,
          outputNote: "Real nbconvert run (nbconvert 7.17.1), captured by scripts/verify-jupyter-outputs.py. 283,938 bytes — the notebook's outputs, including the chart, travel inside the HTML.",
          explain: [
            "`--to html` names the destination format.",
            "nbconvert writes `explore.html` next to the notebook — code cells, outputs, markdown, and the chart, all rendered.",
            "The file is self-contained: send that one file by mail and any browser on Earth shows the analysis exactly as it looked.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — confirm the artifact",
          lang: "bash",
          code: `ls -la explore.html`,
          output: `-rw-rw-r-- 1 z z 283943 Nov 21 05:20 explore.html`,
          outputNote: "Real ls output from the same session. The file is on disk, ready to attach or send.",
          explain: [
            "283,943 bytes on disk — the written artifact, confirmed.",
            "Notebook-relative thinking applies to exports too: by default they land beside the .ipynb.",
          ],
        },
        {
          kind: "heading",
          text: "The PDF story, told honestly",
        },
        {
          kind: "text",
          text: "PDF is the format business expects, and nbconvert does reach it — *through LaTeX*, the typesetting system (met in gentler form in lesson a-05). The notebook is first turned into a LaTeX document, then LaTeX builds the PDF. That second step needs a full LaTeX installation on the machine — a large, separate piece of software. Here is what really happens on a machine without it, and it is worth reading slowly because it is a *healthy* failure:",
        },
        {
          kind: "code",
          title: "Terminal — export to PDF without LaTeX installed: the real failure",
          lang: "bash",
          code: `jupyter nbconvert --to pdf explore.ipynb`,
          output: `[NbConvertApp] Converting notebook explore.ipynb to pdf
[NbConvertApp] Writing 24649 bytes to notebook.tex
[NbConvertApp] Building PDF
OSError: xelatex not found on PATH, if you have not installed xelatex you may need to do so. Find further instructions at https://nbconvert.readthedocs.io/en/latest/install.html#installing-tex.`,
          outputNote:
            "Real nbconvert run on this course's machine (full tracebacks trimmed to the decisive line; the complete session is captured in scripts/verify-jupyter-outputs.py). The error tells the exact truth: the LaTeX step (xelatex) is missing, and where the instructions live.",
          explain: [
            "Step one succeeded: `notebook.tex` — the LaTeX version of the notebook — was written (24,649 bytes of it).",
            "Step two — *Building PDF* — needs the `xelatex` program, which is not installed here, and nbconvert says so plainly, with the fix's address.",
            "This is what honest tooling looks like: name what failed, name what is missing, point at the instructions. Nothing is hidden or approximated.",
          ],
        },
        {
          kind: "text",
          text: "Your three real options, in the order most people take them:",
        },
        {
          kind: "table",
          title: "Getting a PDF, honestly",
          headers: ["Option", "What it takes", "Best for"],
          rows: [
            ["Install LaTeX (the nbconvert route)", "ATeX installation (hundreds of MB), then the same command just works", "Machines that produce PDFs regularly — the setup cost amortizes"],
            ["Browser print-to-PDF", "Open the HTML export, print, choose \"Save as PDF\"", "One-off PDFs — zero setup, excellent fidelity, and what most people actually do"],
            ["Send the HTML itself", "Nothing — you already have it", "Most working situations; browsers are everywhere and links stay clickable"],
          ],
          caption: "There is no option zero: a PDF with silently broken math or missing charts is worse than no PDF. Whichever route you take, open the result and read it before sending.",
        },
        {
          kind: "heading",
          text: "The third destination: plain Python",
        },
        {
          kind: "text",
          text: "Sometimes the right audience is a machine: a scheduled job, a pipeline, or a colleague who wants the logic without the notebook chrome. nbconvert strips the cells back into one plain script:",
        },
        {
          kind: "code",
          title: "Terminal — export explore.ipynb to a plain script",
          lang: "bash",
          code: `jupyter nbconvert --to script explore.ipynb`,
          output: `[NbConvertApp] Converting notebook explore.ipynb to script
[NbConvertApp] Writing 651 bytes to explore.txt`,
          outputNote: "Real nbconvert run. The script lands as explore.txt on this machine (nbconvert's script writer uses .txt); rename to explore.py and it is a runnable Python file.",
          explain: [
            "Code cells concatenate top to bottom — exactly the linear order lesson a-03 enforced. A notebook that fails Run All converts to a script that fails the same way.",
            "Markdown narration becomes comments (lines beginning #), so the story survives the translation.",
            "Outputs, of course, are gone: scripts compute when *run*, which is the point.",
          ],
        },
        {
          kind: "heading",
          text: "The headless cousin: executing without opening",
        },
        {
          kind: "text",
          text: "One more nbconvert trick earns its place in your working set, because it is the a-03 honesty test made automatic: `--execute` runs a notebook's cells top to bottom in a fresh kernel, with no editor and no human — writing the executed results back into the file. Teams run exactly this on pull requests to prove a notebook still reproduces:",
        },
        {
          kind: "code",
          title: "Terminal — the reproducibility test, automated",
          lang: "bash",
          code: `jupyter nbconvert --to notebook --execute --inplace plot.ipynb`,
          output: `[NbConvertApp] Converting notebook plot.ipynb to notebook
[NbConvertApp] Writing 68335 bytes to plot.ipynb`,
          outputNote:
            "Real run: plot.ipynb was executed headless, cell by cell, top to bottom, and rewritten with the fresh outputs (68,335 bytes — chart included).",
          explain: [
            "`--execute` runs the notebook; `--inplace` writes results back into the same file.",
            "If any cell fails, nbconvert stops and reports — the notebook that cannot run clean, cannot hide.",
            "This is Restart & Run All from the command line: the same discipline, enforced by machinery.",
          ],
        },
        {
          kind: "heading",
          text: "Choosing the destination",
        },
        {
          kind: "table",
          title: "Audience → format",
          headers: ["The reader is…", "Send them…", "Because"],
          rows: [
            ["A colleague who wants to read and maybe re-run", "The .ipynb itself (plus its data files)", "Full fidelity: they can read, run, and build on it"],
            ["A manager or client who wants to *read*", "The HTML export", "Opens anywhere, looks exactly like the notebook, carries outputs and charts"],
            ["A formal setting that demands fixed layout", "PDF (via LaTeX or browser print)", "Immutable, printable, attachable — after you have opened and checked it"],
            ["A pipeline or scheduler", "The script export, or --execute", "Machines want code and exit codes, not pages"],
          ],
          caption: "One notebook, many destinations — choose by asking who is on the other end, not by habit.",
        },
        {
          kind: "heading",
          text: "Step by step: ship one notebook three ways",
        },
        {
          kind: "steps",
          title: "Your b-01/b-02 notebook, exported",
          items: [
            "Open a terminal in the notebook's folder (JupyterLab's own terminal works: File ▸ New ▸ Terminal).",
            "Run `jupyter nbconvert --to html <your-notebook>.ipynb`; confirm the HTML appears beside it.",
            "Open the HTML in a normal browser tab. Read it as a stranger would: does every chart show? Every table? Every formula? Anything missing means the notebook's saved outputs were stale — fix at the source (Run All), not in the export.",
            "Try the PDF route: `jupyter nbconvert --to pdf <notebook>.ipynb`. If LaTeX is missing, read the error's honest message, then use the browser print-to-PDF route on the HTML.",
            "Export the script: `--to script`; open the result and see your linear notebook as one plain Python file.",
            "Run the headless test on the notebook: `--to notebook --execute --inplace`. The file that comes back has proven it reproduces.",
            "Send the HTML to one real person and ask the only question that matters: could they follow the analysis without you in the room?",
          ],
        },
      ],
      terms: [
        { term: "nbconvert", definition: "Jupyter's conversion tool (a terminal command): turns .ipynb notebooks into HTML, PDF, scripts and more — and, with --execute, runs them headless." },
        { term: "exporter", definition: "The --to destination of a conversion: html, pdf, script, notebook — each a template-driven writer for one format." },
        { term: "LaTeX (the system)", definition: "The professional typesetting system. nbconvert's PDF route builds a .tex document and needs a LaTeX installation (xelatex) to render it — a large, separate install." },
        { term: "headless execution", definition: "Running a notebook's cells without any editor or human — nbconvert --execute in a fresh kernel; the automated form of Restart & Run All." },
        { term: "self-contained HTML", definition: "An export carrying everything (outputs, images, styling) in one file: anyone's browser shows the analysis exactly, with no Jupyter installed." },
      ],
      mistakes: [
        {
          mistake: "Sending the .ipynb to a non-technical reader because \"it has everything in it\".",
          why: "It has everything — behind software they do not have. Double-clicking a .ipynb on most machines opens a text editor full of JSON.",
          fix: "Send the HTML export to readers; reserve the .ipynb for people who will re-run or extend the work.",
        },
        {
          mistake: "Treating a PDF failure as a broken notebook.",
          why: "The notebook is fine; the missing piece is LaTeX on the converting machine — and the error says exactly that.",
          fix: "Read the OSError: install LaTeX for the nbconvert route, or print-to-PDF from the HTML export for one-offs.",
        },
        {
          mistake: "Exporting a notebook whose saved outputs were stale (edited, never re-run).",
          why: "Exports faithfully ship whatever outputs are in the file — including yesterday's wrong numbers and old charts.",
          fix: "Run All (or nbconvert --execute) *before* exporting; the export is a photograph of the file, so fix the file first.",
        },
        {
          mistake: "Exporting a notebook that needs files, and not sending them.",
          why: "The HTML shows saved outputs fine — but a colleague who tries to re-run the .ipynb hits FileNotFoundError on temps.csv (lesson b-01's classic).",
          fix: "Ship the folder: notebook plus data files (and a README line saying so) — or the self-contained HTML for pure readers.",
        },
      ],
      takeaways: [
        "nbconvert is the copier: one command, --to html / pdf / script / notebook, run from a terminal in the notebook's folder.",
        "HTML is the universal destination — self-contained, opens anywhere, carries outputs and charts exactly.",
        "PDF needs LaTeX on the machine; without it nbconvert fails honestly (xelatex not found) — install it, or print-to-PDF from the HTML.",
        "Script export gives plain Python for machines; --execute gives headless Run All — the automated reproducibility test.",
        "Fix the file before you export: exports are photographs of saved outputs, so stale notebooks ship stale results.",
      ],
      quiz: [
        {
          id: "b-03-q1",
          prompt: "`jupyter nbconvert --to pdf analysis.ipynb` fails with \"OSError: xelatex not found on PATH\". What is actually missing?",
          options: [
            { text: "The analysis.ipynb file itself", correct: false, feedback: "The command found and read the notebook — it even wrote the .tex before failing." },
            { text: "A LaTeX installation on the converting machine — the tool that renders the .tex into PDF", correct: true, feedback: "Right: nbconvert's PDF route needs LaTeX (xelatex) present; the error names it and where to read about installing it." },
            { text: "The pdf Python package in the kernel", correct: false, feedback: "PDF conversion happens outside the kernel, in nbconvert's own pipeline." },
            { text: "A plot in the notebook — PDFs require charts", correct: false, feedback: "Notebooks with or without charts convert the same way; the missing piece is system software." },
          ],
          explanation: "The PDF route is notebook → LaTeX document → PDF, and the second arrow needs LaTeX installed. The honest error says precisely that.",
        },
        {
          id: "b-03-q2",
          prompt: "A manager wants to read your analysis on a plane. You have the notebook and its data. What do you send?",
          options: [
            { text: "The .ipynb file", correct: false, feedback: "They would need Jupyter installed — and the data files beside it — to see anything readable." },
            { text: "The HTML export", correct: true, feedback: "Correct: one self-contained file, opens in any browser, outputs and charts included, nothing to install." },
            { text: "The script export", correct: false, feedback: "A plain .py is for machines and Python readers, not for reading on a plane." },
            { text: "A screenshot of the notebook", correct: false, feedback: "The HTML export *is* the whole notebook as a document — a screenshot is its poorest shadow." },
          ],
          explanation: "Match destination to audience: readers get HTML; re-runners get the .ipynb plus data; machines get scripts.",
        },
        {
          id: "b-03-q3",
          prompt: "What does `jupyter nbconvert --to notebook --execute --inplace report.ipynb` do?",
          options: [
            { text: "Converts the notebook to HTML and opens it", correct: false, feedback: "--to notebook keeps it a notebook; nothing opens — this is a headless operation." },
            { text: "Runs the notebook's cells top to bottom in a fresh kernel and writes the executed results back into the same file", correct: true, feedback: "Exactly — Run All without the editor: the automated reproducibility test, failing loudly if any cell fails." },
            { text: "Executes only the changed cells", correct: false, feedback: "It is a full top-to-bottom run; nbconvert does not diff." },
            { text: "Sends the notebook to a Jupyter server", correct: false, feedback: "No network involved — everything happens on this machine." },
          ],
          explanation: "--execute is Restart & Run All from the command line, writing fresh outputs in place: how teams verify that notebooks still reproduce.",
        },
      ],
    },

    // ------------------------------------------------------------- b-04
    {
      slug: "b-04",
      title: "Best Practices Checklist",
      minutes: 30,
      summary:
        "Apply the checklist that separates reproducible notebooks from nightmares — eight rules, each with its reason, and one final walkthrough that uses them all.",
      kind: "concept",
      objectives: [
        "State the eight-rule reproducibility checklist and the reason each rule exists",
        "Diagnose a failing notebook by running the checklist in severity order",
        "Clear outputs deliberately before committing, and say why teams do",
        "Map every lesson of this course to the working habit it produced",
      ],
      why: "Every rule in this checklist exists because someone, somewhere, lost real time violating it: the number that could not be reproduced before a client meeting; the repository polluted by a 40 MB notebook; the analysis a teammate could not run because the data lived on one laptop. The checklist is short, mechanical, and reason-backed — you can apply it in two minutes at the end of any session, and it converts everything this course taught into one repeatable closing ritual.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "The whole course: cells and counters (a-01), kernels (a-02), run order (a-03), narration (a-04), rich outputs (a-05), the honest first look (b-01), inline charts (b-02), and exports (b-03). This lesson assembles them.",
        },
        {
          kind: "heading",
          text: "The checklist, with its reasons",
        },
        {
          kind: "text",
          text: "A checklist without reasons is compliance theater; with reasons, it becomes judgment you can carry to new situations. Here are the eight rules of a reproducible notebook, each with the lesson that earned it and the failure it prevents:",
        },
        {
          kind: "table",
          title: "The reproducibility checklist",
          headers: ["#", "The rule", "Why it exists (the failure it prevents)"],
          rows: [
            ["1", "Linear order: the notebook runs top to bottom on a fresh kernel", "Order-dependent notebooks produce different numbers for every person who runs them (a-03)"],
            ["2", "Restart & Run All is the last thing you do before trusting, sharing, or saving", "Without it, saved outputs may belong to a drifted session — a photograph of a run that never happened linearly (a-03)"],
            ["3", "No accumulating mutations in the linear path — re-assign, don't append", "append-style cells change the world every run; totals drift upward on every full pass (a-03)"],
            ["4", "Narration between the code: question above, interpretation under", "Unnarrated notebooks cannot defend their logic — to a team, or to you in six months (a-04)"],
            ["5", "The honest first look before analysis: fieldnames, rows, one record", "Wrong columns, string-numbers and surprises surface in ten seconds — or in your final chart, expensively (b-01)"],
            ["6", "Every chart carries title, axis labels with units — and a one-sentence reading beneath it", "Unlabeled, uninterpreted charts are claims without evidence (b-02)"],
            ["7", "Data files sit beside the notebook; no absolute paths anywhere", "Absolute paths work on one machine; the notebook fails everywhere else (b-01, a-05)"],
            ["8", "Before committing to a repository: clear outputs (or commit the executed file deliberately), and never commit secrets or huge files", "Output-polluted diffs make review impossible; secrets in history stay in history (a-01, b-03)"],
          ],
          caption: "Eight rules, two minutes. Rules 1–3 make the numbers true; 4–6 make them understood; 7–8 make the file a good citizen.",
        },
        {
          kind: "heading",
          text: "Rule 8's command, for real",
        },
        {
          kind: "text",
          text: "Clearing outputs — emptying every cell's captured output while keeping the code — is one nbconvert move. Here it is on the course's own notebook, genuinely run:",
        },
        {
          kind: "code",
          title: "Terminal — clear all outputs, in place",
          lang: "bash",
          code: `jupyter nbconvert --clear-output --inplace notes.ipynb`,
          output: `[NbConvertApp] Converting notebook notes.ipynb to notebook
[NbConvertApp] Writing 672 bytes to notes.ipynb`,
          outputNote:
            "Real run (nbconvert 7.17.1): notes.ipynb shrank to 672 bytes — all captured outputs removed, code and markdown intact.",
          explain: [
            "The notebook keeps every cell and all its code; only the outputs (and counters) are emptied.",
            "672 bytes from a notebook that carried rendered content — outputs are the bulk of .ipynb size.",
            "Teams often clear outputs before committing, then let CI re-run the notebook headless (b-03's --execute) to prove it still works.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The two-minute closing ritual",
          text: "Fix the notebook, then: (1) Restart & Run All; (2) read the page top to bottom — every output fresh, every chart labeled, every section narrated; (3) clear outputs if the destination is a repository (or leave the executed file if reviewers need to see results); (4) check the folder: notebook + data files, sensible names, nothing secret, nothing huge. Done — the notebook can leave the building.",
        },
        {
          kind: "heading",
          text: "Walkthrough: the checklist against a failing notebook",
        },
        {
          kind: "text",
          text: "You inherit `quarterly.ipynb` — \"the numbers look wrong\". Run the checklist in severity order (things that make numbers wrong outrank things that make them unclear):",
        },
        {
          kind: "steps",
          title: "Two minutes, severity order",
          items: [
            "Rule 1 first — Restart & Run All. Watch it fail at cell 12: NameError 'df'. Wrong numbers outrank everything; a file that cannot run linearly cannot be trusted at all (a-02/a-03).",
            "Fix linearly: cell 12 needs a definition that sits *below* it on the page. Move the definition up; run all again.",
            "Rule 3 — scan for accumulators. Find `results.append(q4)` mid-path: every full run grows the results. Replace with a full re-assignment stating its starting point.",
            "Run all again; the numbers stabilize. Now rule 2 holds: the page you are reading is one true session.",
            "Rules 4–6 — read as a stranger: two sections with no narration (add question-above, interpretation-under), one chart missing its y-axis label (\"Revenue (¥M)\").",
            "Rule 7 — find `/Users/oldmate/data/q3.csv`: an absolute path to someone else's machine. Move the data beside the notebook, fix the path to 'q3.csv'.",
            "Rule 8 — no secrets in the folder, sizes sane; destination is a repo, so clear outputs, commit code + data. The notebook now passes all eight rules — and \"the numbers look wrong\" has a specific, fixed cause instead of a mystery.",
          ],
        },
        {
          kind: "heading",
          text: "The course in one table",
        },
        {
          kind: "text",
          text: "The registry promises this course three goals: run and organize code in notebook cells with a live kernel; document analysis with markdown, math and rich output; keep notebooks reproducible and shareable. Here is every lesson mapped to the goal it serves:",
        },
        {
          kind: "table",
          title: "Course outline — every lesson, both goals",
          headers: ["Lesson", "What it taught", "Course goal served"],
          rows: [
            ["a-01 Code Cells and Output", "Cells, execution counts, Out vs print, the .ipynb file", "Run and organize code with a live kernel"],
            ["a-02 The Kernel Lifecycle", "Kernel as process, state, restart, interrupt, shutdown", "Run and organize code with a live kernel"],
            ["a-03 Run Order Discipline", "Hidden state, counters as evidence, Restart & Run All", "Run and organize code; keep notebooks reproducible"],
            ["a-04 Markdown Cells", "Headings, lists, links, the narration pattern", "Document analysis with markdown"],
            ["a-05 Images, Tables, and Math", "Two image doors, markdown tables, LaTeX/MathJax, display()", "Document with rich output"],
            ["b-01 Reading Files and Inspecting Data", "csv.DictReader, the strings trap, the first-look ritual, file errors", "Run real data work in cells"],
            ["b-02 Plotting Inline", "Inline backend, the chart recipe, the three-label standard, savefig", "Document with rich output; reproducible charts"],
            ["b-03 Exporting to HTML and PDF", "nbconvert's destinations, the honest LaTeX story, --execute", "Keep notebooks shareable"],
            ["b-04 Best Practices Checklist", "The eight rules, the closing ritual, the severity-ordered walkthrough", "Keep notebooks reproducible and shareable"],
          ],
          caption: "Nine lessons, three promises, one closing ritual — the whole course in a single view.",
        },
        {
          kind: "heading",
          text: "Where you go next",
        },
        {
          kind: "text",
          text: "This course made the notebook your workplace. The Academy's Python courses (A1) taught the language; **Programming Fundamentals (A5)**, the next subject in School A, teaches what is happening underneath — memory, references, algorithm cost, and clean design; **Data Visualization** (School H) turns lesson b-02's single line chart into the full discipline of honest charts. Wherever you go next, the notebook is now yours: cells with counters, a kernel you manage, and a closing ritual that means your numbers survive contact with other people.",
        },
      ],
      terms: [
        { term: "reproducibility checklist", definition: "The eight-rule closing ritual: linear order, run-all verification, safe re-runs, narration, first look, labeled charts, portable paths, clean commits." },
        { term: "clear outputs", definition: "Emptying every cell's captured outputs (and counters) while keeping code — nbconvert --clear-output --inplace; standard before committing to a repository." },
        { term: "severity order", definition: "The checklist's application order: failures that make numbers wrong (run order, mutations) before failures that make them unclear (narration, labels)." },
        { term: "closing ritual", definition: "The two-minute sequence ending a trustworthy session: Restart & Run All, read the page, clear outputs if repo-bound, check the folder." },
      ],
      mistakes: [
        {
          mistake: "Applying the checklist as an after-thought document, not as the closing ritual.",
          why: "A checklist consulted only when things break is a post-mortem; the value is the cheap two minutes at session end, when everything is still loaded in your head.",
          fix: "Bind the ritual to a trigger: before sharing, before committing, before closing — the same way you save.",
        },
        {
          mistake: "Fixing unclear narration before fixing a notebook that fails Run All.",
          why: "Polish on top of broken is wasted: if the numbers are not even reproducible, their interpretation is fiction.",
          fix: "Severity order: rules 1–3 (truth) before 4–6 (clarity) before 7–8 (citizenship).",
        },
        {
          mistake: "Committing .ipynb files with outputs to a repository \"so reviewers see results\".",
          why: "Output-laden notebooks make enormous, noisy diffs — reviewers see re-rendered base64 charts instead of your actual change.",
          fix: "Clear outputs before committing (rule 8), and let CI re-run headless if results must be proven — or attach the executed HTML elsewhere for readers.",
        },
        {
          mistake: "Treating the checklist as complete and final.",
          why: "Teams add rules for their own contexts: data-download cells, environment pinning, output privacy. The eight are the universal base, not the ceiling.",
          fix: "Adopt the eight as-is, then extend deliberately when your context proves a ninth rule necessary.",
        },
      ],
      takeaways: [
        "Eight rules in two minutes: linear order, run-all verified, safe re-runs, narration, first look, labeled charts, portable paths, clean commits.",
        "Severity order is the diagnostic: make numbers true (1–3) before making them understood (4–6) before making the file a citizen (7–8).",
        "Clear outputs before committing: nbconvert --clear-output --inplace keeps code, drops captured outputs, shrinks the file, cleans the diffs.",
        "The closing ritual — run all, read the page, clear if repo-bound, check the folder — converts the whole course into one repeatable habit.",
        "The checklist is a base, not a ceiling: extend it when your own context proves a rule missing.",
      ],
      quiz: [
        {
          id: "b-04-q1",
          prompt: "You inherit a notebook that fails Restart & Run All and also has unlabeled charts. Following this lesson's severity order, what do you fix first?",
          options: [
            { text: "The chart labels — visual clarity first", correct: false, feedback: "Labels make a chart readable; they do not make its numbers true. Truth outranks clarity." },
            { text: "The Run All failure — a notebook that cannot run linearly cannot be trusted at all, so no other fix matters yet", correct: true, feedback: "Correct: severity order puts reproducibility (rules 1–3) before clarity (4–6). Fix the linear run, stabilize the numbers, then polish." },
            { text: "Neither — send it back to the author", correct: false, feedback: "The checklist is a repair manual; inheritance is the normal condition of notebooks." },
            { text: "Both at once, in one pass", correct: false, feedback: "One pass mixes truth-fixes with clarity-fixes; if numbers change during repair, the polish may be redone." },
          ],
          explanation: "Severity order: failures that make numbers wrong (run order, mutations) outrank failures that make them unclear. Truth first, then clarity, then citizenship.",
        },
        {
          id: "b-04-q2",
          prompt: "Why do teams clear outputs from notebooks before committing them to a repository?",
          options: [
            { text: "Outputs are regenerated automatically on every push", correct: false, feedback: "Nothing regenerates them; a committed output stays until someone runs the cell." },
            { text: "Captured outputs bloat the file and bury the real change in re-rendered output diffs — code diffs review cleanly", correct: true, feedback: "Exactly: review sees your logic change, not thousands of re-encoded chart bytes. CI can re-run headless to prove the notebook still works." },
            { text: "Outputs contain secrets", correct: false, feedback: "Secrets live in code and data; outputs merely echo them. Rule 8 bans committing secrets at all." },
            { text: "Git cannot store JSON files with outputs", correct: false, feedback: "Git stores them fine — the issue is noise and size, not capability." },
          ],
          explanation: "Clear outputs = clean diffs + smaller files + deliberate review; --execute in CI restores proof of life when needed.",
        },
        {
          id: "b-04-q3",
          prompt: "Which cell is the *bomb* under a clean Run All — and which rule names it?",
          options: [
            { text: "`counts = sorted(counts)` — rule 4 (narration)", correct: false, feedback: "A re-assignment is safe to re-run (rule 3 compliant); rule 4 is about markdown, not code." },
            { text: "`data = data + extra` — rule 1 (linear order)", correct: false, feedback: "Re-assignment from a stated base is idempotent — safe. It honors the rules rather than breaking them." },
            { text: "`totals.append(q4)` mid-notebook — rule 3 (no accumulating mutations in the linear path)", correct: true, feedback: "Right: every full run grows the totals again. Rule 3 says re-assign from a stated starting point, so once equals twice." },
            { text: "`Image(filename='chart.png')` — rule 7 (paths)", correct: false, feedback: "A relative filename is exactly what rule 7 wants; nothing accumulates here." },
          ],
          explanation: "Accumulators are the classic Run All bomb: silent, compounding, invisible until numbers drift. Rule 3 exists for them.",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "b-b1",
      tier: "beginner",
      title: "The ritual, recited",
      prompt:
        "You are handed `sales.csv` — a file you have never seen. State the three prints of the honest first look, what question each answers, and the one check you make on the printed record before writing any further code.",
      hint: "Lesson b-01 names them the name, the age, and one concrete fact — and the quotes in the fact are the tell.",
      solution: `The three prints (cell 1, immediately after reading with
DictReader):

  print(reader.fieldnames)  → the NAME question: what are the
                              columns, exactly as spelled?
  print(len(rows))          → the AGE question: how much data is
                              there?
  print(rows[0])            → ONE CONCRETE FACT: a whole record.

The check before continuing: the QUOTES. Every value prints as a
string ('41200', not 41200) — so before computing, decide which
columns must be converted with int()/float(), and convert
deliberately in a visible comprehension.`,
      concepts: ["first look", "fieldnames", "strings trap"],
    },
    {
      id: "b-b2",
      tier: "beginner",
      title: "Label the chart",
      prompt:
        "A chart shows a line rising left to right. Its only text is a small caption reading \"it went up\". List the three elements missing, the exact matplotlib calls that add them, and one sentence of interpretation that belongs beneath the chart.",
      hint: "The three-label standard is title, xlabel, ylabel — with units. And the a-04 pattern does not stop being true because the output is a picture.",
      solution: `Missing (the three-label standard, lesson b-02):
  1. Title       → ax.set_title('Monthly revenue, 2026')
  2. X-axis label → ax.set_xlabel('Month')
  3. Y-axis label → ax.set_ylabel('Revenue (¥M)')   ← units!

All three carry units where units exist. Beneath the chart, one
markdown sentence interpreting it with real numbers, e.g.:
  \"Revenue climbed every quarter, from ¥1.2M in January to ¥3.4M in
  December — growth concentrated in the second half.\"
A chart shows which way; the sentence says how much and so what.`,
      concepts: ["three-label standard", "interpretation", "units"],
    },
    {
      id: "b-b3",
      tier: "beginner",
      title: "Pick the destination",
      prompt:
        "For each recipient, name the right artifact and why: (a) a data scientist colleague who will extend your work; (b) a director who will read it on a train; (c) a nightly job scheduler; (d) a regulator who demands fixed-layout documents.",
      hint: "Lesson b-03's table: re-runners get the notebook plus data; readers get HTML; machines get scripts or --execute; formal settings get PDF — with the LaTeX story understood.",
      solution: `(a) The .ipynb itself + its data files (and a README line
    naming them). Full fidelity: they can read, run, and build on
    it. (Rule 7: relative paths, so it runs anywhere.)
(b) The HTML export: one self-contained file, any browser, charts
    and outputs included, nothing to install.
(c) The script export for pure logic — or better, keep the
    notebook and let the scheduler run
    'jupyter nbconvert --to notebook --execute --inplace' nightly:
    the executed file doubles as the morning's evidence.
(d) PDF — via LaTeX if the machine has it (install once if PDFs
    are regular), else browser print-to-PDF from the HTML. Open and
    read the PDF before it leaves: fixed layout fixes your mistakes
    too.`,
      concepts: ["export formats", "audience", "nbconvert"],
    },
    // ----- intermediate (application) -----
    {
      id: "b-i1",
      tier: "intermediate",
      title: "Debug the reader",
      prompt:
        "A notebook's first cell is `rows = list(csv.DictReader(open('readings.csv')))` and it fails with FileNotFoundError. Three hypotheses: (1) the file name is misspelled; (2) the file exists but sits in the folder above the notebook; (3) the file was never downloaded. Describe how you would confirm or kill each hypothesis in under a minute, using only the file browser and the error text.",
      hint: "The error names the exact string it tried to open. The file browser shows what actually sits beside the notebook — and one folder up.",
      solution: `The error text contains the exact name attempted:
'No such file or directory: 'readings.csv''.

(1) Misspelled name: open the file browser at the notebook's
    folder and compare, letter by letter, the actual file name with
    the string in the error ('Reading.csv'? 'readings .csv'?).
    Browsers famously hide extensions — enable showing them.

(2) Wrong folder: look one level up in the browser tree. If the
    CSV sits in the parent folder, either move it beside the
    notebook (preferred — rule 7) or point the path at
    '../readings.csv' deliberately.

(3) Never downloaded: the browser shows the folder's truth — if
    no CSV of any spelling exists anywhere near, the fix is
    upstream: fetch the data, then re-run.

One minute, no guessing: the error names what it wanted; the
browser shows what exists; the difference is the diagnosis.`,
      concepts: ["FileNotFoundError", "notebook-relative paths", "diagnosis"],
    },
    {
      id: "b-i2",
      tier: "intermediate",
      title: "Which day breached the threshold?",
      prompt:
        "Using the course's real temps.csv data (embedded below as a Python list, so this runs in the browser), write a cell that prints each day whose high met or exceeded 22 °C, in the form `YYYY-MM-DD: high N`. Your output must match exactly, in date order — use the Check button to prove it.\n\n`data = [['2026-11-09', 21], ['2026-11-10', 24], ['2026-11-11', 19], ['2026-11-12', 17], ['2026-11-13', 18], ['2026-11-14', 22], ['2026-11-15', 25]]`",
      hint: "A loop over the records, one comparison, one formatted print per match. The format string: date, colon, the word high, a space, the number.",
      starter: `data = [['2026-11-09', 21], ['2026-11-10', 24], ['2026-11-11', 19], ['2026-11-12', 17], ['2026-11-13', 18], ['2026-11-14', 22], ['2026-11-15', 25]]

for date, high in data:
    # print matching days in the form YYYY-MM-DD: high N
    pass
`,
      solution: `data = [['2026-11-09', 21], ['2026-11-10', 24], ['2026-11-11', 19], ['2026-11-12', 17], ['2026-11-13', 18], ['2026-11-14', 22], ['2026-11-15', 25]]

for date, high in data:
    if high >= 22:
        print(f'{date}: high {high}')`,
      expectedOutput: `2026-11-10: high 24
2026-11-14: high 22
2026-11-15: high 25`,
      concepts: ["filtering", "f-strings", "comparison"],
    },
    {
      id: "b-i3",
      tier: "intermediate",
      title: "The export that lied",
      prompt:
        "You exported a notebook to HTML and sent it. A reader replies: \"the chart shows last month's numbers.\" You never re-ran the chart cell after editing the data file. Explain exactly what the reader saw, why the HTML faithfully shipped a wrong chart, and the two-step repair — including where the blame actually lies.",
      hint: "Exports are photographs of the file's saved outputs (b-03). Saved outputs belong to the last run, not the current code (a-01, a-03).",
      solution: `What the reader saw: the HTML contains the chart captured the
LAST time the chart cell ran — before the data edit. The export
did its job perfectly: it ships the file's saved outputs, and the
saved output was stale.

Why: editing the data file changes nothing in the notebook until
cells re-run. The chart code read the new data only if executed
again — it never was. (a-03's discipline: what you see is only
true after you run it.)

Repair:
  1. Open the notebook, Restart & Run All — the chart cell now
     rebuilds from the new data; verify the page.
  2. Re-export the HTML, re-open it in a browser, and confirm the
     chart before sending. (The same check the reader did for you.)

The blame lies at the source, not the copier: fix files before
exporting, because exports are photographs, not computations.`,
      concepts: ["stale outputs", "export discipline", "Run All"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "b-a1",
      tier: "advanced",
      title: "Design the notebook from scratch",
      prompt:
        "Design (on paper, no code) the notebook you would build for this task — cell by cell: \"The city bike-share team wants to know whether October's ridership recovered to last October's level, and why.\" Specify for each cell: type (markdown/code), its content in one line, and which checklist rule it honors. Your design must pass all eight rules before the first cell is ever typed.",
      hint: "Work backwards from the deliverable: a chart with a reading under it, fed by two datasets (this October, last October), opened by an honest first look. The eight rules are the frame: linear, narrated, labeled, portable, clean.",
      solution: `Cell 1  [markdown] Title + data sources (two CSVs, named) —
        rule 4 (narration) and rule 7 (portable paths stated).
Cell 2  [code]     Read both CSVs; print fieldnames, len, rows[0]
        for each — rule 5 (the first look, twice).
Cell 3  [markdown] Question: did October recover? Approach:
        compare daily ridership, this year vs last — rule 4.
Cell 4  [code]     Convert counts to ints (comprehensions);
        print the converted heads — the strings trap, visibly.
Cell 5  [code]     Summaries: monthly totals both years, and the
        percent difference — the question's first answer.
Cell 6  [markdown] Interpretation of the totals with real numbers.
Cell 7  [code]     One chart: both Octobers, two lines, full
        labels + units — rule 6.
Cell 8  [markdown] The chart's one-sentence reading (which days
        differ, and the rain-week hypothesis if visible).
Cell 9  [code]     OPTIONAL drill-down only if cells 1-8 ran
        clean: e.g. weekday vs weekend splits. Never before.
Rule 1/2/3 hold by construction: linear, re-assigning, and the
session ends with Restart & Run All; rule 8 by the closing ritual
(clear outputs before the repo; no raw personal-trip data).`,
      concepts: ["notebook design", "checklist", "narration-first"],
    },
    {
      id: "b-a2",
      tier: "advanced",
      title: "The policy letter",
      prompt:
        "Your team lead asks for a one-page notebook policy for the whole team — the rules every shared notebook must pass. Write it: at most eight rules, each one line, ordered by severity, each with its one-clause reason. It must cover reproducibility, narration, charts, file hygiene, and exports — and it must be checkable in two minutes by anyone.",
      hint: "You are compressing b-04's checklist into team law. Every rule needs: an action, a reason, and a two-minute check. If a rule cannot be checked quickly, it is a wish, not a rule.",
      solution: `NOTEBOOK POLICY — every shared notebook passes all eight, in
this order. Two minutes, by anyone:

1. It runs top to bottom on a fresh kernel — because files that
   need a secret order produce different numbers per person.
   (Check: Restart & Run All, zero errors.)
2. No cell changes the world twice — re-assign, never append —
   because accumulators drift every full run. (Check: scan for
   .append( on shared data in the linear path.)
3. Every output on the page comes from one linear session —
   because stale outputs lie. (Check: counters read 1..n in page
   order after the final Run All.)
4. Narration carries the story: question above code, reading
   under output — because unnarrated work cannot be reviewed.
   (Check: every code cell has markdown above or below.)
5. Data gets the first look before any question is asked —
   because surprises are cheapest at cell one. (Check:
   fieldnames/len/rows[0] prints exist and were read.)
6. Charts carry title, axis labels with units, and a one-sentence
   reading — because unlabeled charts are claims without
   evidence. (Check: three labels present per chart.)
7. Paths are relative; data files sit beside the notebook —
   because absolute paths work on one machine only. (Check: no
   /Users/ or C:\\\\ anywhere.)
8. Repo copies are code-clean: outputs cleared, no secrets, no
   giant files — because diffs review logic, not base64.
   (Check: nbconvert --clear-output --inplace before commit.)

Anything failing 1-3 is wrong; 4-6, unclear; 7-8, unneighborly.
Fix in that order.`,
      concepts: ["policy", "checklist", "severity order", "team standards"],
    },
  ],
  assessment: [
    {
      id: "b-as-1",
      prompt: "Right after reading a CSV with csv.DictReader, which three prints make up the honest first look?",
      options: [
        { text: "A chart, a correlation, and a summary table", correct: false, feedback: "All of those come AFTER the look — they are questions, and the look comes before questions." },
        { text: "reader.fieldnames, len(rows), and rows[0]", correct: true, feedback: "Correct — name, age, one concrete fact. Ten seconds that kill a family of downstream bugs." },
        { text: "print(type(f)), print(f.mode), print(f.closed)", correct: false, feedback: "File-object trivia; the ritual is about the data's shape, not the handle's." },
        { text: "The last row, the mean of every column, and a histogram", correct: false, feedback: "Means before conversion are strings-trap victims, and histograms are downstream questions." },
      ],
      explanation: "fieldnames (identity), len (size), rows[0] (one record) — the three questions whose answers anchor everything after.",
    },
    {
      id: "b-as-2",
      prompt: "Why does `max(r['high_c'] for r in rows)` risk a silent wrong answer on CSV data?",
      options: [
        { text: "max() ignores generator expressions", correct: false, feedback: "It honors them fully." },
        { text: "CSV values are strings, so the comparison runs in text order ('9' > '25')", correct: true, feedback: "Exactly the strings trap: quotes in, wrong order out. Convert with int() before comparing." },
        { text: "Generators sort their output first", correct: false, feedback: "No sorting happens; max scans in the order given — the issue is what the values ARE." },
        { text: "The header row is included in the max", correct: false, feedback: "DictReader consumes the header; it never appears in rows." },
      ],
      explanation: "Unconverted CSV values compare as text. The fix is deliberate conversion at read time, printed once so it is visible.",
    },
    {
      id: "b-as-3",
      prompt: "What does `max(rows, key=lambda r: int(r['high_c']))` return?",
      options: [
        { text: "The largest high, as a number", correct: false, feedback: "The key function is for comparison only; the record itself is returned." },
        { text: "The whole record (a dict) whose high is largest", correct: true, feedback: "Correct — key= decides what to compare on; the candidate itself comes back, fields and all." },
        { text: "The index of the hottest row", correct: false, feedback: "It returns the element, not its position." },
        { text: "A (date, high) tuple", correct: false, feedback: "No restructuring happens; you get the record exactly as read." },
      ],
      explanation: "key= names the comparison; max returns the winner itself — which is why the pattern answers which-one questions in one line.",
    },
    {
      id: "b-as-4",
      prompt: "In the notebook, a chart rendered inline because…",
      options: [
        { text: "You called print() on the figure", correct: false, feedback: "print on a figure prints its repr, not pixels." },
        { text: "matplotlib's inline backend automatically renders the cell's figures into its output area as image outputs", correct: true, feedback: "Right — when the cell finishes, its figures develop in place, captured as image/png outputs." },
        { text: "savefig() also draws to the screen", correct: false, feedback: "savefig writes to disk only; the inline display is a separate automatic behavior." },
        { text: "Jupyter screenshots the terminal", correct: false, feedback: "There is no terminal in the rendering path; the kernel sends image data directly." },
      ],
      explanation: "Inline backend: figures made in a cell are automatically emitted as image outputs when the cell completes — the Polaroid property.",
    },
    {
      id: "b-as-5",
      prompt: "The three-label standard says every shown chart carries…",
      options: [
        { text: "A legend, a grid, and a colorbar", correct: false, feedback: "Valuable refinements — but refinements, not the standard." },
        { text: "Title, x-axis label, y-axis label — with units", correct: true, feedback: "Correct: what is this, what do positions mean horizontally, what does vertical measure. Three lines of code, no excuses." },
        { text: "Source, author, and license", correct: false, feedback: "Sharing metadata (checklist rule 8 territory), not readability." },
        { text: "Markers, a trendline, and error bars", correct: false, feedback: "Statistical decoration — later courses; the standard is about being readable at all." },
      ],
      explanation: "Title, xlabel, ylabel with units: the reader's three questions, answered by three setter calls, before anyone sees the chart.",
    },
    {
      id: "b-as-6",
      prompt: "`jupyter nbconvert --to pdf report.ipynb` fails with \"xelatex not found on PATH\". The honest diagnosis is…",
      options: [
        { text: "report.ipynb is corrupt", correct: false, feedback: "The notebook was read fine — a .tex was even written before the failure." },
        { text: "The PDF route needs a LaTeX installation on the converting machine, and this machine lacks it", correct: true, feedback: "Exactly. Install LaTeX for the nbconvert route, or print-to-PDF from the HTML export for one-offs." },
        { text: "PDF export requires internet access", correct: false, feedback: "No network is involved; the missing piece is local software." },
        { text: "The kernel must be restarted first", correct: false, feedback: "nbconvert runs outside any running kernel; kernel state is irrelevant here." },
      ],
      explanation: "Notebook → .tex → PDF, and the second arrow needs LaTeX. The error says precisely that — honest tooling naming its missing piece.",
    },
    {
      id: "b-as-7",
      prompt: "Which pairing of reader and artifact is right?",
      options: [
        { text: "Manager on a train → the .ipynb file", correct: false, feedback: "They would need Jupyter AND the data files to see anything at all." },
        { text: "Manager on a train → the self-contained HTML export", correct: true, feedback: "Correct: one file, any browser, outputs and charts included, nothing to install." },
        { text: "Nightly scheduler → the HTML export", correct: false, feedback: "Machines want code and exit codes: the script export or --execute, not a reading document." },
        { text: "Colleague extending the work → a PDF", correct: false, feedback: "PDFs cannot be re-run; send the .ipynb plus data files." },
      ],
      explanation: "Choose the destination by asking who is on the other end: readers get HTML, re-runners get notebook+data, machines get scripts/--execute, formal settings get PDF.",
    },
    {
      id: "b-as-8",
      prompt: "What does `nbconvert --to notebook --execute --inplace` prove, when it succeeds?",
      options: [
        { text: "The notebook has no spelling errors in markdown", correct: false, feedback: "It executes cells; prose spelling is beyond its concern." },
        { text: "Every cell runs, top to bottom, in a fresh kernel — the automated reproducibility test", correct: true, feedback: "Correct — Run All without a human: the file has demonstrated it reproduces, and the executed outputs are written back." },
        { text: "The notebook is smaller than before", correct: false, feedback: "Size changes are incidental (outputs are written back in); proving is the purpose." },
        { text: "The charts have valid labels", correct: false, feedback: "Execution proves code runs, not that its charts are labeled — that is the checklist's eye-level work." },
      ],
      explanation: "--execute is Restart & Run All from the command line: the same honesty test, enforced by machinery — which is why teams run it on pull requests.",
    },
    {
      id: "b-as-9",
      prompt: "A reader of your exported HTML says the chart shows old data. The most likely root cause is…",
      options: [
        { text: "The export process corrupted the chart", correct: false, feedback: "Exports faithfully ship the file's saved outputs — corruption is not the pattern." },
        { text: "The notebook's saved chart output was stale: the data changed but the chart cell was never re-run, and the export photographed the file as it was", correct: true, feedback: "Exactly: fix at the source — Restart & Run All, then re-export and re-check before sending." },
        { text: "HTML cannot display recent data", correct: false, feedback: "HTML displays whatever was shipped; it has no sense of time." },
        { text: "The reader's browser cached an older version", correct: false, feedback: "Cache mischief is rare and re-opening settles it; stale outputs are the systematic cause." },
      ],
      explanation: "Exports are photographs of saved outputs, and saved outputs belong to the last run. Edit without re-run = stale picture, faithfully shipped.",
    },
    {
      id: "b-as-10",
      prompt: "The severity order for applying the reproducibility checklist is…",
      options: [
        { text: "Clarity first: labels and narration, then run order", correct: false, feedback: "Polish on broken numbers is fiction. Truth outranks clarity." },
        { text: "Truth first (linear run, safe re-runs), then clarity (narration, labels), then citizenship (paths, commits)", correct: true, feedback: "Correct: rules 1–3 make numbers true; 4–6 make them understood; 7–8 make the file a good citizen." },
        { text: "Whatever order the cells appear in", correct: false, feedback: "Page order and severity are unrelated — that is rather the point." },
        { text: "Alphabetical by rule name", correct: false, feedback: "Severity is about which failures do damage — truth failures do the most." },
      ],
      explanation: "Fix what makes numbers wrong before what makes them unclear: a beautifully narrated wrong number is still wrong.",
    },
    {
      id: "b-as-11",
      prompt: "Before committing a notebook to a shared repository, rule 8 says…",
      options: [
        { text: "Commit it with outputs so reviewers see results", correct: false, feedback: "Output-laden notebooks bury the real change in re-rendered chart bytes; CI can prove execution instead." },
        { text: "Clear the outputs, and commit code + data with no secrets and no huge files", correct: true, feedback: "Correct: nbconvert --clear-output --inplace; clean diffs, small files, deliberate review." },
        { text: "Convert it to PDF first, always", correct: false, feedback: "Repositories hold source; PDFs are for readers, and logic does not review well as fixed layout." },
        { text: "Delete the data files to save space", correct: false, feedback: "A notebook without its data cannot be re-run — the exact opposite of the checklist's aim." },
      ],
      explanation: "Clear outputs, keep code and data, exclude secrets and giants: the repository gets reviewable source, and --execute in CI can restore proof of life.",
    },
    {
      id: "b-as-12",
      prompt: "Which cell violates the checklist as written — and which rule?",
      options: [
        { text: "`totals = base + [week9]` — rule 3", correct: false, feedback: "A re-assignment from a stated base is idempotent: running it twice lands in the same place. It OBEYS rule 3." },
        { text: "`ax.set_ylabel('Revenue (¥M)')` — rule 6", correct: false, feedback: "That is rule 6 being honored: a y-axis label, with units." },
        { text: "`all_rows.append(new_rows)` mid-notebook — rule 3 (accumulating mutation in the linear path)", correct: true, feedback: "Correct: every full run grows all_rows again. Replace with a full re-assignment stating its starting point." },
        { text: "`print(reader.fieldnames)` — rule 5", correct: false, feedback: "That is the first-look ritual being performed — rule 5 honored." },
      ],
      explanation: "Accumulators are the classic Run All bomb. Rule 3 exists precisely for them: re-assign from a stated base, never append to shared state in the linear path.",
    },
  ],
  project: {
    title: "Your Data Lab Notebook",
    brief:
      "Build a small analysis notebook on a dataset of your choice: load it, compute three summary statistics, chart one of them, and narrate every step in markdown — then prove the whole thing with a clean Restart & Run All. This is the course's capstone: the full loop (read → look → question → compute → chart → interpret) on data you chose, held to all eight checklist rules. A dataset of your own makes it yours; a small honest one (twenty rows beats two million for learning) makes it finishable.",
    requirements: [
      "The notebook runs top-to-bottom after Restart & Run All with zero errors — verified once from cold, at the end",
      "At least three computed summary statistics, each sanity-checked against what you know about the world",
      "At least one inline chart with the full three-label standard (title, x-label, y-label — units included) and a one-sentence markdown reading beneath it",
      "Markdown narration between every code cell: question above the code, interpretation under the output, citing the actual numbers",
      "No hidden-state dependencies between cells; data file(s) sit beside the notebook; relative paths only",
    ],
    steps: [
      "Choose a dataset you genuinely wonder about — your own exports (step counts, spending, reading log), a public CSV small enough to eyeball, or twenty rows you type yourself honestly (label it as such).",
      "Folder first: a new folder holding notebook + data file(s), with names a stranger could understand a year from now.",
      "Cell 1 (markdown): title and one sentence on the question you actually want answered.",
      "Cell 2 (code): the first look — fieldnames, len, rows[0]. Read it; say the column meanings out loud.",
      "Cell 3 (code): convert the columns you need (visible comprehensions), print the converted lists once.",
      "Cells 4–6: compute your three statistics, each with its own question-above and interpretation-under markdown cells.",
      "Cell 7 (code): the chart — the recipe from b-02, all three labels, saved with savefig as well.",
      "Cell 8 (markdown): the answer to your title question, in plain words, with the real numbers.",
      "The closing ritual: Restart & Run All; read the page as a stranger; clear outputs if it is headed for a repository; check the folder for strays. The notebook ships only after it survives.",
    ],
    starter: `# Cell 1 (markdown) — replace with your own question:
# # Does my reading log favor weekends?
# One sentence: I logged 24 book-finish dates this year; the question
# is whether weekends dominate.

# Cell 2 (code) — the first look, before any question:
import csv
with open('my-data.csv', newline='') as f:
    reader = csv.DictReader(f)
    rows = list(reader)
print('columns:', reader.fieldnames)
print('rows:', len(rows))
print('first record:', rows[0])

# Cells 3+ — convert deliberately, then one statistic per question:
# values = [int(r['count']) for r in rows]      # visible conversion
# ... max / min / mean / which-one (key=) ...

# Cell 7 — the chart, fully labeled:
# fig, ax = plt.subplots(figsize=(6, 3))
# ax.plot(x, y, marker='o')
# ax.set_title('...')   # what this is a picture of
# ax.set_xlabel('...')  # what horizontal means
# ax.set_ylabel('...')  # what vertical measures, with units
# fig.savefig('my-chart.png', dpi=100)

# Then the closing ritual — the notebook ships only after it survives:
# Restart & Run All → read the page → check the folder.`,
    concepts: ["first look", "strings trap", "summary statistics", "three-label charts", "narration", "closing ritual"],
    extension:
      "Export the finished notebook to HTML and hand it to a real person — then ask them the only question that matters: could they follow the analysis without you in the room? Every place they stumbled is your next notebook's next improvement. For the ambitious: run `jupyter nbconvert --to notebook --execute --inplace` on your file and diff nothing — a machine has now certified your work.",
  },
};
