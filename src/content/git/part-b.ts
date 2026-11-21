/**
 * PART B — BRANCHING AND GITHUB (Module 2 of the Git & GitHub course)
 *
 * Lessons b-01 … b-07 follow the registry's binding course plan:
 *   Chapter 2.1 — Branches and Merging
 *     b-01  Creating and Switching Branches   [code,            30 min]
 *     b-02  Merging Branches                  [code,            30 min]
 *     b-03  Resolving Conflicts               [guided-practice, 35 min]
 *   Chapter 2.2 — Remotes and Pull Requests
 *     b-04  clone, push, pull                 [code,            30 min]
 *     b-05  Forks and Branch Conventions      [concept,         25 min]
 *     b-06  Pull Requests and Reviews         [concept,         30 min]
 *     b-07  Issues and Project Workflow       [concept,         30 min]
 *
 * Terminal sessions are real, executed by scripts/verify-git-outputs.sh
 * with pinned identity and dates. The "remote" in b-04 is a local bare
 * repository — exactly how a server sees a repository — so every clone,
 * push and pull output shown is genuine and reproducible without any
 * network. GitHub-specific surfaces (forks, PR pages, issues) are taught
 * with diagrams and the real command-line equivalents.
 */
import type { Part } from "@/lib/course/types";

export const PART_B: Part = {
  letter: "B",
  title: "Branching and GitHub",
  tagline: "Parallel work, remotes, and the pull request workflow used by every modern team.",
  description:
    "Give every experiment its own line of development with branches, bring finished work home with merges — walking calmly into a conflict and resolving it — then take the whole thing online: clone, push and pull through a shared remote, contribute to projects you do not own with forks, and work the way professional teams do: branch, pull request, review, merge, and issues tying commits to the work itself.",
  lessons: [
    // ------------------------------------------------------------- b-01
    {
      slug: "b-01",
      title: "Creating and Switching Branches",
      minutes: 30,
      summary:
        "Give feature work its own line of development: create branches, switch between them, and watch the same file hold different content on different lines — isolation without copies.",
      kind: "coding",
      objectives: [
        "Explain what a branch is in three zones language: a movable label pointing at a commit",
        "Create and switch to a branch in one command with git switch -c",
        "List branches and identify the current one from the * marker",
        "Demonstrate that switching branches changes what the working directory holds",
        "Explain why branch-per-feature ends the era of copy-folders",
      ],
      why: "Up to now you have one line of history and an uncomfortable fact: every change lands on it, ready or not. Real work is messier — an experiment that might fail, an urgent fix that cannot wait for a half-done feature. Branches are how Git makes parallel lines of development cheap: each idea gets its own line, main stays healthy, and nothing is ever finished by copying a folder again. Every team workflow in the rest of this course — pull requests above all — is built on the branching you learn here.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-03** — Your First Commits — committing moves the label you stand on; branching is what that makes possible. **a-02** — Repositories and the Staging Area — the zones still govern everything here.",
        },

        {
          kind: "heading",
          text: "The branch, in plain words",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "A label on a box, not a photocopy",
          text: "A branch is a sticky note stuck on one box in the archive, reading \u201cthe newest box of this line\u201d. Making a new branch costs nothing: a second sticky note, stuck on the same box, with a new name on it. From then on the two labels can travel independently — commits you make while standing under one label move that label forward, and the other stays where it was. No files are copied; no folder is duplicated; the archive simply grows two lines of boxes.",
        },
        {
          kind: "text",
          text: "Formally, in the language of Part A: a **branch** is a movable pointer to a commit. `git switch -c <name>` creates a pointer with the given name at the current commit and makes it the line you stand on. When you commit, the branch you are on moves to the new commit — and only that branch. That single mechanism — *the label under your feet moves when you commit* — is all branching is.",
        },
        {
          kind: "heading",
          text: "Create, list, switch — the whole toolkit in one session",
        },
        {
          kind: "text",
          text: "A new project: attendance notes for a city park, one honest commit already on main (you know the loop from Part A). Ask Git what lines exist:",
        },
        {
          kind: "code",
          title: "Terminal — the branch list, before any branching",
          lang: "bash",
          code: `git branch`,
          output: `* main`,
          explain: [
            "One line, one branch: main. The `*` marks the branch you are standing on — the one your commits will move.",
            "main already exists because git init created it (lesson a-02's `-b main`).",
          ],
        },
        {
          kind: "code",
          title: "Terminal — create and switch in one command",
          lang: "bash",
          code: `git switch -c add-peak-hours
git branch`,
          output: `Switched to a new branch 'add-peak-hours'`,
          outputNote: "git branch then prints: * add-peak-hours / main — the * has moved.",
          explain: [
            "`-c` = create. One command: the pointer add-peak-hours was born at main's commit, and you now stand on it.",
            "The branch list confirms the move: the `*` sits on add-peak-hours. main stays exactly where it was.",
            "The older command you will see in the wild is `git checkout -b <name>` — same operation; switch is the modern, clearer verb (and `git switch <name>` for plain switching).",
          ],
        },
        {
          kind: "code",
          title: "Terminal — create WITHOUT switching, and the shortcut back",
          lang: "bash",
          code: `git branch weeknight-events
git branch
git switch -
git branch`,
          output: `* add-peak-hours
  main
  weeknight-events`,
          outputNote: "git switch - then prints: Switched to branch 'add-peak-hours' — and the final git branch confirms the star is back on it after the round trip.",
          explain: [
            "Plain `git branch <name>` creates the pointer but leaves you standing where you were — useful for preparing a line you will visit later.",
            "Three lines now, one star. `git switch -` is the terminal's dash shortcut: back to the previous branch, like cd - for folders.",
          ],
        },
        {
          kind: "heading",
          text: "The moment branching makes sense: same file, different content",
        },
        {
          kind: "text",
          text: "Now commit something on add-peak-hours — a peak-hours section in the attendance notes — and then walk back to main. This is the demonstration that makes branches click: **the working directory belongs to the branch you stand on.**",
        },
        {
          kind: "code",
          title: "Terminal — work lands on the branch you stand on",
          lang: "bash",
          code: `git add attendance.md
git commit -m "Document weekend peak hours"
git log --oneline --all`,
          output: `[add-peak-hours bb2d023] Document weekend peak hours
 1 file changed, 2 insertions(+)
bb2d023 Document weekend peak hours
5ce2c7f Add attendance notes`,
          explain: [
            "The commit reported `[add-peak-hours bb2d023]` — the label in brackets is the branch that moved. main still points at 5ce2c7f.",
            "`--all` shows every branch's history together: two commits visible, one per line, sharing the parent.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — switch to main and look at the file",
          lang: "bash",
          code: `git switch main
cat attendance.md`,
          output: `Switched to branch 'main'
# Park attendance

Monthly totals for 2026.`,
          explain: [
            "The peak-hours section is **gone from your working directory** — not deleted, simply not on this line. Git rewrote the folder's files to match main's newest commit.",
            "Switch back (`git switch add-peak-hours`) and the section reappears. Two parallel worlds, one folder, switch at will.",
            "The safety rule: switch with a clean desk (git status) — Git carries uncommitted edits across only when they do not collide, and refusing to guess is a feature.",
          ],
        },
        {
          kind: "visual",
          title: "Two labels, one archive — the state after this session",
          ascii: `                      (you commit here \u2192 label moves)

   add-peak-hours \u2500\u25b2                        the label you stand
        \u2502                          on; its commits move
        \u25bc                          only IT forward
  bb2d023  Document weekend peak hours
        \u2502
  5ce2c7f  Add attendance notes \u25c4\u2500\u2500\u2500\u2500 main still here,
                                  waiting calmly

  git switch main        \u2192  the folder now shows 5ce2c7f's world
  git switch add-peak-hours \u2192  the folder shows bb2d023's world
  (the file's peak-hours section exists on one line only)`,
          caption: "A branch is a movable label. Commits move the label you stand on; the working directory always mirrors the label you stand on.",
        },
        {
          kind: "heading",
          text: "Why this ends the copy-folder era",
        },
        {
          kind: "table",
          title: "Copies versus branches",
          headers: ["", "Copying the folder", "Branching"],
          rows: [
            ["Cost to start", "Duplicate everything; disk and confusion grow", "One pointer — instant, weightless"],
            ["Finding what differs", "Compare folders by hand, later", "git diff main add-peak-hours — one command"],
            ["Bringing work together", "Merge files by hand, line by line", "git merge (next lesson) — automatic except true collisions"],
            ["The \u201ctrying something\u201d case", "Fear of breaking the good copy", "If the experiment fails, delete the branch; main never noticed"],
          ],
          caption: "Every workflow in modern data teams — feature branches, release branches, hotfix branches — is this one mechanism applied with discipline.",
        },
      ],
      terms: [
        { term: "branch", definition: "A movable pointer to a commit; committing moves only the branch you stand on." },
        { term: "git switch -c", definition: "Create a branch at the current commit and switch to it, in one command." },
        { term: "git branch", definition: "List branches — the * marks the current one; with a name argument, create without switching." },
        { term: "git switch -", definition: "Jump back to the previously checked-out branch, the terminal's dash shortcut." },
        { term: "git checkout", definition: "The older verb for switching (and creating with -b) — still everywhere in documentation and tutorials." },
      ],
      mistakes: [
        {
          mistake: "Committing to main and only then realizing the feature branch was never created.",
          why: "The label you stand on is the one that moves — and main is a perfectly willing target.",
          fix: "git status shows the branch name first line, always. If the mistake just happened: git switch -c feature-name now, and main's extra commit comes along harmlessly — or git branch -m feature-name renames the current branch, leaving main where it was before.",
        },
        {
          mistake: "Expecting to see a new folder appear for the new branch.",
          why: "Branches are labels in the archive, not copies on disk; the single working directory mirrors whichever label you stand on.",
          fix: "Prove it to yourself once: the cat attendance.md demonstration above is the whole story.",
        },
        {
          mistake: "Switching branches with uncommitted edits and being surprised when Git refuses.",
          why: "Git will not overwrite desk edits it cannot carry over — the refusal protects work.",
          fix: "Commit the edits (on the branch they belong to), or discard them deliberately (git restore, Part A), then switch.",
        },
      ],
      takeaways: [
        "A branch is a movable pointer to a commit — creating one costs nothing, and no files are duplicated.",
        "git switch -c <name> creates and switches in one step; git branch lists with the * marking the current line.",
        "The branch you stand on is the one your commits move — check it with git status before committing anything that matters.",
        "Switching branches rewrites the working directory to match: same folder, parallel worlds.",
        "Switch with a clean desk; Git's refusal to guess is protecting your uncommitted work.",
        "git switch - bounces to the previous branch; checkout is the older verb for the same moves.",
      ],
      quiz: [
        {
          id: "b-01-q1",
          prompt: "What physically is a branch, in Git's terms?",
          options: [
            { text: "A copy of the project folder", correct: false, feedback: "That is the pre-Git world of copies — branches were invented precisely to end it." },
            { text: "A movable pointer to a commit", correct: true, feedback: "Right — a label on one archive box, and commits move the label you stand on." },
            { text: "A separate repository linked to the first", correct: false, feedback: "Linked repositories are remotes (lesson b-04); branches live inside one archive." },
            { text: "A backup of the current commit", correct: false, feedback: "Backups copy; branches point. Nothing is duplicated when a branch is born." },
          ],
          explanation: "Weightless pointers are the whole trick: parallel worlds at zero copying cost.",
        },
        {
          id: "b-01-q2",
          prompt: "You are on main at commit 5ce2c7f. You run git switch -c fix-header, edit README.md, commit. Where does the new commit attach, and where does main point afterwards?",
          options: [
            { text: "The commit attaches to fix-header and moves it; main stays at 5ce2c7f", correct: true, feedback: "Exactly — the label you stand on is the one that moves." },
            { text: "The commit attaches to main; fix-header follows along", correct: false, feedback: "Only the current branch moves — that is the entire point of standing on a branch." },
            { text: "The commit attaches to both branches", correct: false, feedback: "A commit has one parent chain; labels point at it independently." },
            { text: "Git asks which branch the commit belongs to", correct: false, feedback: "No dialog — the branch you stand on decides, silently. That is why git status matters." },
          ],
          explanation: "Committing moves the current branch's pointer and nothing else — the mechanism behind every team workflow in the rest of this course.",
        },
        {
          id: "b-01-q3",
          prompt: "After this lesson's session, cat attendance.md on main showed no peak-hours section. Where did those lines go?",
          options: [
            { text: "They were deleted by the switch", correct: false, feedback: "Deleted from the working directory's current view — but they live safely in the add-peak-hours commits." },
            { text: "Nowhere — they exist in add-peak-hours' commits and reappear when you switch to that branch", correct: true, feedback: "Right: one folder, mirroring the branch you stand on. The work is one git switch away." },
            { text: "They were moved to a hidden file", correct: false, feedback: "No hidden copies — the content is simply part of the other branch's snapshot chain." },
            { text: "They were pushed to GitHub automatically", correct: false, feedback: "Nothing leaves the machine without a push — and you have not met remotes yet." },
          ],
          explanation: "Switching branches rewrites the working directory to the target commit's world; your other lines keep their own worlds intact.",
        },
      ],
    },

    // ------------------------------------------------------------- b-02
    {
      slug: "b-02",
      title: "Merging Branches",
      minutes: 30,
      summary:
        "Bring finished work home to main: the fast-forward merge when one side simply waited, the merge commit when both sides moved, and how to read the graph afterwards.",
      kind: "coding",
      objectives: [
        "Merge a branch into main and predict from the graph whether it will fast-forward",
        "Explain what a fast-forward is and when Git chooses it",
        "Create a true merge commit and read its two parents in the graph",
        "Use --no-ff to force a merge mark, and say why teams do",
        "Abort a merge that went sideways with git merge --abort",
      ],
      why: "Branching without merging would be collecting parallel universes that never meet. Merging is the reunion — and the reason teams can scatter work across dozens of branches yet ship one coherent product. For data work it is also the mechanism that makes review possible (a pull request IS a proposed merge, as you will see in lesson b-06), and the moment you can read a merge graph calmly, project histories stop being intimidating walls of text and become diagrams you can navigate.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "One earlier lesson, one line each: **b-01** — Creating and Switching Branches — branches exist to be merged; this lesson is the reunion.",
        },

        {
          kind: "heading",
          text: "The two shapes of reunion",
        },
        {
          kind: "text",
          text: "Merging brings the commits of one branch into another. There are exactly two shapes, decided by one question: **did the target branch move while the feature branch was out?** If main stood still — the simplest case — Git performs a **fast-forward**: no new commit is created; main's pointer simply slides forward to the feature branch's newest commit. If both sides moved, Git builds a **merge commit** — a snapshot with two parents, one from each line.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Two roads, one destination",
          text: "Fast-forward is walking your friend forward along the road they missed — you are simply catching them up to where you already stand (no new road built). A merge commit is two roads genuinely meeting at a new junction built for the occasion, with signs pointing back down both roads. The junction is a real place in history — it has two parents — while the catch-up leaves no trace at all.",
        },
        {
          kind: "heading",
          text: "Shape one: the fast-forward",
        },
        {
          kind: "text",
          text: "A caf\u00e9 menu project, one commit on main, and a branch add-tea that adds one line. While add-tea works, main does not move — the cook is on holiday. The merge:",
        },
        {
          kind: "code",
          title: "Terminal — the situation before merging",
          lang: "bash",
          code: `git switch main
cat menu.md`,
          output: `Switched to branch 'main'
# Menu

Coffee 3.50`,
          explain: [
            "Back on main, the menu is still the two-item original: tea exists only on the other line.",
            "main's tip is the opening commit; add-tea's tip is one commit ahead — a straight line, no divergence.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the fast-forward merge",
          lang: "bash",
          code: `git merge add-tea`,
          output: `Updating 1c2ef82..5729c4a
Fast-forward
 menu.md | 1 +
 1 file changed, 1 insertion(+)`,
          explain: [
            "Git announced the shape: **Fast-forward**. No new commit was made — main's pointer moved from 1c2ef82 up to 5729c4a.",
            "The accounting line reports what arrived in the working tree: tea's line, one insertion.",
            "The word to notice is *Updating \u2026\u2026*: a range slide, not a junction built. Compare with the next merge.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the graph after a fast-forward",
          lang: "bash",
          code: `git log --oneline --graph --all
cat menu.md`,
          output: `* 5729c4a Add tea to the menu
* 1c2ef82 Add opening menu`,
          outputNote: "menu.md then prints the merged content: # Menu / (blank) / Coffee 3.50 / Tea 2.80.",
          explain: [
            "The graph is a single straight line — because a fast-forward IS one: the branch label was the only thing that moved.",
            "The file now carries tea. Both branches point at 5729c4a; the work has come home without a trace of ceremony.",
          ],
        },
        {
          kind: "heading",
          text: "Shape two: the merge commit",
        },
        {
          kind: "text",
          text: "Now make the lines genuinely diverge. The sequence matters, so watch the order: **create the branch first, then move main, then commit on the branch**. main gains a loyalty-card note in a new file; the branch add-sandwiches adds a sandwich line to the menu. Before merging, read the graph — this is the picture of divergence:",
        },
        {
          kind: "code",
          title: "Terminal — the graph before merging: two roads, no junction yet",
          lang: "bash",
          code: `git log --oneline --graph --all`,
          output: `* a69de5a Add sandwiches to the menu
| * 14a3359 Add loyalty card note
|/  
* 5729c4a Add tea to the menu
* 1c2ef82 Add opening menu`,
          explain: [
            "Two lines split from their common ancestor 5729c4a (the `|/` is where they part ways).",
            "Neither side contains the other anymore — a pointer slide is impossible; a junction must be built.",
            "Reading graphs is a skill worth drilling: leftmost column = the first line, the `|` column = the second; `--all` shows every branch's commits together.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — merging diverged lines: a true merge commit",
          lang: "bash",
          code: `git switch main
git merge add-sandwiches --no-edit`,
          output: `Switched to branch 'main'
Merge made by the 'ort' strategy.
 menu.md | 2 ++
 1 file changed, 2 insertions(+)`,
          outputNote: "Real session. 'ort' is simply the name of Git's current merge algorithm — the words that matter are Merge made.",
          explain: [
            "No \u201cFast-forward\u201d this time — a new commit was born, one with two parents, and main now points at it.",
            "The accounting shows what arrived: menu.md gained the sandwich lines (the two insertions).",
            "The two sides changed different files entirely, so Git merged them automatically and cleanly. Conflicts — the next lesson — happen only when both sides touched the *same lines*.",
            "`--no-edit` accepted Git's default merge message (\u201cMerge branch 'add-sandwiches'\u201d) without opening an editor — the flag you will use all day.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the junction in history, after the merge",
          lang: "bash",
          code: `git log --oneline --graph`,
          output: `*   fa28859 Merge branch 'add-sandwiches'
|\  
| * a69de5a Add sandwiches to the menu
* | 14a3359 Add loyalty card note
|/  
* 5729c4a Add tea to the menu
* 1c2ef82 Add opening menu`,
          explain: [
            "The junction commit fa28859 sits at the top with its two parents visible: the `|\\` is the drawing of two roads becoming one.",
            "main's road (left) carries the loyalty note; the merged branch's road (right) carries sandwiches; both histories remain fully visible and true.",
            "Compare with the fast-forward graph earlier — a straight line with no memory of a reunion. The junction is *evidence*: any future reader can see that a feature line existed, did its work, and came home.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — both sides' work, present in one file",
          lang: "bash",
          code: `cat menu.md`,
          output: `# Menu

Coffee 3.50
Tea 2.80

Ham sandwich 4.90`,
          explain: [
            "The merged menu carries everything: the original items, tea (from the first merge), and the sandwich line.",
            "The loyalty note lives in loyalty.md, main's own file — untouched by the merge because the branch never changed it.",
          ],
        },
        {
          kind: "visual",
          title: "The two shapes, side by side",
          ascii: `  FAST-FORWARD (main waited)         MERGE COMMIT (both sides moved)

  before:                            before:
        main                         main
          \u2502                            \u25bc
  A \u2500\u2500 B \u2500\u2500 C  \u25c4add-tea        A \u2500\u2500 B \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 M   \u25c0 merge commit
                                    \u2502               \u2502        (two parents)
  after merge:                          C  \u25c4 feat      M has parents B and C
        main \u2500\u2500\u2500\u25bc               \u2502
  A \u2500\u2500 B \u2500\u2500 C                   A
  (label slid; zero new commits)    (one new commit, two parents, forever visible)

  git merge --abort : the emergency exit while a merge is in progress`,
          caption: "You never choose the shape — the graph decides. You do choose whether to keep the merge visible: --no-ff forces a junction even where a slide was possible, which is how teams keep feature boundaries readable in history.",
        },
        {
          kind: "heading",
          text: "The emergency exit: git merge --abort",
        },
        {
          kind: "text",
          text: "Sometimes a merge opens conflicts you are not ready to resolve (the next lesson makes you ready). `git merge --abort` returns the repository to the clean pre-merge state — nothing half-merged survives. It is the pull-cord of this lesson; the next lesson is the training for never needing it. One honest note: abort is only available while a merge is in progress — the moment the merge completes, history is history and the normal undo rules (revert, Part A) apply.",
        },
        {
          kind: "text",
          text: "Formally: a merge takes two commit tips and their common ancestor, computes a three-way merge of the trees, and — when both tips differ from the ancestor — records the result as a merge commit whose first parent is the branch merged *into* and second parent the branch merged *from*. When the target tip is an ancestor of the source tip (the source contains everything), Git default-performs a fast-forward: it merely updates the ref and the working tree. `--no-ff` suppresses the slide and forces a merge commit even in that case.",
        },
      ],
      terms: [
        { term: "merge", definition: "Bring one branch's commits into another; the working tree and target branch end up holding both sides' work." },
        { term: "fast-forward", definition: "The shape where the target branch simply slides its pointer to the source tip — possible only when the target has not diverged." },
        { term: "merge commit", definition: "A commit with two parents, recording the reunion of two diverged lines; visible forever in the graph." },
        { term: "--no-ff", definition: "Force a merge commit even where a fast-forward would do — how teams keep feature boundaries visible." },
        { term: "--no-edit", definition: "Accept Git's default merge message without opening an editor — the everyday convenience flag." },
        { term: "merge --abort", definition: "Cancel an in-progress merge and return to the clean pre-merge state." },
      ],
      mistakes: [
        {
          mistake: "Merging in the wrong direction — merging main into the feature instead of the feature into main.",
          why: "git merge X brings X's work HERE. Standing on main and merging the feature is the intended reunion; standing on the feature and merging main pulls main's tip into your line — usually harmless, always confusing.",
          fix: "The ritual: git switch main first, THEN git merge <feature>. Say it as a sentence: \u201cinto main, merge the feature\u201d.",
        },
        {
          mistake: "Expecting a merge commit and getting \u201cFast-forward\u201d, or vice versa.",
          why: "The shape is decided by whether the target diverged, not by preference or command flags.",
          fix: "Look before merging: git log --oneline --graph --all. If main's tip is an ancestor of the feature tip, expect a slide; if both moved, expect a junction (or add --no-ff to force one).",
        },
        {
          mistake: "Panicking mid-conflict and closing the terminal.",
          why: "A conflicted merge leaves the repository in a merging state; closing the window changes nothing about that.",
          fix: "git merge --abort is the clean exit — or read the next lesson and resolve calmly. Never delete .git over a merge.",
        },
      ],
      takeaways: [
        "Merge brings one line's work into another: switch to the target (main), then git merge <feature> --no-edit.",
        "Two shapes exist: fast-forward (target never diverged — the label simply slides) and merge commit (a new snapshot with two parents).",
        "You do not choose the shape — the graph does. --no-ff forces a visible junction when teams want feature boundaries kept.",
        "git log --oneline --graph --all is the picture worth a thousand status calls: read it before and after every merge.",
        "A merge gone sideways has a clean exit: git merge --abort, available until the merge completes.",
      ],
      quiz: [
        {
          id: "b-02-q1",
          prompt: "When does Git perform a fast-forward merge instead of creating a merge commit?",
          options: [
            { text: "When the merge would touch only one file", correct: false, feedback: "File count has nothing to do with the shape — only the graph matters." },
            { text: "When the target branch never diverged — the source tip already contains all of the target's history", correct: true, feedback: "Exactly: main simply slid its label forward; nothing new needed building." },
            { text: "When you pass --no-edit", correct: false, feedback: "--no-edit only skips the message editor; it changes nothing about the shape." },
            { text: "When both branches changed different files", correct: false, feedback: "Divergence is divergence — both-sides-moved produces a merge commit even with zero conflicts." },
          ],
          explanation: "The shape question is purely graph-shaped: did the target move while the feature was out? If not, slide; if yes, junction.",
        },
        {
          id: "b-02-q2",
          prompt: "You are on main and want the finished work from branch feat/dashboard brought into it. The correct sequence is:",
          options: [
            { text: "git merge main, standing on feat/dashboard", correct: false, feedback: "That is the wrong direction — it brings main INTO the feature line." },
            { text: "git switch main, then git merge feat/dashboard", correct: true, feedback: "The ritual exactly: into main, merge the feature." },
            { text: "git switch feat/dashboard, then git merge main", correct: false, feedback: "Also reversed — you would be pulling main into your feature line." },
            { text: "git merge feat/dashboard into main", correct: false, feedback: "Not a command Git understands; merges are expressed by where you stand plus one name." },
          ],
          explanation: "Merge is directional by position: you stand on the destination, and name the source.",
        },
        {
          id: "b-02-q3",
          prompt: "What does a merge commit have that an ordinary commit does not?",
          options: [
            { text: "A longer message", correct: false, feedback: "Message length is convention, not structure." },
            { text: "Two parents — one from each reunited line", correct: true, feedback: "Right — that double parent is what the graph draws as the junction." },
            { text: "Permission to be pushed", correct: false, feedback: "All commits push the same way once you meet remotes." },
            { text: "A special hash prefix", correct: false, feedback: "Merge commits hash like any other commit — the two parents are inside, not visible in the hash." },
          ],
          explanation: "Ordinary commits have one parent; merge commits have two — the entire structural difference, and the reason history graphs fork and rejoin.",
        },
      ],
    },

    // ------------------------------------------------------------- b-03
    {
      slug: "b-03",
      title: "Resolving Conflicts",
      minutes: 35,
      summary:
        "Walk into a conflict calmly: two branches change the same line, Git marks both sides, you decide the truth, and the merge completes. A full guided practice, including the abort exit.",
      kind: "coding",
      objectives: [
        "Deliberately create a merge conflict and read Git's report precisely",
        "Decode the three conflict markers — ours, theirs, and the shared base",
        "Resolve a conflicted file by editing deliberately, then stage and commit",
        "Read the merge-commit graph that a resolved conflict leaves in history",
        "Use git merge --abort to walk away from a merge you are not ready to finish",
      ],
      why: "The conflict is the single most feared moment in Git — and the fear is unearned. A conflict is not an error or data loss; it is Git declining to guess when two people changed the same line differently. Every professional hits conflicts weekly on active teams; what separates the calm from the panicked is knowing that the markers show exactly what each side intended, and that the decision — which side wins, or how to combine — requires a human who understands the change. This guided practice walks you through your first conflict on purpose, in a safe sandbox, until the fear is gone.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **b-02** — Merging Branches — conflicts arise inside merges; this lesson is what to do when one stops you. **a-04** — log, diff, and show — reading a diff calmly is the resolution skill.",
        },

        {
          kind: "heading",
          text: "What a conflict actually is",
        },
        {
          kind: "text",
          text: "Git merges different files — and even different parts of the same file — entirely on its own. A conflict arises in exactly one situation: **both sides changed the same lines of the same file, in different ways**. Git cannot know which version is correct, because correctness is a human question — a business rule, a data truth, a design decision. So instead of guessing, Git stops, marks both versions in the file, and hands you the decision. Nothing is broken; nothing is lost.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Two editors, one sentence",
          text: "A document says \u201cThe report is due Friday.\u201d One colleague edits it to \u201cdue Monday\u201d; another, working in parallel, edits it to \u201cdue Saturday\u201d. When their edits are combined, no software on earth can know which deadline is true — the answer depends on a meeting neither machine attended. The best any tool can do is show you both sentences and ask. That is precisely what Git's conflict markers are: both sentences, clearly labeled, awaiting your decision.",
        },
        {
          kind: "heading",
          text: "Guided practice: manufacture a conflict on purpose",
        },
        {
          kind: "text",
          text: "The setting: report.yaml, a settings file for a weekly metrics report. One line matters: `cutoff:`. We will create a branch and main, have each change that same cutoff line differently, and then merge. Every output below is a real session — follow along in a scratch folder if you can; this is a guided practice, and typing it yourself is where the calm comes from.",
        },
        {
          kind: "steps",
          title: "Setting the stage (commands you already know)",
          items: [
            "Make a folder, git init -b main, create report.yaml with three lines — title: Weekly metrics / cutoff: friday / owner: maya — add, commit \u201cAdd report settings\u201d.",
            "Create and switch to a branch: git switch -c move-cutoff.",
            "On the branch, change the cutoff line to monday, add, commit \u201cMove cutoff to Monday\u201d.",
            "Switch to main, change the SAME line to saturday, add, commit \u201cMove cutoff to Saturday\u201d.",
            "Both sides have now changed the same line differently — the stage is set.",
          ],
        },
        {
          kind: "heading",
          text: "Step 1 — the collision report",
        },
        {
          kind: "code",
          title: "Terminal — merging into a genuine conflict",
          lang: "bash",
          code: `git merge move-cutoff`,
          output: `Auto-merging report.yaml
CONFLICT (content): Merge conflict in report.yaml
Automatic merge failed; fix conflicts and then commit the result.`,
          explain: [
            "\u201cAuto-merging\u201d came first: Git tried. The other lines merged fine — only the colliding line stopped it.",
            "\u201cCONFLICT (content)\u201d names the kind: both sides wrote content to the same place.",
            "Read the last line as instructions, not as failure: fix the conflicts, then commit. The merge is in progress, waiting for you.",
          ],
        },
        {
          kind: "heading",
          text: "Step 2 — read the situation precisely",
        },
        {
          kind: "code",
          title: "Terminal — status tells you exactly where you stand",
          lang: "bash",
          code: `git status`,
          output: `On branch main
You have unmerged paths.
  (fix conflicts and run "git commit")
  (use "git merge --abort" to abort the merge)

Unmerged paths:
  (use "git add <file>..." to mark resolution)
        both modified:   report.yaml

no changes added to commit (use "git add" and/or "git commit -a")`,
          explain: [
            "\u201cYou have unmerged paths\u201d — the repository is mid-merge, a distinct state you have not seen before.",
            "\u201cboth modified\u201d — the honest name for a conflict: both branches wrote to this file.",
            "Both escape hatches are listed: finish (add + commit) or abort. You will use both in this lesson.",
          ],
        },
        {
          kind: "heading",
          text: "Step 3 — decode the markers",
        },
        {
          kind: "code",
          title: "Terminal — the file, as Git left it",
          lang: "bash",
          code: `cat report.yaml`,
          output: `title: Weekly metrics
<<<<<<< HEAD
cutoff: saturday
=======
cutoff: monday
>>>>>>> move-cutoff
owner: maya`,
          explain: [
            "Four marker lines, in two pairs, bracket the disagreement. Everything outside them (title, owner) is already merged.",
            "`<<<<<<< HEAD` starts the block and labels the first side: **what you are merging into** — main's Saturday. \u201cHEAD\u201d = where you stand (lesson a-04's pin).",
            "`=======` is the divider: main's version above, the incoming branch's version below.",
            "`>>>>>>> move-cutoff` labels the second side: **the branch being merged** — Monday.",
            "One honest piece of jargon: Git's docs call your side \u201cours\u201d and the incoming side \u201ctheirs\u201d — confusing in a file you own, but it means \u201cwhere HEAD stands\u201d versus \u201cwhere the merge comes from\u201d.",
          ],
        },
        {
          kind: "visual",
          title: "The anatomy of a conflict marker",
          ascii: `  title: Weekly metrics          \u25c4\u2500 already merged (shared context)
  <<<<<<< HEAD                   \u25c4\u2500 the block opens: YOUR side follows
  cutoff: saturday               \u25c4\u2500 main (HEAD) \u2014 \u201cours\u201d
  =======                         \u25c4\u2500 the divider
  cutoff: monday                  \u25c4\u2500 move-cutoff \u2014 \u201ctheirs\u201d (incoming)
  >>>>>>> move-cutoff             \u25c4\u2500 the block closes, labeled by branch name
  owner: maya                     \u25c4\u2500 already merged (shared context)

  Your job: decide the truth, write it once, DELETE all four markers.`,
          caption: "The markers are scaffolding for a decision, not damage to the file. Resolution = the correct content, once, with every marker line removed.",
        },
        {
          kind: "heading",
          text: "Step 4 — decide, edit, complete",
        },
        {
          kind: "text",
          text: "The team's real decision (imagine the meeting happened): reports are cut on Mondays. So the resolution is `cutoff: monday` — the incoming branch's line. Open the file in any editor and make it read exactly: title / cutoff: monday / owner — one cutoff line, no markers. Then complete the merge:",
        },
        {
          kind: "code",
          title: "Terminal — resolution staged and committed",
          lang: "bash",
          code: `git add report.yaml
git commit -m "Resolve cutoff conflict in favour of Monday"`,
          output: `[main 645d947] Resolve cutoff conflict in favour of Monday`,
          explain: [
            "`git add` on a conflicted file means something specific: \u201cthe conflict in this file is resolved — this content is the truth\u201d. That is why status said \u201cuse git add to mark resolution\u201d.",
            "The commit completes the merge. No `--no-edit` needed: for conflict resolutions, Git asks you to describe the resolution — and a message naming the decision is the professional habit (\u201cin favour of Monday\u201d tells the future why).",
          ],
        },
        {
          kind: "code",
          title: "Terminal — what the resolved merge leaves in history",
          lang: "bash",
          code: `git log --oneline --graph
git status`,
          output: `*   645d947 Resolve cutoff conflict in favour of Monday
|\  
| * 665fd13 Move cutoff to Monday
* | c0b538c Move cutoff to Saturday
|/  
* e55551c Add report settings`,
          outputNote: "git status then prints: On branch main / nothing to commit, working tree clean — the merge is fully complete.",
          explain: [
            "The junction is a genuine merge commit — two parents, both roads visible — and its message records the decision.",
            "Notice the shape is exactly lesson b-02's merge-commit graph. A conflict changes the *process* (you edit, add, commit), never the *result* (a junction commit).",
            "A stranger reading this history learns the whole story: both sides proposed, Monday won, on purpose.",
          ],
        },
        {
          kind: "heading",
          text: "Step 5 — the exit you should also practice: abort",
        },
        {
          kind: "text",
          text: "Sometimes you open the markers and realize you are not ready — the decision needs a teammate, or you merged the wrong branch entirely. Walk away cleanly:",
        },
        {
          kind: "code",
          title: "Terminal — recreating a conflict, then aborting it",
          lang: "bash",
          code: `git merge price-change
git merge --abort
git status`,
          output: `Auto-merging pricing.txt
CONFLICT (add/add): Merge conflict in pricing.txt
Automatic merge failed; fix conflicts and then commit the result.`,
          outputNote: "Then git merge --abort runs silently (no output is success), and git status prints: On branch main / nothing to commit, working tree clean. pricing.txt reads exactly as before the merge attempt: price: 12.",
          explain: [
            "A second, faster conflict for practice: both sides created pricing.txt with different prices (an add/add conflict — Git's label for two files born on both sides).",
            "`git merge --abort` unwinds the entire attempt: markers gone, files back, repository in the clean pre-merge state. It is the one command that is *only* available mid-merge.",
            "Status confirms: working tree clean, nothing half-done. Walking away from a confusing merge is not failure — it is judgment. You can always re-merge when ready.",
          ],
        },
        {
          kind: "heading",
          text: "The resolution decision tree",
        },
        {
          kind: "table",
          title: "Resolving common conflict shapes",
          headers: ["What both sides did", "Typical resolution"],
          rows: [
            ["Same line, different values (today's cutoff)", "Pick the true one — or combine into the correct third option — write it once, delete the markers"],
            ["Same file, different regions", "Rarely conflicts at all; Git merges both. If it does: usually keep both additions, one after the other"],
            ["Both added the same file with different content (add/add)", "Merge both versions into the single file the project actually needs"],
            ["One side deleted a file the other edited", "Decide the file's fate: keep the edited version (add it) or accept the deletion (git rm) — a conversation, not a keystroke"],
          ],
          caption: "The pattern in every row: understand what each side intended, decide what is true, write the truth once, add, commit. The markers exist to inform the decision, not to complicate it.",
        },
        {
          kind: "text",
          text: "Formally: during a conflicted merge, Git writes a three-way merge into the working tree and index: cleanly-merged content is staged normally, while colliding hunks are left in conflict form, recorded in the index as stage 1 (common ancestor), stage 2 (\u201cours\u201d, HEAD), and stage 3 (\u201ctheirs\u201d, MERGE_HEAD). `git add <file>` collapses the stages to a single resolved entry; the concluding commit records a merge commit with two parents. `git merge --abort` restores refs, index, and working tree to the pre-merge snapshot via ORIG_HEAD.",
        },
      ],
      terms: [
        { term: "merge conflict", definition: "The state where both branches changed the same lines of the same file differently; Git marks both and asks for a human decision." },
        { term: "conflict markers", definition: "The <<<<<<< HEAD / ======= / >>>>>>> branch lines bracketing both versions inside a conflicted file." },
        { term: "ours / theirs", definition: "Merge vocabulary: ours = the branch you stand on (HEAD); theirs = the branch being merged in." },
        { term: "add/add conflict", definition: "Both sides independently created the same file with different content." },
        { term: "mark resolution", definition: "Staging a resolved file (git add) — the signal that the conflict in it is settled." },
        { term: "merge --abort", definition: "Cancel an in-progress merge and restore the clean pre-merge state." },
      ],
      mistakes: [
        {
          mistake: "Committing the file with the conflict markers still inside.",
          why: "Markers left in code or config break the program or the pipeline at run time — and the broken lines are now in history.",
          fix: "Before git add, read the file once end to end (or search for <<<<<<< — your editor can). The commit you are about to make should contain the truth exactly once.",
        },
        {
          mistake: "Panicking at the conflict and immediately running git merge --abort — every time.",
          why: "Abort is a legitimate exit for genuine unreadiness, but habitual abort means never building the resolution muscle.",
          fix: "The marker anatomy: label above the ======= is yours, below is theirs, shared lines outside. Resolve one small conflict deliberately — today's guided practice exists precisely for that.",
        },
        {
          mistake: "Resolving by always keeping your own side (HEAD).",
          why: "The incoming branch often carries the newer, discussed, reviewed decision — \u201cI wrote it here\u201d is not evidence of correctness.",
          fix: "Read both sides' intent before choosing; when unsure, the commit messages of both commits (git log --oneline --all) often explain what each side thought it was doing.",
        },
        {
          mistake: "Deleting the whole conflicted region to \u201cclean it up\u201d.",
          why: "Both sides' content vanishes — including the half that was correct — and the loss is now committed.",
          fix: "Resolve to the correct content, not to the emptiest content. If the honest resolution is deletion, delete knowingly.",
        },
      ],
      takeaways: [
        "A conflict is not an error — it is Git refusing to guess when both sides changed the same lines differently.",
        "The markers are a labeled display of both intents: HEAD's version above =======, the incoming branch's below.",
        "Resolution is four moves: decide the truth, write it once, remove every marker line, git add then commit.",
        "The completed conflict leaves an ordinary merge-commit graph — and its message can record the decision for the future.",
        "git merge --abort cleanly unwinds any merge you are not ready to finish; it is judgment, not failure.",
        "Stage 1/2/3 (ancestor/ours/theirs) is what Git tracks internally during the merge — the same anatomy the markers show you.",
      ],
      quiz: [
        {
          id: "b-03-q1",
          prompt: "In a conflicted file, which side sits ABOVE the ======= line?",
          options: [
            { text: "The incoming branch's version", correct: false, feedback: "The incoming branch sits below, labeled by >>>>>>> <branch>." },
            { text: "HEAD's version — the branch you are merging into", correct: true, feedback: "Right — <<<<<<< HEAD opens the block, so HEAD's content follows immediately." },
            { text: "The older version, by timestamp", correct: false, feedback: "Order is by role, not time — and the ancestor's content is not shown in the file at all." },
            { text: "Whichever side Git judges more correct", correct: false, feedback: "Git renders both sides without judging — judging is the human's job in this lesson." },
          ],
          explanation: "Above the divider = yours (HEAD); below = theirs (the incoming branch). The labels are printed right in the markers.",
        },
        {
          id: "b-03-q2",
          prompt: "What does git add report.yaml mean while a merge conflict is in progress?",
          options: [
            { text: "Nothing special — it stages the file like any other change", correct: false, feedback: "Its meaning IS staging, but with a specific force: it declares the conflict resolved." },
            { text: "It marks the file's conflict as resolved — this content is the settled truth", correct: true, feedback: "Exactly — \u201cmark resolution\u201d is Git's own phrase for it. After all files are added, git commit completes the merge." },
            { text: "It retries the automatic merge with a different algorithm", correct: false, feedback: "The automatic merge already ran; what remains is the human decision." },
            { text: "It aborts the merge for this file only", correct: false, feedback: "Abort is whole-merge (git merge --abort), never per-file." },
          ],
          explanation: "Mid-merge, staging a previously conflicted file is the formal signal \u201chumans have decided\u201d — the merge can then be committed.",
        },
        {
          id: "b-03-q3",
          prompt: "You open a conflicted file, feel out of your depth, and want out. The correct command — available ONLY while a merge is in progress — is:",
          options: [
            { text: "git reset --hard", correct: false, feedback: "It would unwisely discard other uncommitted work, and it is not the intended merge exit." },
            { text: "git merge --abort", correct: true, feedback: "Right — purpose-built for exactly this moment; it restores the clean pre-merge state." },
            { text: "git restore --staged .", correct: false, feedback: "That unstages everything but does not exit the merging state — the repository stays mid-merge." },
            { text: "Delete the .git folder", correct: false, feedback: "Never. That destroys the entire project to escape one merge." },
          ],
          explanation: "Abort is the designed emergency exit: markers gone, files restored, history untouched — and you can re-merge whenever you are ready.",
        },
      ],
    },

    // ------------------------------------------------------------- b-04
    {
      slug: "b-04",
      title: "clone, push, pull",
      minutes: 30,
      summary:
        "Take the repository online: clone a shared remote, push your commits to it, pull your teammates' commits down — and learn fetch, the safe preview built into every pull.",
      kind: "coding",
      objectives: [
        "Explain what a remote is, and what origin means in a clone",
        "Clone a repository and read what Git prints during and after",
        "Push commits with git push -u origin main and read the output line by line",
        "Pull teammates' work with git pull and recognize the fast-forward update inside it",
        "Use git fetch plus git log main..origin/main to preview what would arrive before pulling",
      ],
      why: "Everything so far lives on one machine — powerful, but lonely. The moment a second person touches the project, the shared remote becomes the beating heart of the workflow: your pushes publish work, your pulls receive everyone else's, and the remote is the single source of truth a data team rallies around. These three verbs — clone, push, pull — are the entire daily vocabulary of collaboration; everything social in Git is built on them. (The fetch habit you learn here is also how you never get surprised by a pull again.)",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **a-03** — Your First Commits — the commit loop is unchanged by remotes; you will run it inside a clone. **b-01** — Creating and Switching Branches — a clone carries every branch.",
        },

        {
          kind: "heading",
          text: "What a remote is — and how to practice safely",
        },
        {
          kind: "text",
          text: "A **remote** is a copy of the repository at another address — a shared server. For real teams that address is a GitHub URL; the mechanics, though, are identical for any address. This lesson's sessions use a local folder as the remote — a *bare* repository, which is exactly how a server stores a project: no working files, just the history. That makes every clone, push and pull below real and reproducible on your machine with zero network.",
        },
        {
          kind: "code",
          title: "Terminal — creating the shared remote (once, by whoever starts the project)",
          lang: "bash",
          code: `git init --bare project-central.git
ls project-central.git`,
          output: `HEAD
branches
config
description
hooks
info
objects
refs`,
          explain: [
            "`--bare` means: history only, no working directory. A server never edits files, so it stores exactly this.",
            "The listing should look familiar from lesson a-02: it is the inside of a .git folder — because that is all a remote is.",
            "On GitHub you never see this step — creating a repository there does it for you, behind the same shape.",
          ],
        },
        {
          kind: "heading",
          text: "clone: your local copy, born connected",
        },
        {
          kind: "code",
          title: "Terminal — cloning the empty project",
          lang: "bash",
          code: `git clone project-central.git maya-copy`,
          output: `Cloning into 'maya-copy'...
warning: You appear to have cloned an empty repository.
done.`,
          explain: [
            "The warning is honest and expected: the remote is brand new and holds nothing yet. The clone is still a fully valid repository.",
            "What you get: a folder maya-copy containing the project (nothing yet) plus its .git — already configured to talk to the source.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the connection you were born with: origin",
          lang: "bash",
          code: `cd maya-copy
git remote -v`,
          output: `origin\t/tmp/gitcourse/remotes/project-central.git (fetch)
origin\t/tmp/gitcourse/remotes/project-central.git (push)`,
          explain: [
            "`git remote -v` lists remotes by name and address — `-v` for verbose, showing the address twice (one line for receiving, one for sending).",
            "**origin** is Git's conventional name for \u201cthe remote this clone came from\u201d. It is a label, not a location — you could rename it or add more remotes; teams usually just say \u201cpush to origin\u201d.",
            "Every future clone of the same project gets the same origin — that is the shared heart, wired in from birth.",
          ],
        },
        {
          kind: "heading",
          text: "push: publishing your work",
        },
        {
          kind: "text",
          text: "Inside the clone, the Part A loop works exactly as you know it — one README created, added, committed (`Add project README`, root commit 7294c11). Now publish:",
        },
        {
          kind: "code",
          title: "Terminal — the first push, with -u",
          lang: "bash",
          code: `git push -u origin main`,
          output: `To /tmp/gitcourse/remotes/project-central.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.`,
          outputNote: "Real session with the local bare remote. With GitHub, the To line instead shows your repository's URL — everything else is identical.",
          explain: [
            "Read it as a sentence: to the origin remote, send my main as a new branch there.",
            "`* [new branch] main -> main` — the remote had no main; yours was created. Future pushes will instead print a range update (you will see one in a moment).",
            "`-u` (upstream) teaches your local main to track origin/main — after this once-per-branch ritual, plain `git push` and `git pull` know where to go. First push of a branch: use -u. Always after: just push.",
          ],
        },
        {
          kind: "heading",
          text: "A colleague appears: clone, work, push, and your pull",
        },
        {
          kind: "code",
          title: "Terminal — Joan clones the same remote",
          lang: "bash",
          code: `git clone project-central.git joan-copy
cd joan-copy
cat README.md`,
          output: `Cloning into 'joan-copy'...
done.`,
          outputNote: "Joan's clone is created the same way — and cat README.md then prints what Maya pushed: # Project central / (blank) / Shared notes.",
          explain: [
            "No warning this time: the remote holds Maya's commit, so Joan's clone is born with the README already present.",
            "This is the magic moment of remotes: Joan did nothing but clone, and the work is there.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — Joan pulls (nothing new), then pushes her own work",
          lang: "bash",
          code: `git pull
# Joan creates joan-notes.md, adds, commits: "Add Joan onboarding notes"
git push`,
          output: `Already up to date.
[main 8f19b9b] Add Joan onboarding notes
 1 file changed, 1 insertion(+)
 create mode 100644 joan-notes.md
To /tmp/gitcourse/remotes/project-central.git
   7294c11..8f19b9b  main -> main`,
          explain: [
            "Pull first, always — the professional reflex before and after every work session. \u201cAlready up to date\u201d is pull's way of saying: you have everything.",
            "Joan commits locally exactly as you learned in Part A — nothing about commits changed.",
            "Her push shows the range form: the remote's main moved from 7294c11 up to 8f19b9b. That `old..new` arrow is how Git describes every remote update.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — back in Maya's clone: pull brings Joan's work down",
          lang: "bash",
          code: `cd ../maya-copy
git pull
ls`,
          output: `From /tmp/gitcourse/remotes/project-central
   7294c11..8f19b9b  main       -> origin/main
Updating 7294c11..8f19b9b
Fast-forward
 joan-notes.md | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 joan-notes.md`,
          outputNote: "ls then prints the two files now on Maya's disk: README.md and joan-notes.md.",
          explain: [
            "Pull = fetch + merge, shown honestly in the output: the fetch part reports the remote's movement (`main -> origin/main`), then the update part applies it.",
            "\u201cFast-forward\u201d — you know this word from lesson b-02! Maya's local main had not diverged from the remote's, so her pointer simply slid forward. Your merge vocabulary from Part B applies unchanged to remotes.",
            "The result: Joan's file is on Maya's desk. Two machines, one history.",
          ],
        },
        {
          kind: "heading",
          text: "fetch: the safe preview inside pull",
        },
        {
          kind: "text",
          text: "\u201cAlways pull before you start work\u201d is the rule — but there is a gentler verb for the cautious: `git fetch` downloads the remote's state *without* touching your branches. It answers \u201cwhat would arrive?\u201d with zero commitment. A third clone demonstrates (the same trick works in any clone):",
        },
        {
          kind: "code",
          title: "Terminal — fetch downloads, changes nothing",
          lang: "bash",
          code: `git fetch
git status`,
          output: `From /tmp/gitcourse/remotes/project-central
   8f19b9b..dae40cf  main       -> origin/main
On branch main
Your branch is behind 'origin/main' by 1 commit, and can be fast-forwarded.
  (use "git pull" to update your local branch)

nothing to commit, working tree clean`,
          explain: [
            "The fetch line reports what arrived into Git's memory of the remote (`origin/main` moved) — while status shows your own main untouched: *behind by 1 commit*.",
            "This is the preview state: the new commits sit in your repository's origin/main, one command away from your desk.",
            "`git log main..origin/main --oneline` names exactly what would arrive (a range: commits reachable from origin/main but not from main). Then — and only then — pull when you choose.",
          ],
        },
        {
          kind: "visual",
          title: "The three verbs and the shared heart",
          ascii: `        your machine                            the shared remote
  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
  working dir + .git  \u2504\u2504\u2504 push \u2504\u2504\u2504\u25ba   origin (bare repo / GitHub)
          \u25c2\u2504\u2504\u2504\u2504\u2504\u2504\u2504 pull \u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u25b2
  (fetch = download only; your branches stay put)

       teammate's machine  \u2504\u2504\u2504\u2504 push \u2504\u2504\u2504\u25ba  same origin
                   \u25c2\u2504\u2504\u2504\u2504\u2504 pull \u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u2504\u25b2

  one history, many working copies \u2014 origin is the single source of truth`,
          caption: "clone wires you in; push publishes; pull receives. fetch is pull's careful sibling: look before you merge.",
        },
        {
          kind: "text",
          text: "Formally: `git clone <url> [<dir>]` copies the remote's object database and refs, configures the remote under the name origin, and checks out the default branch. `git push [-u] [<remote>] [<branch>]` sends commits the remote lacks and updates its branch ref (rejected if the remote branch has commits you lack — the divergence guard, which you will meet again in the workflows lesson). `git fetch` updates only the remote-tracking refs (`origin/main`) — never your branches. `git pull` = `git fetch` followed by a merge (or rebase) of the corresponding upstream branch into the current branch.",
        },
      ],
      terms: [
        { term: "remote", definition: "Another address holding a copy of the repository — for teams, usually the shared server (GitHub, GitLab) or a bare repo." },
        { term: "origin", definition: "The conventional name for the remote a clone was created from; the label used in every push and pull." },
        { term: "bare repository", definition: "A repository of pure history with no working directory — exactly how servers store projects." },
        { term: "git push", definition: "Send your commits to the remote; -u on a branch's first push links it to the remote counterpart." },
        { term: "git pull", definition: "Fetch from the remote and merge the result into your current branch — receive teammates' work." },
        { term: "git fetch", definition: "Download the remote's state into origin/* refs without touching your own branches — the safe preview." },
        { term: "remote-tracking branch", definition: "Your repository's memory of where origin's branches stand, named origin/main and friends." },
      ],
      mistakes: [
        {
          mistake: "Forgetting git pull before starting the day's work.",
          why: "You build on yesterday's state; the remote may have moved — and the longer you drift, the bigger the eventual merge.",
          fix: "The reflex: pull at the start of every session, push at the end (and after every meaningful commit). One honest rule, zero surprises.",
        },
        {
          mistake: "Pushing and being rejected with \u201cnon-fast-forward\u201d — then forcing with --force.",
          why: "The rejection means the remote has commits you lack; --force overwrites them, which can erase a teammate's work.",
          fix: "Pull first — merge the remote's work into yours — then push. Force is for history you OWN and know nobody else has (and after b-05, for your own forks).",
        },
        {
          mistake: "Confusing git fetch with git pull.",
          why: "Both talk to the remote; only pull changes your branches.",
          fix: "fetch = look (origin/main moves, your main waits). pull = fetch + merge (your main moves). Cautious professionals fetch, inspect git log main..origin/main, then pull.",
        },
        {
          mistake: "Thinking clone downloads \u201cthe files\u201d.",
          why: "A clone is a full repository — the entire history, every branch, wired to origin. It is not a zip of the current state.",
          fix: "Right after cloning, run git log --oneline — the whole story is already on your machine, offline-usable forever.",
        },
      ],
      takeaways: [
        "A remote is a shared copy of the repository; origin is the conventional name of the one your clone came from.",
        "clone gives you the full history plus the connection; nothing about local work changes — commits stay exactly as Part A taught.",
        "push publishes (use -u on a branch's first push); pull receives — and a pull's output honestly shows its two halves: fetch, then fast-forward or merge.",
        "fetch downloads without applying: preview with git status (behind by N) and git log main..origin/main, then pull when you choose.",
        "Push rejections are Git protecting the team: pull, merge, push again. Never --force shared branches.",
        "The rhythm that keeps teams healthy: pull at the start, push at the end.",
      ],
      quiz: [
        {
          id: "b-04-q1",
          prompt: "What is origin, exactly?",
          options: [
            { text: "The GitHub website itself", correct: false, feedback: "origin is not the site — it is the label your clone uses for one specific remote repository." },
            { text: "The conventional name for the remote a clone was created from", correct: true, feedback: "Right — a short local alias for an address, so every push and pull has a simple name to target." },
            { text: "The first branch of every repository", correct: false, feedback: "That is main — a branch inside the repository, not a remote label." },
            { text: "The original computer that created the project", correct: false, feedback: "Remotes are addresses of shared copies; no machine owns the name origin." },
          ],
          explanation: "origin is pure convention — a name in your repository's config pointing at the address you cloned from. Teammates' clones all call the same remote origin.",
        },
        {
          id: "b-04-q2",
          prompt: "Maya runs git pull and sees \u201cFast-forward\u201d in the output. What happened?",
          options: [
            { text: "Her push was rejected and retried", correct: false, feedback: "This is a pull — receiving, not sending." },
            { text: "Her local main had not diverged from the remote, so it simply slid forward to the remote's newest commit", correct: true, feedback: "Exactly — the same fast-forward shape from merging, applied to receiving remote work." },
            { text: "Git skipped downloading to save bandwidth", correct: false, feedback: "The fetch half of pull ran completely first — the update half then fast-forwarded." },
            { text: "A merge commit was created joining her work and Joan's", correct: false, feedback: "A merge commit appears when histories diverged; fast-forward is the no-divergence case." },
          ],
          explanation: "pull = fetch + merge. No divergence means the merge half is a fast-forward — your merge vocabulary from b-02 covers remotes completely.",
        },
        {
          id: "b-04-q3",
          prompt: "You want to see what a pull would bring in, WITHOUT changing any of your branches. The safe sequence is:",
          options: [
            { text: "git pull, read carefully, and undo if needed", correct: false, feedback: "That changes your branch first and asks questions after — the opposite of safe previewing." },
            { text: "git fetch, then git log main..origin/main --oneline", correct: true, feedback: "Right — fetch downloads into origin/main only; the range log names exactly the commits waiting to arrive." },
            { text: "git push --dry-run", correct: false, feedback: "Dry-run push previews sending, not receiving — and the flag does not fetch anything." },
            { text: "git clone the remote again into a scratch folder", correct: false, feedback: "It works, ponderously — but fetch already exists for exactly this question." },
          ],
          explanation: "fetch is pull's careful sibling: look at origin/main's new commits, then decide. \u201cBehind by N, can be fast-forwarded\u201d in git status is the same information.",
        },
      ],
    },

    // ------------------------------------------------------------- b-05
    {
      slug: "b-05",
      title: "Forks and Branch Conventions",
      minutes: 25,
      summary:
        "Contribute to projects you do not own \u2014 the fork is your own copy on the server \u2014 and name branches so the whole team can read intent at a glance.",
      kind: "concept",
      objectives: [
        "Explain what a fork is and how it differs from a clone",
        "Walk the five-step contribution flow for a repository you cannot push to",
        "Name branches by the widely used type/name convention (feat/, fix/, docs/, chore/)",
        "Explain what makes a good branch name beyond the prefix",
        "State where forks shine (open source) versus where plain branches win (your team's own repositories)",
      ],
      why: "Almost every real data career includes a moment of wanting to improve a project you do not own \u2014 a bug in an open-source library your pipeline depends on, a missing feature in a community tool, a documentation gap that cost you an afternoon. Forks are how the open-source world makes that possible without giving strangers write access. And on your own team's repositories, the same contribution happens through plain branches \u2014 which is why branch naming conventions exist: in a repository with forty active lines of development, feat/fix-null-dates tells a teammate in one glance what a branch is for, and discipline about names is the cheapest collaboration tool that exists.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Two earlier lessons, one line each: **b-04** — clone, push, pull — a fork is a remote; remotes are the machinery under this lesson. **b-01** — Creating and Switching Branches — the naming convention names the branches you already know how to make.",
        },

        {
          kind: "heading",
          text: "The permission wall \u2014 and the door through it",
        },
        {
          kind: "text",
          text: "Lesson b-04's flow assumes you can push to the remote. On your team's repository, you can. On a stranger's \u2014 an open-source library, a community project \u2014 you cannot: push permission would let anyone rewrite anyone's work, so projects grant it to few. The **fork** is the door through that wall: it is *your own copy of the repository on the server*, created with one click on GitHub. You own your fork completely \u2014 push to it freely \u2014 and the project stays untouched until it *pulls* your work in.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The photocopied recipe book",
          text: "A famous chef publishes a recipe book. You love it, but one cake is too sweet \u2014 and you would never be allowed to scribble in the original. So you photocopy the book (fork it), rework the cake in your copy (commit to your fork), and mail the improved page to the chef (open a pull request). If the chef tastes it and agrees, the next edition of the original book includes your page (merge). The original was never at risk, and good improvements travel in.",
        },
        {
          kind: "heading",
          text: "The contribution flow, end to end",
        },
        {
          kind: "steps",
          title: "Improving a project you do not own (the open-source flow)",
          items: [
            "**Fork** on GitHub: the Fork button copies upstream/large-project to your-name/large-project \u2014 your copy on the server, fully yours.",
            "**Clone your fork** (not the original): git clone <your-fork-url> \u2014 origin now points at a remote you may push to.",
            "**Add the original as a second remote**, conventionally named upstream: git remote add upstream <original-url> \u2014 so you can git fetch upstream to stay current with the project.",
            "**Branch, work, commit** as always: git switch -c fix/sweetness-level, change, commit with the message conventions of Part A.",
            "**Push to your fork**: git push -u origin fix/sweetness-level \u2014 publishing to your own copy, which you own.",
            "**Open a pull request** against the original (next lesson's full topic): on GitHub, from your fork's branch to upstream's main.",
          ],
        },
        {
          kind: "visual",
          title: "Fork flow \u2014 your copy on the server, their project protected",
          ascii: `   upstream/large-project            your-name/large-project  (fork)
   the original, you cannot push    your server-side copy, you own it
   \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
        \u2502  1. Fork (one click on GitHub)  \u25c4\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500  creates
        \u2502                                                     your copy
        \u2502  5. Pull request (next lesson) \u25ba\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500  asks them to
        \u25bc                                                     take your work
                                    \u2502
                              2. clone (your copy)
                                    \u25bc
                          your machine: origin = your fork
                          upstream = the original (fetch to stay current)

   Your commits live in your fork. The project decides \u2014 via pull request
   \u2014 whether to adopt them. Permission respected, contribution possible.`,
          caption: "A fork is a server-side copy you own. The original project stays in control of what it merges \u2014 that is the entire social contract of open source.",
        },
        {
          kind: "heading",
          text: "Where forks apply \u2014 and where they do not",
        },
        {
          kind: "table",
          title: "Two contribution worlds",
          headers: ["", "Your team's repository", "A project you do not own (open source)"],
          rows: [
            ["You can push to\u2026", "The repository itself (origin)", "Only your fork; the original is upstream"],
            ["You contribute via", "A branch pushed straight to origin", "A branch pushed to your fork, then a pull request across"],
            ["Fork needed?", "No \u2014 plain branches are the workflow", "Yes \u2014 it is the whole mechanism"],
            ["Who merges your work", "A teammate via pull request review", "The project's maintainers via pull request review"],
          ],
          caption: "Same verbs underneath (branch, commit, push, pull request) \u2014 different permissions shape the flow. Corporate teams sometimes use forks for strict review isolation too, but the branch workflow of the next two lessons is the daily default inside a team.",
        },
        {
          kind: "heading",
          text: "Branch names: the convention",
        },
        {
          kind: "text",
          text: "However work reaches a repository \u2014 your branch or your fork's branch \u2014 the branch needs a name, and names are read by teammates, reviewers, and tools. The widely used convention is **type/short-description**, kebab-case (lowercase, hyphens):",
        },
        {
          kind: "code",
          title: "Terminal \u2014 a branch list that reads like a to-do list",
          lang: "bash",
          code: `git branch --list`,
          output: `  chore/bump-numpy-2-1
  docs/update-setup-guide
  feat/search-filter
  fix/null-dates-in-parser
* main`,
          explain: [
            "Four prefixes in daily use: **feat/** (new capability), **fix/** (repairing broken behavior), **docs/** (documentation only), **chore/** (maintenance that changes no behavior \u2014 dependency bumps, cleanup).",
            "The description after the slash says *what specifically*: null-dates-in-parser, not just bug.",
            "main sits among them, prefixless and calm \u2014 it is not a work line, it is the trunk everyone branches from.",
          ],
        },
        {
          kind: "table",
          title: "Prefixes and what they promise a reviewer",
          headers: ["Prefix", "Means", "Typical example"],
          rows: [
            ["feat/", "Adds or changes user-facing capability", "feat/search-filter"],
            ["fix/", "Repairs incorrect behavior", "fix/null-dates-in-parser"],
            ["docs/", "Documentation only \u2014 no code paths change", "docs/update-setup-guide"],
            ["chore/", "Maintenance: dependencies, tooling, cleanup", "chore/bump-numpy-2-1"],
          ],
          caption: "Some teams add more (refactor/, test/, perf/) \u2014 the exact set matters less than the team agreeing on one. A prefix is a promise about the kind of change a reviewer is about to read.",
        },
        {
          kind: "text",
          text: "Beyond the prefix, the good-name test is simple: could a teammate, seeing the branch in a list of thirty, say what it is for? `feat/search-filter` passes. `maya-work`, `branch2`, and `fix-final` fail \u2014 they describe who or when, never what. Two mechanical rules finish the convention: kebab-case (lowercase with hyphens \u2014 no spaces, no underscores, no capitals), and keep it short enough to type comfortably.",
        },
        {
          kind: "text",
          text: "Formally: a fork is a server-side clone under your account, with no special Git representation \u2014 it is simply a repository whose default relationship to another is social (GitHub's UI knows the connection; Git itself sees two remotes, origin and upstream). The type/name branch convention is pure team convention \u2014 Git accepts any branch name \u2014 but tooling (and pull request templates) increasingly reads the prefixes, which is why following the local team's convention matters more than any personal taste.",
        },
      ],
      terms: [
        { term: "fork", definition: "Your own copy of someone else's repository, created on the server (GitHub's Fork button); you can push to your fork freely." },
        { term: "upstream", definition: "The conventional name for the ORIGINAL project's remote, added to your clone so you can fetch its latest work." },
        { term: "type/name convention", definition: "Branch naming as type/short-description \u2014 feat/, fix/, docs/, chore/ \u2014 so intent is readable at a glance." },
        { term: "kebab-case", definition: "Naming style: lowercase words joined by hyphens, as in null-dates-in-parser." },
        { term: "open-source flow", definition: "fork \u2192 clone your fork \u2192 add upstream \u2192 branch \u2192 push to your fork \u2192 pull request to the original." },
      ],
      mistakes: [
        {
          mistake: "Cloning the original project instead of your fork, then pushing and being rejected.",
          why: "You lack push permission on the original \u2014 that is the wall forks exist to route around.",
          fix: "Clone your fork (origin = yours). If you already cloned the original, add your fork as a second remote and push there: git remote add myfork <your-fork-url>; git push -u myfork <branch>.",
        },
        {
          mistake: "Naming branches by person or time (joan-branch, week-2, test).",
          why: "Those names answer who and when \u2014 the two things nobody needs from a branch name \u2014 and say nothing about the change.",
          fix: "type/what-it-does: fix/null-dates-in-parser. The reviewer's first impression of your work is the branch name; make it count.",
        },
        {
          mistake: "Working for weeks in a fork without fetching upstream.",
          why: "The original moves on; the longer you drift, the harder the eventual merge \u2014 the same lesson as forgetting to pull, one level up.",
          fix: "git fetch upstream at the start of every work session, and merge upstream/main into your branch when it has moved. Small, frequent syncs, not big dramatic ones.",
        },
        {
          mistake: "Using forks inside your own team for ordinary work.",
          why: "Forks route around lacking permission \u2014 but you HAVE permission on your team's repository; a fork adds a second server copy and a cross-repository pull request where a plain branch would do.",
          fix: "Own repo: branch \u2192 push \u2192 pull request, all in one place. Forks are for projects you cannot push to (or teams that deliberately choose the fork-based model \u2014 follow the team's rule).",
        },
      ],
      takeaways: [
        "A fork is your own server-side copy of a project you cannot push to; the original's permission wall stays intact.",
        "The open-source flow: fork \u2192 clone your fork \u2192 add upstream \u2192 branch \u2192 push to your fork \u2192 pull request to the original.",
        "origin = your fork (push here); upstream = the original (fetch here to stay current).",
        "Branch names follow type/short-description: feat/, fix/, docs/, chore/ \u2014 a promise to the reviewer about the kind of change.",
        "Inside your own team's repositories, plain branches are the default; forks are for permission walls.",
        "The good-name test: could a teammate in a list of thirty branches say what yours is for?",
      ],
      quiz: [
        {
          id: "b-05-q1",
          prompt: "Why can you push to your fork of a project you do not own?",
          options: [
            { text: "Forking grants you temporary write access to the original", correct: false, feedback: "The original never opens up \u2014 forking creates a separate copy that belongs to you." },
            { text: "The fork is a repository under your own account \u2014 you own it, so normal ownership rules apply to it", correct: true, feedback: "Right: a fork is not access to their house; it is a house of your own, built from their blueprint." },
            { text: "Open-source projects allow anyone to push anything", correct: false, feedback: "The opposite \u2014 permission walls are why forks exist." },
            { text: "GitHub pushes on your behalf anonymously", correct: false, feedback: "Nothing anonymous happens; your commits and pushes carry your identity to your own repository." },
          ],
          explanation: "The fork's magic is that it is not magic: it is an ordinary repository that happens to start as a copy, owned by you.",
        },
        {
          id: "b-05-q2",
          prompt: "In a fork-based setup, what is the conventional role of the remote named upstream?",
          options: [
            { text: "It is where you push your branches", correct: false, feedback: "That is origin \u2014 your fork. You cannot push to the original." },
            { text: "It is the original project's remote \u2014 you fetch from it to stay current with the project's progress", correct: true, feedback: "Exactly: upstream is the river you fetch from; origin is your own pond you push to." },
            { text: "It is a backup of your fork", correct: false, feedback: "Backups are a different concern; upstream names the original project." },
            { text: "It is the branch that will be released next", correct: false, feedback: "Branches live inside repositories; upstream is a whole remote, not a branch." },
          ],
          explanation: "Two remotes, two verbs: fetch from upstream to receive the project's progress; push to origin to publish yours. The pull request bridges them.",
        },
        {
          id: "b-05-q3",
          prompt: "Which branch name best follows the convention taught here?",
          options: [
            { text: "fix2", correct: false, feedback: "Who, what, where? \u201c2\u201d answers none of the reviewer's questions." },
            { text: "fix/null-dates-in-parser", correct: true, feedback: "Prefix promises a repair; the description names the exact defect. A reviewer knows what they are walking into." },
            { text: "Joan's fix for the dates bug", correct: false, feedback: "Spaces are untypeable in daily commands, and the name describes who, not what." },
            { text: "FIX_NULL_DATES", correct: false, feedback: "Capitals and underscores fight the kebab-case convention the team reads by." },
          ],
          explanation: "type/what-it-does, kebab-case, short enough to type: the name is the branch's first pull request comment.",
        },
      ],
    },

    // ------------------------------------------------------------- b-06
    {
      slug: "b-06",
      title: "Pull Requests and Reviews",
      minutes: 30,
      summary:
        "The heart of team workflow: propose changes on a branch, describe them in a pull request, respond to review, and merge responsibly \u2014 the same flow on the command line and on GitHub.",
      kind: "concept",
      objectives: [
        "Explain what a pull request is in Git terms: a proposed merge, awaiting human judgment",
        "Write a pull request title and description a reviewer can act on",
        "Walk the author's side of review: respond to comments, push fixes to the same branch",
        "Walk the reviewer's side: read the diff, comment precisely, request changes or approve",
        "Merge a reviewed pull request and read the merge the graph keeps",
      ],
      why: "The pull request is where everything in this course converges: branches carry the work, commits explain it, remotes share it \u2014 and the pull request asks the team \u201cis this right?\u201d before it lands on main. For data work this is not ceremony: the query that produces a published figure, the pipeline change that alters a dashboard, the model tweak that shifts a forecast \u2014 all of it benefits from a second pair of eyes, and the pull request is where those eyes look. Teams that review well ship fewer regressions, onboard faster (reviews are how newcomers learn the codebase), and build institutional memory directly into history.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Three earlier lessons, one line each: **b-02** — Merging Branches — a pull request is a proposed merge, pending human judgment. **b-04** — clone, push, pull — pushing the branch is what updates a pull request. **b-05** — Forks and Branch Conventions — where the PR comes from (branch or fork) and how it is named.",
        },

        {
          kind: "heading",
          text: "What a pull request actually is",
        },
        {
          kind: "text",
          text: "In pure Git terms, a **pull request** (PR) is a request to merge one branch into another, opened as a conversation: \u201chere is my branch, here is what changed and why \u2014 please review and merge it if you agree.\u201d Everything a pull request page shows you \u2014 the commit list, the diff, the comments \u2014 is built from commands you already know. GitHub wraps the conversation around them; the mechanics underneath are lesson b-02's merge, guarded by human judgment.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The manuscript and the editor",
          text: "A writer finishes a chapter (the branch) and sends it to an editor, with a note: \u201cThis chapter adds the rival's reveal \u2014 it rewrites the market scene and adds two new pages.\u201d The editor reads (the diff), asks for changes in the margins (review comments), the writer revises the same chapter and returns it (pushes to the same branch), and when the editor is satisfied, the chapter goes into the book (merge). Nothing enters the book unreviewed \u2014 and the editor's notes made it better, not just approved.",
        },
        {
          kind: "heading",
          text: "The flow on the command line \u2014 every step is a command you know",
        },
        {
          kind: "text",
          text: "Because a pull request is a merge proposal, the whole flow can be shown with pure Git, and every output below is a real session. The project: a small analysis repo with a helper to add. The branch follows lesson b-05's convention:",
        },
        {
          kind: "code",
          title: "Terminal — the proposal: branch, work, commit",
          lang: "bash",
          code: `git switch -c feat/search-filter
# \u2026 create filter.py with the helper \u2026
git add filter.py
git commit -m "Add search filter helper"`,
          output: `Switched to a new branch 'feat/search-filter'
[feat/search-filter 7cf2c1d] Add search filter helper
 1 file changed, 2 insertions(+)
 create mode 100644 filter.py`,
          explain: [
            "The branch name already tells a reviewer what is coming: a feature, about a search filter.",
            "One idea per branch, one idea per commit \u2014 Part A's discipline is what makes the PR page readable later.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — what a reviewer reads first: the commit list",
          lang: "bash",
          code: `git log main..feat/search-filter --oneline`,
          output: `7cf2c1d Add search filter helper`,
          explain: [
            "This range \u2014 commits reachable from the branch but not from main \u2014 is exactly what a pull request page lists as its commits.",
            "One commit, one clear message: the proposal's table of contents writes itself when commits are disciplined.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the diff the reviewer will judge",
          lang: "bash",
          code: `git diff main..feat/search-filter`,
          output: `diff --git a/filter.py b/filter.py
new file mode 100644
index 0000000..1f007e0
--- /dev/null
+++ b/filter.py
@@ -0,0 +1,2 @@
+def search_filter(rows, term):
+    return [r for r in rows if term in r]`,
          explain: [
            "This is the entire proposal under review: a new file, two lines, one helper.",
            "On GitHub this exact diff appears on the PR's Files changed tab \u2014 same content, friendlier furniture.",
            "A reviewer can already spot the issue the review below will catch: the search is case-sensitive (capital-O \u201cOsaka\u201d would never match \u201cosaka\u201d). Watch for it.",
          ],
        },
        {
          kind: "heading",
          text: "The review conversation \u2014 and the branch that grows with it",
        },
        {
          kind: "text",
          text: "A reviewer reads the diff and comments: \u201cNice helper \u2014 but should the match be case-insensitive? Try searching for osaka.\u201d The author agrees. The critical fact: **the fix is a new commit on the same branch** \u2014 the pull request automatically tracks the branch, so pushing the fix updates the PR:",
        },
        {
          kind: "code",
          title: "Terminal — responding to review: fix on the same branch",
          lang: "bash",
          code: `git switch feat/search-filter
# \u2026 edit filter.py: lowercase both sides before matching \u2026
git add filter.py
git commit -m "Make search case-insensitive per review"
git push origin feat/search-filter`,
          output: `Switched to branch 'feat/search-filter'
[feat/search-filter 64d4119] Make search case-insensitive per review
 1 file changed, 3 insertions(+), 1 deletion(-)`,
          explain: [
            "The commit message says *per review* \u2014 history will forever show this change answering that comment. Institutional memory, written into the repo.",
            "Never rewrite history in response to review (no amending old commits on a pushed branch, per Part A's rule): a new commit is the honest record of the conversation.",
            "The push updates the open PR instantly \u2014 a pull request is a living branch reference, not a snapshot.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — approval: the merge, marked in history",
          lang: "bash",
          code: `git switch main
git merge --no-ff feat/search-filter -m "Merge pull request #12: Add search filter helper"`,
          output: `Switched to branch 'main'
Merge made by the 'ort' strategy.
 filter.py | 4 ++++
 1 file changed, 4 insertions(+)
 create mode 100644 filter.py`,
          explain: [
            "The true merge-commit shape from b-02 \u2014 both roads visible forever. GitHub's green Merge button does exactly this (with its own message format, as imitated here).",
            "`--no-ff` keeps the junction even where a slide was possible: the feature's existence stays visible in the graph \u2014 the shape teams want for reviewed work.",
            "On GitHub, #12 is the pull request's number \u2014 the merge message links history back to its conversation, forever.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — history that remembers the review",
          lang: "bash",
          code: `git log --oneline --graph`,
          output: `*   8055369 Merge pull request #12: Add search filter helper
|\  
| * 64d4119 Make search case-insensitive per review
| * 7cf2c1d Add search filter helper
|/  
* f5a279e Add seed data`,
          explain: [
            "Read the story the graph keeps: a feature line of two commits \u2014 the proposal and the review fix \u2014 merged into main through a marked junction.",
            "Any future reader (or auditor) can see: this work arrived by pull request #12, was revised during review, and landed deliberately.",
          ],
        },
        {
          kind: "heading",
          text: "The pieces GitHub adds",
        },
        {
          kind: "table",
          title: "The pull request page, mapped to what you know",
          headers: ["On the PR page", "What it actually is", "You learned it"],
          rows: [
            ["Conversation tab", "The review thread: comments, fixes, approvals", "this lesson"],
            ["Commits tab", "git log main..branch --oneline, dressed up", "b-06 above"],
            ["Files changed tab", "git diff main..branch, per-file, commentable", "b-06 above"],
            ["Review buttons (Approve / Request changes)", "Human gates in front of the merge button", "this lesson"],
            ["Merge button", "git merge --no-ff (or squash/rebase \u2014 team's choice)", "b-02"],
            ["PR number (#12)", "The permanent ID linking merge, commits and conversation", "b-07 makes it sing"],
          ],
          caption: "GitHub's furniture is friendly, but nothing on that page is conceptually new \u2014 you have run every underlying command in this course. The confidence that follows is earned.",
        },
        {
          kind: "heading",
          text: "Writing the proposal: the PR description",
        },
        {
          kind: "text",
          text: "A pull request title carries the one-line imperative convention from Part A (\u201cAdd search filter helper\u201d \u2014 never \u201cWIP stuff\u201d). The description earns its space with three parts: **What** \u2014 what changed, in one or two sentences. **Why** \u2014 the reason it matters, linked to the issue it addresses (next lesson ties these formally). **How to verify** \u2014 the exact steps a reviewer can follow to see the change working: \u201crun filter_tests.py; search osaka and Osaka \u2014 both should match now.\u201d That third part is what turns reviewers from readers into checkers, and it is the most under-written paragraph in the industry.",
        },
        {
          kind: "text",
          text: "Formally: a pull request is a branch reference plus requested target plus conversation state, stored by the hosting platform (Git itself has no PR object; \u201cgit request-pull\u201d is its email-era ancestor). The review states \u2014 comment, request changes, approve \u2014 are platform-enforced gates on the merge operation, and branch protection rules can require them before merging is possible. The merge that concludes a PR is an ordinary merge commit (as above), a squash merge (all commits compressed to one), or a rebase merge (commits replayed without a junction) \u2014 each a team-policy choice with different history shapes.",
        },
      ],
      terms: [
        { term: "pull request", definition: "A proposed merge of one branch into another, opened as a reviewable conversation \u2014 the unit of collaboration on every modern team." },
        { term: "review", definition: "The human judgment on a PR: comments, requested changes, or approval \u2014 the quality gate before merging." },
        { term: "request changes", definition: "A review state meaning: this needs fixes before it can merge; the author pushes new commits to the same branch." },
        { term: "approve", definition: "The review state meaning: a reviewer judges the change ready; the merge button unlocks (if policy requires approval)." },
        { term: "PR description", definition: "What, why, and how to verify \u2014 the proposal's case, written for a teammate who has not followed the work." },
        { term: "branch protection", definition: "Repository rules that make reviews (or status checks) mandatory before merging to protected branches like main." },
      ],
      mistakes: [
        {
          mistake: "Opening a pull request titled \u201cstuff\u201d with an empty description.",
          why: "The reviewer's first question \u2014 \u201cwhat is this and why should I care?\u201d \u2014 goes unanswered, and the review starts with friction instead of trust.",
          fix: "Title: the imperative one-liner. Description: what / why / how to verify. Three short paragraphs that respect the reviewer's time.",
        },
        {
          mistake: "Responding to review comments by rewriting the branch's old commits.",
          why: "Amending or rebasing pushed commits rewrites history the PR conversation refers to \u2014 comments detach, and on shared branches this breaks the Part A rule.",
          fix: "New commits on the same branch, message ending \u201cper review\u201d. The PR updates itself; the conversation stays coherent.",
        },
        {
          mistake: "Treating approval as the goal and review as the obstacle.",
          why: "The review's purpose is a better change, not a badge; the case-insensitivity fix above is the normal outcome, not an exception.",
          fix: "Engage with comments as engineering: answer them in the code where possible, in the thread where not. \u201cPer review\u201d commits are a strength of the history, not an embarrassment.",
        },
        {
          mistake: "Merging your own PR the moment CI turns green, reviews unread.",
          why: "Green checks mean \u201cruns\u201d, not \u201cright\u201d \u2014 and self-merging without review defeats the entire mechanism on shared code.",
          fix: "Follow the team's rule (most teams require at least one approval). Small PRs make reviews fast; huge PRs train teammates to rubber-stamp.",
        },
      ],
      takeaways: [
        "A pull request is a proposed merge plus a conversation: branch, commits and diff \u2014 all commands you already know \u2014 wrapped in human judgment.",
        "The PR title continues the commit-message convention; the description must answer what, why, and how to verify.",
        "Review fixes are new commits on the same branch \u2014 \u201cper review\u201d in the message; never rewrite a PR's pushed history.",
        "The reviewer's verbs: comment, request changes, approve. The author's verbs: push fixes, re-request review.",
        "Merging a PR is an ordinary merge (\u2014no-ff keeps it visible); the PR number in the merge message links history to its conversation forever.",
        "Green tests are necessary, not sufficient \u2014 the review is where correctness, design and readability get their human check.",
      ],
      quiz: [
        {
          id: "b-06-q1",
          prompt: "In Git's own terms, what is a pull request?",
          options: [
            { text: "A special kind of commit GitHub creates for you", correct: false, feedback: "No new commit is created by opening a PR \u2014 it is a proposal and a conversation around existing commits." },
            { text: "A request to merge one branch into another, wrapped in a reviewable conversation", correct: true, feedback: "Exactly \u2014 a merge proposal with human gates before it lands." },
            { text: "A command that pulls your teammate's branch to your machine", correct: false, feedback: "That is git pull / git fetch \u2014 the name trips everyone at first; the PR asks maintainers to pull YOUR work." },
            { text: "A backup of your branch stored on GitHub", correct: false, feedback: "Push already stores the branch; the PR adds the proposal and the review, not the storage." },
          ],
          explanation: "Pull request = \u201cplease pull my branch into yours\u201d \u2014 a merge request with a conversation attached. (Some platforms literally call it that: merge request.)",
        },
        {
          id: "b-06-q2",
          prompt: "A reviewer requests a change on your open PR. Where does the fix go?",
          options: [
            { text: "A brand-new pull request with the fix", correct: false, feedback: "That fragments the conversation and the review; the open PR tracks a branch, not a snapshot." },
            { text: "New commits pushed to the same branch \u2014 the PR updates automatically", correct: true, feedback: "Right \u2014 and the commit message ending \u201cper review\u201d records the conversation in history." },
            { text: "Amend the original commit and force-push", correct: false, feedback: "That rewrites history the review refers to; new commits are the honest, coherent record." },
            { text: "Directly on main, bypassing the PR", correct: false, feedback: "Pushing to the protected target defeats the review entirely \u2014 and is usually blocked by policy." },
          ],
          explanation: "A PR is a living reference to a branch: every push to that branch appears in the PR, keeping the whole review in one thread.",
        },
        {
          id: "b-06-q3",
          prompt: "Why does the lesson's merge use --no-ff for a reviewed pull request?",
          options: [
            { text: "Because Git refuses to merge reviewed work any other way", correct: false, feedback: "Git happily slides where possible \u2014 the flag is a choice, not a requirement." },
            { text: "To force a visible merge-commit junction, keeping the feature's existence and review visible in history forever", correct: true, feedback: "Exactly \u2014 the junction (and the PR number in its message) is the permanent record that this work arrived by review." },
            { text: "To make the merge faster", correct: false, feedback: "Speed is irrelevant here; the flag is about the shape of the record." },
            { text: "To avoid conflicts during the merge", correct: false, feedback: "Conflicts depend on content overlap, not on which merge shape you request." },
          ],
          explanation: "A fast-forward would leave no trace that a feature line ever existed; --no-ff keeps the junction \u2014 the history teams want for reviewed, deliberate work.",
        },
      ],
    },

    // ------------------------------------------------------------- b-07
    {
      slug: "b-07",
      title: "Issues and Project Workflow",
      minutes: 30,
      summary:
        "Tie commits to issues with magic keywords, keep a team board honest, and assemble the full professional loop: issue \u2192 branch \u2192 commits \u2192 pull request \u2192 review \u2192 merge.",
      kind: "concept",
      objectives: [
        "Explain what an issue is and what belongs in one",
        "Write commit messages and PR descriptions that reference issues with the right keywords",
        "Explain what \u201cCloses #12\u201d does and when the closing happens",
        "Find every commit tied to an issue with git log --grep",
        "Describe the complete team workflow loop and your place in it",
      ],
      why: "Branches and pull requests carry *how* work lands; issues carry *what* work exists and *why*. Together they form the system every modern team runs on: an issue names the problem, the branch addresses it, the PR reviews it, and the issue closes itself when the work merges \u2014 automatically, via keywords in your commit messages. For data teams this loop is also accountability: \u201cwhy did the revenue definition change?\u201d is answered by following the issue the change came from. This closing lesson assembles the entire course into the one loop you will run every working day of your career.",
      blocks: [
        {
          kind: "heading",
          text: "Prerequisites",
        },
        {
          kind: "text",
          text: "Three earlier lessons, one line each: **b-06** — Pull Requests and Reviews — issues complete the loop the PR lives in. **a-03** — Your First Commits — the message convention, extended here with bodies and closing keywords. **b-04** — clone, push, pull — the loop runs on a remote.",
        },

        {
          kind: "heading",
          text: "What an issue is \u2014 and is not",
        },
        {
          kind: "text",
          text: "An **issue** is the project's unit of work-a-to-be-done: a bug report, a feature request, a task, a question that needs resolving. On GitHub each issue gets a number (#12), a title, a description, an owner, and a conversation. Issues are not source code and Git itself knows nothing about them \u2014 but the platform connects them to Git so tightly that the two feel like one system: commits and PRs reference issue numbers, and special keywords close issues automatically when work lands.",
        },
        {
          kind: "table",
          title: "A good issue, honestly judged",
          headers: ["Issue", "Verdict", "Why"],
          rows: [
            ["\u201cDashboard broken\u201d", "Bad", "No symptom, no reproduction, no expectation \u2014 work cannot begin"],
            ["\u201cDashboard shows 2025 totals when filter = Q1-2026; expected: 2026 Q1 rows only. Steps: set filter, see total row\u201d", "Good", "Symptom, expected behavior, reproduction steps \u2014 anyone can start"],
            ["\u201cAdd support for Parquet files\u201d", "Thin but acceptable as a feature request", "States the want; a good first comment clarifies scope and motivation"],
            ["\u201cRename variables\u201d", "Bad", "Which? Why? A chore with no stated goal will confuse its own reviewer"],
          ],
          caption: "The pattern: a good issue lets a teammate who just woke up start working without asking anyone anything. Title = summary; body = symptom, expectation, steps.",
        },
        {
          kind: "heading",
          text: "The magic keywords: commits that close issues",
        },
        {
          kind: "text",
          text: "When a commit message (or PR description) contains a closing keyword plus an issue number \u2014 `Closes #12`, `Fixes #12`, `Resolves #12` \u2014 the platform closes issue #12 automatically **when that commit reaches the default branch** (by merge, not by being committed to a side branch). This is the mechanism that keeps boards honest without a human closing tickets by hand. Watch it in a real session \u2014 first the commit, with a title and a body (the form Part A promised for bigger changes):",
        },
        {
          kind: "code",
          title: "Terminal — a commit that announces its issue",
          lang: "bash",
          code: `git commit -m "Fix header typo

Closes #12"`,
          output: `[fix/sales-typo e959968] Fix header typo
 1 file changed, 2 insertions(+)`,
          explain: [
            "Two commits in one message: a title line, a blank line, then the body. The body here carries the closing keyword.",
            "The branch name follows b-05's convention; the title follows a-03's imperative rule; the body ties the work to its issue \u2014 three lessons cooperating in one message.",
            "When this commit merges to main (via the PR flow of b-06), issue #12 closes itself. On a side branch it stays open \u2014 by design: work is not done until it lands.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the full commit, as history will keep it",
          lang: "bash",
          code: `git log -1`,
          output: `commit e9599683f631ed2a5279af54a70a9bee5aa2fb34
Author: Maya Chen <maya@example.com>
Date:   Mon Nov 2 09:05:00 2026 +0000

    Fix header typo
    
    Closes #12`,
          explain: [
            "The full form you met in a-04, now with a body: blank line after the title, body lines after.",
            "git log -1 shows the newest commit in full \u2014 exactly what a teammate (or future you) sees when investigating why issue #12 closed.",
          ],
        },
        {
          kind: "heading",
          text: "Finding the work behind an issue later",
        },
        {
          kind: "text",
          text: "The connection runs both directions: months later, \u201cwhat changed for issue #12?\u201d is one command away. `git log --grep` filters history by message text:",
        },
        {
          kind: "code",
          title: "Terminal — every commit tied to issue #12",
          lang: "bash",
          code: `git log --grep="#12" --oneline`,
          output: `e959968 Fix header typo`,
          explain: [
            "--grep searches commit messages for the pattern; every commit referencing #12 \u2014 fixes, reviews, partial work \u2014 lists here.",
            "Add -i for case-insensitive matching (\u201cfix\u201d also finds \u201cFix\u201d), and combine with --author or --since to narrow by person or time.",
            "This is the audit trail in action: issue numbers in commit messages are what make a repository searchable by *why*, not just by *what*.",
          ],
        },
        {
          kind: "code",
          title: "Terminal — the same search, by keyword",
          lang: "bash",
          code: `git log --grep="Fix" --oneline -i`,
          output: `e959968 Fix header typo`,
          explain: [
            "Searching by convention keywords (Fix, Add, Close, Closes) turns the message discipline of a-03 into a queryable index.",
            "Teams that write disciplined messages can answer questions like \u201ceverything fixed this quarter\u201d with a single log command \u2014 that is the compounding return on message quality.",
          ],
        },
        {
          kind: "heading",
          text: "The whole loop, assembled",
        },
        {
          kind: "visual",
          title: "The professional workflow \u2014 this entire course as one loop",
          ascii: `  \u250c\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u25c0\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2510
  \u2502  1. ISSUE      \u201cReport header shows typo\u201d \u2192 #12, with steps          \u2502
  \u2502  2. BRANCH     git switch -c fix/sales-typo   (type/name)        \u2502
  \u2502  3. COMMITS    small, imperative, \u201cCloses #12\u201d in the body      \u2502
  \u2502  4. PUSH       git push -u origin fix/sales-typo                 \u2502
  \u2502  5. PR         title + what/why/how-to-verify, linked to #12     \u2502
  \u2502  6. REVIEW     comments \u2192 fixes as \u201cper review\u201d commits        \u2502
  \u2502  7. MERGE      \u2014no-ff, PR number in the merge message           \u2502
  \u2502  8. AUTO-CLOSE issue #12 closes itself, board stays honest        \u2502
  \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u25ba\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2518
   Every step is a command or habit from this course; the loop is your
   daily working rhythm on any modern data or software team.`,
          caption: "Issue \u2192 branch \u2192 commits \u2192 push \u2192 PR \u2192 review \u2192 merge \u2192 auto-close. Part A lives in step 3; Part B is the rest of the wheel.",
        },
        {
          kind: "heading",
          text: "Boards, milestones, and honest status",
        },
        {
          kind: "text",
          text: "Issues aggregate upward into project boards (columns like To do / In progress / In review / Done \u2014 the kanban view) and milestones (groupings with a goal and date, like \u201cQ1 dashboard refresh\u201d). The health rule of boards follows from the auto-close mechanism: **status should be derivable from the repository, not asserted by hand**. An issue moves to Done because a commit with `Closes #12` merged \u2014 not because someone dragged a card while the fix sat unreviewed. Teams that follow this rule can trust their board; teams that do not end up with a board everyone ignores.",
        },
        {
          kind: "text",
          text: "Formally: issues, boards and milestones are platform objects, not Git objects \u2014 Git stores the repository; the platform stores the work management layer and links the two by matching issue references (`#12`) in commit messages and PR descriptions. The closing keywords (close, closes, fix, fixes, resolve, resolves, and their past forms) trigger closure only when the referencing commit or merge reaches the repository's default branch. `git log --grep=<pattern> [-i]` filters the commit walk by message content \u2014 the queryable dividend of message discipline.",
        },
      {
        kind: "heading",
        text: "The course, closed: every lesson and the goal it serves",
      },
      {
        kind: "text",
        text: "The registry promises four course goals for this subject. Here is the complete map \u2014 every lesson of both modules, and the goal its work advances. Read it as the table of contents of everything you can now do.",
      },
      {
        kind: "table",
        title: "Course outline: 13 lessons mapped to the 4 course goals",
        headers: ["Lesson", "What it taught", "Course goal served"],
        rows: [
          ["a-01 Life Without Version Control", "Why projects need labeled history; what Git and GitHub are", "Track every change with commits"],
          ["a-02 Repositories and the Staging Area", "git init, the three zones, reading git status", "Track every change with commits"],
          ["a-03 Your First Commits", "The add/commit loop, message discipline, .gitignore", "Track every change with commits"],
          ["a-04 log, diff, and show", "Reading history; comparing any two moments; HEAD", "Track every change with commits"],
          ["a-05 Amend and Restore", "Fixing the newest commit; unstaging; discarding safely", "Track every change with commits"],
          ["a-06 Reverting vs Resetting", "Public-safe and local-only undo of whole commits", "Track every change with commits"],
          ["b-01 Creating and Switching Branches", "Branches as movable pointers; parallel worlds in one folder", "Branch, merge and resolve conflicts without fear"],
          ["b-02 Merging Branches", "Fast-forwards, merge commits, the graph, abort", "Branch, merge and resolve conflicts without fear"],
          ["b-03 Resolving Conflicts", "Markers, resolution, and the calm protocol", "Branch, merge and resolve conflicts without fear"],
          ["b-04 clone, push, pull", "Remotes, origin, publishing and receiving work", "Share work on GitHub through remotes and pull requests"],
          ["b-05 Forks and Branch Conventions", "Contributing to projects you do not own; branch naming", "Follow a professional team workflow"],
          ["b-06 Pull Requests and Reviews", "Propose, review, respond, merge responsibly", "Share work on GitHub through remotes and pull requests"],
          ["b-07 Issues and Project Workflow", "Issue linking, closing keywords, honest boards, the full loop", "Follow a professional team workflow"],
        ],
        caption: "The four goals, restated: track every change to a project with commits; branch, merge, and resolve conflicts without fear; share work on GitHub through remotes and pull requests; follow a professional team workflow on real repositories. Every goal is served by at least three lessons \u2014 and the final exam covers all of them.",
      },
      ],
      terms: [
        { term: "issue", definition: "The project's unit of work to be done \u2014 bug report, feature request, task \u2014 numbered (#12) and tracked on the platform." },
        { term: "closing keyword", definition: "Closes / Fixes / Resolves + issue number in a commit message or PR description; auto-closes the issue when the work lands on the default branch." },
        { term: "commit body", definition: "The paragraph after a commit's title line (separated by a blank line) \u2014 where issue references and detail live." },
        { term: "git log --grep", definition: "Filter history by message content \u2014 the query that turns message discipline into a searchable index." },
        { term: "project board", definition: "The kanban view of issues (To do / In progress / In review / Done); honest boards derive status from repository events." },
        { term: "milestone", definition: "A dated grouping of issues toward a goal \u2014 the planning layer above individual issues." },
      ],
      mistakes: [
        {
          mistake: "Writing \u201cCloses #12\u201d in a commit on a side branch and expecting the issue to close.",
          why: "Closing triggers only when the commit reaches the default branch \u2014 a side branch is a proposal, not a delivery.",
          fix: "The keyword belongs in the commit body or PR description; closure follows the MERGE. (This is the mechanism working correctly, not failing.)",
        },
        {
          mistake: "Issues that say only \u201cX is broken.\u201d",
          why: "Without symptom, expectation and steps, work cannot begin without a scavenger hunt for context \u2014 the issue fails its one job.",
          fix: "Title = summary; body = what happens, what should happen, how to reproduce. The test: could a teammate who just woke up start work with no questions?",
        },
        {
          mistake: "Dragging board cards to Done by hand, while the PR sits unmerged.",
          why: "Board status and repository truth drift apart, and the board \u2014 the team's map \u2014 becomes fiction.",
          fix: "Let the loop move the cards: merge with the closing keyword present, watch the issue close itself. Manual status only when there is truly no commit to tie it to.",
        },
        {
          mistake: "One issue absorbing a month of work (\u201cImprove the dashboard\u201d).",
          why: "Unbounded issues produce unbounded branches, unreviewable PRs, and a board where nothing ever completes.",
          fix: "Split until each issue is one shippable slice \u2014 small issues, small branches, small PRs, quick reviews. The loop is fastest when its pieces are small.",
        },
      ],
      takeaways: [
        "An issue names the work; the branch builds it; the PR reviews it; a closing keyword finishes it \u2014 one loop, self-maintaining.",
        "Closes / Fixes / Resolves + #number auto-closes the issue when the commit or merge reaches the default branch.",
        "Commit bodies (blank line after the title) are where issue references live; git log --grep makes them searchable forever.",
        "Message discipline compounds: every rule from Part A is what makes --grep, boards and audits actually work in Part B.",
        "Honest boards derive status from repository events \u2014 never assert by hand what a merge can prove.",
        "Small issues, small branches, small PRs: the loop is fastest when its pieces are small.",
      ],
      quiz: [
        {
          id: "b-07-q1",
          prompt: "A commit with \u201cCloses #12\u201d in its body lands on a feature branch (not main). What happens to issue #12?",
          options: [
            { text: "It closes immediately \u2014 the keyword is all that matters", correct: false, feedback: "Closure waits for the default branch; a side branch is still a proposal." },
            { text: "Nothing yet \u2014 it closes automatically only when that work reaches the default branch (typically via PR merge)", correct: true, feedback: "Right: the keyword arms the closure; the merge triggers it. Work is not done until it lands." },
            { text: "It closes with a warning that the commit is on a side branch", correct: false, feedback: "No warning and no closure \u2014 silence until the merge, by design." },
            { text: "It closes the issue and reopens it after the PR review", correct: false, feedback: "No such reopen dance exists; the mechanism is simpler \u2014 close on landing." },
          ],
          explanation: "Auto-close on landing (not on committing) is what keeps boards honest: an issue is Done exactly when the work actually ships.",
        },
        {
          id: "b-07-q2",
          prompt: "Months after issue #12 closed, an auditor asks: \u201cwhat exactly changed for that typo fix?\u201d The one command that answers from the repository is:",
          options: [
            { text: "git status", correct: false, feedback: "Status shows the current zones \u2014 nothing about history." },
            { text: "git log --grep \u201c#12\u201d --oneline", correct: true, feedback: "Exactly \u2014 message discipline from Part A is what makes this query work months later." },
            { text: "git merge --abort", correct: false, feedback: "That exits an in-progress merge; it answers no questions about the past." },
            { text: "git fetch origin", correct: false, feedback: "Fetch talks to remotes about the present; it searches no messages." },
          ],
          explanation: "Every commit that referenced #12 lists in one grep \u2014 the audit trail is only as good as the message discipline that feeds it.",
        },
        {
          id: "b-07-q3",
          prompt: "Which issue title and body give a teammate the fastest start?",
          options: [
            { text: "\u201cDashboard broken\u201d with an empty body", correct: false, feedback: "No symptom, no steps \u2014 the work starts with a questioning session." },
            { text: "\u201cHeader shows Q4 totals when filter = Q1-2026\u201d with steps: set filter, read header; expected: Q1-2026 rows", correct: true, feedback: "Symptom, expectation, reproduction \u2014 the three-part body that lets anyone begin immediately." },
            { text: "\u201cEverything is urgent, fix all of it\u201d", correct: false, feedback: "Unbounded issues produce unbounded branches and unreviewable PRs." },
            { text: "\u201cAsk Maya what she meant\u201d \u2014 a title that outsources the issue's job", correct: false, feedback: "An issue should carry its own context; a title pointing at a person fails the just-woke-up test." },
          ],
          explanation: "The good-issue test: a teammate who just woke up can start work with no questions asked. Title summarizes; body carries symptom, expectation, steps.",
        },
      ],
    },
  ],

  exercises: [
    // ----- beginner (concept-check) -----
    {
      id: "b-b1",
      tier: "beginner",
      title: "Branch vocabulary check",
      prompt: "In two sentences each: (1) What is a branch, physically? (2) What does git switch -c feat/charts do, exactly? (3) What does the * in git branch output mean? (4) What happens to the working directory when you switch branches?",
      hint: "b-01's whole lesson in four answers: label, create-and-switch, current, mirror.",
      solution: `1) A movable pointer to a commit \u2014 no files are copied when one is made.
2) Creates a pointer named feat/charts at the current commit and switches you onto it.
3) The branch you currently stand on \u2014 the one your next commit will move.
4) Git rewrites the folder's files to match the target branch's newest commit:
   same folder, parallel worlds.`,
      concepts: ["branch", "switch", "working directory"],
    },
    {
      id: "b-b2",
      tier: "beginner",
      title: "Fast-forward or merge commit?",
      prompt: "Predict the shape (fast-forward or merge commit) for each situation, with one sentence of justification. (a) main has not moved since you branched. (b) main received two commits while your feature branch was out. (c) Same as (b), but you merge with --no-ff. (d) You merge main INTO your feature branch first, then merge the feature back into main.",
      hint: "The only question: does the target branch's tip already contain all of the source's history? And what does --no-ff do to the answer?",
      solution: `(a) Fast-forward \u2014 main's tip is an ancestor of your branch's tip; the label simply slides.
(b) Merge commit \u2014 both sides moved; a junction with two parents must be built.
(c) Merge commit, forced \u2014 --no-ff builds the junction even where a slide was possible.
(d) Merge commits on both steps \u2014 after the first merge your branch contains main's work but
    main does not contain yours, so the return merge still needs a junction (with main as first parent).`,
      concepts: ["fast-forward", "merge commit", "--no-ff"],
    },
    {
      id: "b-b3",
      tier: "beginner",
      title: "Decode the conflict markers",
      prompt: "A conflicted file contains: `<<<<<<< HEAD` / `timeout: 30` / `=======` / `timeout: 120` / `>>>>>>> feat/slow-queries`. (1) Which value is HEAD's? (2) Which came from the incoming branch? (3) List the exact steps to resolve in favour of 120. (4) What must NEVER appear in the file after your resolution?",
      hint: "Above the divider = yours (HEAD); below = theirs (incoming). Resolution = truth once, markers gone, add, commit.",
      solution: `1) 30 \u2014 HEAD's content sits between <<<<<<< HEAD and =======.
2) 120 \u2014 the incoming branch feat/slow-queries, below the divider.
3) Edit the file to the single line \u201ctimeout: 120\u201d; delete ALL four marker lines;
   git add <file>; git commit -m \u201cResolve timeout conflict in favour of slow-queries\u201d.
4) Any marker line: <<<<<<<, =======, >>>>>>> \u2014 committed markers break programs and stay in history.`,
      concepts: ["conflict markers", "resolution"],
    },
    {
      id: "b-b4",
      tier: "beginner",
      title: "The remote vocabulary",
      prompt: "Define in one sentence each, for a teammate's clone: (1) origin (2) a bare repository (3) git push (4) git pull (5) git fetch. Then answer: after `git fetch`, has anything in your working directory changed?",
      hint: "b-04's picture: origin is the label, bare is how servers store, push sends, pull receives, fetch looks.",
      solution: `1) origin \u2014 the conventional name of the remote this clone was created from.
2) A repository of pure history with no working directory \u2014 exactly what a server stores.
3) push \u2014 send your commits to the remote.
4) pull \u2014 fetch from the remote and merge into your current branch.
5) fetch \u2014 download the remote's state into origin/* refs only.
After git fetch: NO \u2014 your branches and files are untouched; only your repository's
memory of origin (origin/main) moved. That is the entire point of fetch.`,
      concepts: ["origin", "bare", "push", "pull", "fetch"],
    },
    // ----- intermediate (application / case-analysis / debug) -----
    {
      id: "b-i1",
      tier: "intermediate",
      title: "The rejected push",
      prompt: "Debug this story: Joan runs `git push` and gets: `! [rejected]  main -> main (fetch first)` followed by a hint about integrating remote work. (1) What does the rejection mean, precisely? (2) Why is this Git protecting the team? (3) Give the exact two commands Joan should run now. (4) What would `--force` do instead, and why must she not?",
      hint: "The remote has commits Joan lacks. The divergence guard from b-04 is the whole story \u2014 and pull-then-push is the whole cure.",
      solution: `1) The remote's main has commits Joan's copy lacks; a push would abandon them, so Git refuses (the non-fast-forward guard).
2) Without the guard, Joan's push would overwrite teammates' published work \u2014 the guard is why remotes are safe to share.
3) git pull    (fetch + merge the remote work into hers)
   git push     (now her history contains everything; the push fast-forwards the remote)
4) --force would overwrite the remote's main to match hers \u2014 erasing the teammate's
   commits from the shared branch. Never force-push branches others build on.`,
      concepts: ["push rejection", "pull", "force"],
    },
    {
      id: "b-i2",
      tier: "intermediate",
      title: "Branch the right way",
      prompt: "Case analysis. For each piece of work, write the exact branch command (with a conventional name) and say in one sentence why: (a) add a filter bar to a dashboard, (b) repair a crash when the dates column contains nulls, (c) rewrite the setup section of the README, (d) upgrade pandas from 2.0 to 2.2 in the project.",
      hint: "b-05's prefixes are promises about the kind of change: feat/, fix/, docs/, chore/ \u2014 kebab-case descriptions after the slash.",
      solution: `(a) git switch -c feat/dashboard-filter-bar      \u2014 new user-facing capability.
(b) git switch -c fix/crash-on-null-dates        \u2014 repairing broken behavior; names the exact defect.
(c) git switch -c docs/rewrite-setup-section     \u2014 documentation only; reviewers know no code changes.
(d) git switch -c chore/upgrade-pandas-2-2       \u2014 maintenance that changes no project behavior.
Each name passes the test: a teammate in a list of thirty knows what it is for.`,
      concepts: ["branch naming", "type prefixes"],
    },
    {
      id: "b-i3",
      tier: "intermediate",
      title: "Rescue the half-merge",
      prompt: "Debug this state: `git status` prints \u201cYou have unmerged paths\u201d and lists one file as \u201cboth modified\u201d. Your teammate (the branch author) is on holiday; the merge looks gnarlier than you expected. (1) What state is the repository in? (2) Name BOTH exits, with exact commands. (3) Which exit leaves history untouched? (4) When is each exit the right judgment call?",
      hint: "Mid-merge is a distinct state with exactly two doors: finish or abort (b-03's Step 5).",
      solution: `1) Mid-merge with a content conflict: the merge started, both sides modified the same file, Git awaits the human decision.
2) Finish: edit the file to the resolved truth (no markers), git add <file>, git commit.
   Abort:   git merge --abort  \u2014 silently restores the clean pre-merge state.
3) Abort \u2014 no commit is created; refs, files and index return exactly to before.
4) Finish when you can determine the correct content confidently (the markers explain both
   intents). Abort when the decision needs the author or more investigation \u2014 walking
   away cleanly is judgment, not failure; you can re-merge when ready.`,
      concepts: ["merge state", "abort", "resolution"],
    },
    {
      id: "b-i4",
      tier: "intermediate",
      title: "The PR that would not update",
      prompt: "Case analysis: Maya opens PR #41 from branch feat/null-handling. A reviewer requests a change. Maya, panicking, creates a NEW branch feat/null-handling-v2 with the fix, pushes it, and asks why PR #41 still shows the old code. (1) Why did the PR not update? (2) What SHOULD she have done? (3) What happens to the review comments if she force-pushes a rewritten feat/null-handling instead?",
      hint: "A PR tracks a branch reference \u2014 it updates when THAT branch moves. And rewritten history detaches conversations.",
      solution: `1) A pull request tracks one specific branch; a new branch is invisible to it. PR #41 still watches feat/null-handling, unchanged.
2) Switch to the SAME branch (git switch feat/null-handling), commit the fix there
   (message ending \u201cper review\u201d), push that branch \u2014 the PR updates automatically.
3) Force-pushing rewritten history breaks the thread: comments made on old commits detach
   or dangle, and the review trail becomes incoherent. New commits on the same branch
   keep the conversation attached \u2014 that is the professional pattern.`,
      concepts: ["pull request", "review flow", "force-push"],
    },
    {
      id: "b-i5",
      tier: "intermediate",
      title: "Link the work to the issue",
      prompt: "Issue #27 reads: \u201cWeekly report shows last week's totals when run on Monday.\u201d Write (1) the exact branch command you would start from, (2) the commit message for the fix \u2014 title AND body, with the correct closing keyword, (3) one line for the PR description's why-section, (4) the command an auditor runs months later to find every commit tied to #27.",
      hint: "b-05 names the branch; b-07 supplies the body keyword; --grep closes the loop.",
      solution: `1) git switch -c fix/monday-week-window
2) Title: \u201cUse ISO week when report runs on Monday\u201d
   Body (blank line after title): \u201cCloses #27\u201d
3) \u201cFixes #27 \u2014 the report now uses the ISO week window, so Monday runs include the
   current week instead of the previous one.\u201d
4) git log --grep=\u201c#27\u201d --oneline
The loop: issue names the work, the branch builds it, the message links it,
the merge closes it, and --grep finds it forever.`,
      concepts: ["issue linking", "closing keyword", "grep"],
    },
    // ----- advanced (transfer) -----
    {
      id: "b-a1",
      tier: "advanced",
      title: "Design the workflow",
      prompt: "You join a three-person data team. Their current habit: everyone commits directly to main, and last month a broken merge took the dashboard down for a day. Write a five-rule workflow proposal (one sentence each) covering: branching, pull requests, review, the main branch, and issue linking. Name the exact commands or settings for each rule where possible.",
      hint: "You now know every ingredient: type/name branches, PRs with what/why/verify, review states, branch protection on main, closing keywords.",
      solution: `Sample proposal (wording may vary; the mechanisms must not):
1) Branching \u2014 all work happens on type/name branches (git switch -c feat/\u2026, fix/\u2026),
   never committed directly to main.
2) Pull requests \u2014 every branch lands via a PR with a what/why/how-to-verify description.
3) Review \u2014 at least one approval (Approve state) before merging; fixes as new
   \u201cper review\u201d commits on the same branch.
4) Main is protected \u2014 branch protection on GitHub: no direct pushes, merges require
   the approval check; --no-ff merges so features stay visible in history.
5) Issues \u2014 every PR references its issue; \u201cCloses #N\u201d in the commit body or PR
   description so the board stays honest automatically.`,
      concepts: ["team workflow", "branch protection", "review policy"],
    },
    {
      id: "b-a2",
      tier: "advanced",
      title: "The open-source first contribution",
      prompt: "You find a bug in an open-source pandas-adjacent tool: on Windows, a date parser fails for one locale. Write the exact command sequence (in order, seven commands maximum) from \u201cI have never touched this project\u201d to \u201cmy fix is ready for review\u201d, and state what happens socially at the final step. Assume the repo is github.com/bigorg/fastparse and your username is joanm.",
      hint: "The fork flow from b-05: fork first (a click), clone YOUR fork, add upstream, branch, commit, push to your fork, then the PR \u2014 on the site \u2014 against the original.",
      solution: `# 0) On GitHub: click Fork \u2014 creates github.com/joanm/fastparse (your server-side copy)
git clone https://github.com/joanm/fastparse.git     # 1) clone YOUR fork, origin = yours
cd fastparse
git remote add upstream https://github.com/bigorg/fastparse.git   # 2) original as upstream
git fetch upstream && git switch -c fix/windows-locale-dates      # 3) stay current, branch
# 4) edit the parser; add a test reproducing the locale bug
git add -A && git commit -m \u201cHandle Windows locale in date parser

Closes #482\u201d                                       # 5) commit, tied to their issue
git push -u origin fix/windows-locale-dates         # 6) publish to YOUR fork
# 7) On GitHub: open the pull request from joanm/fastparse:fix/windows-locale-dates
#    \u2192 bigorg/fastparse:main \u2014 a maintainer reviews; if accepted, it merges and #482 auto-closes.`,
      concepts: ["fork", "upstream", "open-source flow"],
    },
    {
      id: "b-a3",
      tier: "advanced",
      title: "Forensics on a broken dashboard",
      prompt: "Tuesday 09:00: the sales dashboard shows numbers 4% lower than Friday's run. You own the investigation. History shows a merge commit `Merge pull request #38` landed Monday evening. Write your exact investigation sequence (commands with flags) to answer: (1) what commits arrived in #38, (2) which files they touched, (3) the precise lines that changed in totals.py, (4) how to see Friday's version of that file to compare outputs. Then name the command a teammate runs to reproduce your investigation from the issue number alone.",
      hint: "Everything is b-04/b-06/b-07 vocabulary: ranges against the merge's first parent, --stat, diff between addresses, show <hash>:<file>, and --grep.",
      solution: `1) git log --oneline main ^main~1   (or: git log --oneline <merge>^1..<merge> \u2014 the PR's commits)
2) git show <merge-hash> --stat      (or git log --stat -1 <merge>) \u2014 per-file accounting
3) git diff <merge-hash>^1 <merge-hash> -- totals.py   \u2014 the exact lines the merge brought
4) git show <friday-hash>:totals.py  \u2014 that file exactly as Friday's run executed it
   (compare outputs by checking out or piping both versions into your test harness)
Reproduce from the issue: git log --grep \u201c#38\u201d --oneline \u2014 every commit tied to the PR,
which is why message discipline is not bureaucracy: it is the investigation's index.`,
      concepts: ["log ranges", "show", "diff between commits", "grep forensics"],
    },
  ],

  assessment: [
    {
      id: "b-as-1",
      prompt: "What physically happens when you run git switch -c fix/empty-cells?",
      options: [
        { text: "The project folder is duplicated so the fix is isolated", correct: false, feedback: "No duplication ever happens \u2014 that is the pre-Git world branches replace." },
        { text: "A new branch pointer is created at the current commit and you switch onto it", correct: true, feedback: "One weightless label, born and stood upon \u2014 instant isolation." },
        { text: "The current branch is renamed to fix/empty-cells", correct: false, feedback: "Renaming is git branch -m; -c creates a new line alongside." },
        { text: "A pull request is opened automatically", correct: false, feedback: "PRs are opened later, deliberately \u2014 a branch alone is silent work." },
      ],
      explanation: "switch -c = create pointer + stand on it. Your next commits move the new label, and only it.",
    },
    {
      id: "b-as-2",
      prompt: "When does Git perform a fast-forward merge?",
      options: [
        { text: "When the target branch never diverged \u2014 its tip is an ancestor of the source tip", correct: true, feedback: "Right \u2014 the target label simply slides forward; no new commit is born." },
        { text: "When both branches changed different files", correct: false, feedback: "Divergence is divergence \u2014 different files still means a merge commit." },
        { text: "When you pass --no-edit", correct: false, feedback: "--no-edit only skips the message editor; the shape is decided by the graph." },
        { text: "When the merge would conflict", correct: false, feedback: "A conflict stops the merge entirely \u2014 the opposite of sliding forward." },
      ],
      explanation: "The shape question is graph-shaped: did the target move while the feature was out? No: slide. Yes: junction.",
    },
    {
      id: "b-as-3",
      prompt: "In a conflicted file, the content between <<<<<<< HEAD and ======= is:",
      options: [
        { text: "The incoming branch's version", correct: false, feedback: "The incoming side sits below the divider, labeled by >>>>>>> <branch>." },
        { text: "Your side's version \u2014 the branch you are merging into", correct: true, feedback: "Correct \u2014 HEAD opens the block, so HEAD's content follows." },
        { text: "The common ancestor's version", correct: false, feedback: "The ancestor exists only in Git's internal stages; the file shows two sides, not three." },
        { text: "Git's suggested resolution", correct: false, feedback: "Git suggests nothing \u2014 the decision is the entire point of a conflict." },
      ],
      explanation: "Ours above the divider (HEAD), theirs below (the incoming branch). Resolve = decide the truth, write it once, remove all markers.",
    },
    {
      id: "b-as-4",
      prompt: "The complete resolution sequence for a conflicted file is:",
      options: [
        { text: "git add, then git commit \u2014 Git resolves automatically", correct: false, feedback: "Add-then-commit finishes the merge, but only AFTER the human decision is written into the file." },
        { text: "Edit to the correct content with markers removed, git add, git commit", correct: true, feedback: "Decide, write once, mark resolved, complete. Four moves, no shortcuts." },
        { text: "git merge --abort, fix the branch, merge again", correct: false, feedback: "That is the exit for unreadiness \u2014 not the resolution path." },
        { text: "git restore <file> to reset the conflict", correct: false, feedback: "restore cannot exit the merging state; it would discard desk edits, not resolve." },
      ],
      explanation: "The markers await a decision: write the truth exactly once, stage it (that is what \u201cmark resolution\u201d means), and commit to complete the merge.",
    },
    {
      id: "b-as-5",
      prompt: "What is origin in a clone?",
      options: [
        { text: "The GitHub company's main server", correct: false, feedback: "Nothing so grand \u2014 it is one label in one repository's config." },
        { text: "The conventional name for the remote the clone was created from", correct: true, feedback: "A local alias for a shared address \u2014 the name every push and pull targets by default." },
        { text: "The first commit of the project", correct: false, feedback: "That is the root commit; origin is a remote, not a commit." },
        { text: "Your GitHub username", correct: false, feedback: "Usernames identify authors; origin names a remote." },
      ],
      explanation: "Clone wires in a remote under the conventional name origin \u2014 the shared heart, addressable in three syllables.",
    },
    {
      id: "b-as-6",
      prompt: "Your push is rejected with \u201cfetch first\u201d. The correct response is:",
      options: [
        { text: "git push --force \u2014 the hint is just being cautious", correct: false, feedback: "Force overwrites teammates' published commits; the guard exists to prevent exactly this." },
        { text: "git pull, resolve if needed, then git push", correct: true, feedback: "Receive their work, merge it with yours, then publish \u2014 the push now fast-forwards the remote." },
        { text: "Delete the remote branch and push fresh", correct: false, feedback: "A destructive variant of forcing; never on shared branches." },
        { text: "git clone the repository again and copy your files across", correct: false, feedback: "Ponderous and history-losing; pull already exists for exactly this situation." },
      ],
      explanation: "Rejection = the remote has commits you lack. Pull (receive), then push (publish). The guard protected the team.",
    },
    {
      id: "b-as-7",
      prompt: "The difference between git fetch and git pull is:",
      options: [
        { text: "fetch is for remotes, pull is for branches", correct: false, feedback: "Both talk to the same remotes; the difference is what they do next." },
        { text: "fetch downloads into origin/* only; pull = fetch plus a merge into your current branch", correct: true, feedback: "fetch looks; pull looks AND applies. Preview with fetch, receive with pull." },
        { text: "fetch is faster but less secure", correct: false, feedback: "Security is identical; the difference is scope, not speed or safety." },
        { text: "pull works offline while fetch requires a network", correct: false, feedback: "Both need the network \u2014 both talk to the remote." },
      ],
      explanation: "git status saying \u201cbehind by N, can be fast-forwarded\u201d after a fetch is the preview state: nothing applied until you pull.",
    },
    {
      id: "b-as-8",
      prompt: "Why do open-source contributions go through a fork instead of a plain branch?",
      options: [
        { text: "Forks are required by GitHub for pull requests", correct: false, feedback: "PRs work fine branch-to-branch within one repository \u2014 permission is the issue, not the platform." },
        { text: "You lack push permission to the original; your fork is your own server-side copy you can push to freely", correct: true, feedback: "The fork routes around the permission wall while the project keeps control of what it merges." },
        { text: "Branches cannot be shared without a fork", correct: false, feedback: "Pushing a branch shares it \u2014 when you may push at all." },
        { text: "Forks copy issues and boards along with the code", correct: false, feedback: "Forks copy the repository; issues and boards stay with the original project." },
      ],
      explanation: "Fork = your copy on the server (push here), upstream = the original (fetch here), PR = the bridge asking them to take your work.",
    },
    {
      id: "b-as-9",
      prompt: "A reviewer requests a change on your open pull request. What do you do?",
      options: [
        { text: "Close the PR and open a new one with the fix included", correct: false, feedback: "Fragmenting the review loses the conversation; the PR tracks a living branch." },
        { text: "Commit the fix to the same branch and push it \u2014 the PR updates automatically", correct: true, feedback: "New commits, message ending \u201cper review\u201d, push the same branch. The thread stays coherent." },
        { text: "Amend the original commits and force-push the branch", correct: false, feedback: "Rewriting pushed history detaches the review comments \u2014 and breaks the Part A rule on shared history." },
        { text: "Push the fix directly to main", correct: false, feedback: "Bypassing the review defeats its purpose \u2014 and protected branches will refuse you anyway." },
      ],
      explanation: "A PR is a living reference: the branch grows, the PR grows with it. \u201cPer review\u201d commits are history recording the conversation.",
    },
    {
      id: "b-as-10",
      prompt: "A commit containing \u201cCloses #12\u201d merges into main via a pull request. What happens to issue #12?",
      options: [
        { text: "Nothing \u2014 keywords only work in pull request titles", correct: false, feedback: "The keywords work in commit messages AND PR descriptions \u2014 in either, on landing." },
        { text: "It closes automatically when the merge reaches the default branch", correct: true, feedback: "The keyword arms the closure; the merge triggers it. The board stays honest without human card-dragging." },
        { text: "A maintainer must close it manually, always", correct: false, feedback: "Manual closing is the fallback for issueless work \u2014 the keyword automates the normal path." },
        { text: "It closes immediately when the commit is created on the side branch", correct: false, feedback: "Side branches are proposals; closure waits for landing on the default branch." },
      ],
      explanation: "Auto-close on landing is the hinge between the code and the board: an issue is Done exactly when the work ships.",
    },
    {
      id: "b-as-11",
      prompt: "Which command lists every commit whose message mentions issue #12?",
      options: [
        { text: "git log --grep=\u201c#12\u201d --oneline", correct: true, feedback: "The message-discipline dividend: history searchable by why, not just what." },
        { text: "git status #12", correct: false, feedback: "Status shows zones of the current moment; it takes no issue numbers." },
        { text: "git show #12", correct: false, feedback: "#12 is a platform issue number, not a commit hash \u2014 show cannot address it." },
        { text: "git merge --grep #12", correct: false, feedback: "merge performs merges; it searches nothing." },
      ],
      explanation: "--grep filters the commit walk by message content \u2014 the query that makes a-03's message conventions worth obeying.",
    },
    {
      id: "b-as-12",
      prompt: "The complete team workflow loop, in order, is:",
      options: [
        { text: "commit \u2192 push \u2192 issue \u2192 review \u2192 branch", correct: false, feedback: "Issues name work before it exists; branches carry the building; order matters." },
        { text: "issue \u2192 branch \u2192 commits \u2192 push \u2192 pull request \u2192 review \u2192 merge \u2192 auto-close", correct: true, feedback: "The full wheel of this course: name it, branch it, build it, propose it, review it, land it, close it." },
        { text: "branch \u2192 merge \u2192 review \u2192 issue \u2192 push", correct: false, feedback: "Review precedes merge (the gate is the point), and issues start the loop." },
        { text: "pull \u2192 push \u2192 pull \u2192 push until someone approves", correct: false, feedback: "A rhythm, not a workflow \u2014 the loop's spine is issue \u2192 branch \u2192 PR \u2192 review \u2192 merge." },
      ],
      explanation: "Issue names the work, the branch isolates it, commits explain it, the PR proposes it, review judges it, the merge lands it, and the issue closes itself. This course, in one sentence.",
    },
  ],

  project: {
    title: "Your Learning Journal Repository",
    brief: "The course's capstone project: a public GitHub repository that documents your Academy journey \u2014 the project the registry promises, delivered exactly as specified. You build a repository with a profile README introducing you to the data world, notes organized by subject in folders, and a history that proves you work like a professional: at least ten meaningful commits on feature branches, pull requests that merge them, and at least one merge conflict resolved and documented. The result is simultaneously a study archive, a public portfolio piece, and living proof \u2014 visible to any future employer \u2014 that you can run the full professional loop of this course unassisted.",
    requirements: [
      "A public GitHub repository with a clear profile README: who you are, what you are studying, and how the repository is organized",
      "Notes organized by subject in folders (one folder per subject you have studied \u2014 even one folder with real notes qualifies to start)",
      "At least ten meaningful commits across the repository's life \u2014 each imperative, specific, one idea",
      "Work delivered through feature branches following the type/name convention (at least three: e.g. docs/profile-readme, notes/python-basics, notes/git-course)",
      "At least two pull requests opened from those branches and merged into main (self-review is acceptable for a solo journal; the PR habit is the deliverable)",
      "At least one genuine merge conflict created deliberately (two branches editing the same lines), resolved, and documented \u2014 a short CONFLICTS.md or a section in the README explaining what conflicted and how you resolved it",
      "Commit messages that reference issues where issues make sense (e.g. an issue \u201cWrite profile README\u201d closed by the PR that delivers it)",
    ],
    steps: [
      "Create the repository on GitHub (public, with an initial README) and clone it to your machine \u2014 you now have origin wired in.",
      "Create an issue titled \u201cWrite profile README\u201d, then a branch docs/profile-readme; rewrite the README to introduce yourself and the journal's structure; commit, push, open a pull request, and merge it. Watch the issue close if you wrote \u201cCloses #1\u201d in the PR description.",
      "Create an issue for your first subject's notes; branch notes/<subject>; add a folder named for the subject with a notes file that genuinely summarizes what you learned; commit in two or more meaningful steps (e.g. \u201cAdd outline\u201d, \u201cFill in examples\u201d) \u2014 ten total commits build quickly this way.",
      "Open and merge a pull request for the notes branch, with a description following what / why / how to verify.",
      "Manufacture the required conflict deliberately: from main, branch conflict-practice/a and edit the first lines of your README (say, the introduction); switch back to main, branch conflict-practice/b... actually simpler: edit the same README lines directly on a second branch after committing on the first \u2014 then merge one and merge the other to meet the markers.",
      "Resolve the conflict calmly \u2014 the b-03 protocol: read both sides, decide the truth, write it once, remove every marker, add, commit with a message recording the decision.",
      "Document the conflict in CONFLICTS.md: what file and lines conflicted, what each side intended, what you chose and why. This is the audit habit made personal.",
      "Repeat the issue \u2192 branch \u2192 commits \u2192 PR \u2192 merge loop for each additional subject folder until you have at least ten commits, three feature branches, and two merged pull requests.",
      "Finish by reading your repository as a stranger would: git log --oneline --graph on the main page (Insights \u2192 Network on GitHub shows the same graph). The history must read as a deliberate narrative.",
      "Add the repository's URL to your CV or profile \u2014 this is a real portfolio artifact now, and it improves with every subject you study.",
    ],
    starter: `# Terminal — the skeleton of the loop, repeated once per piece of work

git pull                                    # receive before you build
git switch -c docs/profile-readme           # type/name branch
# \u2026 edit files \u2026
git status                                  # always know your zones
git add README.md
git commit -m "Write profile README"        # imperative, specific, one idea
git push -u origin docs/profile-readme      # publish the branch
# \u2192 on GitHub: open the pull request (what / why / how to verify)
# \u2192 review, then merge \u2014 and the issue closes itself if you linked it

# For the required conflict practice:
# two branches editing the same lines, merge one, merge the other,
# resolve with the b-03 protocol, document in CONFLICTS.md`,
    concepts: ["GitHub", "branching", "pull requests", "merge conflicts", "issues", "commit discipline"],
    extension:
      "Level up: add a GitHub Pages site that renders your notes as a small website (Settings \u2192 Pages), or pin the repository on your GitHub profile so it is the first thing a recruiter sees. Both are pure GitHub features \u2014 no new Git commands \u2014 and both make the portfolio real.",
  },
};
