import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { checkAiRateLimit, logAiUsage } from "@/lib/ai/rate-limit";
import { AiServiceError, analyzeDentalImage } from "@/lib/ai/gemini";
import { getGeminiModel } from "@/lib/env.server";
import { logApiError } from "@/lib/logger";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { data: images, error } = await supabase
    .from("dental_images")
    .select("*, image_assessments(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/images",
      "select_dental_images",
      error,
      "Không thể tải danh sách hình ảnh đã phân tích."
    );
  }

  const enriched = await Promise.all(
    (images ?? []).map(async (img) => {
      const { data: signed, error: signErr } = await supabase.storage
        .from("dental-images")
        .createSignedUrl(img.storage_path, 3600);

      if (signErr) {
        logApiError({
          route: "GET /api/images",
          operation: "create_signed_url",
          error: signErr,
        });
      }

      const rawAssessments = img.image_assessments;
      const assessment = Array.isArray(rawAssessments)
        ? (rawAssessments[0] ?? null)
        : (rawAssessments ?? null);

      return {
        id: img.id,
        user_id: img.user_id,
        storage_path: img.storage_path,
        file_name: img.file_name,
        mime_type: img.mime_type,
        file_size: img.file_size,
        consent_given: img.consent_given,
        created_at: img.created_at,
        updated_at: img.updated_at,
        signed_url: signed?.signedUrl ?? null,
        assessment,
      };
    })
  );

  return NextResponse.json({ images: enriched });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return jsonError("Dữ liệu tải lên không hợp lệ.", 400);
  }

  const file = formData.get("file");
  const consentRaw = formData.get("consent");
  const userContextRaw = formData.get("notes");

  if (consentRaw !== "true") {
    return jsonError(
      "Vui lòng xác nhận đồng ý gửi hình ảnh răng miệng đến dịch vụ trí tuệ nhân tạo để phân tích sơ bộ.",
      400
    );
  }

  if (!(file instanceof File)) {
    return jsonError("Vui lòng chọn một tệp hình ảnh hợp lệ.", 400);
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return jsonError(
      "Định dạng ảnh không được hỗ trợ. Vui lòng chỉ sử dụng ảnh JPEG, PNG hoặc WEBP.",
      400
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return jsonError("Dung lượng ảnh phải nhỏ hơn hoặc bằng 5 MB.", 400);
  }

  const rateCheck = await checkAiRateLimit(supabase, user.id, "image_assessment");
  if (!rateCheck.allowed) {
    await logAiUsage(supabase, {
      userId: user.id,
      feature: "image_assessment",
      model: getGeminiModel(),
      status: "rate_limited",
      errorCode: "RATE_LIMIT_EXCEEDED",
    });
    return jsonError(
      `Bạn đã đạt giới hạn ${rateCheck.limit} lượt xem xét hình ảnh trong một giờ.`,
      429,
      "RATE_LIMIT_EXCEEDED"
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const ext = MIME_TO_EXT[file.type] ?? "jpg";
  const storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  const userContext =
    typeof userContextRaw === "string" ? userContextRaw.trim().slice(0, 600) : "";

  const { error: uploadError } = await supabase.storage
    .from("dental-images")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    logApiError({
      route: "POST /api/images",
      operation: "storage_upload",
      error: uploadError,
      statusCode: 500,
    });
    return jsonError(
      "Không thể lưu trữ hình ảnh vào kho riêng tư. Vui lòng kiểm tra cấu hình Supabase Storage.",
      500,
      "STORAGE_UPLOAD_ERROR"
    );
  }

  const { data: imageRecord, error: dbImgError } = await supabase
    .from("dental_images")
    .insert({
      user_id: user.id,
      storage_path: storagePath,
      file_name: safeFileName,
      mime_type: file.type,
      file_size: file.size,
      consent_given: true,
    })
    .select("*")
    .single();

  if (dbImgError || !imageRecord) {
    await supabase.storage.from("dental-images").remove([storagePath]);
    return mapDatabaseErrorResponse(
      "POST /api/images",
      "insert_dental_image",
      dbImgError,
      "Không thể ghi nhận thông tin hình ảnh."
    );
  }

  const startedAt = Date.now();
  try {
    const { result, model } = await analyzeDentalImage({
      base64Data: buffer.toString("base64"),
      mimeType: file.type,
      userContext,
    });
    const latencyMs = Date.now() - startedAt;

    const { data: assessment, error: assessErr } = await supabase
      .from("image_assessments")
      .insert({
        image_id: imageRecord.id,
        user_id: user.id,
        image_quality: result.image_quality,
        quality_warning: result.quality_warning,
        observable_features: result.observable_features,
        dentist_discussion_points: result.dentist_discussion_points,
        immediate_actions: result.immediate_actions,
        care_roadmap: result.care_roadmap,
        warning_timeline: result.warning_timeline,
        urgency_level: result.urgency_level,
        disclaimer: result.disclaimer,
      })
      .select("*")
      .single();

    if (assessErr || !assessment) {
      return mapDatabaseErrorResponse(
        "POST /api/images",
        "insert_image_assessment",
        assessErr,
        "Không thể lưu kết quả phân tích hình ảnh."
      );
    }

    const { data: signed } = await supabase.storage
      .from("dental-images")
      .createSignedUrl(storagePath, 3600);

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "image_assessment",
      model,
      status: "success",
      latencyMs,
    });

    return NextResponse.json(
      {
        image: {
          ...imageRecord,
          signed_url: signed?.signedUrl ?? null,
          assessment,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const aiErr =
      error instanceof AiServiceError
        ? error
        : new AiServiceError("Không thể xem xét hình ảnh lúc này.", "IMAGE_AI_ERROR", 500);

    logApiError({
      route: "POST /api/images",
      operation: "gemini_analyze_image",
      error: aiErr,
      statusCode: aiErr.statusCode,
    });

    await supabase.from("dental_images").delete().eq("id", imageRecord.id).eq("user_id", user.id);
    await supabase.storage.from("dental-images").remove([storagePath]);

    await logAiUsage(supabase, {
      userId: user.id,
      feature: "image_assessment",
      model: getGeminiModel(),
      status: "error",
      latencyMs,
      errorCode: aiErr.code,
    });

    return jsonError(aiErr.message, aiErr.statusCode, aiErr.code);
  }
}
