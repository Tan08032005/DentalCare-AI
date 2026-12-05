import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import {
  getGeminiApiKey,
  getGeminiModel,
  isGeminiConfigured,
} from "@/lib/env.server";
import {
  DENTALCARE_SYSTEM_PROMPT,
  detectEmergencyKeywords,
} from "@/lib/ai/system-prompt";
import { MEDICAL_DISCLAIMER_TEXT } from "@/lib/utils";
import type { ImageQuality, TriageLevel } from "@/types/database";

const AI_TIMEOUT_MS = 35000;

export class AiServiceError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code: string, statusCode = 500) {
    super(message);
    this.name = "AiServiceError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

function createGeminiClient(): { client: GoogleGenAI; model: string } {
  if (!isGeminiConfigured()) {
    throw new AiServiceError(
      "Dịch vụ trí tuệ nhân tạo chưa được cấu hình khóa API trên máy chủ. Vui lòng thiết lập GEMINI_API_KEY trong tệp biến môi trường.",
      "MISSING_API_KEY",
      503
    );
  }

  return {
    client: new GoogleGenAI({ apiKey: getGeminiApiKey() }),
    model: getGeminiModel(),
  };
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(
        new AiServiceError(
          "Hệ thống trí tuệ nhân tạo phản hồi quá thời gian cho phép. Bạn vui lòng thử lại sau ít phút.",
          "AI_TIMEOUT",
          504
        )
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function mapGeminiError(error: unknown): AiServiceError {
  if (error instanceof AiServiceError) return error;

  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  if (message.includes("429") || message.includes("quota") || message.includes("rate")) {
    return new AiServiceError(
      "Dịch vụ trí tuệ nhân tạo đang tạm quá tải giới hạn yêu cầu. Bạn vui lòng chờ một lát rồi thử lại.",
      "GEMINI_RATE_LIMIT",
      429
    );
  }

  if (message.includes("api key") || message.includes("401") || message.includes("403")) {
    return new AiServiceError(
      "Cấu hình khóa xác thực dịch vụ trí tuệ nhân tạo chưa hợp lệ. Vui lòng kiểm tra lại thiết lập hệ thống.",
      "GEMINI_AUTH_ERROR",
      503
    );
  }

  return new AiServiceError(
    "Không thể xử lý yêu cầu tư vấn lúc này. Bạn vui lòng thử lại sau.",
    "GEMINI_REQUEST_FAILED",
    502
  );
}

function extractJsonText(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

export async function generateDentalChatResponse(params: {
  history: Array<{ role: "user" | "assistant"; content: string }>;
  userMessage: string;
}): Promise<{ content: string; urgencyFlag: boolean; model: string }> {
  const { client, model } = createGeminiClient();
  const hasEmergencySignal = detectEmergencyKeywords(params.userMessage);

  const recentHistory = params.history.slice(-12);
  const contents = [
    ...recentHistory.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    })),
    {
      role: "user",
      parts: [
        {
          text: `${
            hasEmergencySignal
              ? "[LƯU Ý AN TOÀN HỆ THỐNG: Nội dung người dùng có nhắc tới dấu hiệu nghi ngờ khẩn cấp. Hãy đặt cảnh báo thăm khám cấp cứu ngay đầu Phần 1 và không trì hoãn.]\n"
              : ""
          }Câu hỏi từ người dùng:\n${params.userMessage}`,
        },
      ],
    },
  ];

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: DENTALCARE_SYSTEM_PROMPT,
          temperature: 0.4,
          maxOutputTokens: 2048,
        },
      }),
      AI_TIMEOUT_MS
    );

    const text = response.text?.trim();
    if (!text) {
      throw new AiServiceError(
        "Trợ lý chưa nhận được nội dung phản hồi hợp lệ. Bạn vui lòng thử lại.",
        "EMPTY_AI_RESPONSE",
        502
      );
    }

    const urgencyFlag =
      hasEmergencySignal ||
      /cấp cứu|khẩn cấp|đến cơ sở y tế ngay/i.test(text);

    return { content: text, urgencyFlag, model };
  } catch (error) {
    throw mapGeminiError(error);
  }
}

const symptomResultSchema = z.object({
  triage_level: z.enum(["home_care", "schedule_visit", "emergency"]),
  ai_summary: z.string().min(10),
  immediate_actions: z.array(z.string().min(3)).min(1).max(6),
  care_roadmap: z.array(z.string().min(3)).min(1).max(6),
  warning_signs: z.array(z.string().min(3)).min(1).max(6),
  recommended_timeframe: z.string().min(3),
  disclaimer: z.string().min(10),
});

export type SymptomAssessmentAIResult = z.infer<typeof symptomResultSchema>;

