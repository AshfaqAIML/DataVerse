"use client";

/**
 * Python course route family — code-split from the page so the giant
 * course content compiles as its own chunk (#/course is only loaded
 * when the learner actually opens the course).
 */
import { PYTHON_COURSE } from "@/content/python";
import { PYTHON_FINAL_EXAM } from "@/content/python/exam";
import { HomeView } from "@/components/course/home";
import { PartView } from "@/components/course/part";
import { LessonView } from "@/components/course/lesson";
import { PlaygroundView } from "@/components/course/playground-page";
import { PythonExamView } from "@/components/course/exam";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type PyRoute = Extract<Route, { view: "course" | "course-exam" | "part" | "playground" | "lesson" }>;

export default function PythonRouter({ route, navigate }: { route: PyRoute; navigate: NavigateFn }) {
  const part = route.view === "part" ? PYTHON_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "course" && <HomeView course={PYTHON_COURSE} exam={PYTHON_FINAL_EXAM} navigate={navigate} />}
      {route.view === "course-exam" && <PythonExamView course={PYTHON_COURSE} exam={PYTHON_FINAL_EXAM} navigate={navigate} />}
      {route.view === "playground" && <PlaygroundView />}
      {route.view === "part" &&
        (part ? (
          <PartView course={PYTHON_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the course home"
            hash="#/course"
            tone="text-primary"
          />
        ))}
      {route.view === "lesson" && <LessonView course={PYTHON_COURSE} slug={route.slug} navigate={navigate} />}
    </>
  );
}
