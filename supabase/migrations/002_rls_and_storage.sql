-- DentalCare AI - Row Level Security (RLS), Admin Aggregate Functions & Storage Policies

-- Helper function to check whether the current authenticated user is an administrator
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.oral_health_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_plan_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dental_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.image_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.article_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggested_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- 1. profiles: users can read and update ONLY their own profile (role changes blocked by trigger + check)
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

-- 2. conversations: STRICTLY owner only (admins cannot view private conversations)
CREATE POLICY "conversations_all_own" ON public.conversations
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. messages: STRICTLY owner only
CREATE POLICY "messages_all_own" ON public.messages
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 4. symptom_assessments: STRICTLY owner only
CREATE POLICY "symptom_assessments_all_own" ON public.symptom_assessments
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. oral_health_profiles: STRICTLY owner only
CREATE POLICY "oral_health_profiles_all_own" ON public.oral_health_profiles
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 6. care_plans: STRICTLY owner only
CREATE POLICY "care_plans_all_own" ON public.care_plans
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 7. care_plan_tasks: STRICTLY owner only
CREATE POLICY "care_plan_tasks_all_own" ON public.care_plan_tasks
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8. habit_logs: STRICTLY owner only
CREATE POLICY "habit_logs_all_own" ON public.habit_logs
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 9. dental_images: STRICTLY owner only
CREATE POLICY "dental_images_all_own" ON public.dental_images
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 10. image_assessments: STRICTLY owner only
CREATE POLICY "image_assessments_all_own" ON public.image_assessments
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 11. notifications: STRICTLY owner only
CREATE POLICY "notifications_all_own" ON public.notifications
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 12. article_categories: public read, admin write
CREATE POLICY "article_categories_public_read" ON public.article_categories
  FOR SELECT USING (TRUE);

CREATE POLICY "article_categories_admin_insert" ON public.article_categories
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "article_categories_admin_update" ON public.article_categories
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "article_categories_admin_delete" ON public.article_categories
  FOR DELETE USING (public.is_admin());

-- 13. articles: published readable by anyone, all readable & writable by admin
CREATE POLICY "articles_public_read_published" ON public.articles
  FOR SELECT USING (is_published = TRUE OR public.is_admin());

CREATE POLICY "articles_admin_insert" ON public.articles
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "articles_admin_update" ON public.articles
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "articles_admin_delete" ON public.articles
  FOR DELETE USING (public.is_admin());

-- 14. suggested_questions: active readable by anyone, admin full management
CREATE POLICY "suggested_questions_public_read" ON public.suggested_questions
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "suggested_questions_admin_insert" ON public.suggested_questions
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "suggested_questions_admin_update" ON public.suggested_questions
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "suggested_questions_admin_delete" ON public.suggested_questions
  FOR DELETE USING (public.is_admin());

-- 15. ai_usage_logs: users can insert own log and read own count; admins can read all technical logs (no health data)
CREATE POLICY "ai_usage_logs_insert_own" ON public.ai_usage_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "ai_usage_logs_select_own_or_admin" ON public.ai_usage_logs
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- 16. system_settings: public settings readable by all, all readable & writable by admin
CREATE POLICY "system_settings_read" ON public.system_settings
  FOR SELECT USING (is_public = TRUE OR public.is_admin());

CREATE POLICY "system_settings_admin_insert" ON public.system_settings
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "system_settings_admin_update" ON public.system_settings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "system_settings_admin_delete" ON public.system_settings
  FOR DELETE USING (public.is_admin());

-- Aggregate admin statistics function (exposes ONLY counts, never private health content)
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_users BIGINT;
  v_new_users_30d BIGINT;
  v_total_ai_calls BIGINT;
  v_ai_calls_24h BIGINT;
  v_ai_errors_7d BIGINT;
  v_published_articles BIGINT;
  v_total_categories BIGINT;
  v_active_questions BIGINT;
  v_calls_by_feature JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Không có quyền truy cập thống kê quản trị.';
  END IF;

  SELECT COUNT(*) INTO v_total_users FROM public.profiles;
  SELECT COUNT(*) INTO v_new_users_30d FROM public.profiles WHERE created_at >= NOW() - INTERVAL '30 days';
  SELECT COUNT(*) INTO v_total_ai_calls FROM public.ai_usage_logs;
  SELECT COUNT(*) INTO v_ai_calls_24h FROM public.ai_usage_logs WHERE created_at >= NOW() - INTERVAL '24 hours';
  SELECT COUNT(*) INTO v_ai_errors_7d FROM public.ai_usage_logs WHERE status IN ('error', 'rate_limited') AND created_at >= NOW() - INTERVAL '7 days';
  SELECT COUNT(*) INTO v_published_articles FROM public.articles WHERE is_published = TRUE;
  SELECT COUNT(*) INTO v_total_categories FROM public.article_categories;
  SELECT COUNT(*) INTO v_active_questions FROM public.suggested_questions WHERE is_active = TRUE;

  SELECT COALESCE(
    jsonb_object_agg(feature, cnt),
    '{}'::jsonb
  )
  INTO v_calls_by_feature
  FROM (
    SELECT feature, COUNT(*) AS cnt
    FROM public.ai_usage_logs
    GROUP BY feature
  ) t;

  RETURN jsonb_build_object(
    'total_users', v_total_users,
    'new_users_30d', v_new_users_30d,
    'total_ai_calls', v_total_ai_calls,
    'ai_calls_24h', v_ai_calls_24h,
    'ai_errors_7d', v_ai_errors_7d,
    'published_articles', v_published_articles,
    'total_categories', v_total_categories,
    'active_questions', v_active_questions,
    'calls_by_feature', v_calls_by_feature
  );
END;
$$;

-- Safe article view count increment function
CREATE OR REPLACE FUNCTION public.increment_article_views(article_slug TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.articles
  SET view_count = view_count + 1
  WHERE slug = article_slug AND is_published = TRUE;
END;
$$;

-- Private Storage bucket for dental images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dental-images',
  'dental-images',
  FALSE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies: users can only access files under their own user_id/ prefix
DROP POLICY IF EXISTS "dental_images_storage_select_own" ON storage.objects;
CREATE POLICY "dental_images_storage_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'dental-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "dental_images_storage_insert_own" ON storage.objects;
CREATE POLICY "dental_images_storage_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'dental-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "dental_images_storage_delete_own" ON storage.objects;
CREATE POLICY "dental_images_storage_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'dental-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
