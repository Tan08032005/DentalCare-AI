import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { symptomAssessmentInputSchema } from "@/lib/validation/schemas";
import { checkAiRateLimit, logAiUsage } from "@/lib/ai/rate-limit";
import { AiServiceError, assessDentalSymptoms } from "@/lib/ai/gemini";
import { getGeminiModel } from "@/lib/env.server";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data, error } = await supabase
    .from("symptom_assessments")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/symptoms",
      "select_symptom_assessments",
      error,
      "Không thể tải lịch sử đánh giá triệu chứng."
    );
  }

  return NextResponse.json({ assessments: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = symptomAssessmentInputSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      parsed.error.errors[0]?.message ?? "Thông tin triệu chứng chưa hợp lệ.",
      400
    );
  }

  const rateCheck = await checkAiRateLimit(supabase, user.id, "symptom_assessment");
  if (!rateCheck.allowed) {
    await logAiUsage(supabase, {
      userId: user.id,
      feature: "symptom_assessment",
      model: getGeminiModel(),
      status: "rate_limited",
      errorCode: "RATE_LIMIT_EXCEEDED",
    });
    return jsonError(
      `Bạn đã đạt giới hạn ${rateCheck.limit} lượt đánh giá triệu chứng trong một giờ.`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  const startedAt = Date.now();
  try {
    const { result, model } = await assessDentalSymptoms(parsed.data);
    const latencyMs = Date.now() - startedAt;

    const { data: saved, error: saveError } = await supabase
      .from("symptom_assessments")
      .insert({
        user_id: user.id,
        pain_location: parsed.data.pain_location,
        symptoms: parsed.data.symptoms,
        pain_level: parsed.data.pain_level,
        duration: parsed.data.duration,
        has_swelling: parsed.data.has_swelling,
        has_bleeding: parsed.data.has_bleeding,
        has_fever: parsed.data.has_fever,
        has_emergency_signs: parsed.data.has_emergency_signs,
        additional_notes: parsed.data.additional_notes ?? null,
        triage_level: result.triage_level,
        ai_summary: result.ai_summary,
        immediate_actions: result.immediate_actions,
        care_roadmap: result.care_roadmap,
        warning_signs: result.warning_signs,
        recommended_timeframe: result.recommended_timeframe,
        disclaimer: result.disclaimer,
      })
      .select("*")
      .single();

    if (saveError || !saved) {
      return mapDatabaseErrorResponse(
        "POST /api/symptoms",
        "insert_symptom_assessment",
        saveError,
        "Không thể lưu kết quả đánh giá triệu chứng."
      );
    }

    if (result.triage_level === "emergency" || result.triage_level === "schedule_visit") {
      await supabase.from("notifications").insert({
        user_id: user.id,
        title:
          result.triage_level === "emergency"
            ? "Cảnh báo ưu tiên: Cần đánh giá y tế khẩn cấp"
            : "Gợi ý sắp xếp lịch khám nha khoa",
        message: result.recommended_timeframe,
        type: result.triage_level === "emergency" ? "warning" : "reminder",
        action_url: "/symptom-checker",
      });
    }

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "symptom_assessment",
      model,
      status: "success",
      latencyMs,
    });

    return NextResponse.json({ assessment: saved }, { status: 201 });
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const aiErr =
      error instanceof AiServiceError
        ? error
        : new AiServiceError(
            "Không thể thực hiện đánh giá triệu chứng lúc này.",
            "SYMPTOM_ERROR",
            500
          );

    logApiError({
      route: "POST /api/symptoms",
      operation: "gemini_assess_symptoms",
      error: aiErr,
      statusCode: aiErr.statusCode,
    });

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "symptom_assessment",
      model: getGeminiModel(),
      status: "error",
      latencyMs,
      errorCode: aiErr.code,
    });

    return jsonError(aiErr.message, aiErr.statusCode, aiErr.code);
  }
}
