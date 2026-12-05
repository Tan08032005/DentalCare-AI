import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "@/lib/env";
import {
  getSupabaseSecretKey,
  isSupabaseSecretConfigured,
} from "@/lib/env.server";

/**
 * Server-only Supabase privileged client using SUPABASE_SECRET_KEY.
 * Strictly reserved for backend administrative operations such as deleting
 * auth.users upon verified user-initiated account deletion.
 * NEVER import this module from any Client Component.
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseSecretConfigured()) {
    throw new Error(
      "Thiếu cấu hình SUPABASE_SECRET_KEY phía máy chủ cho thao tác cần quyền đặc biệt này."
    );
  }

  return createClient(getSupabaseUrl(), getSupabaseSecretKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
