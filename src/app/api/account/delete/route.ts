import { NextResponse } from "next/server";
import { requireAuth, jsonError } from "@/lib/api-helpers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseSecretConfigured } from "@/lib/env.server";
import { logApiError } from "@/lib/logger";

export async function DELETE(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => ({}));
  const mode: "data_only" | "full_account" =
    body?.mode === "data_only" ? "data_only" : "full_account";

  const { data: userImages } = await supabase
    .from("dental_images")
    .select("storage_path")
    .eq("user_id", user.id);

  if (userImages && userImages.length > 0) {
    const paths = userImages.map((img) => img.storage_path);
    const { error: rmErr } = await supabase.storage
      .from("dental-images")
      .remove(paths);
    if (rmErr) {
      logApiError({
        route: "DELETE /api/account/delete",
        operation: "storage_remove_all",
        error: rmErr,
      });
    }
  }

  const deleteResults = await Promise.all([
    supabase.from("conversations").delete().eq("user_id", user.id),
    supabase.from("symptom_assessments").delete().eq("user_id", user.id),
    supabase.from("oral_health_profiles").delete().eq("user_id", user.id),
    supabase.from("care_plans").delete().eq("user_id", user.id),
    supabase.from("habit_logs").delete().eq("user_id", user.id),
    supabase.from("dental_images").delete().eq("user_id", user.id),
    supabase.from("notifications").delete().eq("user_id", user.id),
  ]);

  for (const res of deleteResults) {
    if (res.error) {
      logApiError({
        route: "DELETE /api/account/delete",
        operation: "delete_user_records",
        error: res.error,
      });
    }
  }

  if (mode === "data_only") {
    return NextResponse.json({
      deleted: true,
      mode: "data_only",
      message: "Toàn bộ dữ liệu sức khỏe răng miệng cá nhân của bạn đã được xóa sạch.",
    });
  }

  if (!isSupabaseSecretConfigured()) {
    await supabase.auth.signOut();
    return jsonError(
      "Toàn bộ dữ liệu cá nhân đã được xóa, nhưng máy chủ chưa cấu hình SUPABASE_SECRET_KEY để xóa hẳn tài khoản xác thực.",
      501,
      "SECRET_KEY_REQUIRED"
    );
  }

  try {
    const adminClient = createAdminSupabaseClient();
    const { error: deleteAuthErr } = await adminClient.auth.admin.deleteUser(user.id);
    if (deleteAuthErr) {
      logApiError({
        route: "DELETE /api/account/delete",
        operation: "auth_admin_delete_user",
        error: deleteAuthErr,
        statusCode: 500,
      });
      return jsonError("Không thể hoàn tất xóa tài khoản xác thực.", 500);
    }

    await supabase.auth.signOut();
    return NextResponse.json({
      deleted: true,
      mode: "full_account",
      message: "Tài khoản và toàn bộ dữ liệu liên quan đã được xóa vĩnh viễn.",
    });
  } catch (err) {
    logApiError({
      route: "DELETE /api/account/delete",
      operation: "auth_admin_exception",
      error: err,
      statusCode: 500,
    });
    return jsonError("Có lỗi xảy ra khi xóa tài khoản.", 500);
  }
}
