/**
 * PART A — Search & Problem Solving (registry subject J1).
 *
 * The interactive course covers the subject's three modules through its
 * three starred lessons (a-01, a-07, a-12); the full registry syllabus —
 * all twelve lessons with their module and chapter placement — is the
 * subject's public syllabus on the subject page.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import { LESSON_A_01 } from "./lesson-a-01";
import { LESSON_A_07 } from "./lesson-a-07";
import { LESSON_A_12 } from "./lesson-a-12";
import { PART_A_ASSESSMENT, PART_A_EXERCISES, PART_A_PROJECT } from "./batteries";

export const PART_A: ClassicalPart = {
  letter: "A",
  subjectSlug: "search-problem-solving",
  title: "Search & Problem Solving",
  tagline: "State spaces, heuristic search and local search — the foundation every later subject stands on",
  description:
    "The subject that teaches the platform's oldest idea: a problem is a state space, and solving is searching it. Three lessons carry the arc — formulate problems as the five-tuple, then let A* buy optimality with knowledge, then step back and choose among all nine algorithms with the costs honestly on the table. Every number in every program is real, run and verified.",
  modules: [
    {
      title: "State Spaces and Problem Formulation",
      summary: "Before any algorithm: what a state is, what an operator does, and what counts as a solution.",
      chapters: [
        {
          title: "Problems as State Spaces",
          focus: "The five-part formalization every search algorithm assumes",
          lessons: [LESSON_A_01],
        },
      ],
    },
    {
      title: "Heuristic Search",
      summary: "Knowledge compressed into a number: heuristic functions and the algorithms that trust them.",
      chapters: [
        {
          title: "A* and Its Guarantees",
          focus: "Cost-so-far plus estimate-to-go: the algorithm route planners still run",
          lessons: [LESSON_A_07],
        },
      ],
    },
    {
      title: "Local Search and Landscapes",
      summary: "Problems where the path does not matter: search the state itself, not the route to it.",
      chapters: [
        {
          title: "Comparing Search Families",
          focus: "Choosing a method and defending the choice",
          lessons: [LESSON_A_12],
        },
      ],
    },
  ],
  exercises: PART_A_EXERCISES,
  assessment: PART_A_ASSESSMENT,
  project: PART_A_PROJECT,
};
