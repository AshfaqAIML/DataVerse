/**
 * Git & GitHub End-of-Subject Assessment — the final exam promised by the
 * registry (30 minutes, 20 questions, pass mark 80%).
 *
 * Scope: every lesson of the course, weighted roughly by the registry's
 * module balance — Part A (lessons a-01…a-06) and Part B (b-01…b-07) each
 * carry about half the paper, with the questions rising from recall
 * (definitions, outputs) through application (which command, which zone)
 * to transfer (scenarios, forensics, team policy).
 *
 * Question ids: fx-1 … fx-20.
 */
import type { FinalExam } from "@/lib/gitcourse/types";

export const FINAL_EXAM: FinalExam = {
  title: "Git & GitHub End-of-Subject Assessment",
  minutes: 30,
  passMark: 80,
  questions: [
    // ----- Part A: local version control (fx-1 … fx-10) -----
    {
      id: "fx-1",
      prompt: "Which problem does version control solve that a nightly backup does not?",
      options: [
        { text: "Recovering files after a disk failure", correct: false, feedback: "That is the backup's own job \u2014 neither tool replaces the other." },
        { text: "Keeping a labeled sequence of comparable states, with authorship and reasons for every change", correct: true, feedback: "History, not a single frozen moment \u2014 the core distinction of lesson a-01." },
        { text: "Making files smaller on disk", correct: false, feedback: "Compression is incidental; the purpose is trustworthy history." },
        { text: "Encrypting files at rest", correct: false, feedback: "Security is a separate concern; Git makes no encryption promise." },
      ],
      explanation: "Backups answer \u201cdo we still have it?\u201d; version control answers \u201cwhat changed, when, why, and how do we undo it?\u201d",
    },
    {
      id: "fx-2",
      prompt: "In git status, a file listed under \u201cUntracked files\u201d is:",
      options: [
        { text: "In the working directory, seen by Git, never invited into a snapshot", correct: true, feedback: "Zone: desk only. git add is the invitation." },
        { text: "Excluded by .gitignore", correct: false, feedback: "Ignored files are hidden from status entirely \u2014 untracked files are exactly the ones status shows." },
        { text: "Already recorded in history", correct: false, feedback: "Recorded files are tracked; their edits would appear as modified, not untracked." },
        { text: "Staged and waiting for the next commit", correct: false, feedback: "Staged files appear under \u201cChanges to be committed\u201d." },
      ],
      explanation: "Untracked = on disk, observed, not yet on the packing table. One git add changes everything.",
    },
    {
      id: "fx-3",
      prompt: "You stage a file, edit it again, then commit. The commit contains:",
      options: [
        { text: "The newest edit \u2014 Git always records the latest content", correct: false, feedback: "Git deliberately respects the packing table as packed; the desk is not consulted." },
        { text: "The staged version; the newer edit remains a \u201cnot staged\u201d change", correct: true, feedback: "The classic one-file-two-zones state of a-02 \u2014 and the reason git status before commit is a habit." },
        { text: "Both versions of the file", correct: false, feedback: "A commit is one snapshot; it cannot hold two versions of the same path." },
        { text: "An error \u2014 Git refuses to commit an edited-after-staging file", correct: false, feedback: "It commits silently \u2014 which is exactly why the mistake is so common." },
      ],
      explanation: "Commit freezes the staging area. The desk's newer edit stays visible in status until you add again.",
    },
    {
      id: "fx-4",
      prompt: "Which comparison does git diff --staged perform?",
      options: [
        { text: "Working directory vs staging area", correct: false, feedback: "That is plain git diff \u2014 desk vs table." },
        { text: "Staging area vs the last commit", correct: true, feedback: "Table vs shelf: exactly what the next commit would record." },
        { text: "The last two commits", correct: false, feedback: "That needs two addresses: git diff A B." },
        { text: "Your repository vs the remote", correct: false, feedback: "No remote is involved; this comparison is entirely local." },
      ],
      explanation: "The two diff commands split the machine at the packing table: below it (git diff), above it (git diff --staged).",
    },
    {
      id: "fx-5",
      prompt: "Which commit message follows the course convention?",
      options: [
        { text: "updates", correct: false, feedback: "Says nothing searchable \u2014 fails the \u201cthis commit will\u2026\u201d test." },
        { text: "I changed the query so the totals work now", correct: false, feedback: "Past tense, no imperative, vague scope \u2014 three misses." },
        { text: "Add GROUP BY to revenue query", correct: true, feedback: "Imperative, specific, one idea \u2014 completes \u201cthis commit will add\u2026\u201d." },
        { text: "query fix + readme + rename columns", correct: false, feedback: "A list signals several commits bundled; each idea deserves its own." },
      ],
      explanation: "One line, imperative mood, one idea: the convention that keeps logs readable for the person under pressure \u2014 usually future you.",
    },
    {
      id: "fx-6",
      prompt: "You commit a typo'd message locally (never pushed). The repair command is:",
      options: [
        { text: "git commit --amend -m \u201ccorrect message\u201d", correct: true, feedback: "Rebuilds the newest commit with the fixed label \u2014 safe because it never left your machine." },
        { text: "git revert HEAD", correct: false, feedback: "That cancels the commit's changes with a new commit \u2014 a message typo needs no cancellation." },
        { text: "git restore --staged", correct: false, feedback: "That unstages a file; it cannot touch a commit's message." },
        { text: "git reset --hard HEAD~1", correct: false, feedback: "A wrecking ball for a spelling error \u2014 it would also destroy the commit's content." },
      ],
      explanation: "Amend is the surgical fix for the newest commit \u2014 message or content \u2014 under the never-pushed rule.",
    },
    {
      id: "fx-7",
      prompt: "git restore --staged data.csv and git restore data.csv differ in that:",
      options: [
        { text: "They are synonyms \u2014 staged is optional decoration", correct: false, feedback: "The flag changes the target zone completely \u2014 and the consequences." },
        { text: "The first unstages (nothing lost); the second discards desk-only edits (gone for good)", correct: true, feedback: "Flag = packing table, no flag = the desk itself \u2014 the single convention that organizes the restore family." },
        { text: "The first discards edits; the second unstages them", correct: false, feedback: "Precisely reversed \u2014 and the reversal is dangerous." },
        { text: "The second works on any commit; the first only on HEAD", correct: false, feedback: "Both take their content from the last commit; the difference is which zone they rewrite." },
      ],
      explanation: "restore --staged moves a change table \u2192 desk (lossless). Plain restore rewrites the desk file from the last commit (one-way door \u2014 preview with git diff).",
    },
    {
      id: "fx-8",
      prompt: "A bad commit was pushed to the shared remote an hour ago. The team-safe undo is:",
      options: [
        { text: "git reset --hard HEAD~1, then push --force", correct: false, feedback: "Rewriting shared history endangers everyone's copies; the guard would rightly resist." },
        { text: "git commit --amend with the corrected content", correct: false, feedback: "Amend replaces the commit \u2014 rewriting shared history all the same." },
        { text: "git revert <hash>, then push the revert", correct: true, feedback: "A new commit cancelling the bad one: shared history stays intact, the log stays honest." },
        { text: "git restore <hash>", correct: false, feedback: "restore rewrites working files from the last commit; it cannot cancel a commit at all." },
      ],
      explanation: "Pushed = sealed. Revert is the public-safe undo \u2014 the rule every teammate relies on everyone else knowing.",
    },
    {
      id: "fx-9",
      prompt: "After git reset --soft HEAD~2 (local commits, never pushed), the two commits' combined changes sit:",
      options: [
        { text: "Staged on the packing table, ready to re-commit as one", correct: true, feedback: "Soft rewinds history and keeps the work packed \u2014 the collapse-into-one-commit tool." },
        { text: "Unstaged on the desk", correct: false, feedback: "That is mixed mode's answer." },
        { text: "Deleted, recoverable only from the reflog", correct: false, feedback: "That is hard mode's answer." },
        { text: "On a new automatically-created branch", correct: false, feedback: "No branch is created; the current branch simply stepped back with the work staged." },
      ],
      explanation: "soft keeps staged / mixed keeps unstaged / hard keeps nothing \u2014 three answers to \u201cwho survives the rewind?\u201d",
    },
    {
      id: "fx-10",
      prompt: "Which line belongs in .gitignore for a file named api_keys.env?",
      options: [
        { text: "ignore: api_keys.env", correct: false, feedback: ".gitignore is a plain pattern list \u2014 no verbs, no colons." },
        { text: "api_keys.env", correct: true, feedback: "One pattern per line. And the a-03 caution: already committed? Rotate the key \u2014 history keeps it." },
        { text: "# api_keys.env", correct: false, feedback: "# starts a comment \u2014 this line tells Git nothing at all." },
        { text: "api_keys.env --exclude", correct: false, feedback: "No flags exist in .gitignore; it is the simplest format in the toolchain." },
      ],
      explanation: "Plain patterns, one per line, committed so every teammate inherits the same exclusions.",
    },
    // ----- Part B: branching, remotes, PRs, issues (fx-11 … fx-20) -----
    {
      id: "fx-11",
      prompt: "What physically happens when you run git switch -c feat/charts?",
      options: [
        { text: "The folder is duplicated for isolation", correct: false, feedback: "No duplication \u2014 branches are labels, not copies." },
        { text: "A new branch pointer is created at the current commit, and you switch onto it", correct: true, feedback: "Born and stood upon \u2014 your next commits move the new label only." },
        { text: "main is renamed to feat/charts", correct: false, feedback: "Renaming is git branch -m; the original line stays untouched." },
        { text: "A pull request is opened for feat/charts", correct: false, feedback: "PRs are deliberate, later steps \u2014 a branch alone is silent work." },
      ],
      explanation: "One weightless pointer plus a change of footing: the entire mechanism behind every team workflow.",
    },
    {
      id: "fx-12",
      prompt: "When does Git create a merge commit rather than fast-forwarding?",
      options: [
        { text: "Whenever both branches exist", correct: false, feedback: "Two labels alone decide nothing \u2014 shape is about divergence." },
        { text: "When the target branch has diverged \u2014 both sides have commits the other lacks", correct: true, feedback: "A junction with two parents must be built; nothing can slide over divergence." },
        { text: "When a conflict occurs", correct: false, feedback: "A conflict stops the merge for human judgment; a merge commit is built precisely when there is NO conflict to stop it." },
        { text: "Only when --no-ff is passed", correct: false, feedback: "--no-ff forces the shape where a slide was possible; divergence creates it without any flag." },
      ],
      explanation: "Graph decides: target never moved \u2192 fast-forward; both moved \u2192 merge commit (cleanly, or as a conflict for the human to resolve).",
    },
    {
      id: "fx-13",
      prompt: "In a conflicted file, the lines between ======= and >>>>>>> branch-name hold:",
      options: [
        { text: "Your side's version (HEAD)", correct: false, feedback: "HEAD's content sits ABOVE the divider, right after <<<<<<< HEAD." },
        { text: "The incoming branch's version", correct: true, feedback: "Theirs, below the divider \u2014 labeled by the branch name in the closing marker." },
        { text: "The common ancestor's version", correct: false, feedback: "The ancestor lives in Git's internal stages, not in the file's markers." },
        { text: "Git's recommended compromise", correct: false, feedback: "Git recommends nothing \u2014 the human decision is the entire point." },
      ],
      explanation: "Ours above, theirs below, shared context outside the block. Resolution = the truth once, markers gone, add, commit.",
    },
    {
      id: "fx-14",
      prompt: "Mid-merge with conflicts, you realize the decision needs the branch author (on holiday). The clean exit is:",
      options: [
        { text: "git reset --hard origin/main", correct: false, feedback: "A blunt instrument that discards other work \u2014 and not the designed exit for this state." },
        { text: "git merge --abort", correct: true, feedback: "Purpose-built: markers gone, files restored, repository exactly as before the merge. Re-merge when ready." },
        { text: "Delete the conflicted files", correct: false, feedback: "That destroys work and leaves the merge half-done \u2014 the opposite of an exit." },
        { text: "git commit anyway with markers still in the files", correct: false, feedback: "That commits broken content into history \u2014 the mistake b-03 exists to prevent." },
      ],
      explanation: "Abort is judgment, not failure: walking away cleanly from a merge you cannot yet finish correctly.",
    },
    {
      id: "fx-15",
      prompt: "In a fresh clone, the remote named origin is:",
      options: [
        { text: "The original developer's personal machine", correct: false, feedback: "Remotes are server addresses, not people's laptops." },
        { text: "The conventional label for the remote the clone was created from", correct: true, feedback: "A local alias for a shared address \u2014 what plain push and pull target by default." },
        { text: "The repository's first branch", correct: false, feedback: "That is main; origin is a whole remote, not a line of history." },
        { text: "A GitHub-wide system account", correct: false, feedback: "Nothing so abstract \u2014 one name in one config file." },
      ],
      explanation: "Every clone of the same project gets the same origin by convention \u2014 the shared heart, wired in at birth.",
    },
    {
      id: "fx-16",
      prompt: "git fetch, run alone, changes:",
      options: [
        { text: "Your working directory's files", correct: false, feedback: "Untouched \u2014 fetch never edits your files." },
        { text: "Your local branches (main moves)", correct: false, feedback: "main stays exactly where it was; that is pull's job." },
        { text: "Only your repository's memory of the remote (origin/main)", correct: true, feedback: "The preview: origin/main advances, git status then reports \u201cbehind by N\u201d, nothing applies." },
        { text: "The remote repository itself", correct: false, feedback: "Fetch is read-only toward the remote; only push writes there." },
      ],
      explanation: "fetch = look (download into origin/*), pull = look AND apply (fetch + merge). The cautious professional fetches first.",
    },
    {
      id: "fx-17",
      prompt: "Why can you push to your fork of a project you do not own?",
      options: [
        { text: "Forking grants write access to the original for 30 days", correct: false, feedback: "The original never opens; the fork is a separate repository \u2014 yours." },
        { text: "The fork is a repository under your own account \u2014 ordinary ownership applies to it", correct: true, feedback: "A house of your own built from their blueprint; the PR is how improvements travel back." },
        { text: "Open-source projects let anyone push to main", correct: false, feedback: "The permission wall is the entire reason forks exist." },
        { text: "Because clones are writable", correct: false, feedback: "Cloning grants no push rights at all \u2014 ask anyone whose push was just rejected." },
      ],
      explanation: "fork = your server-side copy (push here); upstream = the original (fetch here); the pull request bridges them \u2014 with the project's maintainers holding the keys.",
    },
    {
      id: "fx-18",
      prompt: "Which branch name follows the type/name convention taught in this course?",
      options: [
        { text: "maya-experiments", correct: false, feedback: "Names who \u2014 the one question nobody asks of a branch." },
        { text: "fix/handle-null-dates-in-parser", correct: true, feedback: "Prefix promises a repair; kebab-case description names the exact defect." },
        { text: "Update_To_New_Format", correct: false, feedback: "Capitals and underscores fight both kebab-case and the type/ prefix." },
        { text: "2026-11-changes", correct: false, feedback: "Names when \u2014 the other question nobody needs answered." },
      ],
      explanation: "type/what-it-does: the branch's name is its first review comment. Who and when are what the log is for.",
    },
    {
      id: "fx-19",
      prompt: "A reviewer requests changes on your pull request. The professional response is:",
      options: [
        { text: "Close it and open a fresh PR containing everything", correct: false, feedback: "Fragmenting the review throws away the conversation \u2014 the PR tracks a living branch." },
        { text: "New commits on the same branch (message noting \u201cper review\u201d), push, re-request review", correct: true, feedback: "The thread stays coherent; history records the conversation; the PR updates itself." },
        { text: "Amend the old commits and force-push the branch", correct: false, feedback: "Rewriting pushed history detaches review comments and breaks the shared-history rule." },
        { text: "Merge your own PR and explain the fix in a later commit", correct: false, feedback: "Review is the gate, not the delay \u2014 merging under review defeats the mechanism." },
      ],
      explanation: "A PR is a living reference: the branch grows, the PR grows. \u201cPer review\u201d commits are institutional memory, not embarrassment.",
    },
    {
      id: "fx-20",
      prompt: "A commit whose body says \u201cCloses #27\u201d merges to main through a pull request. Issue #27 then:",
      options: [
        { text: "Closes automatically \u2014 the keyword armed the closure and the landing triggered it", correct: true, feedback: "The hinge between code and board: an issue is Done exactly when the work ships." },
        { text: "Stays open until a maintainer closes it by hand", correct: false, feedback: "Manual closing is the fallback for work with no commit to tie it to \u2014 the keyword automates the normal path." },
        { text: "Closes only if the keyword was also in the PR title", correct: false, feedback: "Commit messages and PR descriptions both carry the trigger; titles are for humans." },
        { text: "Reopens every time someone pushes to main", correct: false, feedback: "No such mechanism exists; closure is one-way and permanent." },
      ],
      explanation: "Issue \u2192 branch \u2192 commits \u2192 PR \u2192 review \u2192 merge \u2192 auto-close: the loop this course taught, completing itself exactly once.",
    },
  ],
};
