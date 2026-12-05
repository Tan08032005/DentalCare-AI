import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { mapDatabaseErrorResponse } from "@/lib/api-helpers";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      categories: [],
      articles: [],
      configured: false,
    });
  }

  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get("category")?.trim() || "";
  const query = searchParams.get("q")?.trim() || "";

  const supabase = await createServerSupabaseClient();

  const { data: categories, error: catErr } = await supabase
    .from("article_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (catErr) {
    return mapDatabaseErrorResponse(
      "GET /api/articles",
      "select_article_categories",
      catErr,
      "Không thể tải danh mục kiến thức."
    );
  }

  let articleQuery = supabase
    .from("articles")
    .select("*, category:article_categories(*)")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (categorySlug && categorySlug !== "all") {
    const matchedCat = (categories ?? []).find((c) => c.slug === categorySlug);
    if (matchedCat) {
      articleQuery = articleQuery.eq("category_id", matchedCat.id);
    }
  }

  if (query) {
    const safeQuery = query.replace(/[%_,]/g, "");
    if (safeQuery) {
      articleQuery = articleQuery.or(
        `title.ilike.%${safeQuery}%,excerpt.ilike.%${safeQuery}%`
      );
    }
  }

  const { data: articles, error: artErr } = await articleQuery;

  if (artErr) {
    return mapDatabaseErrorResponse(
      "GET /api/articles",
      "select_articles",
      artErr,
      "Không thể tải danh sách bài viết."
    );
  }

  return NextResponse.json({
    categories: categories ?? [],
    articles: articles ?? [],
    configured: true,
  });
}
