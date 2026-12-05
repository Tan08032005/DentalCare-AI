import { NextResponse } from "next/server";
import { requireAdmin, mapDatabaseErrorResponse } from "@/lib/api-helpers";
import { logApiError } from "@/lib/logger";

export async function GET() {
  const { errorResponse, supabase } = await requireAdmin();
  if (errorResponse || !supabase) return errorResponse!;

  const [statsRes, logsRes] = await Promise.all([
    supabase.rpc("get_admin_dashboard_stats"),
    supabase
      .from("ai_usage_logs")
      .select("id, feature, model, status, latency_ms, error_code, created_at")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  if (statsRes.error) {
    return mapDatabaseErrorResponse(
      "GET /api/admin/stats",
      "rpc_get_admin_dashboard_stats",
      statsRes.error,
      "Không thể tải thống kê hệ thống."
    );
  }

  if (logsRes.error) {
    logApiError({
      route: "GET /api/admin/stats",
      operation: "select_ai_usage_logs",
      error: logsRes.error,
    });
  }

  return NextResponse.json({
    stats: statsRes.data,
    recentLogs: logsRes.data ?? [],
  });
}
