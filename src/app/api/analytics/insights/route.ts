import { withApi } from "@/lib/api/handler";
import { ok } from "@/lib/api/errors";
import { learningInsights } from "@/lib/services/analytics";

/**
 * GET /api/analytics/insights — the Analytics Studio payload for the
 * signed-in learner: 12-week activity series, 30-day daily series,
 * 28-day vs previous-28-day period comparison, subject mix, quiz-score
 * distributions by subject, weekday × week heatmap and the enrollment
 * table. Own data only — every number is computed live from the
 * progress tables; a fresh account gets honest zeros.
 */
export const GET = withApi({ auth: true, rateLimit: "read", bucket: "analytics-insights" }, async (ctx) => {
  const insights = await learningInsights(ctx.user!.id);
  return ok(insights);
});
