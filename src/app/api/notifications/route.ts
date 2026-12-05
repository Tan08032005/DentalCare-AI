import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/notifications",
      "select_notifications",
      error,
      "Không thể tải thông báo."
    );
  }

  return NextResponse.json({ notifications: data ?? [] });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => ({}));
  const id = typeof body?.id === "string" ? body.id : null;

  if (id) {
    if (!isValidUuid(id)) {
      return jsonError("Mã thông báo không hợp lệ.", 400);
    }

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return mapDatabaseErrorResponse(
        "PATCH /api/notifications",
        "mark_notification_read",
        error,
        "Không thể cập nhật thông báo."
      );
    }
  } else {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (error) {
      return mapDatabaseErrorResponse(
        "PATCH /api/notifications",
        "mark_all_notifications_read",
        error,
        "Không thể đánh dấu đã đọc tất cả thông báo."
      );
    }
  }

  return NextResponse.json({ updated: true });
}
