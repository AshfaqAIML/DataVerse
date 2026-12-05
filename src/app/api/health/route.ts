import { withApi } from "@/lib/api/handler";
import { ok } from "@/lib/api/errors";
import { db } from "@/lib/db";
import { logger } from "@/lib/logger";

/**
 * GET /api/health — liveness + database connectivity probe.
 *
 * Returns a sanitized Prisma failure classification (error name, Prisma
 * error code, keyword kind) — never the raw message, which can embed the
 * database host. Raw detail goes to the server log only (visible in the
 * Vercel dashboard runtime logs), where credentials are already trusted.
 *
 * Used by uptime checks and by operators diagnosing "every DB route 500s"
 * incidents: the `kind` field separates connection problems (dead host,
 * bad URL scheme, missing env) from schema problems (missing table /
 * column — migrations not applied).
 */

const KIND_MATCHERS: [string, string][] = [
  ["environment variable not found", "missing_env"],
  ["error validating datasource", "invalid_datasource_url"],
  ["the url must start with the protocol", "unsupported_url_protocol"],
  ["url scheme", "unsupported_url_scheme"],
  ["must use the prisma://", "accelerate_only_url"],
  ["reach database server", "server_unreachable"],
  ["timed out", "timeout"],
  ["connections refused", "connection_refused"],
  ["does not exist", "object_missing"],
  ["too many clients", "pool_exhausted"],
  ["self signed", "tls_rejected"],
  ["password authentication", "auth_rejected"],
];

function classify(message: string): string {
  const m = message.toLowerCase();
  for (const [needle, kind] of KIND_MATCHERS) {
    if (m.includes(needle)) return kind;
  }
  return "unclassified";
}

export const GET = withApi({ rateLimit: "read" }, async (ctx) => {
  const started = Date.now();
  let dbOk = false;
  let dbError: { name: string; code: string | null; kind: string } | null = null;

  try {
    await db.$queryRaw`SELECT 1`;
    dbOk = true;
  } catch (err) {
    const e = err as { name?: string; code?: string; message?: string };
    const kind = classify(e.message ?? "");
    dbError = { name: e.name ?? "UnknownError", code: e.code ?? null, kind };
    // Full detail (including host) stays server-side in the runtime log.
    logger.error("health_db_fail", {
      name: e.name,
      code: e.code,
      kind,
      message: (e.message ?? "").slice(0, 300),
    });
  }

  const latencyMs = dbOk ? Date.now() - started : null;
  return ok({
    status: dbOk ? "healthy" : "degraded",
    db: { ok: dbOk, latencyMs, error: dbError },
    checkedAt: new Date().toISOString(),
  });
});
