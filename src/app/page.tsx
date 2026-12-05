import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { HomeClient } from "@/components/home/home-client";
import type { Article } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredArticles: Article[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data } = await supabase
        .from("articles")
        .select("*, category:article_categories(*)")
        .eq("is_published", true)
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(3);
      featuredArticles = (data as Article[]) ?? [];
    } catch {
      featuredArticles = [];
    }
  }

  return <HomeClient featuredArticles={featuredArticles} />;
}
