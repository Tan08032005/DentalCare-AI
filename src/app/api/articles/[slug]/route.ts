import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { jsonError, mapDatabaseErrorResponse } from "@/lib/api-helpers";
import { logApiError } from "@/lib/logger";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!isSupabaseConfigured()) {
    return jsonError("Cơ sở dữ liệu chưa được cấu hình.", 503);
  }

  const { slug } = await context.params;
  const supabase = await createServerSupabaseClient();

  const { data: article, error } = await supabase
    .from("articles")
    .select("*, category:article_categories(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/articles/[slug]",
      "select_article_by_slug",
      error,
      "Không thể tải chi tiết bài viết."
    );
  }

  if (!article) {
    return jsonError("Không tìm thấy bài viết.", 404);
  }

  const { error: rpcError } = await supabase.rpc("increment_article_views", {
    article_slug: slug,
  });
  if (rpcError) {
    logApiError({
      route: "GET /api/articles/[slug]",
      operation: "increment_article_views",
      error: rpcError,
    });
  }

  const { data: related } = await supabase
    .from("articles")
    .select("id, slug, title, excerpt, reading_time_minutes, created_at")
    .eq("is_published", true)
    .eq("category_id", article.category_id)
    .neq("id", article.id)
    .limit(3);

  return NextResponse.json({
    article,
    related: related ?? [],
  });
}