export async function assessDentalSymptoms(input: {
  pain_location: string;
  symptoms: string[];
  pain_level: number;
  duration: string;
  has_swelling: boolean;
  has_bleeding: boolean;
  has_fever: boolean;
  has_emergency_signs: boolean;
  additional_notes?: string;
}): Promise<{ result: SymptomAssessmentAIResult; model: string }> {
  const { client, model } = createGeminiClient();

  const textForCheck = [
    input.pain_location,
    ...input.symptoms,
    input.additional_notes ?? "",
  ].join(" ");
  const mustEscalateEmergency =
    input.has_emergency_signs || detectEmergencyKeywords(textForCheck);

  const prompt = `Hãy đánh giá mức độ cần thăm khám răng miệng dựa trên thông tin triệu chứng sau (chỉ phục vụ mục đích cung cấp thông tin và sàng lọc mức độ ưu tiên, không đưa ra chẩn đoán bệnh chính thức, không kê đơn thuốc, không dùng từ viết tắt, không dùng emoji, xưng hô tôi và bạn):

- Vị trí đau hoặc khó chịu: ${input.pain_location}
- Các triệu chứng ghi nhận: ${input.symptoms.join(", ")}
- Mức độ đau trên thang 0 đến 10: ${input.pain_level}
- Thời gian xuất hiện triệu chứng: ${input.duration}
- Có sưng nướu hoặc sưng má: ${input.has_swelling ? "Có" : "Không"}
- Có chảy máu: ${input.has_bleeding ? "Có" : "Không"}
- Có sốt: ${input.has_fever ? "Có" : "Không"}
- Có dấu hiệu nguy hiểm (khó thở, khó nuốt, sưng lan nhanh hoặc chảy máu không kiểm soát): ${input.has_emergency_signs ? "Có" : "Không"}
- Thông tin bổ sung: ${input.additional_notes?.trim() || "Không có"}

Hãy phân loại triage_level vào đúng một trong ba giá trị:
- "home_care": Có thể theo dõi và chăm sóc tại nhà nếu không có dấu hiệu cảnh báo.
- "schedule_visit": Nên sắp xếp lịch khám nha khoa.
- "emergency": Cần được đánh giá y tế khẩn cấp.

Nếu người dùng có bất kỳ dấu hiệu nguy hiểm nào (khó thở, khó nuốt, sưng lan nhanh, chảy máu không kiểm soát, sốt cao kèm sưng vùng mặt), BẮT BUỘC phân loại là "emergency" và đặt khuyến nghị đến cơ sở y tế cấp cứu ngay đầu danh sách immediate_actions.`;

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: DENTALCARE_SYSTEM_PROMPT,
          temperature: 0.25,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              triage_level: {
                type: Type.STRING,
                enum: ["home_care", "schedule_visit", "emergency"],
              },
              ai_summary: { type: Type.STRING },
              immediate_actions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              care_roadmap: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              warning_signs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommended_timeframe: { type: Type.STRING },
              disclaimer: { type: Type.STRING },
            },
            required: [
              "triage_level",
              "ai_summary",
              "immediate_actions",
              "care_roadmap",
              "warning_signs",
              "recommended_timeframe",
              "disclaimer",
            ],
          },
        },
      }),
      AI_TIMEOUT_MS
    );

    const parsedJson = JSON.parse(extractJsonText(response.text ?? "{}"));
    const validated = symptomResultSchema.parse(parsedJson);

    // Deterministic safety override so critical red flags can never be downgraded
    let finalTriage: TriageLevel = validated.triage_level;
    const immediateActions = [...validated.immediate_actions];
    if (mustEscalateEmergency) {
      finalTriage = "emergency";
      const hasUrgentLine = immediateActions.some((item) =>
        /cấp cứu|cơ sở y tế ngay|khẩn cấp/i.test(item)
      );
      if (!hasUrgentLine) {
        immediateActions.unshift(
          "Bạn cần đến ngay cơ sở y tế hoặc khoa cấp cứu gần nhất để được bác sĩ đánh giá trực tiếp do có dấu hiệu cảnh báo nguy hiểm."
        );
      }
    }

    return {
      model,
      result: {
        ...validated,
        triage_level: finalTriage,
        immediate_actions: immediateActions,
        disclaimer: validated.disclaimer || MEDICAL_DISCLAIMER_TEXT,
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new AiServiceError(
        "Dữ liệu đánh giá trả về không đúng định dạng yêu cầu. Bạn vui lòng thử lại.",
        "INVALID_AI_STRUCTURED_OUTPUT",
        502
      );
    }
    throw mapGeminiError(error);
  }
}

