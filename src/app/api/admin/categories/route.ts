import { NextResponse } from "next/server";
import {
  requireAdmin,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { adminCategorySchema } from "@/lib/validation/schemas";
import { slugifyVi } from "@/lib/utils";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("article_categories")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return mapDatabaseErrorResponse(
      "GET /api/admin/categories",
      "select_categories",
      error,
      "Không thể tải danh mục."
    );
  }
  return NextResponse.json({ categories: data ?? [] });
}

export async function POST(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = adminCategorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu danh mục không hợp lệ.", 400);
  }

  const slug = parsed.data.slug?.trim() || slugifyVi(parsed.data.name);

  const { data, error } = await supabase
    .from("article_categories")
    .insert({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      icon_name: parsed.data.icon_name,
      sort_order: parsed.data.sort_order,
    })
    .select("*")
    .single();

  if (error) {
    logApiError({
      route: "POST /api/admin/categories",
      operation: "insert_category",
      error,
      statusCode: 400,
    });
    return jsonError("Không thể tạo danh mục (có thể trùng đường dẫn slug).", 400);
  }

  return NextResponse.json({ category: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : null;
  if (!id || !isValidUuid(id)) return jsonError("Mã danh mục không hợp lệ.", 400);

  const parsed = adminCategorySchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.errors[0]?.message ?? "Dữ liệu danh mục không hợp lệ.", 400);
  }

  const slug = parsed.data.slug?.trim() || slugifyVi(parsed.data.name);

  const { data, error } = await supabase
    .from("article_categories")
    .update({
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      icon_name: parsed.data.icon_name,
      sort_order: parsed.data.sort_order,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    logApiError({
      route: "PATCH /api/admin/categories",
      operation: "update_category",
      error,
      statusCode: 400,
    });
    return jsonError("Không thể cập nhật danh mục.", 400);
  }

  return NextResponse.json({ category: data });
}

export async function DELETE(request: Request) {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !isValidUuid(id)) return jsonError("Mã danh mục không hợp lệ.", 400);

  const { error } = await supabase
    .from("article_categories")
    .delete()
    .eq("id", id);

  if (error) {
    return mapDatabaseErrorResponse(
      "DELETE /api/admin/categories",
      "delete_category",
      error,
      "Không thể xóa danh mục."
    );
  }
  return NextResponse.json({ deleted: true });
}
