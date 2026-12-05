import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { sendMessageSchema } from "@/lib/validation/schemas";
import { checkAiRateLimit, logAiUsage } from "@/lib/ai/rate-limit";
import { AiServiceError, generateDentalChatResponse } from "@/lib/ai/gemini";
import { getGeminiModel } from "@/lib/env.server";
import { logApiError } from "@/lib/logger";

export async function POST(request: Request) {
  const { errorResponse, supabase, user, profile } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Nội dung tin nhắn không hợp lệ.", 400);
  }

  const { conversationId, content, consentAccepted } = parsed.data;

  // Verify AI consent
  if (!profile?.ai_consent_accepted && !consentAccepted) {
    return jsonError(
      "Vui lòng xác nhận đồng ý gửi thông tin chăm sóc răng miệng đến dịch vụ trí tuệ nhân tạo trước khi bắt đầu.",
      403,
      "CONSENT_REQUIRED"
    );
  }

  if (!profile?.ai_consent_accepted && consentAccepted) {
    const { error: consentErr } = await supabase
      .from("profiles")
      .update({
        ai_consent_accepted: true,
        ai_consent_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (consentErr) {
      logApiError({
        route: "POST /api/chat",
        operation: "update_ai_consent",
        error: consentErr,
      });
    }
  }

  // Verify conversation ownership
  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", conversationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (convError) {
    return mapDatabaseErrorResponse(
      "POST /api/chat",
      "select_conversation",
      convError,
      "Không thể kiểm tra cuộc hội thoại."
    );
  }

  if (!conversation) {
    return jsonError("Không tìm thấy cuộc hội thoại.", 404);
  }

  // Check rate limit
  const rateCheck = await checkAiRateLimit(supabase, user.id, "chat");
  if (!rateCheck.allowed) {
    await logAiUsage(supabase, {
      userId: user.id,
      feature: "chat",
      model: getGeminiModel(),
      status: "rate_limited",
      errorCode: "RATE_LIMIT_EXCEEDED",
    });
    return jsonError(
      `Bạn đã đạt giới hạn ${rateCheck.limit} lượt tư vấn trong một giờ. Vui lòng thử lại sau ít phút.`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  // Fetch conversation history BEFORE inserting current message
  const { data: existingMessages, error: historyError } = await supabase
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(20);

  if (historyError) {
    return mapDatabaseErrorResponse(
      "POST /api/chat",
      "select_message_history",
      historyError,
      "Không thể tải lịch sử tin nhắn."
    );
  }

  // Save user message
  const { data: userMessage, error: userMsgError } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      user_id: user.id,
      role: "user",
      content,
    })
    .select("*")
    .single();

  if (userMsgError || !userMessage) {
    return mapDatabaseErrorResponse(
      "POST /api/chat",
      "insert_user_message",
      userMsgError,
      "Không thể lưu tin nhắn của bạn."
    );
  }

  // Auto-title conversation on first user message
  const isFirstMessage = !existingMessages || existingMessages.length === 0;
  let updatedTitle = conversation.title;
  if (isFirstMessage && conversation.title === "Cuộc trò chuyện mới") {
    updatedTitle = content.length > 56 ? `${content.slice(0, 56).trim()}...` : content;
  }

  const startedAt = Date.now();
  try {
    const aiResult = await generateDentalChatResponse({
      history: (existingMessages ?? []) as Array<{
        role: "user" | "assistant";
        content: string;
      }>,
      userMessage: content,
    });

    const latencyMs = Date.now() - startedAt;

    const { data: assistantMessage, error: assistantMsgError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        user_id: user.id,
        role: "assistant",
        content: aiResult.content,
        urgency_flag: aiResult.urgencyFlag,
        metadata: { model: aiResult.model },
      })
      .select("*")
      .single();

    if (assistantMsgError || !assistantMessage) {
      return mapDatabaseErrorResponse(
        "POST /api/chat",
        "insert_assistant_message",
        assistantMsgError,
        "Không thể lưu phản hồi từ trợ lý."
      );
    }

    await supabase
      .from("conversations")
      .update({
        title: updatedTitle,
        last_message_at: new Date().toISOString(),
      })
      .eq("id", conversationId)
      .eq("user_id", user.id);

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "chat",
      model: aiResult.model,
      status: "success",
      latencyMs,
    });

    return NextResponse.json({
      userMessage,
      assistantMessage,
      conversationTitle: updatedTitle,
      remainingQuota: Math.max(0, rateCheck.remaining - 1),
    });
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const aiErr =
      error instanceof AiServiceError
        ? error
        : new AiServiceError(
            "Không thể kết nối dịch vụ trí tuệ nhân tạo lúc này.",
            "CHAT_ERROR",
            500
          );

    logApiError({
      route: "POST /api/chat",
      operation: "gemini_generate_chat",
      error: aiErr,
      statusCode: aiErr.statusCode,
    });

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "chat",
      model: getGeminiModel(),
      status: "error",
      latencyMs,
      errorCode: aiErr.code,
    });

    return jsonError(aiErr.message, aiErr.statusCode, aiErr.code);
  }
}
