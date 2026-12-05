/**
 * DataVerse Academy — idempotent production bootstrap.
 *
 *   bun prisma/bootstrap-prod.ts
 *
 * Runs on every Vercel build (after `prisma migrate deploy`):
 *  - Database already provisioned (roles exist)  -> no-op, 3 count queries.
 *  - Virgin database (roles = 0, subjects = 0)   -> full seed (roles,
 *    permissions, demo users, curriculum) so the very first deployment
 *    ships a usable academy instead of 500s on every DB route.
 *
 * The seed wipes and rebuilds CONTENT tables, so it must only ever run on
 * a virgin database — the role/subject counts above are the guard. Learner
 * accounts created after the first bootstrap are never touched.
 */
import { execSync } from "node:child_process";
import { db } from "../src/lib/db";

async function main() {
  const [roles, subjects] = await Promise.all([db.role.count(), db.subject.count()]);

  if (roles > 0 || subjects > 0) {
    console.log(
      `[bootstrap] skipped — database already provisioned (roles=${roles}, subjects=${subjects})`
    );
    return;
  }

  console.log("[bootstrap] virgin database detected — running full seed (roles + curriculum + demo users)");
  execSync("bun prisma/seed.ts", { stdio: "inherit", cwd: process.cwd() });
  console.log("[bootstrap] seed complete");
}

main()
  .catch((err) => {
    console.error("Bootstrap failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
