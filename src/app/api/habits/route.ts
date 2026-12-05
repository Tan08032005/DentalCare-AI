import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { habitLogUpsertSchema } from "@/lib/validation/schemas";
import { calculateHabitCompletionRate, getTodayDateString } from "@/lib/utils";

export async function GET() {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const startDate = thirtyDaysAgo.toISOString().slice(0, 10);

  const [logsRes, activePlanRes] = await Promise.all([
    supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", user.id)
      .gte("log_date", startDate)
      .order("log_date", { ascending: false }),
    supabase
      .from("care_plans")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  if (logsRes.error) {
    return mapDatabaseErrorResponse(
      "GET /api/habits",
      "select_habit_logs",
      logsRes.error,
      "Không thể tải dữ liệu theo dõi thói quen."
    );
  }

  let planCompletionRate = 0;
  if (activePlanRes.data?.id) {
    const { data: tasks } = await supabase
      .from("care_plan_tasks")
      .select("is_completed")
      .eq("care_plan_id", activePlanRes.data.id)
      .eq("user_id", user.id);

    if (tasks && tasks.length > 0) {
      const completedCount = tasks.filter((t) => t.is_completed).length;
      planCompletionRate = Math.round((completedCount / tasks.length) * 100);
    }
  }

  const logs = logsRes.data ?? [];
  const todayStr = getTodayDateString();
  const todayLog = logs.find((l) => l.log_date === todayStr) ?? null;

  let streak = 0;
  const logByDate = new Map(logs.map((l) => [l.log_date, l]));
  const cursor = new Date();
  for (let i = 0; i < 31; i++) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    const d = String(cursor.getDate()).padStart(2, "0");
    const key = `${y}-${m}-${d}`;
    const entry = logByDate.get(key);
    if (entry && entry.completion_rate >= 60) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return NextResponse.json({
    logs,
    todayLog,
    streak,
    planCompletionRate,
  });
}

export async function POST(request: Request) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const body = await request.json().catch(() => null);
  const parsed = habitLogUpsertSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      parsed.error.errors[0]?.message ?? "Dữ liệu nhật ký thói quen chưa hợp lệ.",
      400
    );
  }

  const completionRate = calculateHabitCompletionRate(parsed.data);

  const { data, error } = await supabase
    .from("habit_logs")
    .upsert(
      {
        user_id: user.id,
        log_date: parsed.data.log_date,
        brushing_morning: parsed.data.brushing_morning,
        brushing_evening: parsed.data.brushing_evening,
        flossing: parsed.data.flossing,
        tongue_cleaning: parsed.data.tongue_cleaning,
        mouthwash: parsed.data.mouthwash,
        water_flosser: parsed.data.water_flosser,
        completion_rate: completionRate,
        notes: parsed.data.notes ?? null,
      },
      { onConflict: "user_id,log_date" }
    )
    .select("*")
    .single();

  if (error || !data) {
    return mapDatabaseErrorResponse(
      "POST /api/habits",
      "upsert_habit_log",
      error,
      "Không thể lưu nhật ký thói quen."
    );
  }

  if (completionRate === 100) {
    const { count } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("type", "achievement")
      .gte("created_at", `${parsed.data.log_date}T00:00:00Z`);

    if (!count || count === 0) {
      await supabase.from("notifications").insert({
        user_id: user.id,
        title: "Hoàn thành xuất sắc thói quen hôm nay",
        message: "Bạn đã hoàn thành đầy đủ các bước chăm sóc răng miệng trong ngày. Hãy tiếp tục duy trì nhé.",
        type: "achievement",
        action_url: "/habits",
      });
    }
  }

  return NextResponse.json({ log: data });
}
