import { NextResponse } from "next/server";
import {
  requireAdmin,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { adminArticleSchema } from "@/lib/validation/schemas";
import { slugifyVi } from "@/lib/utils";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("articles")
    .select("*, category:article_categories(id, name, slug)")
    .order("created_at", { ascending: false });

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/admin/articles",
      "select_articles",
      error,
      "Không thể tải danh sách bài viết."
    );
  }
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAdmin();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = adminArticleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu bài viết không hợp lệ.", 400);
  }

  const slug = parsed.data.slug?.trim() || slugifyVi(parsed.data.title);

  const { data, error } = await supabase
    .from("articles")
    .insert({
      title: parsed.data.title,
      slug,
      category_id: parsed.data.category_id,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      reading_time_minutes: parsed.data.reading_time_minutes,
      source_reference: parsed.data.source_reference || null,
      is_published: parsed.data.is_published,
      is_featured: parsed.data.is_featured,
      author_id: user.id,
    })
    .select("*, category:article_categories(id, name, slug)")
    .single();

  if (error) {
    logApiError({
      route: "POST /api/admin/articles",
      operation: "insert_article",
      error,
      statusCode: 400,
    });
    return jsonError("Không thể tạo bài viết (có thể đường dẫn slug đã tồn tại).", 400);
  }

  return NextResponse.json({ article: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id || !isValidUuid(id)) return jsonError("Mã bài viết không hợp lệ.", 400);

  const parsed = adminArticleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu bài viết không hợp lệ.", 400);
  }

  const slug = parsed.data.slug?.trim() || slugifyVi(parsed.data.title);

  const { data, error } = await supabase
    .from("articles")
    .update({
      title: parsed.data.title,
      slug,
      category_id: parsed.data.category_id,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      reading_time_minutes: parsed.data.reading_time_minutes,
      source_reference: parsed.data.source_reference || null,
      is_published: parsed.data.is_published,
      is_featured: parsed.data.is_featured,
    })
    .eq("id", id)
    .select("*, category:article_categories(id, name, slug)")
    .single();

  if (error || !data) {
    logApiError({
      route: "PATCH /api/admin/articles",
      operation: "update_article",
      error,
      statusCode: 400,
    });
    return jsonError("Không thể cập nhật bài viết.", 400);
  }

  return NextResponse.json({ article: data });
}

export async function DELETE(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !isValidUuid(id)) return jsonError("Mã bài viết không hợp lệ.", 400);

  const { error } = await supabase.from("articles").delete().eq("id", id);
  if (error) {
    return mapDatabaseErrorResponse(
      "DELETE /api/admin/articles",
      "delete_article",
      error,
      "Không thể xóa bài viết."
    );
  }
  return NextResponse.json({ deleted: true });
}
