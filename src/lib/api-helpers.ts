import "server-only";
import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { isPermissionDeniedError, logApiError } from "@/lib/logger";
import type { Profile } from "@/types/database";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

export function jsonError(message: string, status = 400, code?: string) {
  return NextResponse.json(
    { error: message, ...(code ? { code } : {}) },
    { status }
  );
}

export function mapDatabaseErrorResponse(
  route: string,
  operation: string,
  error: unknown,
  fallbackMessage: string
) {
  logApiError({ route, operation, error, statusCode: 500 });

  if (isPermissionDeniedError(error)) {
    return jsonError(
      "Cơ sở dữ liệu chưa được cấp quyền truy cập bảng cho vai trò hiện tại. Vui lòng chạy tệp migration 004_grants_and_rls_permissions.sql trên Supabase SQL Editor.",
      500,
      "DB_PERMISSION_DENIED"
    );
  }

  return jsonError(fallbackMessage, 500, "DATABASE_ERROR");
}

export async function requireAuth() {
  if (!isSupabaseConfigured()) {
    return {
      errorResponse: jsonError(
        "Hệ thống chưa được kết nối cơ sở dữ liệu Supabase. Vui lòng cấu hình NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
        503,
        "SUPABASE_NOT_CONFIGURED"
      ),
      supabase: null,
      user: null,
      profile: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      errorResponse: jsonError(
        "Bạn cần đăng nhập để sử dụng chức năng này.",
        401,
        "UNAUTHORIZED"
      ),
      supabase: null,
      user: null,
      profile: null,
    };
  }

  const { data: existingProfile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    logApiError({
      route: "requireAuth",
      operation: "select_profile",
      error: profileError,
      statusCode: 500,
    });
    if (isPermissionDeniedError(profileError)) {
      return {
        errorResponse: jsonError(
          "Cơ sở dữ liệu chưa được cấp quyền truy cập bảng. Vui lòng chạy tệp migration 004_grants_and_rls_permissions.sql trên Supabase SQL Editor.",
          500,
          "DB_PERMISSION_DENIED"
        ),
        supabase: null,
        user: null,
        profile: null,
      };
    }
  }

  let profile: Profile | null = (existingProfile as Profile | null) ?? null;

  // Auto-provision profile row if user signed up before migration trigger existed
  if (!profile && !profileError) {
    const fallbackName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : "";
    const { data: createdProfile, error: insertProfileError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email ?? null,
        full_name: fallbackName,
        role: "user",
      })
      .select("*")
      .maybeSingle();

    if (insertProfileError) {
      logApiError({
        route: "requireAuth",
        operation: "auto_create_profile",
        error: insertProfileError,
      });
    } else if (createdProfile) {
      profile = createdProfile as Profile;
    }
  }

  return { errorResponse: null, supabase, user, profile };
}

export async function requireAdmin() {
  const auth = await requireAuth();
  if (auth.errorResponse || !auth.supabase || !auth.user) {
    return auth;
  }

  if (auth.profile?.role !== "admin") {
    return {
      errorResponse: jsonError(
        "Bạn không có quyền quản trị để truy cập tài nguyên này.",
        403,
        "FORBIDDEN"
      ),
      supabase: null,
      user: null,
      profile: null,
    };
  }

  return auth;
}
