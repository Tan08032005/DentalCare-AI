-- DentalCare AI - Initial Database Schema Migration
-- Compatible with Supabase PostgreSQL

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper function for automatic updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  date_of_birth DATE,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  ai_consent_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  ai_consent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. conversations
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Cuộc trò chuyện mới',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  urgency_flag BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. symptom_assessments
CREATE TABLE IF NOT EXISTS public.symptom_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pain_location TEXT NOT NULL,
  symptoms TEXT[] NOT NULL DEFAULT '{}',
  pain_level INTEGER NOT NULL CHECK (pain_level >= 0 AND pain_level <= 10),
  duration TEXT NOT NULL,
  has_swelling BOOLEAN NOT NULL DEFAULT FALSE,
  has_bleeding BOOLEAN NOT NULL DEFAULT FALSE,
  has_fever BOOLEAN NOT NULL DEFAULT FALSE,
  has_emergency_signs BOOLEAN NOT NULL DEFAULT FALSE,
  additional_notes TEXT,
  triage_level TEXT NOT NULL CHECK (triage_level IN ('home_care', 'schedule_visit', 'emergency')),
  ai_summary TEXT NOT NULL,
  immediate_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  care_roadmap JSONB NOT NULL DEFAULT '[]'::jsonb,
  warning_signs JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_timeframe TEXT NOT NULL,
  disclaimer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. oral_health_profiles
CREATE TABLE IF NOT EXISTS public.oral_health_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  age INTEGER CHECK (age IS NULL OR (age >= 1 AND age <= 120)),
  age_group TEXT NOT NULL DEFAULT 'adult',
  brushing_frequency TEXT NOT NULL DEFAULT 'twice_daily',
  flossing_frequency TEXT NOT NULL DEFAULT 'sometimes',
  uses_water_flosser BOOLEAN NOT NULL DEFAULT FALSE,
  uses_mouthwash BOOLEAN NOT NULL DEFAULT FALSE,
  dental_conditions TEXT[] NOT NULL DEFAULT '{}',
  has_braces BOOLEAN NOT NULL DEFAULT FALSE,
  has_dentures BOOLEAN NOT NULL DEFAULT FALSE,
  care_goals TEXT[] NOT NULL DEFAULT '{}',
  dietary_habits TEXT,
  last_dental_visit TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. care_plans
CREATE TABLE IF NOT EXISTS public.care_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  immediate_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  dietary_recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  checkup_milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_generated BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. care_plan_tasks
CREATE TABLE IF NOT EXISTS public.care_plan_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  care_plan_id UUID NOT NULL REFERENCES public.care_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  period TEXT NOT NULL CHECK (period IN ('morning', 'evening', 'weekly', 'diet', 'milestone')),
  frequency TEXT NOT NULL DEFAULT 'Hằng ngày',
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. habit_logs
CREATE TABLE IF NOT EXISTS public.habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  brushing_morning BOOLEAN NOT NULL DEFAULT FALSE,
  brushing_evening BOOLEAN NOT NULL DEFAULT FALSE,
  flossing BOOLEAN NOT NULL DEFAULT FALSE,
  tongue_cleaning BOOLEAN NOT NULL DEFAULT FALSE,
  mouthwash BOOLEAN NOT NULL DEFAULT FALSE,
  water_flosser BOOLEAN NOT NULL DEFAULT FALSE,
  completed_task_ids UUID[] NOT NULL DEFAULT '{}',
  completion_rate INTEGER NOT NULL DEFAULT 0 CHECK (completion_rate >= 0 AND completion_rate <= 100),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT habit_logs_user_date_unique UNIQUE (user_id, log_date)
);