const carePlanResultSchema = z.object({
  title: z.string().min(5),
  summary: z.string().min(10),
  immediate_actions: z.array(z.string().min(3)).min(1).max(6),
  morning_tasks: z
    .array(
      z.object({
        title: z.string().min(3),
        description: z.string().min(3),
        frequency: z.string().min(2),
      })
    )
    .min(2)
    .max(6),
  evening_tasks: z
    .array(
      z.object({
        title: z.string().min(3),
        description: z.string().min(3),
        frequency: z.string().min(2),
      })
    )
    .min(2)
    .max(6),
  weekly_tasks: z
    .array(
      z.object({
        title: z.string().min(3),
        description: z.string().min(3),
        frequency: z.string().min(2),
      })
    )
    .min(1)
    .max(5),
  dietary_recommendations: z.array(z.string().min(3)).min(2).max(6),
  checkup_milestones: z.array(z.string().min(3)).min(2).max(5),
});

export type CarePlanAIResult = z.infer<typeof carePlanResultSchema>;

export async function generatePersonalizedCarePlan(input: {
  age: number | null;
  age_group: string;
  brushing_frequency: string;
  flossing_frequency: string;
  uses_water_flosser: boolean;
  uses_mouthwash: boolean;
  dental_conditions: string[];
  has_braces: boolean;
  has_dentures: boolean;
  care_goals: string[];
  dietary_habits?: string;
  last_dental_visit?: string;
}): Promise<{ result: CarePlanAIResult; model: string }> {
  const { client, model } = createGeminiClient();

  const prompt = `Hãy xây dựng kế hoạch chăm sóc răng miệng cá nhân hóa bằng tiếng Việt rõ ràng (xưng hô tôi và bạn, không dùng từ viết tắt, không dùng emoji, không kê đơn thuốc, không chẩn đoán bệnh) dựa trên hồ sơ sức khỏe răng miệng sau:

- Độ tuổi: ${input.age ?? "Không cung cấp"} (Nhóm tuổi: ${input.age_group})
- Tần suất đánh răng hiện tại: ${input.brushing_frequency}
- Tần suất dùng chỉ nha khoa: ${input.flossing_frequency}
- Sử dụng máy tăm nước: ${input.uses_water_flosser ? "Có" : "Chưa"}
- Sử dụng nước súc miệng: ${input.uses_mouthwash ? "Có" : "Chưa"}
- Đang niềng răng: ${input.has_braces ? "Có" : "Không"}
- Đang sử dụng răng giả: ${input.has_dentures ? "Có" : "Không"}
- Tình trạng răng miệng đáng lưu ý: ${input.dental_conditions.length > 0 ? input.dental_conditions.join(", ") : "Chưa ghi nhận vấn đề đặc biệt"}
- Mục tiêu chăm sóc: ${input.care_goals.length > 0 ? input.care_goals.join(", ") : "Duy trì sức khỏe răng miệng toàn diện"}
- Thói quen ăn uống: ${input.dietary_habits?.trim() || "Không ghi chú thêm"}
- Lần khám nha khoa gần nhất: ${input.last_dental_visit || "Chưa rõ"}

Trả về JSON gồm tiêu đề kế hoạch, tóm tắt, những việc cần thực hiện ngay, danh sách công việc buổi sáng, buổi tối, hằng tuần, khuyến nghị thói quen ăn uống và các mốc thời gian nên kiểm tra sức khỏe răng miệng.`;

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction: DENTALCARE_SYSTEM_PROMPT,
          temperature: 0.35,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              immediate_actions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              morning_tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    frequency: { type: Type.STRING },
                  },
                  required: ["title", "description", "frequency"],
                },
              },
              evening_tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    frequency: { type: Type.STRING },
                  },
                  required: ["title", "description", "frequency"],
                },
              },
              weekly_tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    frequency: { type: Type.STRING },
                  },
                  required: ["title", "description", "frequency"],
                },
              },
              dietary_recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              checkup_milestones: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "title",
              "summary",
              "immediate_actions",
              "morning_tasks",
              "evening_tasks",
              "weekly_tasks",
              "dietary_recommendations",
              "checkup_milestones",
            ],
          },
        },
      }),
      AI_TIMEOUT_MS
    );

    const parsedJson = JSON.parse(extractJsonText(response.text ?? "{}"));
    const validated = carePlanResultSchema.parse(parsedJson);
    return { model, result: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new AiServiceError(
        "Kế hoạch chăm sóc trả về chưa đúng cấu trúc. Bạn vui lòng thử tạo lại.",
        "INVALID_AI_STRUCTURED_OUTPUT",
        502
      );
    }
    throw mapGeminiError(error);
  }
}

const imageAssessmentResultSchema = z.object({
  image_quality: z.enum(["clear", "unclear", "unusable"]),
  quality_warning: z.string().nullable(),
  observable_features: z.array(z.string().min(3)).min(1).max(6),
  dentist_discussion_points: z.array(z.string().min(3)).min(1).max(6),
  immediate_actions: z.array(z.string().min(3)).min(1).max(5),
  care_roadmap: z.array(z.string().min(3)).min(1).max(5),
  warning_timeline: z.array(z.string().min(3)).min(1).max(5),
  urgency_level: z.enum(["home_care", "schedule_visit", "emergency"]),
  disclaimer: z.string().min(10),
});

