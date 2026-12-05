import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { updateConversationSchema } from "@/lib/validation/schemas";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError("Mã cuộc hội thoại không hợp lệ.", 400);
  }

  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (convError) {
    return mapDatabaseErrorResponse(
      "GET /api/conversations/[id]",
      "select_conversation",
      convError,
      "Không thể tải thông tin cuộc hội thoại."
    );
  }

  if (!conversation) {
    return jsonError("Không tìm thấy cuộc hội thoại.", 404);
  }

  const { data: messages, error: msgError } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (msgError) {
    return mapDatabaseErrorResponse(
      "GET /api/conversations/[id]",
      "select_messages",
      msgError,
      "Không thể tải nội dung tin nhắn."
    );
  }

  return NextResponse.json({
    conversation,
    messages: messages ?? [],
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError("Mã cuộc hội thoại không hợp lệ.", 400);
  }

  const body = await request.json().catch(() => null);
  const parsed = updateConversationSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Tiêu đề không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("conversations")
    .update({ title: parsed.data.title })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return mapDatabaseErrorResponse(
      "PATCH /api/conversations/[id]",
      "update_conversation",
      error,
      "Không thể cập nhật tên cuộc hội thoại."
    );
  }

  if (!data) {
    return jsonError("Không tìm thấy cuộc hội thoại.", 404);
  }

  return NextResponse.json({ conversation: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError("Mã cuộc hội thoại không hợp lệ.", 400);
  }

  const { error } = await supabase
    .from("conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return mapDatabaseErrorResponse(
      "DELETE /api/conversations/[id]",
      "delete_conversation",
      error,
      "Không thể xóa cuộc hội thoại."
    );
  }

  return NextResponse.json({ deleted: true });
}
