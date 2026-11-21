/**
 * Jupyter Notebook End-of-Subject Assessment — the final exam promised by
 * the registry (25 minutes, 16 questions, pass mark 80%).
 *
 * Scope: every lesson of the course, weighted by the registry's module
 * balance — Module A (lessons a-01…a-05) and Module B (b-01…b-04) each
 * carry about half the paper, with questions rising from recall
 * (definitions, outputs) through application (which move, which format)
 * to transfer (scenarios, forensics, team policy).
 *
 * Question ids: jx-1 … jx-16.
 */
import type { FinalExam } from "@/lib/finalcourse/types";

export const FINAL_EXAM: FinalExam = {
  title: "Jupyter End-of-Subject Assessment",
  minutes: 25,
  passMark: 80,
  questions: [
    // ----- Module A: the notebook environment (jx-1 … jx-8) -----
    {
      id: "jx-1",
      prompt: "What is a .ipynb notebook file, at the file level?",
      options: [
        { text: "A binary format readable only by JupyterLab", correct: false, feedback: "It opens in any text editor — plainly readable." },
        { text: "A zip archive containing a Python environment", correct: false, feedback: "No environment travels with a notebook; nothing is archived." },
        { text: "A JSON document storing cells, their code, and their captured outputs", correct: true, feedback: "Exactly — lesson a-01 opened the file and read it together." },
        { text: "A Python script with special comments", correct: false, feedback: "Scripts and notebooks are different animals — and both directions of conversion exist (lesson b-03)." },
      ],
      explanation: "A notebook is plain-text JSON: a list of cells, each carrying source, execution count, and the outputs captured at its last run. That is why notebooks travel with their results.",
    },
    {
      id: "jx-2",
      prompt: "A cell shows `In [8]` while the cell above it shows `In [15]`. What does this prove?",
      options: [
        { text: "The notebook was saved between the two runs", correct: false, feedback: "Saving stamps nothing; only executions write counters." },
        { text: "The lower cell has not run since the upper one did — the page order and the run order have drifted", correct: true, feedback: "Exactly — the counters are the session's diary, and here the diary disagrees with the page (lesson a-01, a-03)." },
        { text: "The kernel restarted eight times", correct: false, feedback: "A restart resets the tally to zero; a large number means many executions, not many restarts." },
        { text: "The lower cell contains an error", correct: false, feedback: "Errors show as tracebacks; counters say nothing about error content." },
      ],
      explanation: "Execution counts record the true run order. Mismatched counters are the first visible sign that a notebook's saved outputs do not come from one linear session.",
    },
    {
      id: "jx-3",
      prompt: "Which statement about the kernel is correct?",
      options: [
        { text: "It lives inside the notebook file and reloads on open", correct: false, feedback: "The file stores code and outputs; the kernel is a separate process." },
        { text: "It is a separate process whose memory persists across cells — and survives the tab closing", correct: true, feedback: "Right — lesson a-02's whole story: shared memory, and closing the tab changes nothing (shut kernels down deliberately)." },
        { text: "Each notebook cell gets its own kernel", correct: false, feedback: "One kernel serves the session; that shared memory is what makes cells a conversation." },
        { text: "It stores the notebook's outputs on disk between sessions", correct: false, feedback: "The FILE stores outputs; the kernel only computes them." },
      ],
      explanation: "Kernel = separate process + persistent memory. State surviving across cells (and outliving the tab) is the source of both the notebook's power and its classic traps.",
    },
    {
      id: "jx-4",
      prompt: "After a kernel restart, running a middle cell raises NameError. The correct response is…",
      options: [
        { text: "Delete the cell — it is broken", correct: false, feedback: "The cell is fine; it depends on cells above it that have not run since the restart." },
        { text: "Run the notebook from the top, or use Restart & Run All — the error mapped a real dependency", correct: true, feedback: "Correct — restart emptied memory; the NameError is the kernel telling you the truth about the notebook's structure (lesson a-02)." },
        { text: "Restart again and hope", correct: false, feedback: "Restarting again empties memory again — same error, same reason." },
        { text: "Define the missing name with a comment", correct: false, feedback: "Papering over a dependency hides the structure the error usefully revealed." },
      ],
      explanation: "NameError after restart = a hidden dependency made visible. The cure is linear execution, not deletion: run from the top, or in one gesture, Restart & Run All.",
    },
    {
      id: "jx-5",
      prompt: "The same cell prints Total: 60 on Monday and Total: 100 on Tuesday, with the code unchanged. The first diagnostic move is…",
      options: [
        { text: "Reinstall the notebook software", correct: false, feedback: "Identical code with different outputs points at memory, not installations." },
        { text: "Restart & Run All, and read the execution counts to reconstruct what ran when", correct: true, feedback: "Exactly the a-03 discipline: same code, different memory — the counters are the forensic record of the mutation between the runs." },
        { text: "Change the print to a chart", correct: false, feedback: "Presentation changes nothing about the inputs the total reads." },
        { text: "Assume Tuesday's number is correct because it is newer", correct: false, feedback: "Newer is not truer; only a linear session decides what the number means." },
      ],
      explanation: "Code does not drift; state does. Restart & Run All rebuilds from scratch, and the counters explain the two different totals.",
    },
    {
      id: "jx-6",
      prompt: "Which cell is safe to run twice in a row (idempotent)?",
      options: [
        { text: "results.append(new_row)", correct: false, feedback: "Every run grows the list — the classic accumulator bomb (checklist rule 3)." },
        { text: "results = build_results(data)", correct: true, feedback: "Correct — a full re-assignment from a stated base lands in the same place however many times it runs." },
        { text: "count = count + 1", correct: false, feedback: "Twice is not once; increments accumulate." },
        { text: "open('log.txt', 'a').write(entry)", correct: false, feedback: "Append-mode files accumulate entries on every run." },
      ],
      explanation: "Idempotence: same destination no matter how many times driven. Re-assignment qualifies; appends and increments do not — and Run All punishes the difference.",
    },
    {
      id: "jx-7",
      prompt: "In a markdown cell, `## Method` followed by a run renders as…",
      options: [
        { text: "A Python comment", correct: false, feedback: "Comments belong to code cells; markdown has its own grammar." },
        { text: "A second-level heading reading Method", correct: true, feedback: "Correct — two hashes, one level down; the exported HTML genuinely contains the matching <h2> (lesson a-04 proved it)." },
        { text: "The literal text ## Method", correct: false, feedback: "That is the UNRUN state; rendering happens on run." },
        { text: "A numbered list item", correct: false, feedback: "Lists come from - or 1. marks, not hashes." },
      ],
      explanation: "# makes headings, level by level. Cell type decides meaning: the same two characters in a code cell would be a comment.",
    },
    {
      id: "jx-8",
      prompt: "You want a computed summary table (not hand-typed) in your notebook. The mechanism to reach for is…",
      options: [
        { text: "A markdown pipe table with the values typed in", correct: false, feedback: "Typed tables risk transcription errors and go stale when data changes." },
        { text: "display() of an HTML object built from code — the doorway every data-table library uses", correct: true, feedback: "Correct — lesson a-05: computed tables regenerate with the data, via the display mechanism." },
        { text: "A screenshot of a spreadsheet", correct: false, feedback: "Pictures of numbers cannot be checked, copied, or regenerated." },
        { text: "print() with carefully counted spaces", correct: false, feedback: "Fragile text alignment; structure belongs to structure, not spacing." },
      ],
      explanation: "Computed tables stay true to the data. display(HTML(...)) is the door; the big DataFrame renderers walk through the same one.",
    },
    // ----- Module B: notebook workflows (jx-9 … jx-16) -----
    {
      id: "jx-9",
      prompt: "The honest first look at a freshly-read CSV is three prints. Which set?",
      options: [
        { text: "Mean, median, and mode of every column", correct: false, feedback: "Statistics are questions — and questions come after the look; also, unconverted strings poison them." },
        { text: "reader.fieldnames, len(rows), and rows[0]", correct: true, feedback: "Correct — name, age, one concrete fact: the ritual of lesson b-01, before any question is asked." },
        { text: "A chart, a table, and a correlation", correct: false, feedback: "All downstream analysis; the look comes first and makes them safe." },
        { text: "The last row, the file size, and the checksum", correct: false, feedback: "File trivia; the look is about the data's shape and meaning." },
      ],
      explanation: "fieldnames (identity), len (size), rows[0] (one record): ten seconds that surface wrong columns, surprises, and the strings trap before they cost anything.",
    },
    {
      id: "jx-10",
      prompt: "Why must CSV values be converted before computing?",
      options: [
        { text: "Python refuses to compare strings", correct: false, feedback: "It compares them happily — as text, which is exactly the problem." },
        { text: "CSV values arrive as strings, so comparisons and sorts run in text order — '9' beats '25' — a silent wrong answer", correct: true, feedback: "The strings trap of lesson b-01: convert deliberately at read time, visibly, before any statistic." },
        { text: "int() makes the file load faster", correct: false, feedback: "Speed is irrelevant here; correctness of order and arithmetic is the issue." },
        { text: "Strings cannot be printed", correct: false, feedback: "They print perfectly — printing is not the danger; comparing is." },
      ],
      explanation: "Plain-text data means every value is a string until you convert it. Text-ordered comparisons produce plausible-looking, silently wrong answers.",
    },
    {
      id: "jx-11",
      prompt: "`max(rows, key=lambda r: int(r['high_c']))` evaluates to…",
      options: [
        { text: "The largest high value, as an int", correct: false, feedback: "The key function guides comparison only; the record itself is returned." },
        { text: "The whole record whose high is largest", correct: true, feedback: "Correct — key= names what to compare on; the winner (all its fields) comes back, ready to answer which-one questions." },
        { text: "The position of the hottest row", correct: false, feedback: "Elements, not indices, are returned." },
        { text: "A sorted copy of rows", correct: false, feedback: "Nothing is sorted; max scans and returns one winner." },
      ],
      explanation: "The key= pattern: comparison by one field, return of the whole record — which is why it answers \"which day?\" in a single line.",
    },
    {
      id: "jx-12",
      prompt: "A chart appears beneath the cell that built it, as a real image output. Why?",
      options: [
        { text: "matplotlib's inline backend automatically renders the cell's figures into its output area when the cell finishes", correct: true, feedback: "Exactly — the Polaroid property of lesson b-02: code above, picture below, captured into the .ipynb." },
        { text: "The terminal screenshots the figure", correct: false, feedback: "No terminal in the path; the kernel emits image data as output directly." },
        { text: "savefig() draws to both file and screen", correct: false, feedback: "savefig writes to disk only; the inline display is separate and automatic." },
        { text: "The notebook converts the print() of the figure", correct: false, feedback: "Printing a figure shows its text repr; the image comes from the backend, not from print." },
      ],
      explanation: "Inline backend: figures made in a cell are emitted as image/png outputs when the cell completes — developed in place, saved with the file.",
    },
    {
      id: "jx-13",
      prompt: "The three-label standard requires which three elements on every shown chart?",
      options: [
        { text: "Figure size, dpi, and color palette", correct: false, feedback: "Appearance settings — none of them tells a reader what the chart measures." },
        { text: "Title, x-axis label, y-axis label — with units", correct: true, feedback: "Correct: what is this a picture of, what do horizontal positions mean, what does vertical measure. Three setter calls, no excuses." },
        { text: "Legend, grid, and caption", correct: false, feedback: "Good refinements (School H teaches them) — on top of a labeled base, not instead of it." },
        { text: "Data source, license, and author", correct: false, feedback: "Sharing metadata, not readability." },
      ],
      explanation: "The reader's three questions, answered by three lines of code. An unlabeled chart is a claim without evidence.",
    },
    {
      id: "jx-14",
      prompt: "`jupyter nbconvert --to pdf` fails with \"xelatex not found on PATH\". What is the honest situation, and the practical fix for a one-off PDF?",
      options: [
        { text: "The notebook is broken; re-run all cells", correct: false, feedback: "The notebook was read fine — a .tex was even written before the failure." },
        { text: "The machine lacks LaTeX; for one-offs, export HTML and use the browser's print-to-PDF — or install LaTeX if PDFs are routine", correct: true, feedback: "Exactly lesson b-03's story: the route is notebook → .tex → PDF, the second arrow needs LaTeX, and the error says so honestly." },
        { text: "PDF export needs an internet connection", correct: false, feedback: "No network is involved; the missing piece is local software." },
        { text: "PDFs must be produced inside the notebook, not a terminal", correct: false, feedback: "nbconvert is a terminal tool by design; the location is not the issue." },
      ],
      explanation: "The PDF route needs a LaTeX installation on the converting machine. The error names the missing piece; the two honest fixes are install-once or print-from-HTML.",
    },
    {
      id: "jx-15",
      prompt: "A teammate must re-run your analysis on their machine next week. Which package do you hand over?",
      options: [
        { text: "The HTML export only", correct: false, feedback: "HTML is a photograph — perfect for readers, un-runnable by design." },
        { text: "The .ipynb plus its data files, paths relative, proven by one Restart & Run All before sending", correct: true, feedback: "Correct — the full-fidelity artifact: code, data beside it, portable paths, and the a-03 proof that it runs from cold." },
        { text: "The .ipynb alone", correct: false, feedback: "Without the data files, their first cell fails with FileNotFoundError (lesson b-01's classic)." },
        { text: "A PDF of the results", correct: false, feedback: "Fixed layout cannot be re-run; PDFs are for readers, not re-runners." },
      ],
      explanation: "Re-runners get the whole folder: notebook + data, relative paths, verified linear. That is checklist rules 1–3 and 7, packaged.",
    },
    {
      id: "jx-16",
      prompt: "The closing ritual before a notebook is shared or committed is…",
      options: [
        { text: "Save the file, close the tab, and let the kernel keep running", correct: false, feedback: "The tab closing does not stop the kernel (lesson a-02) — and saving alone proves nothing about reproducibility." },
        { text: "Restart & Run All, read the page as a stranger, then clear outputs if it is headed for a repository — and check the folder for strays", correct: true, feedback: "The two minutes of lesson b-04: numbers made true, page made understandable, file made a good citizen." },
        { text: "Export to PDF and delete the .ipynb", correct: false, feedback: "That destroys the source of truth; exports are copies, not replacements." },
        { text: "Add more cells until the notebook feels complete", correct: false, feedback: "Length is not trust; the ritual is about proving what is already there." },
      ],
      explanation: "Run all (truth), read the page (clarity), clear if repo-bound (clean diffs), check the folder (portability). The whole course in one closing habit.",
    },
  ],
};
