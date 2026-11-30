"use client";

/**
 * Git & GitHub course route family — code-split from the page (#/git only
 * loads when the learner opens the Git course).
 */
import { GIT_COURSE } from "@/content/git";
import { GitHomeView } from "@/components/git/home";
import { GitPartView } from "@/components/git/part";
import { GitLessonView } from "@/components/git/lesson";
import { GitExamView } from "@/components/git/exam";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type GitRoute = Extract<Route, { view: "git-home" | "git-part" | "git-lesson" | "git-exam" }>;

export default function GitRouter({ route, navigate }: { route: GitRoute; navigate: NavigateFn }) {
  const part = route.view === "git-part" ? GIT_COURSE.parts.find((p) => p.letter === route.letter) : undefined;

  return (
    <>
      {route.view === "git-home" && <GitHomeView course={GIT_COURSE} navigate={navigate} />}
      {route.view === "git-part" &&
        (part ? (
          <GitPartView course={GIT_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Module ${route.letter} not found`}
            back="Back to the Git & GitHub course home"
            hash="#/git"
            tone="text-hue-git"
          />
        ))}
      {route.view === "git-lesson" && <GitLessonView course={GIT_COURSE} slug={route.slug} navigate={navigate} />}
      {route.view === "git-exam" && <GitExamView course={GIT_COURSE} navigate={navigate} />}
    </>
  );
}
