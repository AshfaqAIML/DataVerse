/**
 * Test bootstrap — MUST be the first import of every test file.
 * Points Prisma at the isolated test database before any module
 * instantiates the PrismaClient singleton.
 *
 * The test DB is created by `bun run test` (prisma db push) — never
 * touch the dev database. Since Round 31 the provider is PostgreSQL:
 * start the local server with `scripts/dev-pg.sh start` (it creates the
 * dataverse_test database) or point TEST_DATABASE_URL at any Postgres.
 */
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://dataverse@127.0.0.1:5433/dataverse_test";
process.env.LOG_LEVEL = "error";
