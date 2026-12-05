import { NextResponse } from "next/server";
import {
  requireAdmin,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { adminSettingUpdateSchema } from "@/lib/validation/schemas";

export async function GET() {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("system_settings")
    .select("*")
    .order("key", { ascending: true });

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/admin/settings",
      "select_settings",
      error,
      "Không thể tải cấu hình hệ thống."
    );
  }
  return NextResponse.json({ settings: data ?? [] });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = adminSettingUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Cấu hình không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("system_settings")
    .upsert(
      {
        key: parsed.data.key,
        value: parsed.data.value,
        description: parsed.data.description ?? "",
        is_public: parsed.data.is_public ?? false,
      },
      { onConflict: "key" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return mapDatabaseErrorResponse(
      "PATCH /api/admin/settings",
      "upsert_setting",
      error,
      "Không thể lưu cấu hình hệ thống."
    );
  }
  return NextResponse.json({ setting: data });
}
