/**
 * PART A — LOCAL VERSION CONTROL (Module 1 of the Git & GitHub course)
 *
 * Lessons a-01 … a-06 follow the registry's binding course plan:
 *   Chapter 1.1 — Why Version Control
 *     a-01  Life Without Version Control        [concept, 20 min]
 *     a-02  Repositories and the Staging Area   [code,    30 min]
 *     a-03  Your First Commits                  [code,    30 min]
 *   Chapter 1.2 — History and Undo
 *     a-04  log, diff, and show                 [code,    30 min]
 *     a-05  Amend and Restore                  [code,    30 min]
 *     a-06  Reverting vs Resetting             [concept, 30 min]
 *
 * Every terminal session in this file is REAL: scripts/verify-git-outputs.sh
 * executes each one with pinned identity (Maya Chen <maya@example.com>) and
 * pinned dates, so every hash and timestamp shown to learners is genuine
 * and reproducible. Machine-dependent sessions (installers, editors) are
 * never presented as verified output.
 */
import type { Part } from "@/lib/course/types";

export const PART_A: Part = {
  letter: "A",
  title: "Local Version Control",
  tagline: "Commits, history, and undo — the time machine every project needs.",
  description:
    "Why “final_v2_FINAL.zip” is a tragedy, and the cure: turn any folder into a repository, understand the three zones every change travels through, record your work as deliberate commits, read history like a detective, and undo mistakes at three different scales — fix the last commit, unstage or discard a file, and rewind or cancel entire commits safely.",
  lessons: [
    // ------------------------------------------------------------- a-01
    {
      slug: "a-01",
      title: "Life Without Version Control",
      minutes: 20,
      summary:
        "Feel the pain Git eliminates — the folder of mysteriously named copies, the edit you cannot take back, the version nobody can find — and meet the idea that ends it: a project that remembers its own history.",
      kind: "concept",
      objectives: [
        "Describe, in your own words, what version control does and which two problems it permanently removes",
        "Distinguish a backup from a history, and explain why backups alone are not enough",
        "Recognize the symptoms of a project that has no version control",
        "Say what Git is, what GitHub adds on top of it, and how the two relate",
      ],
      why: "Every data project — a cleaning script, a dashboard, a thesis — is a file that changes over time. Without a system, “changing a file over time” quietly becomes a stack of copies with names like final_v2_FINAL.xlsx, a boss asking for “the version from Tuesday”, and an edit made at 5 p.m. that you would give anything to take back at 5:15. Version control is the single practice that separates professional data work from gambling, and it takes one lesson to understand why it exists before you learn the commands that deliver it.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "None — this is where you start. No prerequisites at all: this course may be your very first subject in the Academy, and nothing is taken for granted beyond opening a browser.",
        },

        {
          kind: "heading",
          text: "A folder you have met before",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The save point idea",
          text: "Think of a video game with save points. You play for an hour, reach a checkpoint, and save. Later you take a risky jump, fall, and reload the save — the hour is not lost. Version control gives your files those checkpoints: at any moment you can deliberately save the whole state of your work, and later go back to any checkpoint without losing everything since. The extra superpower: the game also keeps a diary of every checkpoint, so you can see what changed between any two of them.",
        },
        {
          kind: "text",
          text: "Here is a real folder from real working life — a small revenue analysis, four months old, owned by two people. It has no version control. This listing is exactly what was on the disk:",
        },
        {
          kind: "code",
          title: "Terminal — a project folder with no version control",
          lang: "bash",
          code: `ls`,
          output: `report.xlsx
report_final.xlsx
report_final_FINAL2.xlsx
report_joan.xlsx`,
          outputNote:
            "Real session (git 2.47.3 environment; this course pins every session to fixed dates and authors so outputs are genuine and reproducible).",
          explain: [
            "`report.xlsx` — the original. Or is it? Nobody is sure any more.",
            "`report_joan.xlsx` — Joan made a copy to avoid overwriting Maya's work.",
            "`report_final.xlsx` — declared final at some point, then edited anyway.",
            "`report_final_FINAL2.xlsx` — the actual final. Probably. Unless you need Tuesday's numbers.",
          ],
        },
        {
          kind: "text",
          text: "And this is only the visible mess. The folder also gathered zips — copies of copies, mailed back and forth:",
        },
        {
          kind: "code",
          title: "Terminal — the same folder, one month later",
          lang: "bash",
          code: `ls`,
          output: `analysis.zip
analysis_v2.zip
analysis_v2_NEW.zip
report.xlsx
report_final.xlsx
report_final_FINAL2.xlsx
report_joan.xlsx`,
          explain: [
            "Three zips of the same analysis at three unknown moments in time.",
            "Nothing tells you which zip contains which edits, or who made them, or why.",
            "The only recovery plan for a mistake is: find a human who remembers.",
          ],
        },
        {
          kind: "heading",
          text: "The two problems, stated precisely",
        },
        {
          kind: "text",
          text: "Look closely at the pain and it separates into exactly two problems — and version control solves both, permanently. **Problem 1: no trustworthy past.** When a file is edited in place, the previous content is gone the moment you press save. You cannot compare today's spreadsheet with last week's, cannot see who changed what, and cannot answer “what was different before the numbers went wrong?” **Problem 2: parallel copies.** Because editing in place is dangerous, people copy files to protect them — and copies drift apart. Merging two people's edits by hand, cell by cell, is slow and error-prone, and nobody knows which copy is authoritative.",
        },
        {
          kind: "text",
          text: "A **backup** solves neither. A nightly backup of the folder still contains one frozen moment; it is a history with only one page, unlabeled, overwritten each night. What the folder needs is a *labeled sequence of moments* — a history you can walk through and compare. That is what version control is.",
        },
        {
          kind: "heading",
          text: "What Git actually is — and is not",
        },
        {
          kind: "text",
          text: "**Git** is a program, created by Linus Torvalds in 2005, that turns a folder into a *repository*: a project that records snapshots of itself on demand. Each snapshot is called a **commit** and carries three things — the complete state of every file, the exact time it was taken, and a message you write explaining why. Git keeps the whole chain of commits, so the past is always one command away, and any two moments can be compared automatically.",
        },
        {
          kind: "text",
          text: "**GitHub** is something else: a website that hosts Git repositories on the internet, so a team can share one repository instead of mailing copies around. Git runs on your machine and works with no network at all; GitHub is where repositories meet their team. The two names travel together, but the tool you will spend this course driving is Git.",
        },
        {
          kind: "visual",
          title: "The two problems, and what Git does about them",
          ascii: `  WITHOUT GIT                            WITH GIT
  ─────────────                          ─────────
  report.xlsx        ┐                   commit 3  "Add Q3 figures"        ┐
  report_final.xlsx  ├ copies drift,     commit 2  "Fix city names"        │ one history,
  FINAL2 ...         ┘ past erased       commit 1  "Start report"          │ labeled, shared
                                                             │ every state kept,
  "which one is                                        ┌──────┴──────┐      │ every change
   the real one?"                                     │ any two      │      │ explained
                                                      │ comparable   │      ┘
                                                      └─────────────┘`,
          caption:
            "Copies-with-names leave you guessing. A repository gives every snapshot a label, an author, a time, and a place in one shared sequence.",
        },
        {
          kind: "heading",
          text: "Where version control shows up in data work",
        },
        {
          kind: "table",
          title: "Version control in the working world",
          headers: ["Situation", "What version control decides"],
          rows: [
            ["A dashboard's numbers look wrong this month", "Diff last month's code and data pipeline against this month's — see the exact lines that changed, by whom, and when"],
            ["A cleaning script broke after a library update", "Roll the script back to the last commit that worked, in seconds, then investigate calmly"],
            ["Two analysts want to improve the same report", "Both work on separate branches of one repository and Git merges the results, flagging any overlap"],
            ["An auditor asks how a figure was produced", "Walk the commit history: every step of the analysis, with its explanation, is on the record"],
          ],
          caption:
            "In every professional data team, “it's in Git” is the default answer to “where does this live?” — this course takes you from zero to being a confident user of that world.",
        },
        {
          kind: "heading",
          text: "What comes next",
        },
        {
          kind: "text",
          text: "You now know what Git is for. The next lesson turns a folder into a repository and introduces the single most important diagram in this course: the three zones every change travels through on its way into history. After that, you make your first commits — deliberately, with messages a teammate could read — and from lesson four you learn to read history and, crucially, to undo mistakes at three different scales.",
        },
      ],
      terms: [
        { term: "version control", definition: "The practice (and tooling) of recording a project's complete state at labeled moments, so any past state can be recovered and any two states compared." },
        { term: "repository", definition: "A folder that Git has turned into a self-recording project: it contains the files plus the entire commit history." },
        { term: "commit", definition: "One recorded snapshot of the whole project, carrying the exact state of every file, the author, the time, and a message explaining why." },
        { term: "Git", definition: "The version control program itself — free, created in 2005, running on your machine with no network required." },
        { term: "GitHub", definition: "A website that hosts Git repositories online, adding team features like pull requests and issue tracking on top of Git's history." },
      ],
      mistakes: [
        {
          mistake: "Treating a backup drive as version control.",
          why: "A backup keeps one recent copy (or a stack of unlabeled dated ones); it cannot answer “what changed and why”, and it cannot merge two people's work.",
          fix: "Backups are still worth having — they protect against disk failure. Version control is the layer that gives your changes labels, comparisons, and undo. You want both, doing different jobs.",
        },
        {
          mistake: "Believing Git and GitHub are the same thing.",
          why: "Git is a local program; GitHub is one of several websites (GitLab and Bitbucket are others) that host Git repositories for teams.",
          fix: "Say “Git” for the commands you run locally, and “GitHub” for the site where the repository is shared. This course does local Git for six lessons before GitHub appears.",
        },
        {
          mistake: "Assuming version control is only for programmers.",
          why: "Anything that changes over time — datasets, reports, theses, configuration, this course itself — benefits from labeled history and fearless editing.",
          fix: "Think in terms of the two problems: if a lost past or drifting copies could hurt you, Git helps, whatever the files contain.",
        },
      ],
      takeaways: [
        "Without version control you face two problems: the past is erased (no way back, no way to compare) and copies drift apart (no single truth).",
        "A backup is not a history: it keeps one frozen moment, not a labeled, comparable sequence of moments.",
        "A repository is a folder that records snapshots of itself on demand; each snapshot is a commit with a message explaining why.",
        "Git is the local program; GitHub is a website that hosts repositories for teams. This course drives Git first.",
        "Every professional data team keeps its work in version control — it is the difference between auditable work and guesswork.",
      ],
      quiz: [
        {
          id: "a-01-q1",
          prompt: "A colleague says: “We don't need version control — our files are backed up nightly.” Which problem does the nightly backup still leave unsolved?",
          options: [
            { text: "Recovering files after a disk fails", correct: false, feedback: "That is exactly what a backup solves well — version control is not about hardware failure." },
            { text: "Knowing what changed between two moments, and why", correct: true, feedback: "Right: a backup stores one frozen unlabeled moment. A commit history stores a labeled sequence you can compare and explain." },
            { text: "Storing large files on a server", correct: false, feedback: "Neither backups nor Git are primarily about storage size; this is not the deciding issue." },
            { text: "Sharing files with teammates by email", correct: false, feedback: "Email is one way to move files, but the deeper issue is comparing and merging versions — which a backup also cannot do." },
          ],
          explanation: "Backups and history are different tools: backups answer “do we still have the files?”, version control answers “what changed, when, why, and how do we undo it?”",
        },
        {
          id: "a-01-q2",
          prompt: "In the folder listing shown in this lesson, what made report_final_FINAL2.xlsx the most dangerous file in the folder?",
          options: [
            { text: "Its name was too long, which confuses some operating systems", correct: false, feedback: "Long names are ugly but harmless — the danger is not the length." },
            { text: "It was probably created last, so it overwrote the others", correct: false, feedback: "Copies do not overwrite each other — the danger is subtler than deletion." },
            { text: "The name claims finality that the folder's history cannot confirm — nothing proves it contains every edit", correct: true, feedback: "Exactly: with no history, “FINAL2” is a hope, not a fact. Nobody can verify it holds all of Joan's and Maya's changes." },
            { text: "Files with FINAL in the name are more likely to be corrupted", correct: false, feedback: "File names have no effect on corruption — that belief is superstition, not engineering." },
          ],
          explanation: "The tragedy of copy-based versioning is that confidence (“this is final”) is completely disconnected from evidence (nothing records what the file contains or where it came from).",
        },
        {
          id: "a-01-q3",
          prompt: "Which statement about Git and GitHub is correct?",
          options: [
            { text: "Git is a website; GitHub is the program you install", correct: false, feedback: "It is the other way around — Git is the program, GitHub the website." },
            { text: "Git works entirely on your own machine; GitHub hosts repositories online for teams", correct: true, feedback: "Correct — and this course spends six lessons on Git alone before GitHub enters." },
            { text: "GitHub is required to use Git", correct: false, feedback: "Git needs no network and no account; you can version a folder fully offline." },
            { text: "Git stores only the differences between files to save space", correct: false, feedback: "That is a detail of how Git stores commits internally — and not what the question asks. (Git actually stores snapshots, with clever sharing of unchanged files.)" },
          ],
          explanation: "Git is local and offline-first; GitHub is one of several hosting sites that add team workflows — pull requests, issues, permissions — on top.",
        },
      ],
    },

    // ------------------------------------------------------------- a-02
    {
      slug: "a-02",
      title: "Repositories and the Staging Area",
      minutes: 30,
      summary:
        "Turn a folder into a repository with one command, then meet the three zones every change travels through — working directory, staging area, and history — and learn to read git status like a dashboard.",
      kind: "coding",
      objectives: [
        "Initialize a repository in any folder with git init -b main and explain what appeared",
        "Name the three zones — working directory, staging area, history — and say which command moves a change between them",
        "Read every state git status reports (untracked, staged, modified-after-staging) and describe what it means",
        "Explain what git diff shows versus what git diff --staged shows",
      ],
      why: "Every Git command you will ever run manipulates the same three-zone machine, so this diagram is the load-bearing picture of the whole course. When a file seems “stuck”, when a commit “missed” a change, when you cannot tell what is about to be saved — in every case the answer is which zone the file is in. Data work makes this concrete: a pipeline script mid-edit is in a different zone than the version you are about to commit as “the one that produced Friday's numbers”, and confusing them is how wrong numbers get published.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "One earlier lesson, one line each: **a-01** — Life Without Version Control — you know what version control is for and what a commit is in plain words.",
        },

        {
          kind: "heading",
          text: "The packing station picture",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Shipping, not shoving",
          text: "Picture a small online shop. The workshop (your desk, all your half-finished projects) is chaos — and that is fine, that is where work happens. Next to the door stands a packing table: items you have decided go into today's shipment wait there, assembled deliberately. At the end of the day you seal the box, stick a label on it — where, when, why — and place it on the archive shelf, which nobody touches again except to retrieve a box. Git's three zones are exactly this: the workshop is your working directory, the packing table is the staging area, and the sealed labeled boxes on the shelf are your history of commits.",
        },
        {
          kind: "text",
          text: "The packing table is the idea most beginners miss, so hold onto it: between “file on my disk” and “snapshot in history” there is a deliberate middle step. You choose what goes into each shipment, piece by piece, before you seal it. That choice is a feature, not a bug — it is how you send one careful, explained change to history instead of a shovel of whatever happened to be lying around.",
        },
        {
          kind: "heading",
          text: "One command turns a folder into a repository",
        },
        {
          kind: "text",
          text: "Open a terminal in your project folder and run a single command. The `-b main` part names the first branch “main” — a branch is a named line of history, and “main” is today's convention for the primary one (older tutorials say “master”; it is the same idea, a different default name).",
        },
        {
          kind: "code",
          title: "Terminal — inside a folder called temp-analysis",
          lang: "bash",
          code: `git init -b main`,
          output: `Initialized empty Git repository in /tmp/gitcourse/temp-analysis/.git/`,
          outputNote:
            "Real session. The path will show wherever your folder lives on your machine — the words to look for are Initialized empty Git repository.",
          explain: [
            "Git created a hidden subfolder named `.git` inside temp-analysis — that one folder holds the entire history. Delete it and you are back to a plain folder; nothing else about your files changed.",
            "No file has been recorded yet. The repository is an empty archive with the door open.",
            "If you run `git init` in a folder that already has a `.git` (for example, one you downloaded), Git just reuses it — the command is safe to run twice.",
          ],
        },
        {
          kind: "heading",
          text: "git status: the dashboard for all three zones",
        },
        {
          kind: "text",
          text: "From now on, `git status` is your habit — run it constantly. It reports, for every file, which zone it is in. Watch the full life of one file, `sales.csv`, through three status readings.",
        },
        {
          kind: "text",
          text: "**Reading 1 — the file exists on disk, but Git has never been told about it.** Create the file (any editor, or `echo 'city,revenue' > sales.csv`), then ask for status:",
        },
        {
          kind: "code",
          title: "Terminal — sales.csv was just created",
          lang: "bash",
          code: `git status`,
          output: `On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        sales.csv

nothing added to commit but untracked files present (use "git add" to track)`,
          explain: [
            "**Untracked** is zone talk: the file is in the working directory, and Git sees it, but has not been asked to include it in future snapshots.",
            "Git even suggests the exact next command: `git add`.",
            "Notice: nothing has been recorded yet. No commit exists — status says so plainly.",
          ],
        },
        {
          kind: "text",
          text: "**Reading 2 — the file has been added to the packing table.** Run the command Git suggested:",
        },
        {
          kind: "code",
          title: "Terminal — staging sales.csv for the next commit",
          lang: "bash",
          code: `git add sales.csv
git status`,
          output: `On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   sales.csv`,
          explain: [
            "The file moved from **untracked** to **staged** — it now sits on the packing table, waiting for the next commit.",
            "The wording is precise: *changes to be committed*. The staging area holds changes, not files — Git records the difference between history and your desk.",
            "Git suggests how to un-stage (`git rm --cached`); in the next lessons you will use the friendlier modern form `git restore --staged`.",
          ],
        },
        {
          kind: "text",
          text: "**Reading 3 — the trickiest and most instructive state.** While `sales.csv` sits staged, edit the file again (add a second city's row) — without staging the new edit. One file, two versions, two zones at once:",
        },
        {
          kind: "code",
          title: "Terminal — sales.csv edited AFTER being staged",
          lang: "bash",
          code: `git status`,
          output: `On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   sales.csv

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   sales.csv`,
          explain: [
            "The top block is the *staged* version — one row, the one you added earlier.",
            "The bottom block is the *newer* edit, still only on your desk. If you committed right now, only the staged version would be recorded — the second row would stay unrecorded.",
            "This is the number-one source of “my commit is missing a change!”: a file edited after staging. The cure is one more `git add sales.csv` to bring staging up to date.",
          ],
        },
        {
          kind: "heading",
          text: "Seeing the two differences: git diff vs git diff --staged",
        },
        {
          kind: "text",
          text: "`git diff` answers “what is different between my desk and the packing table?” — the edit not yet staged:",
        },
        {
          kind: "code",
          title: "Terminal — the unstaged edit",
          lang: "bash",
          code: `git diff`,
          output: `diff --git a/sales.csv b/sales.csv
index 39f63e2..607ed6b 100644
--- a/sales.csv
+++ b/sales.csv
@@ -1,2 +1,3 @@
 city,revenue
 Osaka,41200
+Kyoto,28950`,
          explain: [
            "Lines beginning with `-` or nothing are the older side; lines beginning with `+` are what your working directory now has.",
            "Read this one as: the file on disk has one line more than the staged version — the Kyoto row.",
            "The strange `@@ -1,2 +1,3 @@` line locates the change: around line 1, the old side spans 2 lines, the new side 3.",
          ],
        },
        {
          kind: "text",
          text: "`git diff --staged` answers the other natural question: “what is different between the packing table and the history shelf?” — what the next commit would record:",
        },
        {
          kind: "code",
          title: "Terminal — what is staged vs history (empty history so far)",
          lang: "bash",
          code: `git diff --staged`,
          output: `diff --git a/sales.csv b/sales.csv
new file mode 100644
index 0000000..39f63e2
--- /dev/null
+++ b/sales.csv
@@ -0,0 +1,2 @@
+city,revenue
+Osaka,41200`,
          explain: [
            "The staged version is compared against history — which is empty, so `/dev/null` (nothing) is the old side.",
            "This is exactly the change a commit would record right now: a new file with two lines.",
            "Note it shows the *staged* one-row version, not the Kyoto edit — that is still on the desk, un-staged.",
          ],
        },
        {
          kind: "heading",
          text: "The three zones, as one picture",
        },
        {
          kind: "visual",
          title: "The three-zone machine — memorize this",
          ascii: `  WORKING DIRECTORY          STAGING AREA                HISTORY
  (your desk)                (the packing table)         (sealed, labeled boxes)
  ───────────────            ───────────────────         ───────────────────────
  sales.csv  [edited]  ────►  staged version       ────►  commit 3 "Add Kyoto row"
       │                      sales.csv (row 1)          commit 2 ...
       │                                                   commit 1 ...
       │                        ▲                          ▲
       └── git add  ─────────────┘                          │
            (desk → table)            git commit (table → shelf)

  git diff              =  desk   vs  table
  git diff --staged     =  table  vs  shelf
  git status            =  the dashboard summarizing all of it`,
          caption:
            "Every file is in one or more of these zones, and every command in this course moves or inspects something between them. When something confuses you later, redraw this picture and locate the file.",
        },
        {
          kind: "heading",
          text: "Formally, and why “index” appears in old tutorials",
        },
        {
          kind: "text",
          text: "Formally: the **working directory** is the tree of files Git sees on your disk; the **staging area** (also called the *index*, its older internal name — same thing) is a data structure in `.git` holding the set of changes prepared for the next commit; the **repository history** is the chain of commits in `.git/objects`. `git add <path>` updates the index to match the working directory for that path; `git commit` freezes the index as a new commit on the current branch.",
        },
      ],
      terms: [
        { term: "repository", definition: "A directory whose hidden .git subfolder lets Git track its history; created by git init." },
        { term: "working directory", definition: "Your project folder as you see and edit it — the desk where work happens." },
        { term: "staging area", definition: "Git's packing table (internally the index): the set of changes prepared for the next commit, filled by git add." },
        { term: "untracked", definition: "A file in the working directory that Git has never been asked to include in a snapshot." },
        { term: "staged", definition: "A change placed on the packing table with git add, waiting for the next commit." },
        { term: "branch", definition: "A named line of development; git init -b main names the first one main." },
      ],
      mistakes: [
        {
          mistake: "Editing a file after staging it, committing, and wondering why the newer edit is missing.",
          why: "git commit records the staging area, not your desk. The second edit stayed in the working directory, unstaged.",
          fix: "Run `git status` before every commit — the “Changes not staged” block is exactly this warning. Re-add the file (`git add <file>`) to bring staging up to date.",
        },
        {
          mistake: "Believing git add saves or backs up the file.",
          why: "git add only moves a change onto the packing table; nothing is recorded in history until git commit runs.",
          fix: "Think “add = pack, commit = ship”. After committing, `git status` shows a clean tree — that is the sign history now holds your work.",
        },
        {
          mistake: "Running git diff and expecting to see staged changes.",
          why: "git diff compares the desk against the packing table; staged changes are table-vs-shelf, a different comparison.",
          fix: "Use `git diff` for “what have I edited since my last add?”, and `git diff --staged` for “what will the next commit record?”.",
        },
      ],
      takeaways: [
        "One command — git init -b main — turns any folder into a repository; the entire history lives in the hidden .git subfolder.",
        "Three zones: working directory (desk), staging area (packing table), history (sealed labeled boxes). Every Git command moves or inspects something between them.",
        "git add packs changes onto the table; git commit seals them into history; git status is the dashboard for all three zones — run it constantly.",
        "A file can be in two zones at once: staged once, then edited again. That is the cause of the classic “commit is missing a change”.",
        "git diff shows desk vs table; git diff --staged shows table vs shelf — two different questions, two different commands.",
      ],
      quiz: [
        {
          id: "a-02-q1",
          prompt: "You stage a file with git add, then edit it again. You commit immediately. What does the commit contain?",
          options: [
            { text: "Both versions of the file, one after the other", correct: false, feedback: "A commit is one snapshot — it cannot contain two versions of the same file." },
            { text: "The version at the moment you ran git add — the newer edit stays unstaged", correct: true, feedback: "Exactly: commit freezes the staging area. Your newer edit remains a “Changes not staged” entry until you add again." },
            { text: "The newest version, because Git always saves the latest content", correct: false, feedback: "Git deliberately does not do this — the packing table is respected as packed, or you could never commit a partial change." },
            { text: "An error: Git refuses to commit a file that was edited after staging", correct: false, feedback: "Git commits happily — silently. That is why the mistake is so common; only git status warns you." },
          ],
          explanation: "The staging area is a deliberate middle step: what you packed is what ships. Run git status before committing and the unstaged edit will be listed plainly.",
        },
        {
          id: "a-02-q2",
          prompt: "Which comparison does git diff --staged perform?",
          options: [
            { text: "Working directory vs staging area", correct: false, feedback: "That is plain git diff — the desk vs the packing table." },
            { text: "Staging area vs the last commit in history", correct: true, feedback: "Right — “what will the next commit record?” is the question this command answers." },
            { text: "The last two commits in history", correct: false, feedback: "That is a job for git show or git diff between revisions — not --staged." },
            { text: "Your repository vs GitHub", correct: false, feedback: "Nothing leaves your machine in this lesson — and remotes arrive only in Part B." },
          ],
          explanation: "The two diff commands split the machine in half at the packing table: git diff looks below it (desk vs table), git diff --staged looks above it (table vs shelf).",
        },
        {
          id: "a-02-q3",
          prompt: "In git status, the line “Untracked files: sales.csv” means…",
          options: [
            { text: "The file is broken and Git cannot read it", correct: false, feedback: "Git read the folder fine — “untracked” is about bookkeeping, not health." },
            { text: "Git sees the file but has never been asked to include it in any future snapshot", correct: true, feedback: "Correct — zone: working directory only. git add is the invitation." },
            { text: "The file is already recorded in history and should not be edited", correct: false, feedback: "That would describe a committed file, not an untracked one — and even committed files may be edited." },
            { text: "The file is excluded by .gitignore", correct: false, feedback: "Ignored files are hidden from status entirely; untracked files are the ones status shows and invites you to add." },
          ],
          explanation: "Untracked is the first of the zone labels: on disk, seen by Git, not yet on the packing table. One git add changes that.",
        },
        {
          id: "a-02-q4",
          prompt: "What does the -b main part of git init -b main do?",
          options: [
            { text: "Creates a backup of the folder before initializing", correct: false, feedback: "No backup happens — and Git's history is its own kind of safety, but -b is not about that." },
            { text: "Names the repository's first branch main instead of Git's default (master on older setups)", correct: true, feedback: "Right — a branch is a named line of history, and modern teams call the primary one main." },
            { text: "Initializes the repository in bare mode for sharing", correct: false, feedback: "Bare repositories exist (you will meet one in Part B) but that flag is --bare, not -b." },
            { text: "Marks the folder as belonging to the main GitHub organization", correct: false, feedback: "GitHub knows nothing yet — this command never touches the network." },
          ],
          explanation: "-b main sets the name of the first branch at creation time, matching the modern convention you will see on GitHub.",
        },
      ],
    },

    // ------------------------------------------------------------- a-03
    {
      slug: "a-03",
      title: "Your First Commits",
      minutes: 30,
      summary:
        "Make your first repository and record changes deliberately — add, commit, and the message convention that makes history readable — plus .gitignore for the files history should never hold.",
      kind: "coding",
      objectives: [
        "Carry a project from empty folder to three real commits, checking git status at every step",
        "Write commit messages in the imperative convention teammates can act on",
        "Read the output git prints after each commit, including the short hash",
        "Explain what .gitignore is for and create one that keeps machine-generated files out of history",
        "Set the user name and email Git stamps on every commit you make",
      ],
      why: "A commit is the atomic unit of trust in a data project: \u201cthe analysis as it stood when we published the quarterly figures\u201d is a commit, not a folder. This lesson builds the exact muscle memory professionals use hourly — status, add, commit, status — and the habit that separates good histories from useless ones: messages that say why. It also covers the quiet danger beginners never think about until too late: without .gitignore, passwords, API keys, and thousand-row scratch files march straight into permanent history.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-01** — Life Without Version Control — the vocabulary of repositories, commits and history. **a-02** — Repositories and the Staging Area — you can run git init -b main and read git status; this lesson turns that knowledge into the daily loop.",
        },

        {
          kind: "heading",
          text: "One minute of setup, once per machine",
        },
        {
          kind: "text",
          text: "Every commit is stamped with an author. Before your first commit ever, tell Git who you are — once, globally, and it applies to every repository on this machine:",
        },
        {
          kind: "code",
          title: "Terminal — one-time identity setup",
          lang: "bash",
          code: `git config --global user.name "Maya Chen"
git config --global user.email "maya@example.com"`,
          outputNote:
            "No output is success — Git only speaks here when something is wrong. Check yourself any time with git config --global user.name.",
          explain: [
            "The name and email travel inside every commit you make — this is how teammates know who to thank (or ask).",
            "Use your real email: if you later work through GitHub, commits made with the same email are linked to your account automatically.",
            "This is a per-machine setting stored in your home folder's .gitconfig — not part of any repository.",
          ],
        },
        {
          kind: "heading",
          text: "The full loop, once through: status, add, commit",
        },
        {
          kind: "text",
          text: "A new project: field notes for a pollution study. Folder created, Git initialized (you know how), and one file written: README.md. Now the loop — always begin by asking the dashboard:",
        },
        {
          kind: "code",
          title: "Terminal — the habit: status first",
          lang: "bash",
          code: `git status --short`,
          output: `?? README.md`,
          explain: [
            "The `--short` flag compresses status to one line per file — fast to read once you know the codes.",
            "`??` means untracked. Two other codes you will see constantly: `A` (added/staged) and `M` (modified).",
            "Short status is for glancing; full `git status` (with its hints) is for learning. Use both while new.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — pack, then ship",
          lang: "bash",
          code: `git add README.md
git commit -m "Start project: pollution monitoring notes"`,
          output: `[main (root-commit) 8ed65ea] Start project: pollution monitoring notes
 1 file changed, 1 insertion(+)
 create mode 100644 README.md`,
          outputNote: "Real session — hash 8ed65ea is genuine (dates and author are pinned for reproducibility); your machine will produce a different, equally real hash.",
          explain: [
            "`main (root-commit)` — this is the very first commit on the branch main; the first snapshot of an empty archive.",
            "`8ed65ea` — this commit's short hash: a 7-character fingerprint of the snapshot. You will use hashes to talk about specific commits.",
            "`1 file changed, 1 insertion(+)` — the shipping label: what went into history this time.",
            "`-m \"message\"` — the message rides with the commit, on the command line. Without `-m`, Git opens an editor instead.",
          ],
        },
        {
          kind: "heading",
          text: "Two more rounds: history grows in labeled steps",
        },
        {
          kind: "text",
          text: "Work continues — the README gains a site list, and a new file calibration.txt appears. Each meaningful change becomes one commit. Watch the same loop run twice, and notice what the second and third commits report:",
        },
        {
          kind: "code",
          title: "Terminal — commit two: an edit to an existing file",
          lang: "bash",
          code: `git add README.md
git commit -m "Expand README with site list"`,
          output: `[main 0e65dc2] Expand README with site list
 1 file changed, 2 insertions(+)`,
          explain: [
            "No more `root-commit` — this snapshot sits on top of the first, as a child of it.",
            "The hash differs (every commit has its own fingerprint), and the label reads like a sentence a teammate could act on.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — commit three: a new file joins",
          lang: "bash",
          code: `git add calibration.txt
git commit -m "Add sensor calibration notes"`,
          output: `[main 45a8c88] Add sensor calibration notes
 1 file changed, 1 insertion(+)
 create mode 100644 calibration.txt`,
          explain: [
            "A new file's first commit always reports `create mode` — history now knows this file was born here.",
            "One idea per commit: the sites list and the calibration notes landed separately, so either can be found, explained, or undone on its own.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the archive shelf, and the clean desk",
          lang: "bash",
          code: `git log --oneline
git status`,
          output: `45a8c88 Add sensor calibration notes
0e65dc2 Expand README with site list
8ed65ea Start project: pollution monitoring notes`,
          outputNote: "git status then prints: On branch main / nothing to commit, working tree clean.",
          explain: [
            "`git log --oneline` lists history newest-first: three commits, three sentences, three hashes.",
            "Read a good log and you can reconstruct the story of the project without opening a single file — that is the test of commit quality.",
            "Working tree clean — every change on the desk has been shipped to the shelf. The two zones agree.",
          ],
        },
        {
          kind: "heading",
          text: "Commit messages: the convention",
        },
        {
          kind: "text",
          text: "History is read far more often than it is written, so message discipline pays forever. The convention used across the professional world — and enforced in this course — is: **one line, imperative mood, say what the change does**. \u201cExpand README with site list\u201d — if applied, the README gets expanded. That is the test: the line should complete the sentence *this commit will…*",
        },
        {
          kind: "table",
          title: "Message quality, honestly judged",
          headers: ["Message", "Verdict", "Why"],
          rows: [
            ["update", "Bad", "Says nothing — every commit updates something"],
            ["fixed it", "Bad", "Fixed what? A teammate — including future you — cannot search for this"],
            ["Add sensor calibration notes", "Good", "Imperative, specific, scannable in a log of thousands"],
            ["Changes from Tuesday meeting + typo fixes + rename columns", "Bad", "Three unrelated ideas in one commit — should be three commits"],
          ],
          caption: "The one-line rule covers 95% of daily work. For bigger changes, Git also supports a title plus a body paragraph — you will meet that form in Part B, where commits tie to issues.",
        },
        {
          kind: "heading",
          text: "The files history should never hold: .gitignore",
        },
        {
          kind: "text",
          text: "Some files must not enter history: files your machine generates (scratch outputs, caches), files containing secrets (passwords, API keys), and huge data dumps. Git cannot guess which — you say so in a file named `.gitignore`, a plain list of patterns, one per line. Here is the live effect, continuing the field-notes project:",
        },
        {
          kind: "code",
          title: "Terminal — a file Git politely stops seeing",
          lang: "bash",
          code: `echo "calibration.txt" > .gitignore
git status --short`,
          output: ` M calibration.txt
?? .gitignore`,
          explain: [
            "Two entries: calibration.txt was edited (unstaged) and is still tracked — .gitignore does not untrack files already in history — and .gitignore itself is new.",
            "Wait for the next status to see the ignore take effect: ignored files vanish from status entirely.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — commit the .gitignore itself",
          lang: "bash",
          code: `git add .gitignore
git status --short`,
          output: `A  .gitignore
 M calibration.txt`,
          explain: [
            "The rule is now staged (`A`). From the next commit on, calibration.txt's changes stop appearing in status — Git filters it out of every future snapshot.",
            "Committing .gitignore is itself the convention: whoever clones the repository inherits the same exclusions, so secrets never leak just because a teammate forgot their own list.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Secrets are forever",
          text: "A file committed by mistake keeps its content in history even after you delete it in a later commit — history is an archive, and archives remember. If a password or key lands in a commit, treat it as compromised: rotate the credential immediately. The cure is prevention: list secret files in .gitignore before they are ever added.",
        },
        {
          kind: "heading",
          text: "Formally",
        },
        {
          kind: "text",
          text: "Formally: `git commit` creates a commit object — an immutable snapshot of the staged tree, with metadata (author, committer, timestamp, message) and a pointer to its parent commit — and moves the current branch to point at it. The chain of parent pointers is the history `git log` walks. `git add <path>` records the current content of that path in the index. A pattern listed in `.gitignore` matches untracked files only; tracked files keep being tracked regardless.",
        },
      ],
      terms: [
        { term: "commit", definition: "An immutable snapshot of the staged tree, stamped with author, time, message, and a link to its parent commit." },
        { term: "hash", definition: "A commit's fingerprint — a 40-character identifier, usually shown and typed in a 7-character short form like 8ed65ea." },
        { term: "git config --global", definition: "Per-machine settings (like your name and email) stored in ~/.gitconfig and stamped on every commit you author." },
        { term: ".gitignore", definition: "A committed file listing path patterns Git should never add to history — secrets, caches, machine-generated files." },
        { term: "imperative mood", definition: "The commit message convention: one line phrased as a command that completes the sentence \u201cthis commit will…\u201d." },
      ],
      mistakes: [
        {
          mistake: "Running git commit and seeing \u201cnothing to commit\u201d — the change was never added.",
          why: "Commit ships the packing table; an edit still on the desk is invisible to it.",
          fix: "The status habit catches this every time: if the change sits under \u201cChanges not staged\u201d, run git add on the file first. In Part B's team workflows you will also meet git commit -a, which stages tracked files automatically — but the explicit add-add-commit loop builds the right instincts first.",
        },
        {
          mistake: "Committing with vague messages (\u201cupdate\u201d, \u201cfix\u201d, \u201cfinal\u201d).",
          why: "Logs are searched and read under pressure; a message that cannot be found or understood makes the history nearly useless.",
          fix: "One line, imperative, specific: \u201cAdd sensor calibration notes\u201d. If a commit needs to say \u201cand also…\u201d, it is usually two commits.",
        },
        {
          mistake: "Committing a file with a password or API key inside.",
          why: "Committing does not just copy the file — it records the content permanently in the archive, where deleting the file later does not delete the history.",
          fix: "List the file in .gitignore before it ever gets added, and rotate any secret that has already been committed.",
        },
      ],
      takeaways: [
        "The hourly loop is status \u2192 add \u2192 commit \u2192 status; every professional runs it hundreds of times a week.",
        "A commit message is one imperative line — \u201cExpand README with site list\u201d — completing the sentence \u201cthis commit will…\u201d.",
        "Each commit prints its short hash on creation; git log --oneline is the shelf seen from above.",
        "One idea per commit: mixed changes make history that cannot be searched, explained, or undone cleanly.",
        ".gitignore keeps secrets, caches, and machine-generated files out of history forever — commit the .gitignore itself so the whole team inherits it.",
        "Set user.name and user.email once per machine with git config --global; every commit you author is stamped with them.",
      ],
      quiz: [
        {
          id: "a-03-q1",
          prompt: "Right after a successful commit, git status prints \u201cnothing to commit, working tree clean\u201d. What does that tell you?",
          options: [
            { text: "All your files have been backed up to the cloud", correct: false, feedback: "Nothing has left the machine — a commit is local history only; remotes arrive in Part B." },
            { text: "The working directory, staging area, and last commit all agree — nothing is waiting anywhere", correct: true, feedback: "Exactly — desk, packing table, and shelf hold the same state. That is what \u201cclean\u201d means." },
            { text: "Git has deleted your old commits to save space", correct: false, feedback: "History only grows; commits are never garbage-collected while reachable." },
            { text: "The .gitignore file has taken effect", correct: false, feedback: "Ignored files simply disappear from status — \u201cclean\u201d is about agreement between zones, not about ignoring." },
          ],
          explanation: "\u201cWorking tree clean\u201d is the all-clear signal that every change has been deliberately shipped; it is the moment of safety between edits.",
        },
        {
          id: "a-03-q2",
          prompt: "Which commit message follows the convention taught in this lesson?",
          options: [
            { text: "Updated stuff", correct: false, feedback: "Neither specific nor imperative-searchable — it fails the \u201cthis commit will…\u201d test." },
            { text: "I fixed the broken thing yesterday", correct: false, feedback: "Past tense and vague: the convention is one imperative line stating what the change does." },
            { text: "Add sensor calibration notes", correct: true, feedback: "Imperative, specific, one idea — it completes \u201cthis commit will add sensor calibration notes.\u201d" },
            { text: "calibration + readme sites + rename", correct: false, feedback: "A list like this signals three changes bundled into one commit — three commits would each get a real message." },
          ],
          explanation: "The message is written for the person reading the log in six months — often you. Imperative, specific, one idea.",
        },
        {
          id: "a-03-q3",
          prompt: "You add \u201csecrets.env\u201d to .gitignore AFTER committing it once. What happens?",
          options: [
            { text: "Git removes the file and its content from history", correct: false, feedback: "History is an archive — an already-made commit keeps its content even after the file is deleted." },
            { text: "Nothing — .gitignore is ignored by Git", correct: false, feedback: ".gitignore is very much obeyed, but for files not already tracked." },
            { text: "Future changes to the file stop being reported, but the committed version remains in history", correct: true, feedback: "Correct — .gitignore affects untracked files. The committed copy stays in history, so the secret must be treated as exposed." },
            { text: "Git warns you on every commit until you delete the file", correct: false, feedback: "Git warns only about the empty-message case; it does not police already-tracked files." },
          ],
          explanation: "This is why the lesson's rule is prevention: ignore secrets before they are ever added, and rotate any credential that has already been committed.",
        },
        {
          id: "a-03-q4",
          prompt: "In the commit output \u201c[main 0e65dc2] Expand README with site list\u201d, what is 0e65dc2?",
          options: [
            { text: "The number of the commit — the second one ever made", correct: false, feedback: "Commits are not numbered sequentially; they are identified by content fingerprints." },
            { text: "A short hash: a 7-character fingerprint identifying this exact commit", correct: true, feedback: "Right — the full hash is 40 characters; any unique prefix works, and Git shows 7 by default." },
            { text: "The file count inside the commit", correct: false, feedback: "The file count is reported separately (\u201c1 file changed\u201d)." },
            { text: "The author's initials, encoded", correct: false, feedback: "The author appears separately in the full log; hashes come from the snapshot's content, not from names." },
          ],
          explanation: "Hashes are how you address commits — in diffs, reverts, and resets. Next lesson you use them constantly.",
        },
      ],
    },

    // ------------------------------------------------------------- a-04
    {
      slug: "a-04",
      title: "log, diff, and show",
      minutes: 30,
      summary:
        "Read history like a detective: walk the log in several costumes, compare any two moments with diff, and interrogate a single commit in full with show — plus HEAD, the moving \u201cyou are here\u201d pin.",
      kind: "coding",
      objectives: [
        "Read the full git log output — hash, author, date, message — and navigate it",
        "Choose the right log costume for the job: --oneline, --stat, -n for counts",
        "Predict which differences plain git diff and git diff --staged will show",
        "Open one specific commit with git show and read its patch",
        "Use HEAD as a movable address for \u201cthe current commit\u201d and HEAD~1 for \u201cone before it\u201d",
      ],
      why: "The moment something breaks, the first professional reflex is not \u201cedit until it works\u201d — it is \u201cwhat changed?\u201d. A revenue report that was right last month and wrong this month is answered by diffing the two states; a regression in a pipeline is answered by reading the log around the date it broke. These three commands — log to walk, diff to compare, show to interrogate — are the diagnostic toolkit of every data team, and the next lesson's undo commands are aimed with exactly the addresses you learn to read here.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-03** — Your First Commits — you have made real commits; this lesson teaches you to read them. **a-02** — Repositories and the Staging Area — the three zones, because both diff directions are zone comparisons.",
        },

        {
          kind: "heading",
          text: "The setting: a report with a story",
        },
        {
          kind: "text",
          text: "A three-commit project — you saw its birth in the last lesson's style: a first draft, a replacement paragraph with the Q3 growth figure, and a sources file. The commits exist; now learn to interrogate them. (Every output below is a real session; the same three commits appear throughout, so the hashes will become familiar.)",
        },
        {
          kind: "code",
          title: "Terminal — the full log, no costumes",
          lang: "bash",
          code: `git log`,
          output: `commit b47040e4486123328f65313983a3adda95c48dfa
Author: Maya Chen <maya@example.com>
Date:   Mon Nov 2 09:12:00 2026 +0000

    Add sources file

commit 5eaad44c9870617391566efd69738494f825cf0a
Author: Maya Chen <maya@example.com>
Date:   Mon Nov 2 09:05:00 2026 +0000

    Replace draft paragraph with Q3 growth figure

commit a97fe9f7d9aa90b034953295341110fbffa031d9
Author: Maya Chen <maya@example.com>
Date:   Mon Nov 2 09:00:00 2026 +0000

    Add first draft of revenue report`,
          outputNote: "Real session. Your terminal opens log in a pager (press q to leave, arrows or space to move); the content is what you see above.",
          explain: [
            "Newest first — history is presented backwards because the recent past is usually what you want.",
            "Each entry: the full 40-character hash, the author with email, the exact timestamp, then the message indented.",
            "This full form is the interrogation room; daily life wants the compact costume next.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the daily costume: one line per commit",
          lang: "bash",
          code: `git log --oneline`,
          output: `b47040e Add sources file
5eaad44 Replace draft paragraph with Q3 growth figure
a97fe9f Add first draft of revenue report`,
          explain: [
            "Short hash + message, one line each — this is the form you will run dozens of times a day.",
            "The hashes match the full log's first 7 characters: same fingerprints, shorter display.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the accountant's costume: what each commit carried",
          lang: "bash",
          code: `git log --oneline --stat -2`,
          output: `b47040e Add sources file
 sources.txt | 1 +
 1 file changed, 1 insertion(+)
5eaad44 Replace draft paragraph with Q3 growth figure
 report.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)`,
          explain: [
            "`--stat` appends per-file accounting: which files changed and how many lines each gained or lost.",
            "`-2` limits the walk to the two most recent commits — combine freely with other flags.",
            "Read 5eaad44's line as: report.md changed, one line replaced (`1 insertion, 1 deletion`) — a swap, not a pure addition.",
          ],
        },
        {
          kind: "heading",
          text: "diff: the comparison engine",
        },
        {
          kind: "text",
          text: "You met the two diff directions in lesson two; now put them to diagnostic work. Someone edits sources.txt to add a methodology line — where does the change show up, and what does the output actually say?",
        },
        {
          kind: "code",
          title: "Terminal — an edit on the desk, not yet staged",
          lang: "bash",
          code: `git diff`,
          output: `diff --git a/sources.txt b/sources.txt
index 2507276..b299341 100644
--- a/sources.txt
+++ b/sources.txt
@@ -1 +1,2 @@
 sources.txt
+methodology.md`,
          explain: [
            "The four header lines identify the comparison: file name, the two blob fingerprints (`2507276` = the version in the last commit, `b299341` = the version on your desk), and which side is which.",
            "`--- a/` is the old side, `+++ b/` the new side. A line prefixed `-` exists only in the old; `+` only in the new; unprefixed lines are shared context.",
            "Here: one shared line (` sources.txt`), one added line (`+methodology.md`). Nothing removed.",
            "The `@@ -1 +1,2 @@` marker locates the hunk: old side around line 1 (spanning 1 line), new side around line 1 (spanning 2).",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the same change, now staged",
          lang: "bash",
          code: `git add sources.txt
git diff --staged`,
          output: `diff --git a/sources.txt b/sources.txt
index 2507276..b299341 100644
--- a/sources.txt
+++ b/sources.txt
@@ -1 +1,2 @@
 sources.txt
+methodology.md`,
          explain: [
            "Same patch as before — of course: it is the same change. What moved is *which pair of zones* is being compared.",
            "Before the add: desk vs table (git diff showed it, git diff --staged showed nothing). After the add: table vs shelf — now --staged shows it and plain diff shows nothing.",
            "A change is always visible in exactly one of the two commands. Running both is a complete inventory of \u201cwhat is different around here\u201d.",
          ],
        },
        {
          kind: "heading",
          text: "show: interrogating one commit",
        },
        {
          kind: "text",
          text: "Where diff compares two states, `git show` opens a single commit and displays it: the metadata block from the full log, plus the complete patch it introduced. Give it a hash, or the shorthand HEAD:",
        },
        {
          kind: "code",
          title: "Terminal — the newest commit, with accounting",
          lang: "bash",
          code: `git show HEAD --stat`,
          output: `commit b47040e4486123328f65313983a3adda95c48dfa
Author: Maya Chen <maya@example.com>
Date:   Mon Nov 2 09:12:00 2026 +0000

    Add sources file

 sources.txt | 1 +
 1 file changed, 1 insertion(+)`,
          explain: [
            "Metadata first (exactly like the log entry), then the per-file accounting — and without `--stat`, the full patch of every line the commit touched.",
            "`git show` accepts any commit address: a hash like `5eaad44`, `HEAD`, or older commits via `HEAD~1`, `HEAD~2`…",
          ],
        },
        {
          kind: "heading",
          text: "HEAD: the \u201cyou are here\u201d pin",
        },
        {
          kind: "text",
          text: "Every repository keeps a special pointer named **HEAD**, marking the commit the branch currently stands on — the newest commit of the line you are on. From it you can address relatives: `HEAD~1` is its parent, `HEAD~2` the grandparent. These addresses are how you will aim every undo command in the next two lessons.",
        },
        {
          kind: "visual",
          title: "Addresses on the chain of history",
          ascii: `  history (newest at top)            addresses
  ─────────────────────            ─────────
  b47040e  Add sources file       ← HEAD        (where main stands)
  5eaad44  Replace draft para…    ← HEAD~1      (parent)
  a97fe9f  Add first draft…       ← HEAD~2      (grandparent)

  git show HEAD        opens b47040e
  git show HEAD~1      opens 5eaad44
  git diff HEAD~1 HEAD compares the two — \u201cwhat did the last commit change?\u201d`,
          caption:
            "HEAD is not magic: it is a name for \u201cthe commit I am standing on\u201d, and the ~N notation walks backwards along parents. Hashes and HEAD-addresses are interchangeable everywhere.",
        },
        {
          kind: "heading",
          text: "The diagnostic pattern, assembled",
        },
        {
          kind: "steps",
          title: "When \u201cit worked last month\u201d — the professional reflex",
          items: [
            "git log --oneline — walk recent history; find the commits between \u201cworked\u201d and \u201cbroken\u201d.",
            "git show <hash> --stat (or with the patch) — read what each suspect commit actually changed.",
            "git diff <old-hash> <new-hash> -- <file> — compare the two states of the one file that matters.",
            "Only now touch the file — with the change located, the fix is usually obvious.",
          ],
        },
        {
          kind: "text",
          text: "Formally: `git log` walks the parent chain from the current commit backwards, emitting one record per commit; `--oneline`, `--stat` and `-n` are display filters on that walk. `git diff A B` emits a unified diff transforming state A into state B (so the \u201cold\u201d side is always A). `git show <commit>` is defined as the diff from that commit's first parent to the commit itself, prefixed with its metadata — which is why a merge commit (Part B) shows a special combined form. `HEAD` is a reference to the tip of the current branch; `HEAD~n` follows parent links n times.",
        },
      ],
      terms: [
        { term: "git log", definition: "Walks history backwards from the current commit, one record per commit; --oneline, --stat and -n shape the display." },
        { term: "diff", definition: "A patch showing how to transform one state into another: - lines belong to the old side, + lines to the new." },
        { term: "git show", definition: "Displays one commit in full: its metadata plus the patch it introduced." },
        { term: "HEAD", definition: "The pointer marking the commit the current branch stands on; the anchor for relative addresses like HEAD~1." },
        { term: "hunk", definition: "One contiguous block of changes in a diff, located by the @@ line with file positions and line counts." },
      ],
      mistakes: [
        {
          mistake: "Reading a diff backwards — thinking - lines were added.",
          why: "The diff's direction is old \u2192 new: the a/ side (with - lines) is the before, the b/ side (with + lines) the after.",
          fix: "Anchor on the header: `--- a/` = old, `+++ b/` = new. A `-` line existed before and is gone after; a `+` line is new.",
        },
        {
          mistake: "Running git diff and seeing nothing when a change definitely exists.",
          why: "The change is staged — plain diff compares desk to table, and the desk matches the table once you have added.",
          fix: "Run both directions: git diff (desk vs table) and git diff --staged (table vs shelf). Between them, every difference is accounted for.",
        },
        {
          mistake: "Typing long hashes out of fear of getting them wrong.",
          why: "Full 40-character hashes are for computers; humans need only enough characters to be unambiguous.",
          fix: "Seven characters is Git's own display length and works for repositories of any realistic size. Hashes and HEAD~N are interchangeable in every command.",
        },
        {
          mistake: "Getting lost inside the log pager.",
          why: "git log opens a pager when output is long; the terminal looks frozen but is waiting for pager keys.",
          fix: "q quits, arrows and space move, / searches. Or avoid the pager for quick looks: git log --oneline -5.",
        },
      ],
      takeaways: [
        "git log is the interrogation: full form for detail, --oneline for daily life, --stat for per-file accounting, -n to limit the walk.",
        "A diff has a direction: --- a/ is the old side, +++ b/ the new; - lines are what left, + lines what arrived.",
        "git diff (desk vs table) and git diff --staged (table vs shelf) together inventory every difference in the repository.",
        "git show <address> opens one commit fully — metadata plus the patch it introduced.",
        "HEAD names the commit you stand on; HEAD~1, HEAD~2 walk backwards. Hashes and HEAD-addresses are interchangeable everywhere.",
        "The diagnostic reflex when something breaks: log \u2192 show the suspects \u2192 diff the two states of the file \u2192 only then edit.",
      ],
      quiz: [
        {
          id: "a-04-q1",
          prompt: "In the diff hunk header @@ -1,2 +1,3 @@, what do the two parts describe?",
          options: [
            { text: "Two versions of the file's name", correct: false, feedback: "Names appear in the --- a/ and +++ b/ lines; the @@ line is about position." },
            { text: "Where the change sits: the old side's hunk spans lines around 1 counting 2 lines; the new side's around 1 counting 3", correct: true, feedback: "Exactly — the hunk locator: position and size on each side, so you can find the change in either version." },
            { text: "One insertion and two deletions", correct: false, feedback: "Counts of +/- lines report that separately; the @@ line locates, it does not count changes." },
            { text: "The commit hashes of both sides", correct: false, feedback: "The index line above (index 2507276..b299341) carries the fingerprints, not the @@ line." },
          ],
          explanation: "The @@ header is the hunk's postal address: where to look in the old file and in the new file. Read it when a diff feels disorienting.",
        },
        {
          id: "a-04-q2",
          prompt: "You stage an edit with git add, then run plain git diff. What do you see?",
          options: [
            { text: "The edit, because it is the most recent change", correct: false, feedback: "git diff is not about recency — it compares two specific zones." },
            { text: "Nothing — the desk now matches the packing table, so that comparison is empty", correct: true, feedback: "Right: the change moved to the table, and git diff only sees desk-vs-table differences. Use git diff --staged to see it." },
            { text: "An error, because nothing is unstaged", correct: false, feedback: "An empty diff is a legitimate, informative answer — not an error." },
            { text: "The edit twice — once per zone", correct: false, feedback: "Each change appears in exactly one of the two diff directions, never both." },
          ],
          explanation: "A change is visible in exactly one diff at any moment: before staging in git diff, after staging in git diff --staged.",
        },
        {
          id: "a-04-q3",
          prompt: "Your pipeline worked at commit 5eaad44 and is broken at HEAD. Which command shows exactly what changed in between?",
          options: [
            { text: "git show 5eaad44", correct: false, feedback: "That displays only that one commit's own patch — not everything between it and now." },
            { text: "git log --oneline", correct: false, feedback: "The log lists commits but shows no content — a good first step, not the comparison itself." },
            { text: "git diff 5eaad44 HEAD", correct: true, feedback: "Exactly: diff takes two addresses and shows the complete transformation from the first to the second." },
            { text: "git diff --staged", correct: false, feedback: "That compares packing table to shelf — a fixed pair of zones, unrelated to your two commits." },
          ],
          explanation: "git diff A B works with any two commits — this is the \u201cworked then, broken now\u201d comparison in one command.",
        },
        {
          id: "a-04-q4",
          prompt: "What does HEAD~1 mean?",
          options: [
            { text: "The newest commit on the branch", correct: false, feedback: "That is HEAD itself — the branch tip." },
            { text: "The parent of the current commit — one step back in history", correct: true, feedback: "Right: each ~1 walks one parent link. HEAD~2 is two steps back, and so on." },
            { text: "A commit that has been deleted", correct: false, feedback: "Nothing is deleted — history only grows while commits stay reachable." },
            { text: "The next commit that will be created", correct: false, feedback: "Future commits do not exist yet; HEAD always points into the past." },
          ],
          explanation: "HEAD-relative addresses are the vocabulary of the next two lessons: amend, restore, revert and reset all take addresses like HEAD~1.",
        },
      ],
    },

    // ------------------------------------------------------------- a-05
    {
      slug: "a-05",
      title: "Amend and Restore",
      minutes: 30,
      summary:
        "Fix the last commit — its message or its content — with --amend; move a file off the packing table with restore --staged; and discard desk-only edits with restore. Three precise tools, one safety rule.",
      kind: "coding",
      objectives: [
        "Repair a typo in the last commit's message with git commit --amend",
        "Add a forgotten change into the last commit using add plus amend, and explain why the hash changes",
        "Unstage a file with git restore --staged without losing any work",
        "Discard unstaged working-directory edits with git restore, knowingly and irreversibly",
        "State the one rule that keeps amend safe: never amend a commit others may already have",
      ],
      why: "Most Git mistakes happen in the sixty seconds before and after a commit: a typo in the message, a file forgotten in the rush, a change staged that was not meant for this shipment. This lesson is the toolkit for exactly that window. It also draws the line that professionals never cross — rewriting a commit that has left your machine — because that line is the difference between a private fix-up and breaking a teammate's history. Data work raises the stakes again: the commit you amend is the one an auditor later reads, so its message and content must end up truthful.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-04** — log, diff, and show — HEAD and short hashes, the addresses amend and restore are aimed with. **a-03** — Your First Commits — the add/commit loop this lesson repairs.",
        },

        {
          kind: "heading",
          text: "The scene: a typo that ships",
        },
        {
          kind: "text",
          text: "A working repository with one clean commit — query.sql, a revenue query, committed as \u201cAdd revenue query\u201d. Work continues: the query gains a GROUP BY clause, the change is staged, and the commit is made — with a message typed too fast:",
        },
        {
          kind: "code",
          title: "Terminal — the typo commit, as it happened",
          lang: "bash",
          code: `git add query.sql
git commit -m "Ad revenue query with grouping"`,
          output: `[main 0f4795a] Ad revenue query with grouping
 1 file changed, 2 insertions(+), 1 deletion(-)`,
          outputNote: "Real session — the typo (Ad, not Add) is really in this history now.",
          explain: [
            "The commit succeeded; Git does not spell-check messages. The typo is now a permanent label — until you amend it.",
            "This is the exact moment --amend exists for: the mistake is in the *newest* commit, and nothing has been shared with anyone.",
          ],
        },
        {
          kind: "heading",
          text: "amend: rewrite the newest commit in place",
        },
        {
          kind: "code",
          title: "Terminal — fixing the message only",
          lang: "bash",
          code: `git commit --amend -m "Add revenue query with grouping"`,
          output: `[main ffdece5] Add revenue query with grouping
 Date: Mon Nov 2 09:05:00 2026 +0000
 1 file changed, 2 insertions(+), 1 deletion(-)`,
          explain: [
            "Read it carefully: the old commit 0f4795a is gone from the branch, replaced by a new commit ffdece5 with the corrected message.",
            "The `Date:` line shows amend keeps the original commit's timestamp — only the message (and content, next) is replaced.",
            "The hash changed because a commit's hash is computed from its content *and* message — change anything, and the fingerprint changes. Same snapshot, corrected label, new identity.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the history, healed",
          lang: "bash",
          code: `git log --oneline
git log -1 --stat`,
          output: `ffdece5 Add revenue query with grouping
97ccb90 Add revenue query`,
          outputNote: "git log -1 --stat then shows the amended commit in full: metadata block, message, and the per-file accounting for query.sql (2 insertions, 1 deletion).",
          explain: [
            "No trace of the typo remains on the branch — the log reads as if it had been typed correctly the first time.",
            "`git log -1 --stat` is `git log --oneline --stat` for a single commit — the same costume ideas from last lesson, now with `-1`.",
          ],
        },
        {
          kind: "text",
          text: "Amend also fixes *content*. The pattern is always the same: stage the correction first, then amend without `-m` (or with it, if the message should change too). Git rebuilds the newest commit with the staged content folded in — \u201cI forgot one file\u201d and \u201cone more line belonged in that change\u201d both resolve in ten seconds. What amend never does is touch anything older: it only ever rewrites the newest commit.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one rule of amend",
          text: "Amend replaces a commit — new hash, new identity. If teammates already have the old commit (because you pushed it, or work shared on a server), their history now disagrees with yours, and untangling that is painful for everyone. The rule: amend only commits that have never left your machine. Once a commit is pushed, treat it as sealed — the next lesson's revert is the public-safe undo.",
        },
        {
          kind: "heading",
          text: "restore --staged: taking a file off the packing table",
        },
        {
          kind: "text",
          text: "New situation. The query gains an ORDER BY; you stage it — then realize this change belongs in the *next* commit, not folded into history yet. Un-stage it:",
        },
        {
          kind: "code",
          title: "Terminal — status first, as always",
          lang: "bash",
          code: `git add query.sql
git status --short`,
          output: `M  query.sql`,
          explain: [
            "`M ` (M in the first column, space in the second) is short-status code for: modified and fully staged.",
            "First column = staging status, second column = desk status. A space means \u201cnothing pending\u201d on that side.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the unstage command",
          lang: "bash",
          code: `git restore --staged query.sql
git status --short`,
          output: ` M query.sql`,
          explain: [
            "The code flipped to ` M` (space, then M): modified on the desk, nothing staged. The file left the packing table.",
            "The edit itself is untouched — restore --staged moves a change *between zones*; it never destroys work.",
            "Generalize: `git restore --staged <file>` returns the file's staged entry to match the last commit.",
          ],
        },
        {
          kind: "heading",
          text: "restore: discarding a desk-only edit — knowingly",
        },
        {
          kind: "text",
          text: "The third tool is the one that destroys. The ORDER BY experiment, on reflection, is wrong for this query, and the edit exists only on the desk — never committed anywhere. `git restore <file>` (no flag) rewrites the working file back to the last commit's version:",
        },
        {
          kind: "code",
          title: "Terminal — what is about to be discarded, then the discard",
          lang: "bash",
          code: `git diff --stat
git restore query.sql
git status --short`,
          output: ` query.sql | 3 ++-
 1 file changed, 2 insertions(+), 1 deletion(-)`,
          outputNote: "After git restore, git status --short prints nothing at all — no differences remain anywhere. The file on disk now reads exactly as the last commit wrote it.",
          explain: [
            "The --stat preview showed what was pending: 2 insertions, 1 deletion in query.sql. That — and only that — is what the restore erased.",
            "Afterward, status is silent: desk matches shelf, table is empty. The ORDER BY edit is gone and cannot be recovered from Git (it was never committed — there is nothing to recover *from*).",
            "Hence the discipline: run git diff before discarding, know exactly what you are throwing away, and treat restore as a one-way door for uncommitted work.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — proof of the rollback",
          lang: "bash",
          code: `cat query.sql`,
          output: `SELECT city, SUM(revenue)
FROM sales
GROUP BY city;`,
          explain: [
            "The ORDER BY line is absent — the file is exactly the version committed as \u201cAdd revenue query with grouping\u201d.",
            "cat is not a Git command; it simply prints a file. Proof that restore touched the real file on disk.",
          ],
        },
        {
          kind: "heading",
          text: "The three tools side by side",
        },
        {
          kind: "table",
          title: "Which tool, when",
          headers: ["Situation", "Command", "What happens to the work"],
          rows: [
            ["Last commit's message is wrong (not pushed)", "git commit --amend -m \u201c…\u201d", "Commit replaced with corrected label; content unchanged; hash changes"],
            ["A change belongs in the last commit (not pushed)", "git add <file> then git commit --amend", "Staged change folds into a rebuilt newest commit; hash changes"],
            ["A staged change should not ship yet", "git restore --staged <file>", "Change moves back to the desk — nothing lost"],
            ["A desk-only edit is wrong and unwanted", "git restore <file>", "Desk file rewritten to last commit — the edit is gone for good"],
          ],
          caption: "One pattern to notice: --staged always means \u201cthe packing table\u201d; its absence means \u201cthe desk\u201d. That single convention organizes the whole restore family.",
        },
        {
          kind: "text",
          text: "Formally: `--amend` creates a new commit object reusing the current one's tree and metadata (with the new message and staged changes), points the branch at it, and leaves the old commit unreferenced — recoverable for a while via the reflog (Git's private diary of where HEAD has been), but effectively retired. `git restore --staged <path>` copies the path's entry from HEAD into the index. `git restore <path>` overwrites both the index entry and the working file from HEAD. The first two never lose work; the last always does, by design.",
        },
      ],
      terms: [
        { term: "amend", definition: "Rebuild the newest commit with a corrected message or added staged content; the replacement has a new hash." },
        { term: "restore --staged", definition: "Move a file's staged entry back to match the last commit — unstage without touching the file on disk." },
        { term: "restore", definition: "Discard uncommitted working-directory changes by rewriting the file to the last commit's version — irreversible." },
        { term: "reflog", definition: "Git's private record of every position HEAD has held — the safety net that makes even resets recoverable for a while." },
      ],
      mistakes: [
        {
          mistake: "Amending a commit that was already pushed.",
          why: "The pushed commit lives on the shared server; your replacement has a different hash, so histories diverge and teammates' work tangles with yours.",
          fix: "Before amending, ask: has this commit left my machine? If in doubt, git status shows whether your branch is ahead of its remote counterpart (Part B makes this visible). Already pushed? Use the next lesson's public-safe revert instead.",
        },
        {
          mistake: "Running git restore <file> when the goal was to unstage.",
          why: "Without --staged, restore targets the desk and discards uncommitted edits permanently.",
          fix: "Say the flag out loud until it is reflex: --staged = the packing table, no flag = the desk (and no mercy).",
        },
        {
          mistake: "Expecting git restore to recover the discarded edit from history.",
          why: "The edit was never committed, so it exists in no snapshot — history has nothing to restore from.",
          fix: "Before discarding, run git diff to see the exact lines leaving. If the edit might matter later, commit it on a side branch (Part B) or stash it instead.",
        },
        {
          mistake: "Amending repeatedly instead of making new commits.",
          why: "Amend is for polishing the commit you are *making right now*, not for rewriting history in batches.",
          fix: "Once the commit is correct and pushed, move on. For older mistakes, the next lesson has the right tools.",
        },
      ],
      takeaways: [
        "git commit --amend rebuilds the newest commit — corrected message or folded-in staged content — and always produces a new hash.",
        "Amend only commits that have never been pushed; once shared, history is sealed (the next lesson covers the public-safe alternative).",
        "git restore --staged <file> unstages: the change returns to the desk, nothing is lost.",
        "git restore <file> discards desk-only edits permanently — preview with git diff first; it is a one-way door.",
        "The --staged convention organizes the whole family: flag = packing table, no flag = the desk itself.",
        "Even mistakes have a safety net: the reflog remembers where HEAD has been — but never rely on it; commit early, commit often.",
      ],
      quiz: [
        {
          id: "a-05-q1",
          prompt: "After git commit --amend -m \u201cfixed message\u201d, why does git log show a different hash for the commit?",
          options: [
            { text: "Because amend deletes the old commit and starts a fresh empty one", correct: false, feedback: "The content is preserved — amend rebuilds, it does not empty." },
            { text: "Because a commit's hash is computed from its content and message; change either and the fingerprint changes", correct: true, feedback: "Exactly — the hash is a fingerprint of everything the commit is. Same tree but a different message means a different identity." },
            { text: "Because hashes rotate for security every time a commit is touched", correct: false, feedback: "Hashes are content fingerprints, not rotating tokens; nothing about them is random or scheduled." },
            { text: "It only looks different — the log prints a shortened form after amends", correct: false, feedback: "The short form is always 7 characters; the value itself genuinely changed." },
          ],
          explanation: "Hash = fingerprint of the whole commit. This is also why amending pushed commits breaks teammates: their copies have the old fingerprint, yours the new one.",
        },
        {
          id: "a-05-q2",
          prompt: "You staged a change, then realize it should not be part of the next commit — but the edit itself is good work you want to keep. What do you run?",
          options: [
            { text: "git restore <file> — it undoes the staging", correct: false, feedback: "Careful — without --staged this discards the desk edit itself, losing the work you wanted to keep." },
            { text: "git restore --staged <file>", correct: true, feedback: "Right — the change leaves the packing table and returns to the desk, fully intact." },
            { text: "git commit --amend", correct: false, feedback: "Amend folds staged changes *into* the last commit — the opposite of what you want here." },
            { text: "git log --oneline", correct: false, feedback: "That reads history; it changes nothing." },
          ],
          explanation: "--staged is the packing-table flag: unstage without loss. The same command without the flag discards desk edits — know which one you are typing.",
        },
        {
          id: "a-05-q3",
          prompt: "Which situation makes git restore <file> (no flag) the *wrong* tool?",
          options: [
            { text: "You want to discard a bad edit that was never staged or committed", correct: false, feedback: "That is exactly what plain restore is for — a one-way discard of desk-only work." },
            { text: "You want to undo a change that is already committed and pushed", correct: true, feedback: "Correct — restore cannot touch commits; and for pushed history you want the public-safe revert from the next lesson." },
            { text: "You want the file on disk to match the last commit again", correct: false, feedback: "That is precisely what plain restore does — rewrite the desk file to the committed version." },
            { text: "You previewed the pending change with git diff first", correct: false, feedback: "Previewing is the *right* preparation — good discipline, not a problem." },
          ],
          explanation: "restore only ever rewrites zones from the last commit; it cannot undo a commit, and it destroys uncommitted work. Pushed history needs revert.",
        },
        {
          id: "a-05-q4",
          prompt: "The Date line in the amend output read \u201cMon Nov 2 09:05:00 2026\u201d — the original commit's timestamp. What does that tell you about amend?",
          options: [
            { text: "Amend reuses the original commit's metadata where it can — it is a rebuild, not a brand-new moment in time", correct: true, feedback: "Right — author, date and tree carry over; message and staged content are what you are changing." },
            { text: "Amend is broken — dates should always update", correct: false, feedback: "Keeping the original date is deliberate and useful: the corrected commit remains anchored to when the work happened." },
            { text: "The timestamp is frozen forever on this repository", correct: false, feedback: "Nothing is frozen — the next ordinary commit will stamp its own, current time." },
            { text: "Amend preserves the hash by preserving the date", correct: false, feedback: "The hash did change — date alone never determines identity; the message change was enough." },
          ],
          explanation: "Amend = rebuild with inherited metadata. That is why the healed log reads as if the commit had always been correct — same moment in time, corrected label.",
        },
      ],
    },

    // ------------------------------------------------------------- a-06
    {
      slug: "a-06",
      title: "Reverting vs Resetting",
      minutes: 30,
      summary:
        "Undo entire commits, two ways: revert, which cancels with a new commit and is safe on shared history; and reset, which rewinds the branch — soft, mixed, hard — and is for local history only.",
      kind: "concept",
      objectives: [
        "Undo a bad commit on shared history with git revert, and read the revert commit it creates",
        "Explain the three reset modes — soft, mixed, hard — by which zone each keeps or clears",
        "Choose between revert and reset from one question: has this history been shared?",
        "Recover from a too-enthusiastic reset using the reflog",
        "State what \u201cshared history is sealed\u201d means in practice for a data team",
      ],
      why: "Lesson five fixed the newest commit before anyone saw it; this lesson undoes commits that are already part of the story — the step that terrifies beginners and separates careful professionals. The stakes are real: hard reset typed in the wrong window can vaporize an afternoon of work, while reverting a bad analysis commit is how a team's published numbers stay honest and auditable. One question decides everything — has anyone else seen this history? — and this lesson makes that reflex automatic.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-05** — Amend and Restore — the fix-the-newest-commit tool; this lesson generalizes undo to older and shared commits. **a-04** — log, diff, and show — hashes and HEAD~N, the aim of every revert and reset.",
        },

        {
          kind: "heading",
          text: "The scenario: a broken pipeline step, committed",
        },
        {
          kind: "text",
          text: "A data pipeline is being built one step per commit — load, clean, transform, export. All four steps are committed, pushed to the team's shared repository, and referenced in a chat message. Then the export step proves broken. This is the decisive detail: **the history is shared** — teammates have it, the server has it. First, the shape of the situation:",
        },
        {
          kind: "code",
          title: "Terminal — where the pipeline stands",
          lang: "bash",
          code: `git log --oneline`,
          output: `2e414bf Add export step
2e8a70f Add transform step
1946d68 Add clean step
9eea19c Add load step`,
          explain: [
            "Four commits, newest first. The export step (2e414bf) is HEAD — the broken one to undo.",
            "Each step is one honest commit — which is exactly what makes a surgical undo possible: the bad idea is isolated in its own snapshot.",
          ],
        },
        {
          kind: "heading",
          text: "revert: the public-safe undo",
        },
        {
          kind: "text",
          text: "`git revert <commit>` does not delete anything. It computes the exact opposite of the target commit's changes and records that opposite as a **new, normal commit** — history grows one entry, and the net effect is the bad change cancelled. Nothing that existed before is rewritten, so no teammate's copy can disagree:",
        },
        {
          kind: "code",
          title: "Terminal — reverting the broken export step",
          lang: "bash",
          code: `git revert HEAD --no-edit`,
          output: `[main 0906847] Revert "Add export step"
 Date: Tue Nov 3 10:08:00 2026 +0000
 1 file changed, 1 deletion(-)`,
          explain: [
            "A brand-new commit 0906847 was created and committed automatically — `--no-edit` accepted the standard message \u201cRevert \u2026\u201d without opening an editor.",
            "`1 deletion(-)` is the giveaway: the revert commit's entire content is removing the line the export step had added.",
            "The Date shown is the original commit's date (amend taught you this pattern — revert likewise inherits); the revert itself is timestamped at creation internally.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the honest history after revert",
          lang: "bash",
          code: `git log --oneline
cat steps.md`,
          output: `0906847 Revert "Add export step"
2e414bf Add export step
1946d68 Add clean step
9eea19c Add load step`,
          outputNote: "steps.md then prints the three working lines: step 1: load / step 2: clean / step 3: transform (broken) — export is gone from the file.",
          explain: [
            "Notice what the log does NOT do: no entry vanished. The bad commit and its cancellation are both on the record — an auditor can see exactly what happened.",
            "That is the point for shared history: revert is transparent. The team sees \u201cexport was added, then deliberately reverted\u201d — truth, not rewrite.",
            "The working file reflects the cancellation: three steps remain; export's line is deleted from steps.md.",
          ],
        },
        {
          kind: "heading",
          text: "reset: rewinding local history",
        },
        {
          kind: "text",
          text: "`git reset` is the other philosophy: move the branch pointer itself backwards, as if recent commits had never happened. Because it *rewrites* the record, it is for history nobody else has seen — your local commits, before pushing. Watch all three reset modes in one continuous story, on a small four-commit history (A, B, C, D — each commit adds one line to file.txt):",
        },
        {
          kind: "code",
          title: "Terminal — four commits, about to be unwound",
          lang: "bash",
          code: `git log --oneline`,
          output: `15d70c1 Commit D
e41e5e0 Commit C
ff80c60 Commit B
8b8e7e7 Commit A`,
          explain: [
            "HEAD (and main) stand at Commit D. The three resets will each step one commit further back — soft to C, mixed to B, hard to A — so all three modes are visible in one story.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — reset --soft: the packing table keeps everything",
          lang: "bash",
          code: `git reset --soft HEAD~1
git status --short
git log --oneline`,
          output: `M  file.txt`,
          outputNote: "git log --oneline then prints three commits: e41e5e0 Commit C, ff80c60 Commit B, 8b8e7e7 Commit A.",
          explain: [
            "The branch moved to Commit C — D is off the books — but status shows `M ` : file.txt's D-changes sit **staged**, ready to re-commit immediately.",
            "Soft mode: history rewinds, the packing table keeps the undone work. Ideal for \u201cthese three commits should have been one\u201d — rewind soft, then re-commit as a single, well-messaged whole.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — reset (mixed): the desk keeps everything",
          lang: "bash",
          code: `git reset HEAD~1
git status --short`,
          output: `Unstaged changes after reset:
M       file.txt
 M file.txt`,
          explain: [
            "Now the branch is at Commit B, and the undone work (C's change plus D's, still on disk) is **unstaged** — sitting on the desk.",
            "Mixed is reset's default mode — you get it even when you type no flag (as here).",
            "Use it to rewind and then re-assemble the change differently before committing again.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — reset --hard: nothing survives",
          lang: "bash",
          code: `git reset --hard HEAD~1
git status --short
git log --oneline`,
          output: `HEAD is now at 8b8e7e7 Commit A`,
          outputNote: "git status --short then prints nothing (no differences anywhere); git log --oneline prints a single line: 8b8e7e7 Commit A.",
          explain: [
            "The branch now stands at Commit A. B's, C's and D's changes are gone — not staged, not on the desk, not anywhere: `--hard` cleared every zone.",
            "Status is silent and the log shows one commit: the working tree, table, and history all agree with A.",
            "This is the most destructive everyday Git command — and the next block shows why even it is not the end of the world.",
          ],
        },
        {
          kind: "heading",
          text: "The reflog: even hard resets leave footprints",
        },
        {
          kind: "text",
          text: "Git keeps a private diary — the **reflog** — of every position HEAD has ever held in your copy of the repository, including positions the branch no longer points to. `git reflog` lists it; `git reset --hard <hash>` (or `git branch`) can resurrect a \u201clost\u201d commit from a reflog entry. It is a local, weeks-long safety net, not a promise — so treat it as the airbag, not the seatbelt: the seatbelt is \u201ccommit early, commit often, push before risky surgery\u201d.",
        },
        {
          kind: "heading",
          text: "Choosing: one question, three answers",
        },
        {
          kind: "table",
          title: "The undo decision, compressed",
          headers: ["The situation", "The command", "Because"],
          rows: [
            ["Bad commit, already pushed / shared", "git revert <hash>", "Adds a cancelling commit; shared history is never rewritten — teammates' copies stay valid"],
            ["Last commit, local only, wrong message or missing a file", "git commit --amend", "Rebuild the newest commit in place (lesson five)"],
            ["Several local commits should collapse into one clean commit", "git reset --soft <before-them>, then commit once", "Rewinds history but keeps the work staged for re-committing"],
            ["Local experiments to erase entirely, work tree back to a known state", "git reset --hard <commit>", "Clears every zone — the one-way door; check twice, then once more"],
          ],
          caption: "The gate question for every row except the first: has this commit left your machine? Pushed history is sealed history — revert it, never rewrite it.",
        },
        {
          kind: "visual",
          title: "revert vs reset — what each does to the record",
          ascii: `  REVERT (public-safe)                RESET (local only)
  ─────────────────────               ─────────────────
  A ─ B ─ C(bad) ─ R(revert)          A ─ B ─ C(bad) ─ D
                 \u25b2                    A ─ B   \u25c4── reset --hard B
                 cancels C                 C, D gone; desk cleared

  history grows a cancelling           history pretends C never
  entry; nothing rewritten            existed; requires unshared
  works on any commit, any time       commits only

  teammates see the truth:            teammates never see the
  \u201cwe added it, then reverted\u201d      experiment at all`,
          caption: "Both undo work. Only one is safe in public — because only one leaves every existing copy of history correct.",
        },
        {
          kind: "text",
          text: "Formally: `git revert <commit>` creates a new commit whose tree is the inverse patch of the target applied to its parent — the original commits remain fully intact and reachable. `git reset --<mode> <commit>` moves the current branch's tip to the target commit and, by mode, manages the zones: `--soft` rewrites history only (index and working tree untouched), `--mixed` (default) additionally resets the index to the target, and `--hard` additionally resets the working tree — discarding uncommitted changes in the process. The reflog records reference movements for a retention window (90 days by default), enabling recovery of otherwise-unreachable commits.",
        },
      ],
      terms: [
        { term: "revert", definition: "Undo a commit by creating a new commit that applies its inverse — shared history stays intact and honest." },
        { term: "reset", definition: "Move the current branch backwards to a chosen commit, rewriting unshared history; three modes decide what survives." },
        { term: "soft", definition: "Reset mode: history rewinds, undone changes stay staged on the packing table." },
        { term: "mixed", definition: "Reset's default mode: history rewinds, undone changes stay on the desk, unstaged." },
        { term: "hard", definition: "Reset mode: history rewinds and every zone is cleared — the destructive one-way door." },
        { term: "reflog", definition: "Git's local diary of every position HEAD has held; the recovery path for \u201clost\u201d commits after a reset." },
      ],
      mistakes: [
        {
          mistake: "Running git reset --hard on commits that were already pushed.",
          why: "The pushed history still contains the \u201cremoved\u201d commits while your copy no longer does — the next push or pull becomes a mess of diverged histories.",
          fix: "The gate question first: shared? Then revert, not reset. If you already reset and nothing was pushed afterwards, git push may still refuse — that refusal is Git protecting the team; restore with git reset --hard origin/main (Part B explains origin).",
        },
        {
          mistake: "Confusing reset --soft with revert.",
          why: "They solve different problems: soft re-assembles *local* history you are allowed to rewrite; revert *cancels* a commit that already counts.",
          fix: "Ask who has seen the commit. Nobody: reset --soft is perfect for merging local commits. Anyone: revert.",
        },
        {
          mistake: "Typing git reset --hard with uncommitted work on the desk.",
          why: "Hard mode clears all zones, including the desk — uncommitted edits are destroyed along with the rewound commits.",
          fix: "Habit before surgery: git status, then commit or stash anything valuable. Thirty seconds now, or the reflog prayer later.",
        },
        {
          mistake: "Assuming a reverted feature is gone forever.",
          why: "The revert cancels the change at that point in history; it does not forbid the idea — the original commits remain, and the change can be re-applied later (git revert <revert-commit> even un-reverts).",
          fix: "Read the log after reverting: the pattern \u201cAdd export step / Revert \u2026\u201d documents a decision, not a deletion.",
        },
      ],
      takeaways: [
        "git revert <commit> cancels a commit by adding its opposite — the only undo safe on shared history, and the one that keeps an audit trail.",
        "git reset rewinds the branch itself: soft keeps the undone work staged, mixed (default) keeps it on the desk, hard keeps nothing.",
        "One gate question decides everything: has this commit left my machine? Pushed = sealed = revert. Local = rewritable = amend or reset.",
        "reset --hard is the one-way door — status, commit, or stash first; the reflog is the airbag, not the seatbelt.",
        "A reverted change is a documented decision, not a deletion: the log shows the add and the cancellation, which is exactly what an auditor should see.",
      ],
      quiz: [
        {
          id: "a-06-q1",
          prompt: "A bad commit was pushed to the team's shared repository an hour ago. Which undo is correct?",
          options: [
            { text: "git reset --hard HEAD~1, then push again", correct: false, feedback: "This rewrites shared history — teammates' copies diverge, and the push may be refused. Hard reset is for local commits only." },
            { text: "git revert HEAD, then push the revert", correct: true, feedback: "Right — revert adds a cancelling commit, history stays intact, teammates simply pull the fix." },
            { text: "git commit --amend with a fixed version", correct: false, feedback: "Amend replaces the commit — rewriting shared history, exactly the situation the lesson forbids." },
            { text: "git restore HEAD", correct: false, feedback: "restore rewrites the working file from the last commit; it cannot cancel a commit at all." },
          ],
          explanation: "Pushed history is sealed: revert is the public-safe undo. Amend and reset rewrite — local history only.",
        },
        {
          id: "a-06-q2",
          prompt: "You have three local, unpushed commits that should really have been one. What is the clean path?",
          options: [
            { text: "git revert each of the three, then commit again", correct: false, feedback: "That leaves five commits telling a confusing story — revert is for cancelling shared work, not assembling local work." },
            { text: "git reset --soft HEAD~3, then git commit once with a proper message", correct: true, feedback: "Exactly — soft rewinds to before the three, keeping all their changes staged for one clean re-commit." },
            { text: "git reset --hard HEAD~3 and retype the work", correct: false, feedback: "Hard throws the changes away entirely — you would redo work that soft mode kept on the table." },
            { text: "git restore --staged . three times", correct: false, feedback: "Unstaging does not touch commits — the three commits would remain untouched." },
          ],
          explanation: "Soft reset is the \u201ccollapse local commits into one\u201d tool: history rewinds, work stays packed, one honest commit replaces three sloppy ones.",
        },
        {
          id: "a-06-q3",
          prompt: "After git reset --hard HEAD~1, what happened to the uncommitted edits that were on your desk at that moment?",
          options: [
            { text: "They were committed automatically before the reset", correct: false, feedback: "Nothing auto-commits — Git does not rescue you from hard mode." },
            { text: "They moved to the packing table", correct: false, feedback: "That describes soft mode's behavior for the undone commits — not hard mode's treatment of the desk." },
            { text: "They were discarded — hard mode clears every zone, desk included", correct: true, feedback: "Correct — which is why the lesson's habit is status \u2192 commit or stash \u2192 only then reset --hard." },
            { text: "They are waiting in the reflog", correct: false, feedback: "The reflog records commit positions, not uncommitted desk content — uncommitted edits are gone for good." },
          ],
          explanation: "Hard reset clears staging AND the working tree. Uncommitted edits exist in no snapshot, so no snapshot can restore them.",
        },
        {
          id: "a-06-q4",
          prompt: "Why does the lesson call revert \u201chonest\u201d undo for shared history?",
          options: [
            { text: "Because it automatically apologizes in the commit message", correct: false, feedback: "The message is factual (\u201cRevert \u2026\u201d), but the honesty runs deeper than wording." },
            { text: "Because nothing is rewritten: the log shows the mistake AND the deliberate cancellation — an accurate record of what happened", correct: true, feedback: "Exactly — history as it actually unfolded. An auditor, a teammate, or future-you can see the decision, not just its outcome." },
            { text: "Because revert cannot fail, unlike reset", correct: false, feedback: "Revert can hit conflicts like any merge — honesty is about the record, not about reliability." },
            { text: "Because reverted changes can never come back", correct: false, feedback: "The opposite of a virtue — the original commits remain, and the change can be re-applied deliberately later." },
          ],
          explanation: "Revert leaves both the mistake and the correction on the record: exactly what an audit of a data pipeline — or a published figure — should be able to show.",
        },
      ],
    },
  ],

  exercises: [
    // ----- beginner (recall / concept-check) -----
    {
      id: "a-b1",
      tier: "beginner",
      title: "Name that zone",
      prompt: "For each description, name which of the three zones is being described: (1) \u201cThe folder as you see and edit it — your desk.\u201d (2) \u201cThe set of changes packed and waiting for the next commit.\u201d (3) \u201cThe archive of sealed, labeled snapshots.\u201d Then state which command moves a file from zone 1 to zone 2, and which command moves changes from zone 2 to zone 3.",
      hint: "The packing-station picture: workshop, packing table, archive shelf. The commands are the two you have run most often in this part.",
      solution: `(1) Working directory. (2) Staging area (the index).
(3) History (the commit chain).

Zone 1 \u2192 zone 2:  git add <file>
Zone 2 \u2192 zone 3:  git commit -m "message"

The full loop every hour of every working day:
git status \u2192 git add <file> \u2192 git commit -m "\u2026" \u2192 git status`,
      concepts: ["working directory", "staging area", "history"],
    },
    {
      id: "a-b2",
      tier: "beginner",
      title: "Commit message court",
      prompt: "Judge each commit message against the convention taught in lesson a-03 (one line, imperative, specific, one idea) and write a one-sentence verdict for each: (a) \u201cmisc fixes\u201d (b) \u201cAdd Tokyo sales rows\u201d (c) \u201cUpdated the file\u201d (d) \u201crefactor + docs + bump version\u201d.",
      hint: "The test: the line should complete the sentence \u201cthis commit will…\u201d — and lists of unrelated things are a symptom of multiple commits bundled into one.",
      solution: `(a) \u201cmisc fixes\u201d — fails: neither specific nor searchable; \u201cfixed what?\u201d
(b) \u201cAdd Tokyo sales rows\u201d — passes: imperative, specific, one idea.
(c) \u201cUpdated the file\u201d — fails: vague (every commit updates something); which file, what change?
(d) \u201crefactor + docs + bump version\u201d — fails as ONE message: three ideas; it should be three commits, each with its own clean message.`,
      concepts: ["commit message", "imperative mood"],
    },
    {
      id: "a-b3",
      tier: "beginner",
      title: "Read the short status",
      prompt: "git status --short prints exactly one line: `M  query.sql` (M, then a space, then the file). Question 1: Is query.sql's modification staged or unstaged? Question 2: What would the same situation print after git restore --staged query.sql? Question 3: And after that, what does `?? notes.md` on its own line mean?",
      hint: "First column = staging area's verdict, second column = the desk's verdict; a space means nothing pending on that side.",
      solution: `1) Staged. The M sits in the FIRST column (staging), the desk column is a space.
2) \u201c M query.sql\u201d \u2014 the M moves to the second column: modified on the desk, nothing staged.
3) ?? = untracked: notes.md exists in the folder but Git has never been asked (git add) to include it in any snapshot.`,
      concepts: ["git status", "short format", "untracked"],
    },
    {
      id: "a-b4",
      tier: "beginner",
      title: "The .gitignore contract",
      prompt: "A teammate's repository keeps accidentally committing secrets.env and a 2GB data.csv scratch file. Write the exact contents of a .gitignore that fixes both, and explain in one sentence why the file must be committed too.",
      hint: "One pattern per line, plain file names work; committing the list is how the whole team inherits it.",
      solution: `# .gitignore
secrets.env
data.csv

Commit the .gitignore itself because the patterns travel with the
repository: every teammate (and every fresh clone) gets the same
exclusions automatically \u2014 nobody has to remember to ignore secrets.

Caution from lesson a-03: if secrets.env was already committed once,
its content is in history for good \u2192 rotate the credential.`,
      concepts: [".gitignore", "secrets"],
    },
    // ----- intermediate (application / fill-in) -----
    {
      id: "a-i1",
      tier: "intermediate",
      title: "Fill in the commands",
      prompt: "Fill each blank with the exact command (flags included). Situation: you edited analysis.py and notes.md, and want analysis.py in the next commit but notes.md held back for later. (1) \u201cgit ______\u201d shows you the two modified files, one per line, before you do anything. (2) \u201cgit ______ analysis.py\u201d packs exactly one file. (3) \u201cgit ______\u201d verifies analysis.py is staged and notes.md is not. (4) \u201cgit ______ -m 'Add analysis pipeline'\u201d ships the packed change. (5) \u201cgit ______\u201d would show notes.md's pending edit as a patch.",
      hint: "Three of the answers are status in different costumes; one is the packer; one is the shipper.",
      solution: `1) git status --short     (or full git status)
2) git add analysis.py
3) git status             (short: \u201cA  analysis.py\u201d and \u201c M notes.md\u201d)
4) git commit -m 'Add analysis pipeline'
5) git diff               (desk vs table \u2014 notes.md is the only pending desk edit)`,
      concepts: ["git status", "git add", "git commit", "git diff"],
    },
    {
      id: "a-i2",
      tier: "intermediate",
      title: "The vanished change",
      prompt: "Debug this story. Maya runs: `git add report.md` then edits report.md again, then `git commit -m 'Update report'`, then pushes. Joan pulls and opens report.md — the second edit is missing. Explain exactly why, name the one command Maya should have run before committing, and give the two-command fix Joan can now apply on her side.",
      hint: "A commit ships the packing table, not the desk. What was on the desk at commit time?",
      solution: `Why: commit freezes the STAGING area. Maya staged the first edit, then made a second
edit that lived only in the working directory \u2014 it was never packed, so it never shipped.

The missing step:  git add report.md   (again \u2014 after the second edit)
Or simply run  git status  before committing: the \u201cChanges not staged\u201d block
was showing the second edit the whole time.

Joan's fix (after Maya commits and pushes the missing edit):
  git pull                 # brings the new commit down
Or, before that arrives, Joan could recover the edit if Maya sends the file directly.`,
      concepts: ["staging area", "git status", "debugging"],
    },
    {
      id: "a-i3",
      tier: "intermediate",
      title: "The one-word typo",
      prompt: "You just made the newest commit locally (never pushed) and its message reads \u201cAd monthly totals\u201d instead of \u201cAdd monthly totals\u201d. Write the exact command that repairs it, then answer: does the repaired commit have the same hash as before? Why?",
      hint: "The newest commit, never pushed — lesson a-05's exact use case.",
      solution: `git commit --amend -m "Add monthly totals"

The hash CHANGES. A commit's hash fingerprints its entire content \u2014
tree, message, metadata. Change the message and the fingerprint changes,
even though the file contents are identical.

This is also why amend is for unpushed commits only: anyone holding the
old-hash copy now disagrees with your history.`,
      concepts: ["amend", "hash"],
    },
    {
      id: "a-i4",
      tier: "intermediate",
      title: "Choose the undo",
      prompt: "For each scenario name the command (with any flags) and one sentence of justification. (a) The last commit is local-only and misses one file that belongs in it. (b) A commit from yesterday is on the shared server and introduces a wrong calculation. (c) A staged change is not ready and should wait on the desk. (d) An unstaged experiment should vanish entirely.",
      hint: "The gate question first for anything commit-shaped: shared or local? The --staged flag decides desk-vs-table for the other two.",
      solution: `(a) git add <file> then git commit --amend \u2014 folds the file into a rebuilt newest commit (local only, so rewriting is safe).
(b) git revert <hash> \u2014 shared history must never be rewritten; revert cancels with a new, honest commit.
(c) git restore --staged <file> \u2014 moves the change from the packing table back to the desk, nothing lost.
(d) git restore <file> \u2014 discards desk-only edits permanently (preview with git diff first).`,
      concepts: ["amend", "revert", "restore"],
    },
    {
      id: "a-i5",
      tier: "intermediate",
      title: "Read the diff like a detective",
      prompt: "This hunk appears in `git diff --staged`: lines are — old side: `city,revenue` / `Osaka,41200`; new side: `city,revenue` / `Osaka,41200` / `+Kyoto,28950`. (1) What exactly was added? (2) Which two zones are being compared? (3) If the next command is `git commit -m 'Add Kyoto row'`, what will the log show after it succeeds? (4) What command would have shown this same patch while it was still only on the desk?",
      hint: "--staged compares table vs shelf; the desk comparison is the plain form.",
      solution: `1) One line was added: \u201cKyoto,28950\u201d (a + line, new side only).
2) Staging area vs the last commit (table vs shelf) \u2014 that is what --staged means.
3) A new commit whose message reads \u201cAdd Kyoto row\u201d, at the top of git log --oneline,
   reporting \u201c1 file changed, 1 insertion(+)\u201d on creation.
4) git diff \u2014 before staging, the same change appears in the desk-vs-table comparison.`,
      concepts: ["diff", "staging area", "commit"],
    },
    // ----- advanced (transfer) -----
    {
      id: "a-a1",
      tier: "advanced",
      title: "Reconstruct the crime scene",
      prompt: "A repository's git log --oneline reads, top to bottom: `9f3c2d1 Revert \u201cAdd churn model\u201d`, `77aa10e Add churn model`, `c41b820 Clean city names`, `a19f5ce Import raw signups`. In plain English, tell the story of this project's history. Then answer: (1) Is the churn model's code in the current working directory? (2) Is the churn model's code in the repository's history? (3) If the team changes its mind next month, can the model return? How?",
      hint: "Revert cancels the effect but never the record — and \u201cgone from the desk\u201d is not \u201cgone from history\u201d.",
      solution: `Story: the project imported raw signups, cleaned the city names, built and committed
a churn model, then deliberately cancelled that model with a revert commit.

1) No \u2014 the revert's inverse patch removed the model's changes from the tracked files.
2) Yes \u2014 commit 77aa10e still exists and is reachable in history; revert added a
   cancelling commit rather than deleting anything.
3) Yes. Options: git revert 9f3c2d1 (revert the revert \u2014 restores the model as a new
   commit, safe on shared history), or git checkout 77aa10e -- <file> to copy the model's
   files out of that historical commit as a starting point for a fresh commit.`,
      concepts: ["revert", "history", "recovering work"],
    },
    {
      id: "a-a2",
      tier: "advanced",
      title: "The reset aftermath",
      prompt: "A teammate (local only, nothing pushed) ran `git reset --hard HEAD~2` in a repository with four commits A\u2013D and now regrets it — commit C contained a finished analysis they still need. (1) What does their git log show now? (2) What single command can bring back commit C exactly as it was? (3) Which Git mechanism makes that recovery possible? (4) What should they have run first, every time, before --hard?",
      hint: "The reflog remembers positions even the log has forgotten. And the lesson's pre-flight ritual is one word long.",
      solution: `1) Only commits A and B \u2014 the branch now stands at B, C and D unwound.
2) git reset --hard <hash-of-C>  (find the hash in git reflog \u2014 C's old position is
   recorded there even though no branch points at it anymore).
3) The reflog: Git's private diary of every position HEAD has held (about 90 days).
4) git status \u2014 commit or stash anything valuable BEFORE any hard reset; the reflog
   is the airbag, not the seatbelt.`,
      concepts: ["reset --hard", "reflog", "recovery"],
    },
    {
      id: "a-a3",
      tier: "advanced",
      title: "Write the safety policy",
      prompt: "You are the data team lead. Write a five-line policy for the team's wiki, in your own words, covering: (1) the commit-message rule, (2) what never enters a commit, (3) the gate question before any history-rewriting command, (4) the required check before every reset --hard, (5) the undo command that is always safe on shared history. Each line: one rule, one sentence.",
      hint: "Draw on every lesson of this part: a-03 (messages, .gitignore), a-05 (amend's rule), a-06 (the gate question, revert).",
      solution: `Sample policy (your wording may differ; the rules must not):
1) Every commit message: one imperative line that completes \u201cthis commit will…\u201d.
2) Secrets, keys, and machine-generated files never enter history \u2014 .gitignore lists them,
   and the .gitignore is committed.
3) Before amend or reset ask: has this commit left my machine? Pushed = sealed.
4) Before any reset --hard: run git status and commit or stash everything of value.
5) On shared history, the only undo is git revert \u2014 it cancels with a new commit
   and never rewrites what teammates already have.`,
      concepts: ["team policy", "commit discipline", "safe undo"],
    },
  ],

  assessment: [
    {
      id: "a-as-1",
      prompt: "What single command turns an ordinary folder into a Git repository with a first branch named main?",
      options: [
        { text: "git start", correct: false, feedback: "No such command — Git's verb here is init." },
        { text: "git init -b main", correct: true, feedback: "Correct — initialize, and -b names the first branch." },
        { text: "git create repo", correct: false, feedback: "Not a Git command; repositories are created with init." },
        { text: "git config --init main", correct: false, feedback: "config changes settings; it does not create repositories." },
      ],
      explanation: "git init -b main creates the hidden .git folder — the entire history — inside the current directory, with the first branch named main.",
    },
    {
      id: "a-as-2",
      prompt: "In the three-zone picture, what does the staging area hold?",
      options: [
        { text: "Every file in the folder, tracked or not", correct: false, feedback: "That is the working directory's job." },
        { text: "The complete history of sealed snapshots", correct: false, feedback: "That is history — the shelf, not the table." },
        { text: "The specific changes chosen for the next commit", correct: true, feedback: "Exactly — the packing table: what git add has packed, waiting for git commit." },
        { text: "A backup of files deleted from the desk", correct: false, feedback: "No such zone exists — and backups are not what staging is for." },
      ],
      explanation: "Staging is the deliberate middle step: you choose what the next commit records, change by change, before shipping it.",
    },
    {
      id: "a-as-3",
      prompt: "git status shows a file under \u201cChanges not staged for commit\u201d. Where is the file's newest version?",
      options: [
        { text: "In the working directory only — edited but not packed", correct: true, feedback: "Correct — the edit lives on the desk; git add would pack it." },
        { text: "On the packing table, waiting to ship", correct: false, feedback: "Packed changes appear under \u201cChanges to be committed\u201d, not here." },
        { text: "In the last commit already", correct: false, feedback: "Then it would show no difference at all." },
        { text: "Nowhere — the file was deleted", correct: false, feedback: "Deletions are reported differently; this entry means an edit exists and is unpacked." },
      ],
      explanation: "The two status blocks split at the packing table: \u201cto be committed\u201d = table; \u201cnot staged\u201d = desk.",
    },
    {
      id: "a-as-4",
      prompt: "Which command sequence records a new change into history?",
      options: [
        { text: "git commit then git add", correct: false, feedback: "Backwards — you pack before you ship." },
        { text: "git add <file> then git commit -m \u201cmessage\u201d", correct: true, feedback: "The hourly loop: pack the change, ship it with its label." },
        { text: "git save then git push", correct: false, feedback: "git save does not exist; push is a Part B idea." },
        { text: "git status then git log", correct: false, feedback: "Both are readers — neither changes anything." },
      ],
      explanation: "add moves the change desk \u2192 table; commit freezes the table into a new snapshot with its message.",
    },
    {
      id: "a-as-5",
      prompt: "The commit message convention of this course is best described as:",
      options: [
        { text: "Any text, since messages are optional", correct: false, feedback: "Messages are required by discipline, and vague ones make history useless." },
        { text: "One imperative line saying what the change does", correct: true, feedback: "\u201cAdd sensor calibration notes\u201d — completing \u201cthis commit will…\u201d." },
        { text: "A full paragraph for every commit", correct: false, feedback: "Overkill for daily changes; bodies are for genuinely complex commits." },
        { text: "The ticket number and nothing else", correct: false, feedback: "A reference helps (Part B ties them to issues), but a number alone says nothing about the change." },
      ],
      explanation: "History is searched and skimmed under pressure: one imperative, specific line, one idea per commit.",
    },
    {
      id: "a-as-6",
      prompt: "You run git diff and see a patch. By default, which two things are being compared?",
      options: [
        { text: "The last two commits", correct: false, feedback: "That needs two addresses: git diff A B." },
        { text: "The staging area and the last commit", correct: false, feedback: "That is git diff --staged." },
        { text: "The working directory and the staging area", correct: true, feedback: "Right — desk vs packing table: your newest unpacked edits." },
        { text: "Your repository and GitHub", correct: false, feedback: "No remote is involved in any local diff." },
      ],
      explanation: "Plain diff = desk vs table; --staged = table vs shelf. Together they inventory every difference.",
    },
    {
      id: "a-as-7",
      prompt: "HEAD~1 refers to:",
      options: [
        { text: "The next commit you will make", correct: false, feedback: "Future commits do not exist; HEAD always points backwards." },
        { text: "The newest commit on the current branch", correct: false, feedback: "That is HEAD itself." },
        { text: "The parent of the newest commit — one step back", correct: true, feedback: "Correct — each ~1 walks one parent link; HEAD~2 is two steps." },
        { text: "The first commit ever made", correct: false, feedback: "The oldest commit is reached by hash or by counting all the way back, not by ~1." },
      ],
      explanation: "HEAD is \u201cyou are here\u201d; ~N walks N parents into the past. These addresses aim every undo command.",
    },
    {
      id: "a-as-8",
      prompt: "You spot a typo in the message of your newest commit, which was never pushed. The fix is:",
      options: [
        { text: "git revert HEAD", correct: false, feedback: "Revert cancels content changes — overkill for a message typo, and it adds an unnecessary commit." },
        { text: "git commit --amend -m \u201ccorrected message\u201d", correct: true, feedback: "Right — rebuild the newest commit with the corrected label; safe because it never left your machine." },
        { text: "git restore HEAD", correct: false, feedback: "restore rewrites working files; it cannot touch a commit's message." },
        { text: "Delete .git and start over", correct: false, feedback: "That destroys the whole history to fix one word — never the answer." },
      ],
      explanation: "Amend is precisely \u201cfix the newest commit\u201d — and the never-pushed precondition is what makes rewriting safe.",
    },
    {
      id: "a-as-9",
      prompt: "git restore --staged data.csv does what?",
      options: [
        { text: "Discards all edits to data.csv permanently", correct: false, feedback: "That is plain git restore — the flag changes everything." },
        { text: "Moves data.csv's staged change back to the desk, losing nothing", correct: true, feedback: "Correct — table \u2192 desk; the edit survives unstaged." },
        { text: "Removes data.csv from history", correct: false, feedback: "History is never touched by restore in any form." },
        { text: "Marks data.csv as solved in the exercise tracker", correct: false, feedback: "Restore has nothing to do with tracking." },
      ],
      explanation: "--staged = the packing-table flag: unstage without loss. No flag = the desk, and no mercy.",
    },
    {
      id: "a-as-10",
      prompt: "A broken commit is already on the shared server. The team-safe undo is:",
      options: [
        { text: "git reset --hard HEAD~1", correct: false, feedback: "Rewrites shared history — teammates' copies diverge. Forbidden once pushed." },
        { text: "git commit --amend", correct: false, feedback: "Amend also rewrites; same prohibition." },
        { text: "git revert <hash>", correct: true, feedback: "The public-safe undo: a new commit cancelling the bad one, history intact." },
        { text: "git restore <file>", correct: false, feedback: "restore cannot cancel a commit at all." },
      ],
      explanation: "Pushed = sealed. Revert keeps every existing copy of history valid — that is the entire rule.",
    },
    {
      id: "a-as-11",
      prompt: "After `git reset --soft HEAD~1`, where do the undone commit's changes sit?",
      options: [
        { text: "Staged on the packing table", correct: true, feedback: "Right — soft rewinds history but keeps the work packed: ready to re-commit immediately." },
        { text: "Unstaged on the desk", correct: false, feedback: "That is mixed mode's behavior." },
        { text: "Deleted entirely", correct: false, feedback: "That is hard mode's behavior." },
        { text: "In the reflog only", correct: false, feedback: "The reflog records positions, not the working location of changes." },
      ],
      explanation: "soft = keep staged / mixed = keep unstaged / hard = keep nothing. The three modes are three answers to \u201cwho survives?\u201d.",
    },
    {
      id: "a-as-12",
      prompt: "Which line belongs in .gitignore for a file named secrets.env?",
      options: [
        { text: "ignore secrets.env", correct: false, feedback: ".gitignore is a plain pattern list — no verbs, no commands." },
        { text: "secrets.env", correct: true, feedback: "One pattern per line; the file's name is the pattern." },
        { text: "// secrets.env", correct: false, feedback: "Comments start with # — and a comment tells Git nothing." },
        { text: ".gitignore(secrets.env)", correct: false, feedback: "Not a syntax .gitignore understands." },
      ],
      explanation: "Plain patterns, one per line. And the standing caution: if it was already committed, rotate the secret — history keeps it.",
    },
  ],

  project: {
    title: "Rescue the Notes Folder",
    brief: "Turn a realistic mess into a trustworthy archive — the Part A skills in one guided build. You start with the exact folder from lesson a-01 (copies with chaotic names, no history) and end with a repository whose log reads like a clean story: each meaningful change its own commit, secrets excluded, and every message written for a reader. This is the same transformation every professional performs in their first week on a real project, practiced once end-to-end before Part B makes history social.",
    requirements: [
      "A new repository initialized with git init -b main, containing no leftover copy-files (report_joan.xlsx style names are banned from history)",
      "At least five commits, each one idea, each message imperative and specific",
      "A committed .gitignore that excludes at least one machine-generated or secret file",
      "A log that tells the project's story — git log --oneline must read as a narrative",
      "One mistake fixed with amend (message or content) — visible nowhere in the final log",
      "One change unstaged deliberately with restore --staged, then committed separately later",
    ],
    steps: [
      "Create a practice folder (mkdir rescue && cd rescue), and inside it create three fake \u201cold versions\u201d — report.txt, report_v2.txt, report_final.txt — with slightly different content, to simulate the mess.",
      "git init -b main, then git status: see all three files untracked. This is the \u201cbefore\u201d photo.",
      "Decide the ONE true version (report.txt's content wins; you are rescuing it). Delete the copies — plain rm, no Git needed for files that never enter history.",
      "Stage and commit the survivor: git add report.txt, git commit -m 'Adopt report.txt as the single source'.",
      "Create secrets.txt with a fake API key, add it to .gitignore, commit .gitignore with message 'Ignore local secrets file' — then verify with git status that secrets.txt never appears.",
      "Make two more real improvements to report.txt (a title line, then a sources section), each its own add + commit — messages in the imperative convention.",
      "Make the third commit with a deliberate typo in the message, then fix it with git commit --amend -m '\u2026' — and confirm the healed log with git log --oneline.",
      "Edit report.txt again, stage it with git add, then change your mind about this commit's scope: git restore --staged report.txt, verify with git status, and later commit it as its own change.",
      "Finish by reading the whole story: git log --oneline (and git log --stat for the accounting). The log must read as a clean, deliberate narrative.",
      "Reset the practice (delete the folder) and repeat once from memory — the second pass is where the loop becomes muscle memory.",
    ],
    starter: `# Terminal — the whole project, one session per step
mkdir rescue && cd rescue
# create the mess, then:
git init -b main
git status
# ... follow the guided steps above; every command you
# need is one you met in lessons a-02 to a-05.`,
    concepts: ["git init", "add", "commit", ".gitignore", "amend", "restore --staged", "git log"],
    extension:
      "Level up: deliberately make a bad commit (wrong content), push nothing, and undo it three ways — amend it, then reset --soft it into its neighbor, then (fresh commit) revert it. Write down which felt safest and why; you have just built your personal undo policy.",
  },
};