export type ImageAssessmentAIResult = z.infer<typeof imageAssessmentResultSchema>;

export async function analyzeDentalImage(input: {
  base64Data: string;
  mimeType: string;
  userContext?: string;
}): Promise<{ result: ImageAssessmentAIResult; model: string }> {
  const { client, model } = createGeminiClient();
  const hasEmergencySignal = input.userContext
    ? detectEmergencyKeywords(input.userContext)
    : false;

  const prompt = `Hãy xem xét hình ảnh răng miệng do người dùng cung cấp theo nguyên tắc an toàn tuyệt đối:
1. Đánh giá chất lượng ảnh (image_quality): "clear" (đủ sáng và rõ nét), "unclear" (hơi mờ, thiếu sáng hoặc góc chụp hạn chế), hoặc "unusable" (không thể quan sát răng miệng hoặc không phải ảnh răng miệng). Nếu ảnh là "unclear" hoặc "unusable", bắt buộc điền cảnh báo rõ ràng trong quality_warning.
2. Chỉ mô tả các đặc điểm có thể quan sát trực quan trên bề mặt (ví dụ: sự thay đổi màu sắc bề mặt răng, mảng bám nhìn thấy được, nướu có vẻ hơi đỏ hoặc sưng nhẹ, vị trí khí cụ chỉnh nha...). TUYỆT ĐỐI KHÔNG khẳng định người dùng mắc bệnh cụ thể và KHÔNG chẩn đoán dựa trên hình ảnh.
3. Gợi ý các câu hỏi hoặc điểm cần trao đổi trực tiếp với nha sĩ (dentist_discussion_points).
4. Cung cấp hướng dẫn theo ba phần: immediate_actions (những việc cần thực hiện ngay), care_roadmap (lộ trình chăm sóc răng miệng), warning_timeline (các mốc thời gian và dấu hiệu cảnh báo cần chú ý).
5. Không sử dụng từ viết tắt, không dùng emoji, xưng hô tôi và bạn.
${input.userContext?.trim() ? `Ghi chú bổ sung từ người dùng: ${input.userContext.trim()}` : ""}`;

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: input.mimeType,
                  data: input.base64Data,
                },
              },
            ],
          },
        ],
        config: {
          systemInstruction: DENTALCARE_SYSTEM_PROMPT,
          temperature: 0.25,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              image_quality: {
                type: Type.STRING,
                enum: ["clear", "unclear", "unusable"],
              },
              quality_warning: { type: Type.STRING, nullable: true },
              observable_features: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              dentist_discussion_points: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              immediate_actions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              care_roadmap: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              warning_timeline: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              urgency_level: {
                type: Type.STRING,
                enum: ["home_care", "schedule_visit", "emergency"],
              },
              disclaimer: { type: Type.STRING },
            },
            required: [
              "image_quality",
              "observable_features",
              "dentist_discussion_points",
              "immediate_actions",
              "care_roadmap",
              "warning_timeline",
              "urgency_level",
              "disclaimer",
            ],
          },
        },
      }),
      AI_TIMEOUT_MS
    );

    const parsedJson = JSON.parse(extractJsonText(response.text ?? "{}"));
    const validated = imageAssessmentResultSchema.parse(parsedJson);

    const quality: ImageQuality = validated.image_quality;
    let qualityWarning = validated.quality_warning;
    if ((quality === "unclear" || quality === "unusable") && !qualityWarning) {
      qualityWarning =
        "Hình ảnh hiện tại chưa đủ rõ nét hoặc thiếu ánh sáng để quan sát tốt các chi tiết bề mặt răng miệng. Bạn nên chụp lại dưới ánh sáng tự nhiên rõ hơn hoặc để bác sĩ nha khoa thăm khám trực tiếp.";
    }

    return {
      model,
      result: {
        ...validated,
        quality_warning: qualityWarning,
        urgency_level: hasEmergencySignal ? "emergency" : validated.urgency_level,
        disclaimer:
          validated.disclaimer ||
          "Kết quả mô tả hình ảnh chỉ mang tính chất tham khảo sơ bộ, không phải là chẩn đoán y khoa và không thể thay thế việc thăm khám trực tiếp của bác sĩ nha khoa.",
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new AiServiceError(
        "Kết quả phân tích hình ảnh chưa đúng định dạng. Bạn vui lòng thử lại.",
        "INVALID_AI_STRUCTURED_OUTPUT",
        502
      );
    }
    throw mapGeminiError(error);
  }
}
