"use client";

/**
 * SQL course route family — code-split from the page (#/sql only loads
 * when the learner opens the SQL & PostgreSQL course).
 */
import { SQL_COURSE } from "@/content/sql";
import { SQL_CASE_STUDIES } from "@/content/sql/case-studies";
import { SQL_FINAL_EXAM } from "@/content/sql/exam";
import { SqlHomeView } from "@/components/sqlcourse/home";
import { SqlPartView } from "@/components/sqlcourse/part";
import { SqlLessonView } from "@/components/sqlcourse/lesson";
import { SqlCaseStudiesHub, SqlCaseView } from "@/components/sqlcourse/case";
import { SqlExamView } from "@/components/sqlcourse/exam";
import { SqlLab } from "@/components/sql-lab/SqlLab";
import { RouteNotFound } from "./shared";
import type { NavigateFn, Route } from "./route-types";

type SqlRoute = Extract<
  Route,
  { view: "sql-home" | "sql-part" | "sql-lesson" | "sql-exam" | "sql-lab" | "sql-cases" | "sql-case" }
>;

export default function SqlRouter({ route, navigate }: { route: SqlRoute; navigate: NavigateFn }) {
  const part = route.view === "sql-part" ? SQL_COURSE.parts.find((p) => p.letter === route.letter) : undefined;
  const sqlCase = route.view === "sql-case" ? SQL_CASE_STUDIES.find((c) => c.id === route.id) : undefined;

  return (
    <>
      {route.view === "sql-home" && (
        <SqlHomeView course={SQL_COURSE} cases={SQL_CASE_STUDIES} exam={SQL_FINAL_EXAM} navigate={navigate} />
      )}
      {route.view === "sql-exam" && <SqlExamView course={SQL_COURSE} exam={SQL_FINAL_EXAM} navigate={navigate} />}
      {route.view === "sql-part" &&
        (part ? (
          <SqlPartView course={SQL_COURSE} part={part} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Part ${route.letter} not found`}
            back="Back to the SQL course home"
            hash="#/sql"
            tone="text-hue-sql"
          />
        ))}
      {route.view === "sql-lesson" && <SqlLessonView course={SQL_COURSE} slug={route.slug} navigate={navigate} />}
      {route.view === "sql-lab" && <SqlLab initialDataset={route.db as "ecommerce" | undefined} />}
      {route.view === "sql-cases" && <SqlCaseStudiesHub cases={SQL_CASE_STUDIES} navigate={navigate} />}
      {route.view === "sql-case" &&
        (sqlCase ? (
          <SqlCaseView study={sqlCase} navigate={navigate} />
        ) : (
          <RouteNotFound
            title={`Case study not found: ${route.id}`}
            back="All case studies"
            hash="#/sql/cases"
            tone="text-hue-sql"
          />
        ))}
    </>
  );
}
