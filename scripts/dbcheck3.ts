import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const courses = await db.course.findMany({
    where: { slug: { in: ["python-foundations", "sql-foundations", "data-analysis-pandas", "statistics-essentials"] } },
    select: {
      slug: true,
      modules: {
        orderBy: { orderIndex: "asc" },
        select: {
          title: true,
          chapters: {
            orderBy: { orderIndex: "asc" },
            select: { title: true, lessons: { orderBy: { orderIndex: "asc" }, select: { id: true, title: true } } },
          },
        },
      },
    },
  });
  for (const c of courses) {
    console.log(`\n=== ${c.slug} ===`);
    for (const m of c.modules) {
      console.log(`  [M] ${m.title}`);
      for (const ch of m.chapters) {
        for (const l of ch.lessons) console.log(`      ${l.id.slice(-6)} ${l.title}`);
      }
    }
  }
  console.log("\n=== SAMPLE QUESTION SHAPE ===");
  const q = await db.quizQuestion.findFirst({
    where: { kind: "MCQ" },
    include: { answerOptions: true },
  });
  if (q) {
    console.log("prompt:", q.prompt.slice(0, 80));
    console.log("explanation:", q.explanation?.slice(0, 80));
    for (const o of q.answerOptions) console.log(`  [${o.isCorrect ? "x" : " "}] ${o.text.slice(0, 60)} | fb: ${o.feedback?.slice(0, 40) ?? "—"}`);
  }
}
main().finally(() => db.$disconnect());
