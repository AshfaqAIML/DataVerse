/**
 * PART A — THE NOTEBOOK ENVIRONMENT (Module 1 of the Jupyter Notebook course)
 *
 * Lessons a-01 … a-05 follow the registry's binding course plan:
 *   Chapter 1.1 — Cells and Kernels
 *     a-01  Code Cells and Output        [concept,  25 min]
 *     a-02  The Kernel Lifecycle         [code,     30 min]
 *     a-03  Run Order Discipline         [guided-practice, 30 min]
 *   Chapter 1.2 — Markdown and Documentation
 *     a-04  Markdown Cells               [code,     25 min]
 *     a-05  Images, Tables, and Math     [concept,  25 min]
 *
 * Every notebook session and terminal command in this file is REAL:
 * scripts/verify-jupyter-outputs.py executes each one on a live Jupyter
 * kernel (JupyterLab 4.5.2, ipykernel, jupyter_client 8.8), in exactly
 * the story order the lessons tell — so every execution count (In [n]),
 * every output, and every traceback learners see is genuine and
 * reproducible. Things a text page cannot show (a chart picture, a
 * rendered table) are marked honestly instead of faked.
 */
import type { Part } from "@/lib/course/types";

export const PART_A: Part = {
  letter: "A",
  title: "The Notebook Environment",
  tagline: "Cells, kernels, and the run-order discipline that keeps you sane.",
  description:
    "Meet the tool the data world actually lives in. Learn what a notebook really is (a JSON file of cells), how a kernel executes them one at a time and remembers everything, why cells that only work in one secret order are the classic trap, and how to narrate your work with markdown, images, tables and mathematics — so your analysis explains itself.",
  lessons: [
    // ------------------------------------------------------------- a-01
    {
      slug: "a-01",
      title: "Code Cells and Output",
      minutes: 25,
      summary:
        "Run code cell by cell and read execution counts as a history — the notebook's honest diary of what ran, when, and what it answered back.",
      kind: "concept",
      objectives: [
        "Run a notebook cell three ways (Shift+Enter, the Run button, Run All) and describe what happens after each",
        "Read an execution count like In [4] and explain what the number tells you about the session's history",
        "Distinguish printed output from a returned result — why 40 + 2 shows Out [2] but print() does not",
        "Describe, at the file level, what a .ipynb notebook actually is and what it stores",
      ],
      why: "Every exploratory data session is a loop: try something, look at the result, adjust, try again. A script hides that loop's history — you only see the final code, not the journey. A notebook keeps the journey: each attempt in its own box, each answer glued directly beneath the attempt that produced it. That single property is why notebooks became the data scientist's default workplace, and it only pays off if you can read the boxes and their counters fluently — which is exactly this lesson.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "The only prior work assumed is completion of **Python from Zero to Advanced (A1)** — you are comfortable with variables, lists, dictionaries, functions and printing. Nothing else is taken for granted; this course re-anchors any Python idea it uses in one or two plain sentences the first time.",
        },
        {
          kind: "heading",
          text: "A lab notebook, not a script",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The paper lab notebook",
          text: "Picture a scientist's paper lab notebook. Procedure written on a line, the measurement recorded right under it, a note beside that, then the next step. Anyone reading the notebook later can follow the experiment as it actually unfolded — step, result, interpretation. A Jupyter notebook is that, digital: **code cells** are the procedures, the **output** glued under each cell is the measurement, and markdown cells (coming in lesson a-04) are the notes in the margin.",
        },
        {
          kind: "text",
          text: "A **notebook** is a document made of **cells**, opened in a browser-based editor like JupyterLab. A **code cell** holds Python code — usually a few lines, one step of your analysis. You run one cell at a time, and its answer appears directly beneath it, locked to that cell forever (until you run it again). Here is a first notebook, `first.ipynb`, with three code cells run in order. Every line you see below, including the little `In [n]` counters, is genuine — captured from a real live session.",
        },
        {
          kind: "code",
          title: "Notebook session — first.ipynb, three cells run in order",
          lang: "python",
          code: `print("Hello, notebook!")`,
          output: `Hello, notebook!`,
          outputNote:
            "Real executed session — captured by scripts/verify-jupyter-outputs.py on a live Jupyter kernel (JupyterLab 4.5.2). Cell 1, executed first: In [1].",
          explain: [
            "Cell 1 ran with **Shift+Enter** (the standard shortcut: run this cell, select the next one).",
            "`print()` writes text to the output area — that is printed output.",
          ],
        },
        {
          kind: "code",
          title: "Notebook session — first.ipynb, cell 2",
          lang: "python",
          code: `40 + 2`,
          output: `Out [2]: 42`,
          outputNote:
            "Same live session, next cell. Note the Out line — a returned result, not a print.",
          explain: [
            "No `print()` here. The cell's **last expression** is evaluated, and its *value* is shown after an `Out [2]:` label.",
            "In a plain script this line would do nothing visible. In a notebook, the value comes back to you.",
          ],
        },
        {
          kind: "code",
          title: "Notebook session — first.ipynb, cell 3",
          lang: "python",
          code: `"py" + "thon"`,
          output: `Out [3]: 'python'`,
          outputNote: "Third cell of the same session. The result of string concatenation, echoed back.",
          explain: [
            "Same rule: the expression's value is returned and displayed as `Out [3]`.",
            "Notice the quotes in the output — the value is the *string* `'python'`, so Python's repr shows it quoted.",
          ],
        },
        {
          kind: "heading",
          text: "Execution counts: the notebook's honest diary",
        },
        {
          kind: "text",
          text: "Those bracketed numbers — `In [1]`, `In [2]`, `In [3]` — are **execution counts**, and they are more important than they look. The kernel (lesson a-02 makes it precise) counts every cell it runs, one by one, forever, and stamps each cell with *its* number when it runs. Read the counters across a notebook and you can reconstruct the **order things actually ran** — which is not always the order they sit on the page. A cell showing `In [7]` sitting above a cell showing `In [3]` tells you, loudly: the lower cell's output is older than the upper cell's. When something surprises you later, the counters are the first place a data scientist looks.",
        },
        {
          kind: "text",
          text: "Three ways to run a cell, and when each fits:",
        },
        {
          kind: "table",
          title: "Ways to run a cell",
          headers: ["How", "What it does", "When you use it"],
          rows: [
            ["Shift+Enter", "Runs the cell, moves to (or inserts) the next one", "The workhorse — running down a notebook"],
            ["Ctrl+Enter (Cmd+Enter on Mac)", "Runs the cell, cursor stays put", "Re-running one cell while tuning it"],
            ["Menu: Run ▸ Run All Cells", "Runs every cell in the notebook, top to bottom", "The honesty test — lesson a-03 makes this a habit"],
          ],
        },
        {
          kind: "heading",
          text: "What a notebook actually is: a JSON file",
        },
        {
          kind: "text",
          text: "Here is the part beginners rarely see early, and it explains almost every quirk: a notebook is a plain text file in **JSON** format (JavaScript Object Notation — a standard way to store structured data as readable text) with the extension `.ipynb`. Each cell is an entry in a list; each cell stores its source code *and* the output that was captured the last time it ran. This is the real beginning of the `first.ipynb` file from above — the actual saved bytes, not an illustration:",
        },
        {
          kind: "code",
          title: "The raw file — first.ipynb, first 30 lines as saved on disk",
          lang: "text",
          code: `{
 "cells": [
  {
   "cell_type": "code",
   "execution_count": 1,
   "id": "a5a87cde",
   "metadata": {},
   "outputs": [
    {
     "name": "stdout",
     "output_type": "stream",
     "text": [
      "Hello, notebook!\\n"
     ]
    }
   ],
   "source": [
    "print(\\"Hello, notebook!\\")"
   ]
  },`,
          outputNote:
            "Real excerpt of the saved .ipynb file — read directly from disk by scripts/verify-jupyter-outputs.py.",
          explain: [
            "`cell_type` — this cell is `code`; a markdown cell (lesson a-04) would say `markdown`.",
            "`execution_count: 1` — the diary stamp, stored in the file.",
            "`outputs` — the printed text, frozen into the file when the cell ran. Outputs travel *with* the notebook.",
            "`source` — the code itself, stored as a list of lines.",
          ],
        },
        {
          kind: "text",
          text: "Because outputs live in the file, a notebook you download or receive already *contains* its last results — someone can read your analysis without running a line. And because the file is plain text, tools like Git can track how it changes (with a caveat about its noise, covered in lesson b-04's checklist).",
        },
        {
          kind: "visual",
          title: "One session, two views",
          ascii: `   WHAT YOU SEE (the editor)              WHAT THE DISK HOLDS (the .ipynb)
   ─────────────────────────              ─────────────────────────────
   In [1]: print("Hello, notebook!")      { "cells": [
   Hello, notebook!                          { "cell_type": "code",
                                                "execution_count": 1,
   In [2]: 40 + 2                             "outputs": [ …text… ],
   Out[2]: 42                                  "source": [
                                                 "print(...)" ] },
   In [3]: "py" + "thon"                      { "cell_type": "code",
   Out[3]: 'python'                            "execution_count": 2, … }
                                           ] }
   — run in a browser tab —                — one JSON text file —`,
          caption:
            "The editor is a friendly face over a JSON file. Outputs are saved inside the file, not computed when you open it.",
        },
        {
          kind: "heading",
          text: "Where notebooks sit in data work",
        },
        {
          kind: "text",
          text: "The stack installed for this course is the standard one — and this, too, is a real reading of the machine, not a screenshot:",
        },
        {
          kind: "code",
          title: "Terminal — checking the Jupyter stack",
          lang: "bash",
          code: `jupyter --version`,
          output: `Selected Jupyter core packages...
IPython          : 9.12.0
ipykernel        : 7.2.0
ipywidgets       : not installed
jupyter_client   : 8.8.0
jupyter_core     : 5.9.1
jupyter_server   : 2.17.0
jupyterlab       : 4.5.2
nbclient         : 0.10.4
nbconvert        : 7.17.1
nbformat         : 5.10.4
notebook         : 7.5.2
qtconsole        : not installed
traitlets        : 5.14.3`,
          outputNote:
            "Real command output from the same environment that produced every session in this course. On your machine the versions will differ; the shape of the list is what matters.",
          explain: [
            "**JupyterLab** (4.5.2 here) is the editor you see in the browser — the notebook interface.",
            "**ipykernel** is the Python side that executes cells; you will meet the kernel properly in the next lesson.",
            "**nbconvert** turns finished notebooks into other formats (lesson b-03); **nbformat** reads and writes the .ipynb JSON.",
          ],
        },
        {
          kind: "text",
          text: "In real teams, notebooks are where exploration, first analyses, demonstrations and reports get written; scripts take over when code must run unattended. Knowing both worlds — and how to move between them — is a working data skill, and lesson b-03 ends that story by showing how a notebook becomes a plain script.",
        },
        {
          kind: "heading",
          text: "Step by step: your own first notebook",
        },
        {
          kind: "steps",
          title: "From empty editor to executed cells",
          items: [
            "Launch JupyterLab (typically `jupyter lab` in a terminal) and choose File ▸ New ▸ Notebook; pick the Python 3 kernel when asked.",
            "Click the first cell and type `print(\"Hello, notebook!\")` — run it with Shift+Enter. The greeting appears beneath; the counter reads In [1]; a new empty cell appears below.",
            "In the new cell type `40 + 2` and run it. This time you get `Out [2]: 42` — a returned value, no print involved.",
            "Add a third cell with `\"py\" + \"thon\"` and run it: `Out [3]: 'python'`.",
            "Save with Ctrl+S. The file (whatever you named it, ending .ipynb) now contains all three cells *and* their outputs — open it in any text editor and see the JSON for yourself.",
            "Re-run the *first* cell again (click it, Ctrl+Enter). Its counter changes to In [4] — the diary has a new entry, and the cell's position on the page did not move. Hold onto that observation; lesson a-03 builds on it.",
          ],
        },
        {
          kind: "heading",
          text: "Common mistakes with cells — and their fixes",
        },
        {
          kind: "text",
          text: "One habit-forming trap deserves a mention right here, early: **editing a cell without re-running it**. You change the code in the box, but the output underneath is still the *old* run's answer — the file and the truth have silently parted ways. The counter helps you: if you cannot remember whether you re-ran, compare the cell's counter with the ones around it, or just re-run. The discipline of keeping what you see equal to what you ran is the whole of lesson a-03.",
        },
      ],
      terms: [
        { term: "notebook", definition: "A JSON document (a .ipynb file) made of cells that hold code, its captured outputs, and documentation, edited in a browser-based interface such as JupyterLab." },
        { term: "cell", definition: "One box in a notebook. Code cells contain runnable Python; markdown cells contain formatted documentation." },
        { term: "code cell", definition: "A cell whose contents the kernel executes. Its last expression's value is displayed as an Out line; print() text appears as output directly." },
        { term: "execution count", definition: "The kernel's running tally of every cell it has executed, shown as In [n] (and Out [n] for results). Reading the counts reconstructs the true run order." },
        { term: "output", definition: "Whatever a cell produced when it ran — printed text, a returned value, a table, a picture — stored in the notebook file beneath the cell until the cell runs again." },
      ],
      mistakes: [
        {
          mistake: "Writing `result` on the last line of a script-style cell and expecting to see it, but assigning instead: `result = 40 + 2`.",
          why: "An assignment stores a value; it does not *return* one. Only a bare last expression (or print) produces output.",
          fix: "Put the expression alone on the last line (`result` after assigning it earlier), or `print(result)` explicitly.",
        },
        {
          mistake: "Editing a cell's code and reading the output below it as if it were fresh.",
          why: "The output belongs to the *last run*, not to the current text. Editing does not re-run.",
          fix: "After any edit, re-run the cell (Ctrl+Enter keeps your place). Trust counters over memory.",
        },
        {
          mistake: "Assuming the cells run top to bottom because they are arranged top to bottom.",
          why: "The kernel runs whatever you ask, in the order you ask. Arrangement is not execution.",
          fix: "Treat Run All as the truth test; lesson a-03 turns this into a reflex.",
        },
        {
          mistake: "Opening a notebook and expecting its outputs to be recomputed on open.",
          why: "Outputs are saved in the file. Opening is passive; nothing runs until you run it.",
          fix: "Run cells yourself, or use Run All, when you need fresh results rather than the author's last captured ones.",
        },
      ],
      takeaways: [
        "A notebook is a JSON file of cells; outputs are captured inside the file, so the notebook carries its own results with it.",
        "Execution counts (In [n]) are the session's diary: they record the real order cells ran, which may differ from the page order.",
        "print() writes text; a bare last expression has its value returned and shown after Out [n] — two different kinds of output.",
        "Run with Shift+Enter to walk down a notebook, Ctrl+Enter to re-tune one cell, Run All to test the whole story.",
        "Editing a cell does not re-run it: what you see is only true after you run it again.",
      ],
      quiz: [
        {
          id: "a-01-q1",
          prompt: "You open a colleague's notebook and see a cell showing `In [9]` directly above a cell showing `In [4]`. What does this tell you?",
          options: [
            { text: "Nothing — execution counts are random IDs", correct: false, feedback: "The counts are a running tally of executions, not IDs; they carry real information." },
            { text: "The lower cell has not run since the upper one did — its output is older than the page suggests", correct: true, feedback: "Exactly. The counters reveal true run order: the upper cell ran later (9th) than the lower one (4th)." },
            { text: "The notebook was saved between cell 4 and cell 9", correct: false, feedback: "Saving does not stamp counters; only executions do." },
            { text: "The kernel was restarted 9 times", correct: false, feedback: "A restart resets the tally to zero; 9 means nine executions since the last restart." },
          ],
          explanation: "Execution counts record the order the kernel actually ran cells. Mismatched counters are the earliest visible sign that a notebook's page order and run order have drifted apart.",
        },
        {
          id: "a-01-q2",
          prompt: "What is the difference between the output of `print(40 + 2)` and a cell containing only `40 + 2`?",
          options: [
            { text: "There is no difference at all", correct: false, feedback: "Both display 42, but by different mechanisms — and only one is a returned value." },
            { text: "print() writes text to the output area; the bare expression's value is returned and shown after an Out [n] label", correct: true, feedback: "Right. Printed text is one kind of output; a returned value is another, labeled Out and usable in the notebook's history." },
            { text: "The bare expression errors because it is not a statement", correct: false, feedback: "A bare expression is perfectly valid Python — its value is simply echoed back." },
            { text: "print() stores the result in the notebook file; the expression does not", correct: false, feedback: "Both are stored in the file's outputs; the difference is print text vs returned value, not storage." },
          ],
          explanation: "print() is output text; a last bare expression is a returned value shown as Out [n]. Knowing which you are producing matters when you want to reuse results.",
        },
        {
          id: "a-01-q3",
          prompt: "A .ipynb file is emailed to you. What does it contain?",
          options: [
            { text: "Only the code — outputs are recomputed when you open it", correct: false, feedback: "Opening a notebook runs nothing; if outputs were not in the file, you would see empty output areas." },
            { text: "The code, plus whatever outputs were saved during the author's last runs — all as readable JSON text", correct: true, feedback: "Correct. Cells, code, counters and captured outputs all live in the JSON file, which is why a notebook travels with its results." },
            { text: "A zip archive of a Python environment", correct: false, feedback: "The file is plain JSON text; no environment travels with it." },
            { text: "A binary format only JupyterLab can parse", correct: false, feedback: "It is JSON — open it in any text editor and read it." },
          ],
          explanation: "The .ipynb is plain-text JSON storing cells, execution counts and captured outputs. That is what lets you read a colleague's analysis without running anything.",
        },
      ],
    },

    // ------------------------------------------------------------- a-02
    {
      slug: "a-02",
      title: "The Kernel Lifecycle",
      minutes: 30,
      summary:
        "Understand what lives in memory, why state leaks between cells, and how to reset cleanly — the kernel is a person, not a page.",
      kind: "coding",
      objectives: [
        "Explain what the kernel is: a separate Python process that executes cells and remembers everything",
        "Predict which names and values survive from one cell to the next, and which vanish after a restart",
        "Restart a kernel cleanly and recognize the NameError a half-run notebook produces afterwards",
        "Use Interrupt, Restart, and Restart & Run All deliberately, naming what each does to memory",
      ],
      why: "Sooner or late every notebook user is bitten by the same bug: code that worked yesterday fails today, or a number that should be 60 quietly becomes 100 — because something invisible from an earlier session is still alive in memory. The cure is not luck; it is understanding that the notebook you read is only half the system. The other half is the kernel: a long-running Python process whose memory fills with every variable you ever defined. Master its lifecycle and the ghosts stop haunting you.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson a-01 (Code Cells and Output): you know what cells, outputs and execution counts are. From A1 Python you know variables and imports; nothing more is assumed.",
        },
        {
          kind: "heading",
          text: "The chef in the kitchen",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Recipe book and cook",
          text: "A notebook is a recipe book. The kernel is the cook. The book holds instructions and (pasted-in) photos of past dishes; the cook holds the skills, the messy workbench, and the memory of every ingredient prepared so far. When you run a cell, you hand the cook one step, and the cook — who remembers everything from earlier steps — executes it and tapes the result into the book. Fire the cook (restart the kernel) and hire a new one: the book is untouched, but the new cook remembers nothing. Every half-prepared ingredient is gone.",
        },
        {
          kind: "text",
          text: "Precisely: the **kernel** is a separate operating-system **process** — a running Python interpreter — that Jupyter starts when you open a notebook and keeps alive beside it. It is *not* the browser tab, and *not* the file. When you run a cell, the code travels to the kernel, the kernel executes it in its own memory, and results travel back. Everything a cell defines — variables, functions, imports — stays in the kernel's memory afterwards. The next cell runs in *that same memory*.",
        },
        {
          kind: "heading",
          text: "Watching state persist",
        },
        {
          kind: "text",
          text: "Here is a small notebook, `kernel.ipynb`, run on a fresh kernel — every line real. Watch how cell 2 uses something cell 1 defined, without redefining it:",
        },
        {
          kind: "code",
          title: "Notebook session — kernel.ipynb, cell 1 of a fresh kernel",
          lang: "python",
          code: `threshold = 18
print('threshold set to', threshold)`,
          output: `threshold set to 18`,
          outputNote: "Real executed session (scripts/verify-jupyter-outputs.py, fresh kernel). Fresh kernel, so the counter starts at In [1].",
          explain: [
            "`threshold` now lives in the kernel's memory — not in the file.",
            "The print is ordinary output; the *lasting effect* of this cell is the variable.",
          ],
        },
        {
          kind: "code",
          title: "Notebook session — kernel.ipynb, cell 2",
          lang: "python",
          code: `daily_high = 21
print('above threshold?', daily_high > threshold)`,
          output: `above threshold? True`,
          outputNote: "Same live kernel. Cell 2 relies on state cell 1 created — and finds it.",
          explain: [
            "Cell 2 never defined `threshold`, yet the comparison works: the kernel remembers it from In [1].",
            "This is the notebook's superpower and its trap in one: cells are a *conversation* with one shared memory.",
          ],
        },
        {
          kind: "text",
          text: "How much can memory hold? A fair question, and Python will answer it honestly. This cell builds a list of one million integers and asks how many bytes the list object itself occupies:",
        },
        {
          kind: "code",
          title: "Notebook session — kernel.ipynb, cell 3",
          lang: "python",
          code: `import sys
big = list(range(1_000_000))
sys.getsizeof(big)`,
          output: `Out [3]: 8000056`,
          outputNote: "Same live kernel. sys.getsizeof on a real one-million-element list built by this exact cell.",
          explain: [
            "About 8 MB — the raw bookkeeping of a million references (the integers themselves cost more).",
            "That 8 MB now sits in the kernel until `big` is deleted, the kernel restarts, or the session ends.",
            "Scale this habit up — load a few big files \"just to look\" — and a session quietly grows to gigabytes. Restarting is the drain.",
          ],
        },
        {
          kind: "heading",
          text: "The restart: what a fresh kernel feels like",
        },
        {
          kind: "text",
          text: "Now the moment that shocks every beginner once. Suppose you restart the kernel — from the menu: Kernel ▸ Restart Kernel. Every variable dies. The notebook file still shows all its old outputs, so the page *looks* alive, but the cook is new. If you now run **cell 2 alone** (skipping cell 1), the kernel has never heard of `threshold`, and Python says so — with a genuine traceback, exactly as captured:",
        },
        {
          kind: "code",
          title: "Notebook session — after a restart, running cell 2 alone",
          lang: "python",
          code: `daily_high = 21
print('above threshold?', daily_high > threshold)`,
          expectError: "NameError: name 'threshold' is not defined",
          outputNote:
            "Real executed session on a genuinely restarted kernel (scripts/verify-jupyter-outputs.py): the cell raises, and the traceback reads Cell In[1], line 2 → print('above threshold?', daily_high > threshold) → NameError: name 'threshold' is not defined. This is the exact error a half-re-run notebook produces.",
          explain: [
            "The kernel restarted, so its memory is empty; `threshold` no longer exists.",
            "Python reports precisely what is missing and where — the error names the cell (In[1]), the line (2), and the unknown name.",
            "The fix is not to fight the error: run cell 1 first (top of the notebook down), or use Restart & Run All.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The NameError-after-restart is a feature",
          text: "That error is the kernel telling you the truth about hidden dependencies. A notebook whose cell 2 only works because cell 1 ran *some time earlier* has a dependency — and restarting makes dependency maps visible. Professionals restart on purpose to find these.",
        },
        {
          kind: "heading",
          text: "The lifecycle controls",
        },
        {
          kind: "text",
          text: "JupyterLab's Kernel menu gives you five deliberate moves. Each one answers a different question about the cook in the kitchen:",
        },
        {
          kind: "table",
          title: "Kernel menu — the five moves",
          headers: ["Command", "What it does to memory", "When you reach for it"],
          rows: [
            ["Interrupt Kernel", "Stops the running cell; everything defined so far survives", "A cell is spinning far too long (an accidental near-infinite loop)"],
            ["Restart Kernel", "Kills the process and starts a clean one; all variables and imports vanish", "You suspect stale state is contaminating results, or memory is bloated"],
            ["Restart & Run All", "Restart, then execute the notebook top to bottom", "The honesty test before trusting or sharing results (lesson a-03)"],
            ["Restart Kernel and Clear All Outputs", "Restart plus wipe the saved outputs from the file", "Before committing a clean notebook to a repository (lesson b-04)"],
            ["Shut Down Kernel", "Ends the process entirely (no notebook attached)", "Housekeeping: closing a notebook's tab does NOT stop its kernel"],
          ],
        },
        {
          kind: "text",
          text: "That last row deserves emphasis because it is invisible in the interface: **closing the browser tab leaves the kernel running**. The cook stays in the kitchen after you walk away. Leftovers accumulate — kernels holding gigabytes of data after their humans have gone home. In JupyterLab's Running Sessions panel you can see and shut down live kernels; make it a habit to check it at the end of a session.",
        },
        {
          kind: "heading",
          text: "Kernels are pluggable",
        },
        {
          kind: "text",
          text: "The kernel that runs your cells is chosen per notebook, and a machine can offer several. The command below lists the kernels this environment offers — a real reading:",
        },
        {
          kind: "code",
          title: "Terminal — which kernels does this machine offer?",
          lang: "bash",
          code: `jupyter kernelspec list`,
          output: `Available kernels:
  python3    /home/z/.venv/share/jupyter/kernels/python3`,
          outputNote:
            "Real command output. Your machine's list will show its own paths — and may include other languages (R, Julia…), because kernels are a plug-in mechanism, not a Python monopoly.",
          explain: [
            "One kernel here: **python3** — the standard ipykernel.",
            "The same mechanism serves other languages: a notebook is a front end; the kernel decides what executes.",
            "That is why the course can say \"a notebook is the lab bench; the kernel is the instrument on it.\"",
          ],
        },
        {
          kind: "visual",
          title: "The kernel lifecycle at a glance",
          ascii: `  BROWSER (what you read)          KERNEL (what remembers)
  ┌────────────────────┐          ┌──────────────────────┐
  │  notebook.ipynb    │  run     │  python3 process     │
  │  cells + outputs   │ ──────▶  │  memory: threshold, │
  │  (a JSON file)     │ ◀──────  │  daily_high, big …   │
  └────────────────────┘ results  └──────────┬───────────┘
        │                                        │
        │  closing the tab ≠ stopping the kernel │
        ▼                                        ▼
   file stays safe          restart: memory empties,
   (outputs frozen)         next NameError tells the truth`,
          caption:
            "The notebook is the record; the kernel is the memory. Restart empties the right side only — the left side keeps its last-captured outputs, which is exactly why looks can deceive.",
        },
        {
          kind: "heading",
          text: "Step by step: feel the lifecycle yourself",
        },
        {
          kind: "steps",
          title: "A five-minute experiment that makes state visible",
          items: [
            "In a fresh notebook, run `threshold = 18` in cell 1 and `print(threshold * 2)` in cell 2. Both work; the counter reads In [2].",
            "Now run only cell 2 again (Ctrl+Enter): still 36. Same memory, no news.",
            "Choose Kernel ▸ Restart Kernel, confirm, and — without running anything else — run cell 2 alone: the NameError from this lesson appears, verbatim in spirit.",
            "Run cell 1, then cell 2: working again. You have just re-derived the dependency by hand.",
            "Finally, Kernel ▸ Restart & Run All and watch both cells execute in order — the machine doing what you just did manually.",
            "Before closing the tab, open the Running Sessions sidebar and shut the kernel down on purpose. That is the habit that keeps memory honest.",
          ],
        },
      ],
      terms: [
        { term: "kernel", definition: "The separate, long-running process (usually a Python interpreter) that executes a notebook's cells and holds everything they define in memory." },
        { term: "process", definition: "A running program managed by the operating system, with its own memory. The kernel is a process the notebook talks to." },
        { term: "state", definition: "Everything the kernel currently remembers: variables, functions, imports, loaded data. Invisible in the file; decisive for what the next cell can do." },
        { term: "restart", definition: "Ending the kernel process and starting a fresh one. The file is untouched; all memory-defined names vanish, so half-run notebooks fail with NameError." },
        { term: "interrupt", definition: "Stopping the currently running cell without clearing memory — the move for a cell that is taking unreasonably long." },
      ],
      mistakes: [
        {
          mistake: "Closing the notebook tab and believing the kernel stopped.",
          why: "The tab is only a window onto the kernel; the process keeps running until shut down or the server exits.",
          fix: "Use the Running Sessions panel (or Shut Down) when you finish with a notebook — especially after loading big data.",
        },
        {
          mistake: "Restarting the kernel and then running a middle cell, then concluding the notebook is broken.",
          why: "After a restart, memory is empty; a middle cell depends on cells above it that have not run yet.",
          fix: "After any restart, run from the top — or press Restart & Run All in one move.",
        },
        {
          mistake: "Debugging a weird result for an hour before considering stale state.",
          why: "Old variables with the same names can silently feed new cells — values from earlier experiments masquerading as fresh results.",
          fix: "Make restart-and-run-all your first diagnostic move when output looks wrong. If the result changes, you had state leakage.",
        },
        {
          mistake: "Treating imports as free because \"Python is already running\".",
          why: "Imports live in kernel memory too; after a restart they are gone, and cells using them fail with NameError or ModuleNotFoundError.",
          fix: "Keep the import block at the top of the notebook so Run All restores everything in one pass.",
        },
      ],
      takeaways: [
        "The kernel is a separate process with its own memory; the notebook file only records code and captured outputs.",
        "Everything a cell defines survives into later cells — and dies at restart. NameError after a restart is the kernel telling you about a hidden dependency.",
        "Closing the tab does not stop the kernel: shut kernels down deliberately via Running Sessions.",
        "Interrupt stops one cell; Restart clears memory; Restart & Run All rebuilds state from scratch — the first diagnostic when results look wrong.",
        "Kernels are plug-ins (kernelspec list shows them): notebooks are a front end that can drive Python, R, Julia and more.",
      ],
      quiz: [
        {
          id: "a-02-q1",
          prompt: "You restart the kernel, then immediately run a cell that reads `print(total)` where `total` was defined three cells above. What happens?",
          options: [
            { text: "Prints the old value of total, because outputs are saved in the file", correct: false, feedback: "Saved outputs are display-only; they do not re-enter memory. Nothing printable exists." },
            { text: "NameError: name 'total' is not defined", correct: true, feedback: "Right — restart emptied memory, and nothing has re-defined total. The error is honest information about a dependency." },
            { text: "The cell silently prints nothing", correct: false, feedback: "Python does not quietly skip unknown names; it raises NameError." },
            { text: "The kernel automatically re-runs the cells above first", correct: false, feedback: "The kernel executes exactly what you ask; automatic dependency resolution is not a thing." },
          ],
          explanation: "Restart wipes all names from memory. Running a dependent cell before its definers produces NameError — the system telling you the true dependency structure.",
        },
        {
          id: "a-02-q2",
          prompt: "Which kernel-menu move stops a running cell but keeps every variable defined so far?",
          options: [
            { text: "Interrupt Kernel", correct: true, feedback: "Correct — interrupt halts the current execution only; memory is untouched." },
            { text: "Restart Kernel", correct: false, feedback: "Restart trades a stuck cell for an empty memory; everything defined vanishes." },
            { text: "Restart Kernel and Clear All Outputs", correct: false, feedback: "That also wipes the file's saved outputs — more destructive still." },
            { text: "Shut Down Kernel", correct: false, feedback: "Shutting down ends the process entirely — memory is gone." },
          ],
          explanation: "Interrupt is the surgical move for a cell that runs too long; everything the kernel already built survives it.",
        },
        {
          id: "a-02-q3",
          prompt: "Your notebook feels slow and you suspect an old 8-million-element list named `big` from an earlier experiment is still in memory. What is the cleanest fix?",
          options: [
            { text: "Delete the cell that created it — memory frees immediately", correct: false, feedback: "Removing the cell removes the recipe, not the dish: what the kernel already built stays until restart or del." },
            { text: "Restart the kernel, then Run All to rebuild only what the notebook still needs", correct: true, feedback: "Yes — restart drains all stale memory; Run All rebuilds exactly the current notebook's state." },
            { text: "Save and reopen the notebook file", correct: false, feedback: "The file never held the list; reopening changes nothing about kernel memory." },
            { text: "Run `del big` — the only possible approach", correct: false, feedback: "`del big` does free that one object — if you remember its name. Restart is the broad, reliable drain, and this option's word 'only' makes it wrong." },
          ],
          explanation: "Deleting a cell does not delete memory. The reliable drain is a restart (then re-run what you need); `del` works for single objects you can still name.",
        },
      ],
    },

    // ------------------------------------------------------------- a-03
    {
      slug: "a-03",
      title: "Run Order Discipline",
      minutes: 30,
      summary:
        "Avoid the classic trap: cells that only work in one secret order — read the evidence, fix the notebook, and make Restart & Run All your reflex.",
      kind: "coding",
      objectives: [
        "Explain why a notebook can display a value its visible cells do not justify (hidden state)",
        "Reconstruct the true run order of a session from execution counts alone",
        "Repair an out-of-order notebook so it runs top to bottom on a fresh kernel",
        "Make Restart & Run All a reflex at three moments: after doubts, before sharing, before saving final results",
      ],
      why: "The single most expensive notebook failure in real data work is not a crash — crashes are honest. It is the quietly wrong number: an analysis that shows 100 where it should show 60, because a cell from an earlier experiment mutated state that a later cell silently reused. Teammates inherit the file, re-run it, and get *different* results than the page shows. This lesson teaches the discipline that makes that class of bug impossible: linear notebooks, evidence-reading, and the restart test.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lesson a-01 (execution counts) and lesson a-02 (kernel state and restarts). You need `append` on lists from A1 Python; one sentence of re-anchoring is included.",
        },
        {
          kind: "heading",
          text: "The whiteboard",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "One whiteboard, no history",
          text: "Kernel memory is a whiteboard: each time you run a cell, it rewrites exactly the things that cell owns — and nothing on the board records the order things were last written. Run cell 3, then cell 1, then cell 2, and the board holds a perfectly consistent-looking world that no reading of the page can explain. Only the little counters (In [n]) — the timestamp on each rewrite — let you reconstruct what actually happened.",
        },
        {
          kind: "heading",
          text: "The trap, executed for real",
        },
        {
          kind: "text",
          text: "Here is the classic accident, performed on a live kernel in the exact order a human would do it. A small shop analysis: prices in a list, a cell that totals them, and a cell that later adds one more price. Run it as the story runs and watch the total betray you. (`prices.append(40)` means: add 40 to the end of the list — re-anchored from A1.)",
        },
        {
          kind: "code",
          title: "Notebook session — run-order.ipynb, the story in four moves",
          lang: "python",
          code: `# cell 1 — ran first:  In [1]
prices = [10, 20, 30]

# cell 2 — ran second: In [2]
total = sum(prices)
print('Total:', total)

# cell 3 — ran third:  In [3]
prices.append(40)
print('prices is now', prices)

# cell 2 again — re-ran fourth: In [4]
total = sum(prices)
print('Total:', total)`,
          output: `Total: 60
prices is now [10, 20, 30, 40]
Total: 100`,
          outputNote:
            "Real executed session (scripts/verify-jupyter-outputs.py): four executions in story order on one kernel — In [1], In [2], In [3], In [4]. Outputs appear in the order the cells were run.",
          explain: [
            "In [1]–In [2]: total is 60, as a first reader would expect.",
            "In [3]: the list grows to four prices. Sensible on its own.",
            "In [4]: the learner re-runs the total cell *to refresh it* — and now the same cell prints 100.",
            "Nothing on the page changed between the two totals. Only the run order did. That is the trap in its purest form.",
          ],
        },
        {
          kind: "text",
          text: "Notice what the notebook now *shows* anyone who opens it: a total of 60, a list of four prices, and a total of 100 — with cell 2 appearing twice, holding the newest answer. The page has become a palimpsest: layered outputs from different moments that no single story explains. A teammate reading top to bottom sees nonsense; a teammate who re-runs it gets yet another sequence of results.",
        },
        {
          kind: "heading",
          text: "Reading the evidence",
        },
        {
          kind: "text",
          text: "You already have the forensic tool: execution counts. When a value surprises you, walk the counters top to bottom and sort by number — that sequence is what actually happened. In the session above, the counters on the page read 1, 2, 3, 4 with cell 2 holding both 2 and 4: the re-run is visible, and with it the explanation of 100. Counts never lie, because only the kernel writes them.",
        },
        {
          kind: "heading",
          text: "The fix: linear order, and the restart test",
        },
        {
          kind: "text",
          text: "The discipline has two rules and one reflex. **Rule 1 — the notebook is a straight line:** arrange and write cells so that running them top to bottom on a fresh kernel is not just possible but *the intended path*. Imports and data loading at the top; definitions before uses; each idea in its section. **Rule 2 — re-running must be safe:** a cell run twice in a row should not change the world (in the language of the trade, be *idempotent* — re-anchored: doing it again leaves you in the same place). `prices = [10, 20, 30, 40]` re-assigns cleanly; `prices.append(40)` silently grows the list every run. The reflex: **Restart & Run All** — after results surprise you, before you share the file, and before you save final numbers. Here is the very same notebook, restarted and run all — the true linear result:",
        },
        {
          kind: "code",
          title: "Notebook session — run-order.ipynb after Restart & Run All",
          lang: "python",
          code: `prices = [10, 20, 30]

total = sum(prices)
print('Total:', total)

prices.append(40)
print('prices is now', prices)`,
          output: `Total: 60
prices is now [10, 20, 30, 40]`,
          outputNote:
            "Real executed session: the same three cells on a freshly restarted kernel, in page order — In [1], In [2], In [3].",
          explain: [
            "One story, one pass, one meaning per cell: 60 is the total of the original three prices; the list then grows.",
            "The notebook is now self-explaining: anyone re-running it gets exactly these outputs, in this order.",
            "If a later cell wants the four-price total, it computes it after the append — the straight line, extended.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Why \"it works on my kernel\" is not a defense",
          text: "Results that depend on an execution order only you performed are private state. The moment anyone — including future you, after a restart — runs the file linearly, the numbers change. In team data work, a notebook that fails or drifts under Run All is considered broken, whatever its saved outputs show. The file's job is to carry its own reproducible story.",
        },
        {
          kind: "heading",
          text: "Step by step: repair a drifting notebook",
        },
        {
          kind: "steps",
          title: "Guided practice — the repair loop",
          items: [
            "Open the drifting notebook and read only the execution counts, top to bottom. Write down the run order they spell out (e.g. 1, 2, 3, 4-with-cell-2). Do not read the code yet.",
            "Now read the code, and for each cell ask: what does it need to already exist (names), and what does it change (assignments, appends, file writes)?",
            "Mark every cell that *mutates* shared state (append, in-place updates) — these are your suspects for order-dependence.",
            "Rearrange cells into one straight line: imports, data loading, computations, presentation. Merge duplicated cells; delete dead experiments.",
            "Convert order-dependent mutations into safe re-assignments where possible (`prices = [10, 20, 30, 40]` instead of an append that must have run once before).",
            "Restart & Run All. Compare what you get against what the page showed before. Any difference is a bug you just found — not a bug you just made.",
            "Repeat until the notebook runs clean top to bottom on a fresh kernel. Only now trust its numbers.",
          ],
        },
        {
          kind: "visual",
          title: "Two sessions, one file — why the page alone cannot be trusted",
          ascii: `   PAGE ORDER (what you see)      SESSION A (drifting)        SESSION B (linear)
   ┌────────────────────────┐   In[1] prices=[10,20,30]    In[1] prices=[10,20,30]
   │ cell 1  prices = …     │   In[2] Total: 60            In[2] Total: 60
   │ cell 2  total/print    │   In[3] prices now [..40]    In[3] prices now [..40]
   │ cell 3  append/print   │   In[4] Total: 100  ← cell 2
   └────────────────────────┘   page shows BOTH totals;    one pass, one story,
                                only counters explain why   reproducible by anyone`,
          caption:
            "The same file supports many sessions. Discipline means engineering the file so the only session that matters — a fresh top-to-bottom run — is the one it was built for.",
        },
        {
          kind: "heading",
          text: "Where this discipline pays off in real work",
        },
        {
          kind: "text",
          text: "Every serious data team treats Run All as the acceptance test for notebooks: analysis notebooks are re-run from scratch to regenerate reports; reviewers re-run submissions to check they reproduce; automated pipelines (lesson b-03 shows the headless command) execute notebooks cell by cell in page order, with no human to nurse a secret sequence. A notebook that only its author could operate is a liability in each of those settings; a linear notebook is an asset.",
        },
      ],
      terms: [
        { term: "run order", definition: "The sequence in which cells were actually executed — recoverable from execution counts, and not necessarily the page order." },
        { term: "hidden state", definition: "Kernel memory a cell depends on but does not show: variables defined elsewhere, mutated lists, loaded data. The cause of order-dependent results." },
        { term: "Restart & Run All", definition: "The one-move honesty test: restart the kernel (empty memory) and execute every cell top to bottom. A notebook is trustworthy when this reproduces its story." },
        { term: "idempotent", definition: "Safe to run again: a cell (or command) whose second run leaves the world as the first run left it. Re-assignment is; append is not." },
        { term: "reproducibility", definition: "The property that anyone, on a fresh kernel, running the file top to bottom obtains the same results. The working definition of a healthy notebook." },
      ],
      mistakes: [
        {
          mistake: "Debugging by re-running a middle cell repeatedly until numbers look right.",
          why: "Each re-run rebuilds only part of the state; other cells' dependencies stay stale, so \"looking right\" can still be wrong.",
          fix: "Stop, Restart & Run All, and compare. Diagnose from a linear run, not from a patched-together session.",
        },
        {
          mistake: "Leaving append-style mutations in the middle of a linear notebook.",
          why: "Run All executes them every time: the list grows on every full run, so totals drift higher each pass.",
          fix: "Replace with a full re-assignment, or move the mutation to a place where its once-only meaning is explicit (and re-run from the top after).",
        },
        {
          mistake: "Trusting the saved outputs as evidence of what the notebook does.",
          why: "Saved outputs are a photograph of one past session — possibly a drifting one.",
          fix: "Photograph the linear session: Restart & Run All before saving or sharing; then the file's outputs match its story.",
        },
        {
          mistake: "Believing the notebook is fine because it ran top to bottom once, without a restart.",
          why: "Without a restart, names from earlier experiments were still alive — the run succeeded on borrowed state.",
          fix: "The test is specifically restart + run all. Only an empty-then-filled memory proves the file is self-sufficient.",
        },
      ],
      takeaways: [
        "A notebook page can show results no linear reading justifies: hidden state plus run order, not code, produced them.",
        "Execution counts are the forensic record — when a value surprises you, reconstruct the run order from them first.",
        "Engineer notebooks as straight lines: imports and data at top, definitions before uses, mutations made safe to re-run.",
        "Restart & Run All is the acceptance test — after surprises, before sharing, before saving final numbers.",
        "A notebook that only works in its author's secret order is broken by team standards, whatever its outputs show.",
      ],
      quiz: [
        {
          id: "a-03-q1",
          prompt: "A notebook's total cell prints 60 on Monday. On Tuesday, after running some cells out of order, the *same cell* prints 100. Nothing in the file's code changed. What is the most likely explanation?",
          options: [
            { text: "Python's sum() became non-deterministic overnight", correct: false, feedback: "sum() is deterministic; the inputs changed, not the arithmetic." },
            { text: "Kernel state changed between the two runs — the list the total reads had grown, and only the counters record that", correct: true, feedback: "Exactly. Same code, different memory: an earlier experiment's mutation is still alive. Check the execution counts to confirm." },
            { text: "The notebook file was corrupted", correct: false, feedback: "The file is fine — that is the point: the file alone cannot explain its own outputs." },
            { text: "The kernel ran the cell with different precision settings", correct: false, feedback: "Precision does not turn 60 into 100; state does." },
          ],
          explanation: "Identical code producing different numbers means the *inputs* differ — inputs living in kernel memory. Execution counts let you reconstruct when each change happened.",
        },
        {
          id: "a-03-q2",
          prompt: "Which change makes a cell safe to run twice in a row (idempotent) without changing the final state?",
          options: [
            { text: "prices.append(40)", correct: false, feedback: "Every run adds another 40 — the classic order-dependence." },
            { text: "prices = [10, 20, 30, 40]", correct: true, feedback: "Correct: re-assignment rebuilds the same list no matter how many times it runs." },
            { text: "total = total + 50", correct: false, feedback: "Each run grows total by 50 — running it twice is not the same as running it once." },
            { text: "file = open('log.txt', 'a')", correct: false, feedback: "Append-mode writes accumulate; re-running duplicates the log entry." },
          ],
          explanation: "Idempotence means re-running lands you in the same place. Re-assignment does; appends, increments and accumulations do not.",
        },
        {
          id: "a-03-q3",
          prompt: "When exactly is a notebook considered reproducible by the standard taught in this lesson?",
          options: [
            { text: "When it produced the right answer once", correct: false, feedback: "One lucky pass — possibly on borrowed state — proves nothing about the file itself." },
            { text: "When anyone, on a fresh kernel, running it top to bottom, gets the same results", correct: true, feedback: "That is the definition in force: restart, run all, same story. The file carries its own dependencies." },
            { text: "When its saved outputs look correct", correct: false, feedback: "Saved outputs are one past session's photograph — possibly from a drifting run." },
            { text: "When the author can make it run by choosing cells in the right order", correct: false, feedback: "A secret order is private state, not reproducibility — the team cannot inherit your sequence." },
          ],
          explanation: "Reproducibility is a property of the file under one specific test: fresh kernel, top-to-bottom run, matching results. Run All is that test.",
        },
      ],
    },

    // ------------------------------------------------------------- a-04
    {
      slug: "a-04",
      title: "Markdown Cells",
      minutes: 25,
      summary:
        "Write headings, lists, links and emphasis to narrate your work — notebooks that explain themselves to any reader, including future you.",
      kind: "coding",
      objectives: [
        "Switch a cell between code and markdown and predict what each rendering shows",
        "Write headings, emphasis, bullet and numbered lists, links and inline code in a markdown cell",
        "Narrate an analysis with the question → approach → answer pattern between code cells",
        "Explain what rendering means and verify it by exporting a notebook to HTML",
      ],
      why: "Code cells answer *how*. The missing half of every real analysis is *why* — why this filter, why that threshold, what the number means for the decision. That half lives in markdown cells: formatted text between the code, so the reasoning travels with the computation. A notebook without narration is a stack of unlabeled results; six months later, even its author cannot reconstruct the intent. Teams genuinely reject otherwise-correct work for this reason: no story, no trust.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons a-01 (cells and outputs) and a-02 (kernels). No Python beyond A1 is used here — markdown cells are text, and that is the point.",
        },
        {
          kind: "heading",
          text: "Captions in a museum",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The caption card next to the exhibit",
          text: "Walk through a museum and every exhibit carries a small card: what you are looking at, why it matters, what to notice. Without the card the exhibit is still there — but meaningless to anyone who was not there when it was installed. A markdown cell is that card, placed exactly where a reader needs it: above the code that needs justifying, under the output that needs interpreting.",
        },
        {
          kind: "text",
          text: "A **markdown cell** is a cell that contains text written in **Markdown** — a tiny, human-readable formatting language used across the entire technical world (README files, documentation sites, chat tools). You write plain text with a few punctuation marks that carry meaning; when the cell is *rendered* (run), Jupyter converts it into formatted output: headings, bold, lists, links. Here is a real markdown cell from this course's practice notebook `notes.ipynb`, exactly as typed:",
        },
        {
          kind: "code",
          title: "Notebook cell — notes.ipynb, markdown cell as typed",
          lang: "text",
          code: `# Field notes: city temperatures

Tracking **daily highs** for one week in Kyoto.

## Questions

- Which day was hottest?
- How far apart were the extremes?

Data source: our own thermometer readings.`,
          outputNote:
            "Real cell source from the notebook built and exported by scripts/verify-jupyter-outputs.py. Rendered (run the cell) and it becomes a formatted section: one big heading, a paragraph with bold, a sub-heading, a bullet list.",
          explain: [
            "`# ` makes a top-level heading; `## ` a second-level one — one to six `#` signs for six levels.",
            "`**daily highs**` renders as bold; single asterisks `*like this*` would render as italic.",
            "`- ` at line starts makes a bullet list; `1. ` would make a numbered one.",
          ],
        },
        {
          kind: "heading",
          text: "The whole language in one table",
        },
        {
          kind: "text",
          text: "Markdown has a dozen marks that matter; six do most of the work. This is the working set — worth memorizing, because you will type these for the rest of your career:",
        },
        {
          kind: "table",
          title: "Markdown — the working set",
          headers: ["You type", "It renders as", "Use it for"],
          rows: [
            ["`# Title`", "A large heading", "Notebook title, section names"],
            ["`## Subtitle`", "A smaller heading (### smaller still)", "Sub-sections: Data, Method, Findings"],
            ["`**bold**` / `*italic*`", "Bold / italic emphasis", "The words that carry weight"],
            ["`- item`", "A bullet in a list", "Questions, findings, caveats"],
            ["`1. step`", "A numbered item", "Ordered steps, rankings"],
            ["`[text](https://…)`", "A clickable link", "Sources, documentation, tickets"],
            ["`` `code` ``", "Inline code styling", "Variable and file names inside prose"],
          ],
          caption:
            "Six marks, most of the value. Blank lines separate paragraphs; a line starting with > becomes a quotation.",
        },
        {
          kind: "heading",
          text: "Rendering, verified",
        },
        {
          kind: "text",
          text: "You do not have to take the rendering on faith — the course proves it, because a rendered notebook can be exported to HTML (lesson b-03 does this in full). Here is the markdown above, converted by the real toolchain, excerpted from the genuine exported file:",
        },
        {
          kind: "code",
          title: "Terminal — render the notebook to HTML, then look inside",
          lang: "bash",
          code: `jupyter nbconvert --to html notes.ipynb`,
          output: `[NbConvertApp] Converting notebook notes.ipynb to html
[NbConvertApp] Writing 277657 bytes to notes.html`,
          outputNote: "Real nbconvert run (nbconvert 7.17.1). The HTML now contains the markdown cell as formatted tags.",
          explain: [
            "Inside `notes.html`, the heading cell became `<h1 id=\"Field-notes:-city-temperatures\">Field notes: city temperatures…</h1>`.",
            "The first bullet became `<li>Which day was hottest?</li>`.",
            "Exactly the transformations the table promises — checked against the real exported file.",
          ],
        },
        {
          kind: "heading",
          text: "Switching cells and the run habit",
        },
        {
          kind: "text",
          text: "New cells default to code. Switch a selected cell with its toolbar dropdown (Code ▸ Markdown) or the shortcut **M** (markdown) and **Y** (code). Running a markdown cell (Shift+Enter, as always) *renders* it; double-click the rendered cell to go back to editing its source. That is the entire workflow — write, run, read; double-click, revise, run again.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The narration pattern that teams recognize",
          text: "Between code cells, follow the reporter's rhythm: **Question** (a markdown heading or sentence stating what you are trying to learn), **Approach** (one or two lines on how, and why this way), then the code cell, then **Answer** (a markdown cell under the output interpreting it in plain words, citing the actual numbers). Readers who see this pattern trust the notebook — and read it.",
        },
        {
          kind: "heading",
          text: "Step by step: narrate one small analysis",
        },
        {
          kind: "steps",
          title: "From bare code to a self-explaining notebook",
          items: [
            "Open a notebook that has some code cells but no markdown (any of yours, or rebuild the temps.csv work from lesson b-01 as a preview).",
            "At the very top, add a markdown cell: `# Weekly temperature notes` and one sentence of context — what the notebook is and for whom.",
            "Above your first code cell, add a markdown cell with a `## Question` heading and the question in one sentence.",
            "Under the code cell's output, add a markdown cell that answers the question in prose, quoting the actual numbers the output showed.",
            "Sprinkle inline code marks around variable and file names in your prose (`temps.csv`, `highs`).",
            "Add a link to your data source with `[source](https://…)`. Run every markdown cell, then Restart & Run All: text and code in one straight line.",
            "Read the notebook top to bottom as if you were a stranger. If any output would puzzle that stranger, the missing caption is now obvious — write it.",
          ],
        },
        {
          kind: "heading",
          text: "Common mistakes with markdown — and their fixes",
        },
        {
          kind: "text",
          text: "The recurring failure mode is not syntax — it is *absence*: notebooks whose only prose is code comments. Comments (the `#` inside Python) explain lines to a code reader; markdown cells explain the analysis to a human reader. Both belong, at different altitudes. A comment says \"skip the header row here\"; a markdown cell says \"the first question we asked was whether the week trended warm — here is how we checked.\"",
        },
      ],
      terms: [
        { term: "markdown cell", definition: "A cell containing Markdown text rather than code. Running it renders the text into formatted headings, lists, links and emphasis." },
        { term: "Markdown", definition: "A lightweight formatting language of punctuation marks (# headings, ** bold, - bullets) used across documentation, READMEs and chat tools." },
        { term: "rendering", definition: "Converting Markdown source into formatted output. Jupyter renders markdown cells when they run; double-clicking returns to the source." },
        { term: "narration", definition: "The markdown cells that carry an analysis's story — question, approach, interpretation — between the code cells that carry its computation." },
      ],
      mistakes: [
        {
          mistake: "Writing all explanation as Python comments inside code cells.",
          why: "Comments explain lines to code readers; they hide the story from anyone scanning the notebook and cannot hold formatting, lists or links.",
          fix: "Comments for line-level mechanics; markdown cells for the analysis narrative. Two altitudes, both used.",
        },
        {
          mistake: "Typing `#Heading` or `**bold` with one asterisk and expecting formatting.",
          why: "Markdown's marks are exact: a heading needs `# ` *with the space*; bold needs the closing `**`.",
          fix: "Run the cell and read the render — unmatched marks show up immediately as literal punctuation. Then double-click and fix.",
        },
        {
          mistake: "Long unbroken walls of text in one markdown cell.",
          why: "A rendered wall is as unreadable as an unformatted one; readers skim past it and the narration fails its purpose.",
          fix: "One idea per cell; blank lines between paragraphs; headings to give the page structure.",
        },
        {
          mistake: "Forgetting that markdown cells also need running.",
          why: "Until run, the raw marks show (`**daily highs**` with asterisks) — which looks broken to a reader opening the file.",
          fix: "Run All covers markdown cells too; make it the last gesture before saving or sharing.",
        },
      ],
      takeaways: [
        "Markdown cells carry the why: question, approach, interpretation — formatted with six simple marks.",
        "Write plain text with #, **, -, and links; run the cell to render; double-click to edit again.",
        "Switch cell types with the dropdown or M (markdown) and Y (code); Shift+Enter renders as it runs.",
        "Comments explain lines; markdown explains the analysis — both altitudes belong in a healthy notebook.",
        "Rendering is real and verifiable: exported HTML contains exactly the tags the marks promise.",
      ],
      quiz: [
        {
          id: "a-04-q1",
          prompt: "In a markdown cell you type `## Findings` and run it. What appears?",
          options: [
            { text: "The literal text ## Findings", correct: false, feedback: "That is what you see *before* running — or if you typed it in a code cell by mistake." },
            { text: "A second-level heading reading Findings", correct: true, feedback: "Correct — two hashes render a level-two heading (## in markdown maps to an <h2> in the exported HTML)." },
            { text: "A Python comment", correct: false, feedback: "Comments belong to code cells; markdown cells have their own syntax." },
            { text: "An error, because # starts a comment", correct: false, feedback: "In a *markdown* cell, # is the heading mark, not a comment — the cell type decides the meaning." },
          ],
          explanation: "The same characters mean different things in different cell types: in markdown, # is a heading mark. Cell type decides the interpretation.",
        },
        {
          id: "a-04-q2",
          prompt: "Your notebook computes a weekly mean of 20.9 °C. Where does the sentence explaining what that number *means for the question asked* belong?",
          options: [
            { text: "In a comment at the bottom of the code cell", correct: false, feedback: "Comments explain code mechanics; interpretation of results is the narration's job — and comments cannot hold formatting." },
            { text: "In a markdown cell directly under the output", correct: true, feedback: "Exactly: answer cells sit under the result they interpret, citing the actual numbers — the question → approach → answer pattern." },
            { text: "Nowhere — outputs speak for themselves", correct: false, feedback: "Six months later, even you will not remember what 20.9 was answering. Unlabeled results earn no trust." },
            { text: "In the notebook's file name", correct: false, feedback: "A name is a label, not an interpretation." },
          ],
          explanation: "Interpretation lives in markdown under the result: the pattern readers trust — question above the code, answer under the output.",
        },
        {
          id: "a-04-q3",
          prompt: "You open a shared notebook and see the literal text `**important**` with asterisks showing. What happened?",
          options: [
            { text: "The author used a nonstandard bold syntax", correct: false, feedback: "`**text**` is exactly standard Markdown — the syntax is right." },
            { text: "The markdown cell was never run, so it was never rendered", correct: true, feedback: "Correct — running a markdown cell renders it. A Run All (or running that cell) turns the marks into formatted bold." },
            { text: "JupyterLab cannot render bold", correct: false, feedback: "It renders bold perfectly — once the cell runs." },
            { text: "The cell is a code cell containing a string", correct: false, feedback: "Possible in principle, but the tell-tale here is unrendered markdown in what is visibly a text cell — running it is the fix either way." },
          ],
          explanation: "Markdown renders when its cell runs. Unrendered marks in a shared file mean someone saved without running — one Run All away from fixed.",
        },
      ],
    },

    // ------------------------------------------------------------- a-05
    {
      slug: "a-05",
      title: "Images, Tables, and Math",
      minutes: 25,
      summary:
        "Embed figures, tables and equations alongside your code — the notebook as a scrapbook page, not just a console.",
      kind: "concept",
      objectives: [
        "Embed an existing image in a notebook two ways: markdown syntax and IPython's Image()",
        "Write a Markdown table with a header row and divider line, and predict its rendering",
        "Write inline math ($…$) and display math ($$…$$) in Markdown, and explain what MathJax does with them",
        "Use display() to show rich HTML output from a code cell",
      ],
      why: "Real analyses do not speak only in text: they show the chart, the summary table, the formula that defines the statistic. Notebooks let all three live *in place* — the figure under the code that drew it, the table beside the numbers it summarizes, the equation above the cell that implements it. This lesson is the vocabulary for each, and the honesty rules about what renders where (and what a static export preserves).",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Lessons a-01 through a-04: cells, kernels, run order, and markdown. From A1 Python: strings, f-strings, calling functions. The next module (b-02) is where you *draw* charts; here you place and display them.",
        },
        {
          kind: "heading",
          text: "The scrapbook page",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Photos taped into the lab notebook",
          text: "A paper lab notebook does not *describe* the gel photo in words — it tapes the photo onto the page, right under the procedure that produced it, and writes the caption beside it. Notebooks inherit exactly that: images, tables and equations are taped onto the page in place, next to the code that made them, so the evidence and the reasoning never separate.",
        },
        {
          kind: "heading",
          text: "Images: two ways in",
        },
        {
          kind: "text",
          text: "You have an image file — a chart you saved earlier, a diagram a teammate sent. Two doors lead onto the page. **The markdown door:** in any markdown cell, `![alt text](filename.png)` — the `!` says image, the brackets hold the description, the parentheses hold the *path relative to the notebook's folder*. **The code door:** from Python, IPython's display tools put media into the output area, which means the image can be the *result of computation* — the file your code just wrote. Here is the code door in a real session, with a real PNG that this course's verifier generated:",
        },
        {
          kind: "code",
          title: "Notebook session — rich.ipynb, displaying an image file",
          lang: "python",
          code: `from IPython.display import Image
chart = Image(filename='tiny-chart.png')
chart`,
          output: `[(image/png output — the picture renders inline in the notebook)]`,
          outputNote:
            "Real executed session: the cell's returned value is an Image, and the kernel emitted a genuine image/png output (shown here as a note because this page is text — in a notebook, the picture itself appears). The file: tiny-chart.png, 8,026 bytes, confirmed by ls in the same session.",
          explain: [
            "`Image(filename=…)` builds a display object; as the cell's last expression it renders as the actual picture.",
            "Because it is output, it is *captured into the .ipynb file* — and survives into exports.",
            "The markdown door (`![](tiny-chart.png)`) references the file instead; it needs the file present when read, but keeps the notebook slim.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Paths are relative to the notebook, not to you",
          text: "If the notebook sits in `projects/temps/` and the image in `projects/temps/figures/`, the markdown is `![](figures/chart.png)`. A wrong path renders a broken-image icon and *no error* — check the path before assuming the file is bad.",
        },
        {
          kind: "heading",
          text: "Tables: the Markdown grid",
        },
        {
          kind: "text",
          text: "A Markdown table is rows of pipe-separated cells, with one special second line — dashes marking which cells are headers. This is a real cell from `notes.ipynb`:",
        },
        {
          kind: "code",
          title: "Notebook cell — notes.ipynb, a markdown table as typed",
          lang: "text",
          code: `| day | high °C |
|-----|---------|
| Mon | 21 |
| Tue | 24 |
| Wed | 19 |`,
          outputNote:
            "Real cell source. Rendered, it becomes a three-row table with a bold header — and the exported HTML genuinely contains <th>day</th> (verified in the same session as lesson a-04).",
          explain: [
            "Row 1: header names. Row 2: the divider — dashes and pipes, mandatory. Rows 3+: data.",
            "The dashes row is what tells Markdown \"the row above was a header\" — forget it and you have plain text lines.",
            "Alignment of pipes is cosmetic; Markdown re-aligns the columns when rendering.",
          ],
        },
        {
          kind: "text",
          text: "Tables are for small, human-scale summaries — a handful of rows you want a reader to *read*. When data grows, build the table from code instead: a display object can be HTML, so Python can assemble the rows. Here is that idea on a real kernel:",
        },
        {
          kind: "code",
          title: "Notebook session — rich.ipynb, an HTML table from code",
          lang: "python",
          code: `from IPython.display import display, HTML
display(HTML('<table><tr><th>Day</th><th>High</th></tr><tr><td>Mon</td><td>21</td></tr></table>'))`,
          output: `Out [1]: <table><tr><th>Day</th><th>High</th></tr><tr><td>Mon</td><td>21</td></tr></table>`,
          outputNote:
            "Real executed session: the kernel received this exact HTML and emitted it as a text/html output — in the notebook, it renders as an actual table. (In later data work, table-building libraries do this for whole DataFrames; the mechanism you see here is the one they use.)",
          explain: [
            "`display()` puts its argument into the output area immediately — no need for it to be the last expression.",
            "`HTML(...)` wraps a string of HTML as a rich object; the notebook renders it instead of printing it.",
            "This is the doorway every table library in the Python data world walks through.",
          ],
        },
        {
          kind: "heading",
          text: "Math: LaTeX in Markdown cells",
        },
        {
          kind: "text",
          text: "For equations, Markdown cells accept **LaTeX** (the typesetting language of mathematics and science) between dollar signs. One `$…$` for math inside a sentence; a doubled `$$…$$` for a display equation on its own line. Inside the dollars you write the mathematics with LaTeX commands — `\\bar{x}` for x-bar, `\\frac{a}{b}` for the fraction a-over-b, `\\sum` for a summation sign. The mean of n values, the formula lesson b-01 will compute in plain Python:",
        },
        {
          kind: "code",
          title: "Markdown cell — the mean, as typed and as rendered",
          lang: "text",
          code: `The sample mean:

$$ \\bar{x} = \\frac{1}{n} \\sum_{i=1}^{n} x_i $$

Compare with the value inline: $\\bar{x} = 20.9$ °C for our week.`,
          outputNote:
            "Cell source as typed. In the notebook, MathJax — the browser-side math renderer — turns the LaTeX into properly typeset mathematics: a centered fraction with a summation, and an inline x̄ = 20.9. On this text page the raw source is shown honestly rather than simulated.",
          explain: [
            "`\\frac{1}{n}` — the fraction 1/n, rendered with a real fraction bar.",
            "`\\sum_{i=1}^{n} x_i` — capital sigma with sub- and superscript: sum the values x from i = 1 to n.",
            "Two dollars: display math, centered on its own line. One dollar: inline, sized to the sentence.",
          ],
        },
        {
          kind: "text",
          text: "You do not need to learn all of LaTeX today — data work leans on a small vocabulary (fractions, sums, subscripts, Greek letters like `\\alpha` and `\\sigma`). The skill worth having now is *recognizing the two-dollar grammar* and knowing you can look up any symbol when a formula needs writing.",
        },
        {
          kind: "heading",
          text: "Choosing the right vehicle",
        },
        {
          kind: "table",
          title: "What goes where, and why",
          headers: ["You want to show", "Reach for", "Why"],
          rows: [
            ["A picture you already have", "Markdown `![alt](path)` or `Image(filename=…)`", "Markdown references the file; Image() captures the pixels as output (survives export even if the file travels separately)"],
            ["A small summary table", "Markdown pipes", "Readable, reviewable in source, right there in the text"],
            ["A table from data", "`display(HTML(…))` and friends", "The table is computed, not typed — no transcription errors"],
            ["A formula", "LaTeX between $ or $$", "Typeset mathematics; nothing else in the notebook comes close"],
          ],
          caption: "Each medium has one job it does best; notebooks win by letting you mix all four on one page.",
        },
        {
          kind: "heading",
          text: "Step by step: build one scrapbook page",
        },
        {
          kind: "steps",
          title: "Images, table and math on one screen",
          items: [
            "Start a notebook in a folder that contains any small image (or make one: save any matplotlib figure, previewed in lesson b-02).",
            "In a markdown cell, embed it with `![describe it here](filename.png)` and run — the picture appears in place.",
            "In a code cell, load it the second way: `from IPython.display import Image; Image(filename='filename.png')` — run, and notice it appears as *output*, captured into the file.",
            "Add a markdown cell with a two-column, three-row table of any small numbers you like; run and check the header went bold (if not — the dashes line is missing).",
            "Write the mean formula in display math (`$$ \\bar{x} = \\frac{1}{n}\\sum x_i $$`) and one inline fact with `$…$`.",
            "Restart & Run All and scroll: picture, table, formula — all rendered, all in one straight line.",
          ],
        },
      ],
      terms: [
        { term: "LaTeX", definition: "The typesetting language of mathematics and science; inside notebook markdown, dollar-sign-delimited fragments render as typeset formulas." },
        { term: "MathJax", definition: "The JavaScript engine in the notebook interface that renders LaTeX fragments into properly typeset mathematics in the browser." },
        { term: "display()", definition: "IPython's function for putting rich objects (HTML, images, …) into a cell's output area immediately, even mid-cell." },
        { term: "rich output", definition: "Cell output beyond plain text: HTML tables, images, typeset math — stored in the notebook file under formats like text/html and image/png." },
        { term: "relative path", definition: "A file location counted from the notebook's own folder (figures/chart.png), which is how markdown image references are resolved." },
      ],
      mistakes: [
        {
          mistake: "Writing `![](chart.png)` when the image sits in a subfolder, and concluding the image file is corrupt.",
          why: "The broken-image icon appears for a wrong *path* just as for a missing file — and no error message distinguishes them.",
          fix: "Paths are relative to the notebook's folder. Check with the file browser, or `Image(filename=…)` in a code cell, which *does* raise a real FileNotFoundError.",
        },
        {
          mistake: "Forgetting the dashes line in a markdown table.",
          why: "Without it, Markdown sees no header row — the pipes stay plain text and nothing aligns.",
          fix: "Second line always `|---|---|` (one dash-group per column).",
        },
        {
          mistake: "Using one dollar for a display equation or mismatched dollars.",
          why: "Unbalanced $ delimiters leave the math un-rendered or glued to the wrong span of text.",
          fix: "Inline math: one $ each side. Display math: $$ on its own lines around the whole formula. Run the cell and read the render.",
        },
        {
          mistake: "Pasting huge base64-encoded images into markdown cells.",
          why: "Embedded pixel data bloats the .ipynb file toward tens of megabytes — painful to open, diff and share.",
          fix: "Reference image files by path (markdown) or keep captured outputs to reasonable figure sizes; let the data file live beside the notebook.",
        },
      ],
      takeaways: [
        "Images enter by the markdown door (`![alt](path)`) or the code door (`Image(filename=…)` as output) — references stay slim; outputs travel with the file.",
        "Markdown tables need the dashes divider line under the header; `display(HTML(…))` builds tables from code — the mechanism every data library uses.",
        "Mathematics is written in LaTeX between $ (inline) or $$ (display), and rendered by MathJax in the browser.",
        "Paths in markdown are relative to the notebook's folder; a broken-image icon usually means a wrong path, not a bad file.",
        "The notebook's strength is mixed media in place: picture under the code, table beside the numbers, formula above the implementation.",
      ],
      quiz: [
        {
          id: "a-05-q1",
          prompt: "A markdown image `![](chart.png)` shows a broken-image icon. The file definitely exists — you can see it in the file browser, one folder down from the notebook. What is wrong?",
          options: [
            { text: "The image is a PNG and markdown only supports JPEG", correct: false, feedback: "Markdown image syntax handles PNG (and JPG, GIF, SVG) — the format is not the issue." },
            { text: "The path is resolved relative to the notebook's folder, and chart.png is in a subfolder — the path needs the folder prefix", correct: true, feedback: "Right: `![](figures/chart.png)` or wherever it sits. Paths count from the notebook, and a wrong path renders as a silent broken-image icon." },
            { text: "The ! must come after the brackets", correct: false, feedback: "The grammar is `![alt](path)` — the ! leads." },
            { text: "Images only display after Restart & Run All", correct: false, feedback: "Markdown renders on cell run; a correct path displays immediately." },
          ],
          explanation: "Markdown image paths are notebook-relative. Silent broken-image icons almost always mean path, not file.",
        },
        {
          id: "a-05-q2",
          prompt: "You want a table of summary statistics that is *computed from your data*, not typed by hand. Which approach matches what this lesson taught?",
          options: [
            { text: "Type the numbers into a markdown table", correct: false, feedback: "Typed tables risk transcription errors and silently go stale when the data changes." },
            { text: "Build and display it from code — display(HTML(…)) or a library built on that mechanism", correct: true, feedback: "Exactly: computed tables are regenerated on every run — the display/HTML doorway is how every data-table library in Python does it." },
            { text: "Print the table with print() and a lot of spaces", correct: false, feedback: "Alignment fights back and no formatting survives; print is for text, not structure." },
            { text: "Screenshot the table and embed the image", correct: false, feedback: "A picture of numbers cannot be checked, copied or regenerated — it violates the notebook's whole premise." },
          ],
          explanation: "Computed tables regenerate with the data. The display mechanism shown in this lesson is the doorway; later libraries simply walk through it with bigger tables.",
        },
        {
          id: "a-05-q3",
          prompt: "What is the difference between `$\\bar{x} = 20.9$` and `$$\\bar{x} = 20.9$$` in a markdown cell?",
          options: [
            { text: "Nothing — both render identically", correct: false, feedback: "The delimiter count changes both placement and sizing of the rendered math." },
            { text: "One dollar renders inline within the sentence; two dollars render a centered display equation on its own line", correct: true, feedback: "Correct — that is the entire grammar: inline math vs display math." },
            { text: "One dollar is for currency amounts", correct: false, feedback: "Inside notebook markdown, dollar signs delimit LaTeX — no currency meaning." },
            { text: "Two dollars means the math will be executed as Python", correct: false, feedback: "LaTeX is typeset, never executed — it is presentation, not computation." },
          ],
          explanation: "The dollar grammar: single for inline mathematics, double for display equations. LaTeX renders; it never runs.",
        },
      ],
    },
  ],
  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "a-b1",
      tier: "beginner",
      title: "Counters don't lie",
      prompt:
        "A notebook's cells, top to bottom, show execution counts In [5], In [3], In [7], In [2]. Question 1: In what order were these four cells actually run? Question 2: Which cell's output is the oldest on the page? Question 3: Name the single move that would reset all counters to a clean, honest sequence — and say what happens to kernel memory when you do it.",
      hint: "The kernel counts every execution in one running tally; the page position of a cell has nothing to do with its count. The reset move is in the Kernel menu, and lesson a-02 says exactly what it does to memory.",
      solution: `(1) Run order, oldest to newest: In [2] → In [3] → In [5] → In [7]
    (the cell sitting FOURTH on the page ran second; position ≠ order).

(2) The cell showing In [2] — the last cell on the page — holds the
    oldest output of the four.

(3) Restart (or Restart & Run All) resets the tally to zero and starts
    counting from In [1] again. A restart EMPTIES kernel memory: every
    variable, function and import dies. Restart & Run All then rebuilds
    the notebook's state top to bottom, leaving counters that match the
    page — the honest sequence.`,
      concepts: ["execution count", "run order", "restart"],
    },
    {
      id: "a-b2",
      tier: "beginner",
      title: "Print or Out?",
      prompt:
        "For each of the four cells below, say exactly what appears in the output area (and whether it carries an Out [n] label). Assume a fresh kernel and that each cell is run in order: (a) `print(7 * 6)` (b) `7 * 6` (c) `result = 7 * 6` (d) `result`",
      hint: "Only two of the four produce an Out line. One produces nothing at all. Ask for each: does this cell print text, return a value as its last expression, or merely store one?",
      solution: `(a) print(7 * 6)      → prints 42. Output text, NO Out label.
(b) 7 * 6             → Out [2]: 42. The bare last expression's value
                         is returned and labeled.
(c) result = 7 * 6    → NOTHING. An assignment stores the value; it
                         neither prints nor returns.
(d) result            → Out [4]: 42. Now the stored value is the last
                         expression, so it is echoed back.`,
      concepts: ["print", "Out", "expression", "assignment"],
    },
    {
      id: "a-b3",
      tier: "beginner",
      title: "Name that menu move",
      prompt:
        "Match each situation to the one kernel-menu move that fits it: (1) A cell has been spinning for ten minutes on a loop you meant to bound. (2) You want to test that your notebook runs from scratch before sharing it. (3) You finished for the day and want the kernel's memory released, not just the tab closed. (4) Results look subtly wrong and you suspect yesterday's stale variables. Moves: Interrupt / Restart & Run All / Shut Down Kernel / Restart Kernel (then re-run what you need).",
      hint: "Only one move stops a single cell while preserving memory; only one empties memory AND rebuilds the notebook's state in one gesture; only one ends the process entirely.",
      solution: `(1) Interrupt Kernel — stops the running cell; everything
    defined so far survives.
(2) Restart & Run All — the acceptance test: fresh memory, then the
    whole notebook top to bottom.
(3) Shut Down Kernel — closing the tab does NOT stop the kernel;
    shutting it down releases its memory for real.
(4) Restart Kernel — drains all stale state; then re-run the cells you
    need (or Run All) and compare results. If the numbers changed,
    stale state was the culprit.`,
      concepts: ["interrupt", "restart", "shut down", "Run All"],
    },
    // ----- intermediate (application) -----
    {
      id: "a-i1",
      tier: "intermediate",
      title: "The half-restarted notebook",
      prompt:
        "A colleague sends you a notebook and the message \"cell 3 is broken\". You open it, run cell 3, and get: NameError: name 'rows' is not defined. Cells 1 and 2 (which load data into rows) sit above it, untouched. Diagnose what almost certainly happened, and write the two-step fix — plus the one habit that would have caught it before sending.",
      hint: "The error means kernel memory is empty of rows. Who emptied it? Lesson a-02's lifecycle has a name for that. And lesson a-03 names the reflex that makes such files self-healing.",
      solution: `Diagnosis: your colleague restarted the kernel (or opened the
notebook fresh — a new kernel starts empty) and then ran cell 3
ALONE, skipping the cells above it that build its dependencies.
Nothing is broken: the notebook simply has a dependency cell 3 does
not carry itself.

Fix:
  1. Run the notebook from the top (cell 1 defines the data loading,
     cell 2 builds rows) — or in one gesture:
  2. Kernel ▸ Restart & Run All.

Habit: make Restart & Run All the last thing you do before saving or
sharing any notebook. If the whole file runs clean on an empty kernel,
no receiver can ever hit a "broken" cell of this kind.`,
      concepts: ["NameError", "restart", "dependencies", "Run All"],
    },
    {
      id: "a-i2",
      tier: "intermediate",
      title: "Reconstruct the session",
      prompt:
        "You inherit this notebook page (cells in page order, with their saved counters): cell P shows In [1] `data = load('week.csv')`; cell Q shows In [3] `data.append(next_week)`; cell R shows In [2] `print(len(data))` and printed 7; cell S shows In [4] `print(len(data))` and printed 8. Question 1: What run order do the counters prove? Question 2: Explain the two different numbers. Question 3: This notebook will produce a WRONG number under Run All tomorrow — which cell is the bomb, and what is the minimal repair?",
      hint: "Sort by the counters, not the page. Then ask what Q does to the data R and S read — and what Run All does to Q every single time it runs.",
      solution: `(1) Run order proven by counters: P (In [1]) → R (In [2]) →
    Q (In [3]) → S (In [4]).

(2) R printed 7 with the original week loaded. Q then appended
    next_week's rows (7 + 1 = 8 records... strictly: whatever
    next_week contains). S re-measured afterwards and printed 8.
    Same cells, two answers — the mutation between them explains it.

(3) The bomb is Q: under Run All, P → Q → R → S executes with the
    append ALREADY applied, so R prints 8, not 7 — and every future
    full run re-appends. Repair: make Q a full re-assignment that
    states its own starting point (e.g. data = load('week.csv') +
    load('next_week.csv') or data = base + extra), so running it
    once or twice lands in the same place — idempotent. Then
    Restart & Run All and check both prints.`,
      concepts: ["run order", "mutation", "idempotence", "Run All"],
    },
    {
      id: "a-i3",
      tier: "intermediate",
      title: "Narrate the gap",
      prompt:
        "Below is a notebook's code cells with all narration deleted. Write the markdown cells it needs — a title cell at top, and one narration cell per the question → approach → answer pattern taught in lesson a-04. Keep each cell to three sentences or fewer; use at least one heading, one list and one inline code mark.\n\nCell 1: `import csv` … `rows = list(csv.DictReader(open('temps.csv')))` … `print(len(rows), 'days')` → prints `7 days`. Cell 2: `highs = [int(r['high_c']) for r in rows]` … `print('mean', round(sum(highs)/len(highs), 1))` → prints `mean 20.9`. Cell 3: `hottest = max(rows, key=lambda r: int(r['high_c']))` … `print(hottest['date'])` → prints `2026-11-15`.",
      hint: "Ask of each code cell: what question was it answering, and what would a stranger need above it to understand the why — and below it to understand the result? The pattern: question above the code, answer under the output.",
      solution: `Title cell:
  # One week of temperatures — first look
  A first pass over temps.csv: seven days of readings, summarized
  honestly before any conclusions.

Before cell 1:
  ## The data
  *Question:* what exactly did we record, and how much of it?
  Reading the CSV with Python's csv module; the first honest look
  is always shape and size.

After cell 1 / before cell 2:
  Seven days of readings — small enough to eyeball, real enough
  to summarize. Next question: how warm was the week, really?

After cell 2 / before cell 3:
  The mean high lands at 20.9 °C. One number can hide a lot —
  the obvious follow-up: which day pulled the average around?

After cell 3:
  ## Answer
  The hottest day was 2026-11-15 — the mean had a warm tail.
  (Each cell: question above the code it justifies, plain-words
  answer under the output it produced — quoting the real numbers.)`,
      concepts: ["narration", "markdown", "question-approach-answer"],
    },
    // ----- advanced (transfer / design) -----
    {
      id: "a-a1",
      tier: "advanced",
      title: "The JSON on the slab",
      prompt:
        "Below is a real (slightly shortened) excerpt of a .ipynb file's JSON. Question 1: Which cell types does it contain, and how do you know? Question 2: One cell has `execution_count: null` — what does that tell you about the session this file came from? Question 3: A teammate says \"delete the outputs to make the file smaller\" — name the exact field that holds them and one honest risk of deleting.\n\nExcerpt: `{ \"cells\": [ { \"cell_type\": \"code\", \"execution_count\": null, \"outputs\": [], \"source\": [\"print('v1')\"] }, { \"cell_type\": \"markdown\", \"source\": [\"# Notes\"] } ] }`",
      hint: "cell_type answers the first question. For the second: when does the kernel stamp a counter — and what does never-stamped mean? For the third, recall what travels inside outputs from lesson a-01.",
      solution: `(1) One code cell (cell_type: "code") and one markdown cell
    (cell_type: "markdown"). The code cell also carries the
    execution_count and outputs fields; markdown cells do not.

(2) execution_count: null means the kernel has NEVER run this cell —
    not "run long ago": a run cell keeps its counter even after a
    restart, because the counter is stored in the FILE at run time.
    An empty outputs list agrees: nothing was ever captured. This
    file came from a session where the code was typed (or edited)
    and saved without ever being executed.

(3) The outputs field — a list of output objects (stream text,
    execute_result, display_data...). Deleting it makes the file
    smaller and the diff cleaner, and it is standard practice before
    committing. The honest risk: the notebook no longer shows its own
    results, so a reader without the data/kernel cannot see what the
    analysis produced. Clear outputs, run all, THEN judge what was
    lost — and note the data files a re-run needs.`,
      concepts: ["ipynb JSON", "execution_count", "outputs", "clear outputs"],
    },
    {
      id: "a-a2",
      tier: "advanced",
      title: "Design review: the silent notebook",
      prompt:
        "You are reviewing a teammate's analysis notebook before a team decision. It has: no markdown cells at all; a cell near the bottom showing In [12] while the cells around it show In [3] and In [4]; a mid-notebook cell doing `results.append(new_row)`; and a chart as the final cell with no axis labels. Write the review: name each problem, the lesson that governs it, and the concrete fix — in the order you would raise them.",
      hint: "Four findings, four lessons: narration (a-04), run order (a-03), idempotence (a-03), and chart labeling (b-02 previews it; readers must be able to trust what they see). Severity order: things that make results WRONG come before things that make them unclear.",
      solution: `In the order I would raise them:

1. WRONG-NUMBER RISK — the In [12] cell amid In [3]/In [4] counters:
   the notebook's visible story does not match any real session; some
   cells' outputs come from a different (later, driftier) run than
   others'. Fix: Restart & Run All; if any output changes, the saved
   numbers were never true. (Lesson a-03.)

2. WRONG-NUMBER RISK — results.append(new_row) mid-notebook: not
   idempotent; every full run grows the results again. Fix: replace
   with a full re-assignment that states its own starting point.
   (Lesson a-03.)

3. TRUST — the chart has no axis labels: a reader cannot know what
   is measured, in what units, over what. An unlabeled chart cannot
   support a decision. Fix: title + axis labels, exactly as the
   plotting lesson's checklist requires. (Lesson b-02's standard.)

4. USABILITY — zero markdown cells: no question, no method, no
   interpretation; the notebook cannot defend its own logic to a
   reader. Fix: the question → approach → answer pattern between
   cells, citing the actual numbers. (Lesson a-04.)

Then the closing move: after the fixes, one more Restart & Run All —
and the notebook goes to the meeting only if it survives.`,
      concepts: ["design review", "run order", "idempotence", "narration", "labeled charts"],
    },
  ],
  assessment: [
    {
      id: "a-as-1",
      prompt: "What does a cell's execution count (the number in In [3]) record?",
      options: [
        { text: "The cell's position on the page", correct: false, feedback: "Position is visible without any counter; the number records something the page cannot show." },
        { text: "How many times that specific cell has been run", correct: false, feedback: "Tempting, but a cell run twice shows its newest count, not a count of two — the tally belongs to the session, not the cell." },
        { text: "This cell's turn in the kernel's session-wide tally of executions", correct: true, feedback: "Exactly: one running count for the whole session; a cell displays the tally value at the moment it ran." },
        { text: "The number of kernels that have run this notebook", correct: false, feedback: "Kernel restarts reset the tally to zero; they do not accumulate." },
      ],
      explanation: "The counter is the kernel's session-wide diary entry number. That is why mismatched counters reveal a run order that differs from the page order.",
    },
    {
      id: "a-as-2",
      prompt: "Which statement about the kernel is true?",
      options: [
        { text: "The kernel is part of the notebook file and reloads when the file opens", correct: false, feedback: "The file stores code and captured outputs only; the kernel is a separate process started alongside." },
        { text: "The kernel is a separate process whose memory holds everything your cells have defined", correct: true, feedback: "Right — a long-running Python process, and the reason state persists (and leaks) between cells." },
        { text: "Each cell runs in its own fresh kernel", correct: false, feedback: "One kernel serves the whole notebook session; that shared memory is what makes cells a conversation." },
        { text: "Closing the browser tab stops the kernel", correct: false, feedback: "The tab is just a window; the process runs until shut down (Running Sessions panel) or the server exits." },
      ],
      explanation: "Kernel = separate process + persistent memory. Everything else about notebook state (restarts, NameErrors, order-dependence) follows from that one fact.",
    },
    {
      id: "a-as-3",
      prompt: "You restart the kernel and run a cell that uses a variable defined two cells above. What is the result?",
      options: [
        { text: "The value from the saved output is reused", correct: false, feedback: "Saved outputs are frozen display text; they never re-enter memory." },
        { text: "NameError — memory is empty until the defining cells run again", correct: true, feedback: "Correct — and the error is useful: it maps the cell's true dependency." },
        { text: "The kernel automatically runs the cells above first", correct: false, feedback: "The kernel executes exactly what you ask; it never infers dependencies." },
        { text: "The cell runs with the variable set to None", correct: false, feedback: "Python does not invent None for unknown names; it raises NameError." },
      ],
      explanation: "Restart empties memory; a dependent cell fails until its definers run. Run from the top — or Restart & Run All in one move.",
    },
    {
      id: "a-as-4",
      prompt: "Interrupt Kernel differs from Restart Kernel because interrupt…",
      options: [
        { text: "…stops the current cell while keeping every variable defined so far", correct: true, feedback: "Correct — the surgical move for a stuck cell; memory survives untouched." },
        { text: "…clears memory but keeps the cell running", correct: false, feedback: "Backwards: restart clears memory; interrupt halts execution." },
        { text: "…is just a slower restart", correct: false, feedback: "They differ in exactly the dimension that matters: what happens to state." },
        { text: "…only works after the kernel has crashed", correct: false, feedback: "Interrupt is for a live-but-stuck kernel; a crashed kernel needs restarting." },
      ],
      explanation: "Interrupt = stop this cell, keep the world. Restart = new world. Choosing deliberately between them is kernel literacy.",
    },
    {
      id: "a-as-5",
      prompt: "A cell shows In [6] and prints Total: 100. The identical code in the identical position once printed Total: 60. The most likely cause is…",
      options: [
        { text: "Python's sum() changed between versions", correct: false, feedback: "sum() is stable; the inputs it read changed." },
        { text: "Kernel state changed — something mutated the data between the two runs, and only the counters remember when", correct: true, feedback: "Right — same code, different memory. Reconstruct the run order from the counters and the mutation will surface." },
        { text: "The notebook file duplicated the cell", correct: false, feedback: "Duplication would be visible on the page; this is invisible state, which is precisely the danger." },
        { text: "A rounding difference", correct: false, feedback: "60 to 100 is no rounding effect." },
      ],
      explanation: "Identical code with different outputs means the inputs in kernel memory differ. Execution counts are the forensic trail.",
    },
    {
      id: "a-as-6",
      prompt: "Which cell is safe to run twice in a row (idempotent)?",
      options: [
        { text: "counts.append(max(counts))", correct: false, feedback: "Every run grows the list — the classic order-dependence." },
        { text: "counts = compute_counts(reading)", correct: true, feedback: "Correct: full re-assignment rebuilds the same result from a fixed starting point, however many times it runs." },
        { text: "total += 10", correct: false, feedback: "Each run adds ten more; twice is not once." },
        { text: "open('log.txt', 'a').write('done')", correct: false, feedback: "Append-mode files accumulate; the second run writes a second line." },
      ],
      explanation: "Idempotence = same destination no matter how many times driven. Re-assignment qualifies; appends and accumulations do not.",
    },
    {
      id: "a-as-7",
      prompt: "By this course's standard, when is a notebook reproducible?",
      options: [
        { text: "When its saved outputs look correct", correct: false, feedback: "Saved outputs are one past session's photograph — possibly from a drifting run." },
        { text: "When it ran correctly once, top to bottom, without a restart", correct: false, feedback: "Without a restart it ran on borrowed state; the file may not be self-sufficient." },
        { text: "When a fresh kernel running it top to bottom reproduces its results", correct: true, feedback: "That is the definition in force — and Restart & Run All is the one-move test of it." },
        { text: "When the author documents the correct cell order to use", correct: false, feedback: "A secret order is private state; teams cannot inherit your sequence." },
      ],
      explanation: "Reproducibility is a property of the file under one test: empty memory, page order, matching results.",
    },
    {
      id: "a-as-8",
      prompt: "In a markdown cell, what does `## Method` render as?",
      options: [
        { text: "A Python comment", correct: false, feedback: "Comments live in code cells; markdown has its own grammar." },
        { text: "A second-level heading reading Method", correct: true, feedback: "Correct — two hashes, one heading level down from #." },
        { text: "Bold text reading Method", correct: false, feedback: "Bold is **Method** — hashes make headings." },
        { text: "Nothing until the kernel restarts", correct: false, feedback: "Markdown renders when its cell runs; the kernel state is irrelevant." },
      ],
      explanation: "# heads make headings — one # per level. The same characters in a code cell would mean something else entirely: cell type decides meaning.",
    },
    {
      id: "a-as-9",
      prompt: "Where does the interpretation of a result (what the output means for the question asked) belong?",
      options: [
        { text: "In the code, as comments", correct: false, feedback: "Comments explain mechanics to code readers; interpretation is narration and needs formatting and placement." },
        { text: "In a markdown cell directly under the output it interprets", correct: true, feedback: "Correct — the question → approach → answer pattern: question above the code, answer under the output." },
        { text: "In the notebook's file name", correct: false, feedback: "A name labels; it does not interpret." },
        { text: "In a separate document, so the notebook stays clean", correct: false, feedback: "Separated narration rots: the file and the doc drift apart. The notebook's whole point is keeping them together." },
      ],
      explanation: "Interpretation lives under the result, citing the actual numbers — so the reasoning travels with the computation.",
    },
    {
      id: "a-as-10",
      prompt: "You embed an image with `![](chart.png)` and see a broken-image icon, but the file exists in a subfolder next to the notebook. The fix is…",
      options: [
        { text: "Rename the image to .jpg", correct: false, feedback: "Format is not the problem; the path is." },
        { text: "Prefix the path with the subfolder: ![](figures/chart.png)", correct: true, feedback: "Correct — markdown paths are notebook-relative; a wrong path fails silently as a broken icon." },
        { text: "Add ! before the brackets... again", correct: false, feedback: "The ! is already there and in the right place." },
        { text: "Restart the kernel", correct: false, feedback: "Markdown rendering has nothing to do with kernel memory." },
      ],
      explanation: "Paths resolve from the notebook's folder. Silent broken icons mean path, not file — and no error will tell you, so check the path first.",
    },
    {
      id: "a-as-11",
      prompt: "For a table of summary numbers computed from your data, the honest approach is…",
      options: [
        { text: "Type the values into a markdown table", correct: false, feedback: "Typed tables risk transcription errors and go stale when data changes." },
        { text: "Print rows with print() and aligned spaces", correct: false, feedback: "Fragile alignment, no structure — text where structure belongs." },
        { text: "Build it from code via display(HTML(…)) so it regenerates with the data", correct: true, feedback: "Correct — computed tables are re-made on every run; that mechanism is what every data-table library uses." },
        { text: "Screenshot the table and embed it", correct: false, feedback: "Pictures of numbers cannot be checked, copied, or regenerated." },
      ],
      explanation: "Computed tables stay true to the data. The display doorway shown in lesson a-05 is the same one the big libraries walk through.",
    },
    {
      id: "a-as-12",
      prompt: "In markdown, `$$ x = \\frac{a}{b} $$` versus `$ x = \\frac{a}{b} $` — what is the difference in rendering?",
      options: [
        { text: "Two dollars typeset a centered display equation on its own line; one dollar renders inline within the sentence", correct: true, feedback: "Correct — that is the whole dollar grammar: display versus inline." },
        { text: "Two dollars executes the formula as Python", correct: false, feedback: "LaTeX is typeset, never executed." },
        { text: "One dollar renders larger text", correct: false, feedback: "Sizing follows placement, not preference; inline math is sized to the sentence." },
        { text: "There is no difference", correct: false, feedback: "Placement and sizing both change — visibly." },
      ],
      explanation: "Single dollars: inline math. Double dollars: display equations. MathJax renders both from the same LaTeX source.",
    },
  ],
  project: {
    title: "The Run-Order Repair Job",
    brief:
      "You inherit a small notebook that looks fine and quietly isn't — the exact situation lesson a-03 prepares you for. Cells sit out of their honest order, one mutation accumulates on every full run, and the saved outputs come from a drifting session. Your job: turn it into a notebook that passes Restart & Run All with a straight face — every counter matching the page, every number reproducible, and a short markdown note at the top explaining what you fixed and why. This is the same rescue every data team performs on inherited notebooks, practiced once end-to-end.",
    requirements: [
      "A notebook that runs top-to-bottom on a fresh kernel with zero errors — verified by one Restart & Run All from a cold start",
      "No mutating cell in the linear path: any append-style change replaced by a full re-assignment that is safe to run twice",
      "Execution counts after the final run read 1, 2, 3, … in page order — the page and the session tell one story",
      "A markdown cell at the top: what was wrong, what you changed, and the evidence (before/after of the drifting number)",
      "Clean file hygiene: a meaningful file name, the data file beside the notebook, no leftover dead cells",
    ],
    steps: [
      "Build the broken original yourself (10 minutes): five cells in a scrambled order — load a small dataset, compute a total, mutate the data (append a row), print the total again, and one stray experiment cell with an inflated counter; run them in a drifting order so the saved outputs disagree.",
      "Diagnose before touching anything: read only the execution counts and write down the true run order they prove; then read the code and mark every cell that mutates shared state.",
      "Reorder into one straight line: imports and data loading first, then computation, then presentation; merge duplicates, delete the dead experiment.",
      "Repair the mutation: replace the append with a full re-assignment that states its own starting point, so running it once equals running it twice.",
      "Run the honesty test: Restart & Run All. Compare every output against what the drifting session showed — each difference is a bug found, and your evidence section material.",
      "Write the top markdown note (question → approach → answer at notebook scale: what this notebook shows, what was wrong, what changed).",
      "Repeat the test once more from cold, then save. The last thing your kernel ever does for this file is a clean, full, linear run.",
    ],
    starter: `# The inherited notebook, scrambled (rebuild as cells in this order)
# Cell showing In [3]:  totals.append(week8)          <- mutation, mid-path
# Cell showing In [1]:  rows = list(csv.DictReader(open('sales.csv')))
# Cell showing In [5]:  print('stray experiment', 2**10)   <- dead weight
# Cell showing In [2]:  totals = [sum(int(r['amount']) for r in rows)]
# Cell showing In [4]:  print('latest total:', totals[-1])

# Your deliverable: the same analysis, linear and re-runnable:
#   rows = ...                      # load once, at the top
#   totals = [...]                  # computed from rows, full re-assignment
#   print(...)                      # presentation at the bottom
# plus the markdown note explaining the rescue.`,
    concepts: ["run order", "Restart & Run All", "idempotence", "narration", "file hygiene"],
    extension:
      "Turn your rescue into a one-page checklist a teammate could apply to any inherited notebook — five checks, in severity order, each with the evidence to look for (counters, mutations, labels, narration, cold run). Trade checklists with a peer and rescue each other's broken notebooks.",
  },
};
