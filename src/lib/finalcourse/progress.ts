"use client";

/**
 * Progress store factory for final courses — identical in shape and
 * behavior to the Git & GitHub course store, parameterized by a
 * localStorage key so every course keeps its own progress separate.
 *
 * Tracks: lessons completed, quiz answers, exercise checks (passed),
 * assessment scores (module checkpoints), project completion, and the
 * end-of-subject final exam. Nothing leaves the browser.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface QuizAnswer {
  /** option index chosen, 0-based */
  chosen: number;
  correct: boolean;
}

export interface AssessmentState {
  answers: Record<string, QuizAnswer>;
  score: number;
  total: number;
  completedAt: string;
}

export interface FinalCourseProgressState {
  lessonsDone: Record<string, true>;
  quizAnswers: Record<string, QuizAnswer>;
  exercisesPassed: Record<string, true>;
  assessments: Record<string, AssessmentState>;
  projectsDone: Record<string, true>;
  /** The end-of-subject final exam, recorded under the key "final". */
  finalExam: AssessmentState | null;

  markLesson: (slug: string, done: boolean) => void;
  recordQuizAnswer: (questionId: string, answer: QuizAnswer) => void;
  markExercisePassed: (exerciseId: string) => void;
  recordAssessment: (partLetter: string, state: AssessmentState) => void;
  markProject: (partLetter: string, done: boolean) => void;
  recordFinalExam: (state: AssessmentState) => void;
  resetAll: () => void;
}

export type UseFinalCourseProgress = {
  (): FinalCourseProgressState;
  <S>(selector: (s: FinalCourseProgressState) => S): S;
};

/**
 * Creates one course's persisted progress store.
 * @param storageKey unique localStorage key, e.g. "dataverse-jupyter-course-progress-v1"
 */
export function createFinalCourseProgress(storageKey: string): UseFinalCourseProgress {
  const useStore = create<FinalCourseProgressState>()(
    persist(
      (set) => ({
        lessonsDone: {},
        quizAnswers: {},
        exercisesPassed: {},
        assessments: {},
        projectsDone: {},
        finalExam: null,

        markLesson: (slug, done) =>
          set((s) => {
            const next = { ...s.lessonsDone };
            if (done) next[slug] = true;
            else delete next[slug];
            return { lessonsDone: next };
          }),

        recordQuizAnswer: (questionId, answer) =>
          set((s) => ({
            quizAnswers: { ...s.quizAnswers, [questionId]: answer },
          })),

        markExercisePassed: (exerciseId) =>
          set((s) => ({
            exercisesPassed: { ...s.exercisesPassed, [exerciseId]: true },
          })),

        recordAssessment: (partLetter, state) =>
          set((s) => ({
            assessments: { ...s.assessments, [partLetter]: state },
          })),

        markProject: (partLetter, done) =>
          set((s) => {
            const next = { ...s.projectsDone };
            if (done) next[partLetter] = true;
            else delete next[partLetter];
            return { projectsDone: next };
          }),

        recordFinalExam: (state) => set({ finalExam: state }),

        resetAll: () =>
          set({
            lessonsDone: {},
            quizAnswers: {},
            exercisesPassed: {},
            assessments: {},
            projectsDone: {},
            finalExam: null,
          }),
      }),
      { name: storageKey }
    )
  );
  // The zustand hook is callable with 0 or 1 args; expose it through a
  // single signature that accepts both call styles.
  return useStore as unknown as UseFinalCourseProgress;
}
