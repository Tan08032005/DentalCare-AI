-- DentalCare AI - Migration 004: PostgreSQL Table & Function Grants (Least Privilege with Strict RLS)
-- Fixes PostgreSQL 42501 "permission denied for table ..." on Supabase projects
-- while keeping Row Level Security (RLS) strictly enabled on every table.

-- 1. Schema usage grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- 2. Public read-only access for unauthenticated visitors (RLS still restricts to published/active/public rows)
GRANT SELECT ON TABLE
  public.article_categories,
  public.articles,
  public.suggested_questions,
  public.system_settings
TO anon;

-- 3. Authenticated user grants (RLS strictly enforces auth.uid() = user_id on all private tables
--    and public.is_admin() on CMS & settings tables)
GRANT SELECT, INSERT, UPDATE ON TABLE
  public.profiles
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.conversations,
  public.messages,
  public.symptom_assessments,
  public.oral_health_profiles,
  public.care_plans,
  public.care_plan_tasks,
  public.habit_logs,
  public.dental_images,
  public.image_assessments,
  public.notifications,
  public.article_categories,
  public.articles,
  public.suggested_questions,
  public.system_settings
TO authenticated;

-- Technical AI usage logs: append-only + read (RLS allows reading own logs or admin aggregate view)
GRANT SELECT, INSERT ON TABLE
  public.ai_usage_logs
TO authenticated;

-- 4. Backend privileged access for Supabase Secret Key (maps to service_role inside PostgREST/Auth)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- 5. Function execute grants
GRANT EXECUTE ON FUNCTION public.increment_article_views(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats() TO authenticated;

-- 6. Safe helper function to read current user's role without recursive RLS subqueries
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;

-- Refine profiles RLS policies: allow self-insert with role='user' only (for accounts created prior to trigger)
-- and use get_my_role() in UPDATE WITH CHECK to prevent role self-elevation cleanly.
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id AND role = 'user');

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = public.get_my_role()
  );

-- 7. Backfill profiles for any existing auth.users accounts created before migrations were applied
INSERT INTO public.profiles (id, email, full_name, role)
SELECT
  u.id,
  u.email,
  COALESCE(u.raw_user_meta_data->>'full_name', ''),
  'user'
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id
)
ON CONFLICT (id) DO NOTHING;

-- 8. Ensure future tables/sequences created in public remain accessible to service_role
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES TO service_role;

-- 9. Reload PostgREST schema cache so API picks up grants immediately
NOTIFY pgrst, 'reload schema';
