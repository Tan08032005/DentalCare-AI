import { z } from "zod";

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
});

export const updateConversationSchema = z.object({
  title: z.string().trim().min(1, "Tiêu đề không được để trống").max(120),
});

export const sendMessageSchema = z.object({
  conversationId: z.string().uuid("Mã cuộc hội thoại không hợp lệ"),
  content: z
    .string()
    .trim()
    .min(2, "Vui lòng nhập nội dung câu hỏi chi tiết hơn")
    .max(2500, "Câu hỏi không được vượt quá 2500 ký tự"),
  consentAccepted: z.boolean().optional(),
});

export const symptomAssessmentInputSchema = z.object({
  pain_location: z.string().trim().min(2, "Vui lòng chọn hoặc nhập vị trí khó chịu").max(150),
  symptoms: z.array(z.string().trim().min(1).max(100)).min(1, "Vui lòng chọn ít nhất một triệu chứng").max(15),
  pain_level: z.number().int().min(0).max(10),
  duration: z.string().trim().min(2, "Vui lòng chọn thời gian xuất hiện triệu chứng").max(100),
  has_swelling: z.boolean().default(false),
  has_bleeding: z.boolean().default(false),
  has_fever: z.boolean().default(false),
  has_emergency_signs: z.boolean().default(false),
  additional_notes: z.string().trim().max(1500).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Vui lòng xác nhận đồng ý gửi thông tin triệu chứng đến dịch vụ trí tuệ nhân tạo.",
    }),
  }),
});

export const carePlanGenerateSchema = z.object({
  age: z.number().int().min(1).max(120).nullable(),
  age_group: z.string().trim().min(2).max(50),
  brushing_frequency: z.string().trim().min(2).max(50),
  flossing_frequency: z.string().trim().min(2).max(50),
  uses_water_flosser: z.boolean().default(false),
  uses_mouthwash: z.boolean().default(false),
  dental_conditions: z.array(z.string().trim().max(100)).max(15).default([]),
  has_braces: z.boolean().default(false),
  has_dentures: z.boolean().default(false),
  care_goals: z.array(z.string().trim().max(100)).min(1, "Vui lòng chọn ít nhất một mục tiêu chăm sóc").max(10),
  dietary_habits: z.string().trim().max(500).optional(),
  last_dental_visit: z.string().trim().max(100).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Vui lòng xác nhận đồng ý gửi thông tin hồ sơ chăm sóc đến dịch vụ trí tuệ nhân tạo.",
    }),
  }),
});

export const toggleTaskSchema = z.object({
  is_completed: z.boolean(),
});

export const habitLogUpsertSchema = z.object({
  log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày ghi nhận không hợp lệ"),
  brushing_morning: z.boolean(),
  brushing_evening: z.boolean(),
  flossing: z.boolean(),
  tongue_cleaning: z.boolean(),
  mouthwash: z.boolean(),
  water_flosser: z.boolean(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(2, "Họ tên cần ít nhất 2 ký tự").max(100),
  phone: z.string().trim().max(20).optional().nullable(),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  ai_consent_accepted: z.boolean().optional(),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Tên danh mục quá ngắn").max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(400).default(""),
  icon_name: z.string().trim().max(50).default("BookOpen"),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const adminArticleSchema = z.object({
  title: z.string().trim().min(5, "Tiêu đề cần ít nhất 5 ký tự").max(200),
  slug: z.string().trim().min(3).max(220).optional(),
  category_id: z.string().uuid("Danh mục không hợp lệ").nullable(),
  excerpt: z.string().trim().min(10, "Mô tả ngắn cần ít nhất 10 ký tự").max(500),
  content: z.string().trim().min(30, "Nội dung bài viết quá ngắn").max(30000),
  reading_time_minutes: z.number().int().min(1).max(60).default(5),
  source_reference: z.string().trim().max(300).optional().nullable(),
  is_published: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const adminSuggestedQuestionSchema = z.object({
  question: z.string().trim().min(5, "Câu hỏi quá ngắn").max(300),
  category: z.string().trim().min(2).max(80).default("Chung"),
  sort_order: z.number().int().min(0).max(999).default(0),
  is_active: z.boolean().default(true),
});

export const adminSettingUpdateSchema = z.object({
  key: z.string().trim().min(2).max(100),
  value: z.record(z.unknown()),
  description: z.string().trim().max(400).optional(),
  is_public: z.boolean().optional(),
});
