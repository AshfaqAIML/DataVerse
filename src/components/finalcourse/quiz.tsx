"use client";

/**
 * Quiz, assessment and final-exam UI for every course built on the
 * final-course engine (Jupyter Notebook, Programming Fundamentals, …).
 *
 * - FinalQuizCard: knowledge-check questions at the end of every lesson,
 *   each option with immediate per-option feedback.
 * - FinalAssessmentPanel: the module checkpoints (12 questions, 80% to
 *   pass) with final score and per-question review.
 * - FinalExamPanel: the end-of-subject final exam — recorded once,
 *   retakeable.
 *
 * All state flows through the course's own progress store (design.useProgress).
 */
import { useMemo, useState } from "react";
import { Award, CheckCircle2, RotateCcw, Timer, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/lib/focus-trap";
import type { QuizQuestion } from "@/lib/course/types";
import type { AssessmentState } from "@/lib/finalcourse/progress";
import type { CourseDesign } from "./design";
import { InlineText } from "@/components/course/blocks";

/**
 * The subset of a course's progress store the final-exam panel needs.
 * Any zustand store exposing `finalExam` + `recordFinalExam` satisfies
 * it structurally — this is what lets courses with their own component
 * sets (the Python and SQL courses) reuse the exam panel unchanged.
 */
export type FinalExamStoreHook = {
  (): { finalExam: AssessmentState | null; recordFinalExam: (s: AssessmentState) => void };
  <S>(selector: (s: { finalExam: AssessmentState | null; recordFinalExam: (s: AssessmentState) => void }) => S): S;
};

/** The design slice FinalExamPanel reads: just the store hook. */
export interface ExamPanelDesign {
  useProgress: FinalExamStoreHook;
}

export function FinalQuizCard({
  questions,
  storagePrefix,
  design,
}: {
  questions: QuizQuestion[];
  storagePrefix: string;
  design: CourseDesign;
}) {
  const recordAnswer = design.useProgress((s) => s.recordQuizAnswer);
  const saved = design.useProgress((s) => s.quizAnswers);
  const [chosen, setChosen] = useState<Record<string, number>>(() => {
    const out: Record<string, number> = {};
    for (const q of questions) {
      const a = saved[`${storagePrefix}:${q.id}`];
      if (a) out[q.id] = a.chosen;
    }
    return out;
  });

  const answeredCount = questions.filter((q) => chosen[q.id] !== undefined).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {answeredCount}/{questions.length} answered
        </p>
      </div>
      {questions.map((q, qi) => {
        const pick = chosen[q.id];
        const answered = pick !== undefined;
        return (
          <div key={q.id} className="rounded-xl border bg-card p-4 sm:p-5">
            <p className="mb-4 text-[15px] font-semibold leading-relaxed text-foreground">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-xs font-bold text-success-text">
                {qi + 1}
              </span>
              <InlineText text={q.prompt} />
            </p>
            <div className="space-y-2" role="group" aria-label={`Answer options for question ${qi + 1}`}>
              {q.options.map((opt, oi) => {
                const isChosen = pick === oi;
                const isCorrect = opt.correct;
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={answered}
                    aria-pressed={answered ? undefined : isChosen}
                    aria-disabled={answered || undefined}
                    onClick={() => {
                      setChosen((c) => ({ ...c, [q.id]: oi }));
                      recordAnswer(`${storagePrefix}:${q.id}`, { chosen: oi, correct: isCorrect });
                    }}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-sm leading-relaxed transition-colors",
                      !answered && "hover:border-success-text hover:bg-muted/40",
                      answered && isCorrect && "border-success-text bg-success-bg",
                      answered && isChosen && !isCorrect && "border-danger-border bg-danger-bg",
                      answered && !isChosen && !isCorrect && "border-border opacity-60",
                      !answered && "border-border bg-background"
                    )}
                  >
                    {answered && isCorrect && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success-text" />}
                    {answered && !isCorrect && isChosen && <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger-text" />}
                    <span className="text-foreground/90">{opt.text}</span>
                  </button>
                );
              })}
            </div>
            {answered && (
              <div role="status" className="mt-3 space-y-2 border-t pt-3">
                <p className="text-sm leading-relaxed text-foreground/90">
                  <span className="font-semibold">{q.options[pick].correct ? "Correct. " : "Not quite. "}</span>
                  {q.options[pick].feedback}
                </p>
                <p className="rounded-lg bg-muted/50 px-3.5 py-2.5 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-semibold text-foreground">Takeaway: </span>
                  <InlineText text={q.explanation} />
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Shared submit/review renderer for assessments and the final exam. */
function ScoredReview({
  score,
  total,
  passThreshold,
  passLabel,
  onRetake,
  questions,
  answers,
  heading,
}: {
  score: number;
  total: number;
  passThreshold: number;
  passLabel: string;
  onRetake: () => void;
  questions: QuizQuestion[];
  answers: Record<string, number>;
  heading: string;
}) {
  const passed = score >= passThreshold;
  return (
    <div className="space-y-6">
      <div
        role="status"
        aria-label={heading}
        className={cn(
          "rounded-xl border p-6 text-center",
          passed ? "border-success-border bg-success-bg" : "border-warning-border bg-warning-bg"
        )}
      >
        <Award className={cn("mx-auto mb-3 h-10 w-10", passed ? "text-success-text" : "text-warning-text")} />
        <p className="text-3xl font-bold text-foreground">
          {score}/{total}
        </p>
        <p className={cn("mt-1 text-sm font-semibold", passed ? "text-success-text" : "text-warning-text")}>
          {passed ? `Passed — ${passLabel}.` : `Not yet passed — the goal is ${passLabel}.`}
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          {passed
            ? "Every question below shows its explanation — the review is part of the learning, so read the ones you missed too."
            : "Review the questions below (each shows its explanation), revisit the lessons they point to, then retake."}
        </p>
        <button
          type="button"
          onClick={onRetake}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted/50"
        >
          <RotateCcw className="h-4 w-4" />
          Retake
        </button>
      </div>
      {questions.map((q, qi) => {
        const pick = answers[q.id];
        const correct = pick !== undefined && q.options[pick].correct;
        return (
          <div key={q.id} className="rounded-xl border bg-card p-4 sm:p-5">
            <div className="mb-3 flex items-start gap-2.5">
              {correct ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-text" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger-text" />
              )}
              <p className="text-[15px] font-semibold leading-relaxed text-foreground">
                {qi + 1}. <InlineText text={q.prompt} />
              </p>
            </div>
            <div className="ml-7.5 space-y-1.5 text-sm">
              <p className="text-foreground/90">
                <span className="text-muted-foreground">Your answer: </span>
                {pick !== undefined ? q.options[pick].text : "(no answer)"}
                {!correct && (
                  <>
                    <br />
                    <span className="text-muted-foreground">Correct answer: </span>
                    {q.options.find((o) => o.correct)?.text}
                  </>
                )}
              </p>
              <p className="text-muted-foreground">
                <InlineText text={q.explanation} />
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FinalAssessmentPanel({
  partLetter,
  questions,
  design,
}: {
  partLetter: string;
  questions: QuizQuestion[];
  design: CourseDesign;
}) {
  const recordAssessment = design.useProgress((s) => s.recordAssessment);
  const saved = design.useProgress((s) => s.assessments[partLetter]);
  const [answers, setAnswers] = useState<Record<string, number>>(() =>
    saved?.answers ? Object.fromEntries(Object.entries(saved.answers).map(([k, v]) => [k, v.chosen])) : {}
  );
  const [submitted, setSubmitted] = useState<boolean>(() => !!saved);

  const passThreshold = Math.ceil(questions.length * 0.8);
  const score = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined && q.options[answers[q.id]].correct).length,
    [answers, questions]
  );
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const submit = () => {
    setSubmitted(true);
    const state: AssessmentState = {
      answers: Object.fromEntries(
        questions.filter((q) => answers[q.id] !== undefined).map((q) => [
          q.id,
          { chosen: answers[q.id], correct: q.options[answers[q.id]].correct },
        ])
      ),
      score,
      total: questions.length,
      completedAt: new Date().toISOString(),
    };
    recordAssessment(partLetter, state);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  if (submitted) {
    return (
      <ScoredReview
        heading="Module checkpoint result"
        score={score}
        total={questions.length}
        passThreshold={passThreshold}
        passLabel="80% or better"
        onRetake={() => {
          setAnswers({});
          setSubmitted(false);
        }}
        questions={questions}
        answers={answers}
      />
    );
  }

  return (
    <div className="space-y-6">
      <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
        The Module {partLetter} checkpoint: answer all {questions.length} questions, then submit. You pass at{" "}
        {passThreshold}/{questions.length} (80%). Every answer gets an explanation — the review is part of the learning.
      </p>
      {questions.map((q, qi) => (
        <div key={q.id} className="rounded-xl border bg-card p-4 sm:p-5">
          <p className="mb-4 text-[15px] font-semibold leading-relaxed text-foreground">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-xs font-bold text-success-text">
              {qi + 1}
            </span>
            <InlineText text={q.prompt} />
          </p>
          <div className="space-y-2" role="group" aria-label={`Answer options for question ${qi + 1}`}>
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                aria-pressed={answers[q.id] === oi}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-sm leading-relaxed transition-colors",
                  answers[q.id] === oi
                    ? "border-success-text bg-success-bg font-medium"
                    : "border-border bg-background hover:border-success-border hover:bg-muted/40"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 rounded-full border-2",
                    answers[q.id] === oi ? "border-success-text bg-success-text" : "border-muted-foreground/40"
                  )}
                />
                <span className="text-foreground/90">{opt.text}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={!allAnswered}
        onClick={submit}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white transition-colors",
          allAnswered ? "bg-success-text hover:bg-success-text" : "cursor-not-allowed bg-muted text-muted-foreground"
        )}
      >
        <CheckCircle2 className="h-4 w-4" />
        Submit checkpoint ({Object.keys(answers).length}/{questions.length} answered)
      </button>
    </div>
  );
}

export function FinalExamPanel({
  title,
  minutes,
  questions,
  passMark,
  design,
}: {
  title: string;
  minutes: number;
  questions: QuizQuestion[];
  passMark: number;
  design: ExamPanelDesign;
}) {
  const recordFinalExam = design.useProgress((s) => s.recordFinalExam);
  const saved = design.useProgress((s) => s.finalExam);
  const [answers, setAnswers] = useState<Record<string, number>>(() =>
    saved?.answers ? Object.fromEntries(Object.entries(saved.answers).map(([k, v]) => [k, v.chosen])) : {}
  );
  const [submitted, setSubmitted] = useState<boolean>(() => !!saved);

  const passThreshold = Math.ceil((questions.length * passMark) / 100);
  const score = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined && q.options[answers[q.id]].correct).length,
    [answers, questions]
  );
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const submit = () => {
    setSubmitted(true);
    const state: AssessmentState = {
      answers: Object.fromEntries(
        questions.filter((q) => answers[q.id] !== undefined).map((q) => [
          q.id,
          { chosen: answers[q.id], correct: q.options[answers[q.id]].correct },
        ])
      ),
      score,
      total: questions.length,
      completedAt: new Date().toISOString(),
    };
    recordFinalExam(state);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  if (submitted) {
    return (
      <ScoredReview
        heading="Final exam result"
        score={score}
        total={questions.length}
        passThreshold={passThreshold}
        passLabel={`${passMark}% or better`}
        onRetake={() => {
          setAnswers({});
          setSubmitted(false);
        }}
        questions={questions}
        answers={answers}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-success-border bg-success-bg/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The end-of-subject assessment: everything from every module, in one sitting.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground">
            <Timer className="h-3.5 w-3.5 text-success-text" />
            {minutes} minutes · {questions.length} questions · pass {passMark}%
          </span>
        </div>
      </div>
      <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
        Answer all {questions.length} questions, then submit. You pass at {passThreshold}/{questions.length} ({passMark}%).
        Every answer gets an explanation on review — the paper teaches as it tests.
      </p>
      {questions.map((q, qi) => (
        <div key={q.id} className="rounded-xl border bg-card p-4 sm:p-5">
          <p className="mb-4 text-[15px] font-semibold leading-relaxed text-foreground">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-xs font-bold text-success-text">
              {qi + 1}
            </span>
            <InlineText text={q.prompt} />
          </p>
          <div className="space-y-2" role="group" aria-label={`Answer options for question ${qi + 1}`}>
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                aria-pressed={answers[q.id] === oi}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-sm leading-relaxed transition-colors",
                  answers[q.id] === oi
                    ? "border-success-text bg-success-bg font-medium"
                    : "border-border bg-background hover:border-success-border hover:bg-muted/40"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 rounded-full border-2",
                    answers[q.id] === oi ? "border-success-text bg-success-text" : "border-muted-foreground/40"
                  )}
                />
                <span className="text-foreground/90">{opt.text}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        disabled={!allAnswered}
        onClick={submit}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white transition-colors",
          allAnswered ? "bg-success-text hover:bg-success-text" : "cursor-not-allowed bg-muted text-muted-foreground"
        )}
      >
        <CheckCircle2 className="h-4 w-4" />
        Submit final exam ({Object.keys(answers).length}/{questions.length} answered)
      </button>
    </div>
  );
}