-- 9. dental_images
CREATE TABLE IF NOT EXISTS public.dental_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL CHECK (file_size > 0 AND file_size <= 5242880),
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. image_assessments
CREATE TABLE IF NOT EXISTS public.image_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_id UUID NOT NULL REFERENCES public.dental_images(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_quality TEXT NOT NULL CHECK (image_quality IN ('clear', 'unclear', 'unusable')),
  quality_warning TEXT,
  observable_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  dentist_discussion_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  immediate_actions JSONB NOT NULL DEFAULT '[]'::jsonb,
  care_roadmap JSONB NOT NULL DEFAULT '[]'::jsonb,
  warning_timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
  urgency_level TEXT NOT NULL CHECK (urgency_level IN ('home_care', 'schedule_visit', 'emergency')),
  disclaimer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. article_categories
CREATE TABLE IF NOT EXISTS public.article_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  icon_name TEXT NOT NULL DEFAULT 'BookOpen',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. articles
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.article_categories(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  reading_time_minutes INTEGER NOT NULL DEFAULT 5,
  source_reference TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  view_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. suggested_questions
CREATE TABLE IF NOT EXISTS public.suggested_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Chung',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'reminder' CHECK (type IN ('reminder', 'info', 'warning', 'achievement')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. ai_usage_logs (Technical metrics only - NEVER stores sensitive health content)
CREATE TABLE IF NOT EXISTS public.ai_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  feature TEXT NOT NULL CHECK (feature IN ('chat', 'symptom_assessment', 'care_plan', 'image_assessment')),
  model TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'rate_limited')),
  latency_ms INTEGER,
  error_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. system_settings
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT NOT NULL DEFAULT '',
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for frequent queries
CREATE INDEX IF NOT EXISTS idx_conversations_user_last_msg ON public.conversations(user_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON public.messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON public.messages(user_id);
CREATE INDEX IF NOT EXISTS idx_symptom_assessments_user_created ON public.symptom_assessments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_care_plans_user_status ON public.care_plans(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_care_plan_tasks_plan_period ON public.care_plan_tasks(care_plan_id, period, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_care_plan_tasks_user ON public.care_plan_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_habit_logs_user_date ON public.habit_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_dental_images_user_created ON public.dental_images(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_image_assessments_user_created ON public.image_assessments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_image_assessments_image_id ON public.image_assessments(image_id);
CREATE INDEX IF NOT EXISTS idx_articles_category_published ON public.articles(category_id, is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_suggested_questions_active ON public.suggested_questions(is_active, sort_order ASC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_created ON public.ai_usage_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_logs_user_feature_created ON public.ai_usage_logs(user_id, feature, created_at DESC);

-- Triggers for updated_at on all tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'profiles', 'conversations', 'messages', 'symptom_assessments',
    'oral_health_profiles', 'care_plans', 'care_plan_tasks', 'habit_logs',
    'dental_images', 'image_assessments', 'article_categories', 'articles',
    'suggested_questions', 'notifications', 'ai_usage_logs', 'system_settings'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS set_updated_at_%I ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER set_updated_at_%I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- Automatically create a user profile when a new auth user signs up (always role = 'user')
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.notifications (user_id, title, message, type, action_url)
  VALUES (
    NEW.id,
    'Chào mừng bạn đến với DentalCare AI',
    'Hãy bắt đầu bằng việc thiết lập kế hoạch chăm sóc răng miệng cá nhân hoặc đặt câu hỏi cho trợ lý nha khoa.',
    'info',
    '/care-plan'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Prevent users from self-elevating their role to admin via Publishable Key sessions.
-- Allows privileged execution from Supabase Secret Key or SQL Editor (postgres / supabase_admin).
CREATE OR REPLACE FUNCTION public.prevent_role_self_elevation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF current_user NOT IN ('postgres', 'supabase_admin')
       AND current_setting('role', true) IS DISTINCT FROM 'service_role' THEN
      RAISE EXCEPTION 'Không được phép tự thay đổi quyền tài khoản.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_profile_role_change ON public.profiles;
CREATE TRIGGER guard_profile_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_role_self_elevation();
