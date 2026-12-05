import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiFeatureType } from "@/types/database";
import { logApiError } from "@/lib/logger";

const DEFAULT_HOURLY_LIMITS: Record<AiFeatureType, number> = {
  chat: 30,
  symptom_assessment: 10,
  care_plan: 5,
  image_assessment: 5,
};

export async function checkAiRateLimit(
  supabase: SupabaseClient,
  userId: string,
  feature: AiFeatureType
): Promise<{ allowed: boolean; limit: number; remaining: number }> {
  let limit = DEFAULT_HOURLY_LIMITS[feature];

  try {
    const { data: setting } = await supabase
      .from("system_settings")
      .select("value")
      .eq("key", "ai_rate_limit_per_hour")
      .maybeSingle();

    if (setting?.value && typeof setting.value === "object") {
      const configured = (setting.value as Record<string, unknown>)[feature];
      if (typeof configured === "number" && configured > 0) {
        limit = configured;
      }
    }
  } catch {
    // Fall back to default limits safely
  }

  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const { count, error } = await supabase
    .from("ai_usage_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("feature", feature)
    .eq("status", "success")
    .gte("created_at", oneHourAgo);

  if (error) {
    return { allowed: true, limit, remaining: limit };
  }

  const used = count ?? 0;
  const remaining = Math.max(0, limit - used);
  return {
    allowed: used < limit,
    limit,
    remaining,
  };
}

/**
 * Logs strictly non-sensitive technical metadata for monitoring and quota enforcement.
 * NEVER stores prompts, symptoms, images, or any personal health information.
 */
export async function logAiUsage(
  supabase: SupabaseClient,
  params: {
    userId: string;
    feature: AiFeatureType;
    model: string;
    status: "success" | "error" | "rate_limited";
    latencyMs?: number;
    errorCode?: string;
  }
) {
  try {
    const { error } = await supabase.from("ai_usage_logs").insert({
      user_id: params.userId,
      feature: params.feature,
      model: params.model,
      status: params.status,
      latency_ms: params.latencyMs ?? null,
      error_code: params.errorCode ?? null,
    });
    if (error) {
      logApiError({
        route: `ai_usage_logs/${params.feature}`,
        operation: "insert_ai_usage_log",
        error,
      });
    }
  } catch (err) {
    logApiError({
      route: `ai_usage_logs/${params.feature}`,
      operation: "insert_ai_usage_log_exception",
      error: err,
    });
  }
}
