import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { createConversationSchema } from "@/lib/validation/schemas";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const [convRes, questionsRes] = await Promise.all([
    supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("last_message_at", { ascending: false }),
    supabase
      .from("suggested_questions")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
  ]);

  if (convRes.error) {
    return mapDatabaseErrorResponse(
      "GET /api/conversations",
      "select_conversations",
      convRes.error,
      "Không thể tải danh sách cuộc hội thoại."
    );
  }

  if (questionsRes.error) {
    logApiError({
      route: "GET /api/conversations",
      operation: "select_suggested_questions",
      error: questionsRes.error,
    });
  }

  return NextResponse.json({
    conversations: convRes.data ?? [],
    suggestedQuestions: questionsRes.data ?? [],
  });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = createConversationSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      user_id: user.id,
      title: parsed.data.title || "Cuộc trò chuyện mới",
    })
    .select("*")
    .single();

  if (error || !data) {
    return mapDatabaseErrorResponse(
      "POST /api/conversations",
      "insert_conversation",
      error,
      "Không thể tạo cuộc hội thoại mới."
    );
  }

  return NextResponse.json({ conversation: data }, { status: 201 });
}
