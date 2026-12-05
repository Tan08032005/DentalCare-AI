import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { logApiError } from "@/lib/logger";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError("Mã hình ảnh không hợp lệ.", 400);
  }

  const { data: img, error: fetchErr } = await supabase
    .from("dental_images")
    .select("id, storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (fetchErr) {
    return mapDatabaseErrorResponse(
      "DELETE /api/images/[id]",
      "select_dental_image",
      fetchErr,
      "Không thể kiểm tra thông tin hình ảnh."
    );
  }

  if (!img) {
    return jsonError("Không tìm thấy hình ảnh cần xóa.", 404);
  }

  const { error: storageErr } = await supabase.storage
    .from("dental-images")
    .remove([img.storage_path]);

  if (storageErr) {
    logApiError({
      route: "DELETE /api/images/[id]",
      operation: "storage_remove",
      error: storageErr,
    });
  }

  const { error: delErr } = await supabase
    .from("dental_images")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (delErr) {
    return mapDatabaseErrorResponse(
      "DELETE /api/images/[id]",
      "delete_dental_image",
      delErr,
      "Không thể xóa dữ liệu hình ảnh."
    );
  }

  return NextResponse.json({ deleted: true });
}
