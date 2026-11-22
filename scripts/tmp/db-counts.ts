import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const models = ["user","school","subject","course","module","chapter","lesson","lessonSection","quiz","question","exercise","codeExample","project","enrollment","lessonProgress","assessment","assessmentAttempt","note","bookmark","flashcard","projectSubmission","certificate","achievement"];
  for (const m of models as const) {
    try {
      // @ts-expect-error dynamic model access
      const n = await db[m].count();
      console.log(m.padEnd(20), n);
    } catch (e) {
      console.log(m.padEnd(20), "ERR");
    }
  }
}
main().catch(console.error).finally(() => db.$disconnect());
