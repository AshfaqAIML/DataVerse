"use client";

/**
 * Matplotlib course progress — persisted to localStorage, separate from the
 * other course stores.
 *
 * Tracks: lessons completed, quiz answers, exercise checks (passed),
 * assessment scores, and project completion. Nothing leaves the browser.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface MplQuizAnswer {
  /** option index chosen, 0-based */
  chosen: number;
  correct: boolean;
}

export interface MplAssessmentState {
  answers: Record<string, MplQuizAnswer>;
  score: number;
  total: number;
  completedAt: string;
}

interface MplProgressState {
  lessonsDone: Record<string, true>;
  quizAnswers: Record<string, MplQuizAnswer>;
  exercisesPassed: Record<string, true>;
  assessments: Record<string, MplAssessmentState>;
  projectsDone: Record<string, true>;

  markLesson: (slug: string, done: boolean) => void;
  recordQuizAnswer: (questionId: string, answer: MplQuizAnswer) => void;
  markExercisePassed: (exerciseId: string) => void;
  recordAssessment: (partLetter: string, state: MplAssessmentState) => void;
  markProject: (partLetter: string, done: boolean) => void;
  resetAll: () => void;
}

export const useMplProgress = create<MplProgressState>()(
  persist(
    (set) => ({
      lessonsDone: {},
      quizAnswers: {},
      exercisesPassed: {},
      assessments: {},
      projectsDone: {},

      markLesson: (slug, done) =>
        set((s) => {
          const lessonsDone = { ...s.lessonsDone };
          if (done) lessonsDone[slug] = true;
          else delete lessonsDone[slug];
          return { lessonsDone };
        }),

      recordQuizAnswer: (questionId, answer) =>
        set((s) => ({ quizAnswers: { ...s.quizAnswers, [questionId]: answer } })),

      markExercisePassed: (exerciseId) =>
        set((s) => ({ exercisesPassed: { ...s.exercisesPassed, [exerciseId]: true } })),

      recordAssessment: (partLetter, state) =>
        set((s) => ({ assessments: { ...s.assessments, [partLetter]: state } })),

      markProject: (partLetter, done) =>
        set((s) => {
          const projectsDone = { ...s.projectsDone };
          if (done) projectsDone[partLetter] = true;
          else delete projectsDone[partLetter];
          return { projectsDone };
        }),

      resetAll: () =>
        set({ lessonsDone: {}, quizAnswers: {}, exercisesPassed: {}, assessments: {}, projectsDone: {} }),
    }),
    { name: "dataverse-mpl-course-progress-v1" },
  ),
);
