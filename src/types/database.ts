export type UserRole = "user" | "admin";

export type TriageLevel = "home_care" | "schedule_visit" | "emergency";

export type CarePlanPeriod =
  | "morning"
  | "evening"
  | "weekly"
  | "diet"
  | "milestone";

export type ImageQuality = "clear" | "unclear" | "unusable";

export type AiFeatureType =
  | "chat"
  | "symptom_assessment"
  | "care_plan"
  | "image_assessment";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string;
  avatar_url: string | null;
  date_of_birth: string | null;
  phone: string | null;
  role: UserRole;
  ai_consent_accepted: boolean;
  ai_consent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  urgency_flag: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface SymptomAssessment {
  id: string;
  user_id: string;
  pain_location: string;
  symptoms: string[];
  pain_level: number;
  duration: string;
  has_swelling: boolean;
  has_bleeding: boolean;
  has_fever: boolean;
  has_emergency_signs: boolean;
  additional_notes: string | null;
  triage_level: TriageLevel;
  ai_summary: string;
  immediate_actions: string[];
  care_roadmap: string[];
  warning_signs: string[];
  recommended_timeframe: string;
  disclaimer: string;
  created_at: string;
  updated_at: string;
}

export interface OralHealthProfile {
  id: string;
  user_id: string;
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
  dietary_habits: string | null;
  last_dental_visit: string | null;
  created_at: string;
  updated_at: string;
}

export interface CarePlan {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  status: "active" | "archived";
  immediate_actions: string[];
  dietary_recommendations: string[];
  checkup_milestones: string[];
  ai_generated: boolean;
  created_at: string;
  updated_at: string;
  tasks?: CarePlanTask[];
}

export interface CarePlanTask {
  id: string;
  care_plan_id: string;
  user_id: string;
  title: string;
  description: string;
  period: CarePlanPeriod;
  frequency: string;
  is_completed: boolean;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  log_date: string;
  brushing_morning: boolean;
  brushing_evening: boolean;
  flossing: boolean;
  tongue_cleaning: boolean;
  mouthwash: boolean;
  water_flosser: boolean;
  completed_task_ids: string[];
  completion_rate: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface DentalImage {
  id: string;
  user_id: string;
  storage_path: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  consent_given: boolean;
  created_at: string;
  updated_at: string;
  signed_url?: string | null;
  assessment?: ImageAssessment | null;
}

export interface ImageAssessment {
  id: string;
  image_id: string;
  user_id: string;
  image_quality: ImageQuality;
  quality_warning: string | null;
  observable_features: string[];
  dentist_discussion_points: string[];
  immediate_actions: string[];
  care_roadmap: string[];
  warning_timeline: string[];
  urgency_level: TriageLevel;
  disclaimer: string;
  created_at: string;
  updated_at: string;
}

export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon_name: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  category_id: string | null;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  reading_time_minutes: number;
  source_reference: string | null;
  is_published: boolean;
  is_featured: boolean;
  author_id: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
  category?: ArticleCategory | null;
}

export interface SuggestedQuestion {
  id: string;
  question: string;
  category: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "reminder" | "info" | "warning" | "achievement";
  is_read: boolean;
  action_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AiUsageLog {
  id: string;
  user_id: string | null;
  feature: AiFeatureType;
  model: string;
  status: "success" | "error" | "rate_limited";
  latency_ms: number | null;
  error_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface SystemSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  description: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminDashboardStats {
  total_users: number;
  new_users_30d: number;
  total_ai_calls: number;
  ai_calls_24h: number;
  ai_errors_7d: number;
  published_articles: number;
  total_categories: number;
  active_questions: number;
  calls_by_feature: Record<string, number>;
}
