"use client";

/**
 * Final-format course route family — Jupyter Notebook (#/jupyter) and
 * Programming Fundamentals (#/progfund) share the FinalCourse reader.
 * Code-split from the page.
 */
import { JUPYTER_COURSE } from "@/content/jupyter";
import { PROGFUND_COURSE } from "@/content/progfund";
import { JUPYTER_DESIGN } from "@/components/jupyter/design";
import { PROGFUND_DESIGN } from "@/components/progfund/design";
import { FinalHomeView } from "@/components/finalcourse/home";
import { FinalPartView } from "@/components/finalcourse/part";
import { FinalLessonView } from "@/components/finalcourse/lesson";
import { FinalExamView } from "@/components/finalcourse/exam";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type FinalRoute = Extract<
  Route,
  { view: "jupyter-home" | "jupyter-part" | "jupyter-lesson" | "jupyter-exam" | "progfund-home" | "progfund-part" | "progfund-lesson" | "progfund-exam" }
>;

export default function FinalRouter({ route, navigate }: { route: FinalRoute; navigate: NavigateFn }) {
  const jupyterPart = route.view === "jupyter-part" ? JUPYTER_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const progfundPart = route.view === "progfund-part" ? PROGFUND_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  const isJupyter = route.view.startsWith("jupyter");
  const course = isJupyter ? JUPYTER_COURSE : PROGFUND_COURSE;
  const design = isJupyter ? JUPYTER_DESIGN : PROGFUND_DESIGN;

  return (
    <>
      {route.view === "jupyter-home" && <FinalHomeView course={JUPYTER_COURSE} design={JUPYTER_DESIGN} navigate={navigate} />}
      {route.view === "jupyter-part" &&
        (jupyterPart ? (
          <FinalPartView course={JUPYTER_COURSE} part={jupyterPart} design={JUPYTER_DESIGN} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Module ${route.letter} not found`}
            back="Back to the Jupyter Notebook course home"
            hash="#/jupyter"
            tone="text-hue-jupyter"
          />
        ))}
      {route.view === "jupyter-lesson" && (
        <FinalLessonView course={JUPYTER_COURSE} slug={route.slug} design={JUPYTER_DESIGN} navigate={navigate} />
      )}
      {route.view === "jupyter-exam" && <FinalExamView course={JUPYTER_COURSE} design={JUPYTER_DESIGN} navigate={navigate} />}
      {route.view === "progfund-home" && <FinalHomeView course={PROGFUND_COURSE} design={PROGFUND_DESIGN} navigate={navigate} />}
      {route.view === "progfund-part" &&
        (progfundPart ? (
          <FinalPartView course={PROGFUND_COURSE} part={progfundPart} design={PROGFUND_DESIGN} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Module ${route.letter} not found`}
            back="Back to the Programming Fundamentals course home"
            hash="#/progfund"
            tone="text-hue-progfund"
          />
        ))}
      {route.view === "progfund-lesson" && (
        <FinalLessonView course={PROGFUND_COURSE} slug={route.slug} design={PROGFUND_DESIGN} navigate={navigate} />
      )}
      {route.view === "progfund-exam" && <FinalExamView course={PROGFUND_COURSE} design={PROGFUND_DESIGN} navigate={navigate} />}
    </>
  );
}
