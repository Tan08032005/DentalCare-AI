import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { updateProfileSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { errorResponse, supabase, user, profile } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const [convCount, symptomCount, planCount, imageCount] = await Promise.all([
    supabase
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("symptom_assessments")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("care_plans")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("dental_images")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);

  const firstError =
    convCount.error || symptomCount.error || planCount.error || imageCount.error;
  if (firstError) {
    return mapDatabaseErrorResponse(
      "GET /api/account/profile",
      "select_account_summary",
      firstError,
      "Không thể tải tổng hợp thông tin tài khoản."
    );
  }

  return NextResponse.json({
    profile,
    summary: {
      conversations: convCount.count ?? 0,
      symptomAssessments: symptomCount.count ?? 0,
      carePlans: planCount.count ?? 0,
      dentalImages: imageCount.count ?? 0,
    },
  });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      parsed.error.errors[0]?.message ?? "Thông tin cá nhân chưa hợp lệ.",
      400
    );
  }

  const updatePayload: Record<string, unknown> = {
    full_name: parsed.data.full_name,
    phone: parsed.data.phone || null,
    date_of_birth: parsed.data.date_of_birth || null,
  };

  if (typeof parsed.data.ai_consent_accepted === "boolean") {
    updatePayload.ai_consent_accepted = parsed.data.ai_consent_accepted;
    updatePayload.ai_consent_at = parsed.data.ai_consent_accepted
      ? new Date().toISOString()
      : null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(updatePayload)
    .eq("id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return mapDatabaseErrorResponse(
      "PATCH /api/account/profile",
      "update_profile",
      error,
      "Không thể cập nhật thông tin cá nhân."
    );
  }

  return NextResponse.json({ profile: data });
}
