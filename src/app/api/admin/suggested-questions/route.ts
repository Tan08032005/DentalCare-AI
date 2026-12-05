import { NextResponse } from "next/server";
import {
  requireAdmin,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { adminSuggestedQuestionSchema } from "@/lib/validation/schemas";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("suggested_questions")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/admin/suggested-questions",
      "select_questions",
      error,
      "Không thể tải danh sách câu hỏi gợi ý."
    );
  }
  return NextResponse.json({ questions: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = adminSuggestedQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("suggested_questions")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return mapDatabaseErrorResponse(
      "POST /api/admin/suggested-questions",
      "insert_question",
      error,
      "Không thể thêm câu hỏi gợi ý."
    );
  }
  return NextResponse.json({ question: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id || !isValidUuid(id)) return jsonError("Mã câu hỏi không hợp lệ.", 400);

  const parsed = adminSuggestedQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("suggested_questions")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    logApiError({
      route: "PATCH /api/admin/suggested-questions",
      operation: "update_question",
      error,
      statusCode: 400,
    });
    return jsonError("Không thể cập nhật câu hỏi gợi ý.", 400);
  }
  return NextResponse.json({ question: data });
}

export async function DELETE(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !isValidUuid(id)) return jsonError("Mã câu hỏi không hợp lệ.", 400);

  const { error } = await supabase
    .from("suggested_questions")
    .delete()
    .eq("id", id);

  if (error) {
    return mapDatabaseErrorResponse(
      "DELETE /api/admin/suggested-questions",
      "delete_question",
      error,
      "Không thể xóa câu hỏi gợi ý."
    );
  }
  return NextResponse.json({ deleted: true });
}
