import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { carePlanGenerateSchema } from "@/lib/validation/schemas";
import { checkAiRateLimit, logAiUsage } from "@/lib/ai/rate-limit";
import { AiServiceError, generatePersonalizedCarePlan } from "@/lib/ai/gemini";
import { getGeminiModel } from "@/lib/env.server";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const [profileRes, plansRes] = await Promise.all([
    supabase
      .from("oral_health_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("care_plans")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (plansRes.error) {
    return mapDatabaseErrorResponse(
      "GET /api/care-plans",
      "select_care_plans",
      plansRes.error,
      "Không thể tải kế hoạch chăm sóc."
    );
  }

  if (profileRes.error) {
    logApiError({
      route: "GET /api/care-plans",
      operation: "select_oral_health_profile",
      error: profileRes.error,
    });
  }

  const plans = plansRes.data ?? [];
  const activePlan = plans.find((p) => p.status === "active") ?? plans[0] ?? null;

  let tasks = [];
  if (activePlan) {
    const { data: taskRows, error: taskErr } = await supabase
      .from("care_plan_tasks")
      .select("*")
      .eq("care_plan_id", activePlan.id)
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true });

    if (taskErr) {
      logApiError({
        route: "GET /api/care-plans",
        operation: "select_care_plan_tasks",
        error: taskErr,
      });
    }
    tasks = taskRows ?? [];
  }

  return NextResponse.json({
    oralHealthProfile: profileRes.data ?? null,
    activePlan: activePlan ? { ...activePlan, tasks } : null,
    historyPlans: plans.filter((p) => p.id !== activePlan?.id),
  });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = carePlanGenerateSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      parsed.error.errors[0]?.message ?? "Dữ liệu hồ sơ chăm sóc chưa hợp lệ.",
      400
    );
  }

  const rateCheck = await checkAiRateLimit(supabase, user.id, "care_plan");
  if (!rateCheck.allowed) {
    await logAiUsage(supabase, {
      userId: user.id,
      feature: "care_plan",
      model: getGeminiModel(),
      status: "rate_limited",
      errorCode: "RATE_LIMIT_EXCEEDED",
    });
    return jsonError(
      `Bạn đã đạt giới hạn ${rateCheck.limit} lần tạo kế hoạch chăm sóc trong một giờ.`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  // Save/update user's oral health profile
  const { error: upsertErr } = await supabase
    .from("oral_health_profiles")
    .upsert(
      {
        user_id: user.id,
        age: parsed.data.age,
        age_group: parsed.data.age_group,
        brushing_frequency: parsed.data.brushing_frequency,
        flossing_frequency: parsed.data.flossing_frequency,
        uses_water_flosser: parsed.data.uses_water_flosser,
        uses_mouthwash: parsed.data.uses_mouthwash,
        dental_conditions: parsed.data.dental_conditions,
        has_braces: parsed.data.has_braces,
        has_dentures: parsed.data.has_dentures,
        care_goals: parsed.data.care_goals,
        dietary_habits: parsed.data.dietary_habits ?? null,
        last_dental_visit: parsed.data.last_dental_visit ?? null,
      },
      { onConflict: "user_id" }
    );

  if (upsertErr) {
    return mapDatabaseErrorResponse(
      "POST /api/care-plans",
      "upsert_oral_health_profile",
      upsertErr,
      "Không thể lưu hồ sơ sức khỏe răng miệng."
    );
  }

  const startedAt = Date.now();
  try {
    const { result, model } = await generatePersonalizedCarePlan(parsed.data);
    const latencyMs = Date.now() - startedAt;

    // Archive existing active care plans
    await supabase
      .from("care_plans")
      .update({ status: "archived" })
      .eq("user_id", user.id)
      .eq("status", "active");

    const { data: plan, error: planErr } = await supabase
      .from("care_plans")
      .insert({
        user_id: user.id,
        title: result.title,
        summary: result.summary,
        status: "active",
        immediate_actions: result.immediate_actions,
        dietary_recommendations: result.dietary_recommendations,
        checkup_milestones: result.checkup_milestones,
        ai_generated: true,
      })
      .select("*")
      .single();

    if (planErr || !plan) {
      return mapDatabaseErrorResponse(
        "POST /api/care-plans",
        "insert_care_plan",
        planErr,
        "Không thể lưu kế hoạch chăm sóc mới."
      );
    }

    const tasksToInsert = [
      ...result.morning_tasks.map((t, index) => ({
        care_plan_id: plan.id,
        user_id: user.id,
        title: t.title,
        description: t.description,
        period: "morning" as const,
        frequency: t.frequency,
        sort_order: index,
      })),
      ...result.evening_tasks.map((t, index) => ({
        care_plan_id: plan.id,
        user_id: user.id,
        title: t.title,
        description: t.description,
        period: "evening" as const,
        frequency: t.frequency,
        sort_order: 100 + index,
      })),
      ...result.weekly_tasks.map((t, index) => ({
        care_plan_id: plan.id,
        user_id: user.id,
        title: t.title,
        description: t.description,
        period: "weekly" as const,
        frequency: t.frequency,
        sort_order: 200 + index,
      })),
    ];

    const { data: insertedTasks, error: tasksErr } = await supabase
      .from("care_plan_tasks")
      .insert(tasksToInsert)
      .select("*")
      .order("sort_order", { ascending: true });

    if (tasksErr) {
      return mapDatabaseErrorResponse(
        "POST /api/care-plans",
        "insert_care_plan_tasks",
        tasksErr,
        "Đã tạo kế hoạch nhưng không thể lưu danh sách công việc."
      );
    }

    await supabase.from("notifications").insert({
      user_id: user.id,
      title: "Kế hoạch chăm sóc cá nhân đã sẵn sàng",
      message: `Kế hoạch "${plan.title}" đã được tạo với ${tasksToInsert.length} nhiệm vụ chăm sóc cụ thể.`,
      type: "achievement",
      action_url: "/care-plan",
    });

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "care_plan",
      model,
      status: "success",
      latencyMs,
    });

    return NextResponse.json(
      { plan: { ...plan, tasks: insertedTasks ?? [] } },
      { status: 201 }
    );
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const aiErr =
      error instanceof AiServiceError
        ? error
        : new AiServiceError(
            "Không thể tạo kế hoạch chăm sóc lúc này.",
            "CARE_PLAN_ERROR",
            500
          );

    logApiError({
      route: "POST /api/care-plans",
      operation: "gemini_generate_care_plan",
      error: aiErr,
      statusCode: aiErr.statusCode,
    });

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "care_plan",
      model: getGeminiModel(),
      status: "error",
      latencyMs,
      errorCode: aiErr.code,
    });

    return jsonError(aiErr.message, aiErr.statusCode, aiErr.code);
  }
}
