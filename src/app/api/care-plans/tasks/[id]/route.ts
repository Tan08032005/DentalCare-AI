import { NextResponse } from "next/server";
import {
  requireAuth,
  jsonError,
  isValidUuid,
  mapDatabaseErrorResponse,
} from "@/lib/api-helpers";
import { toggleTaskSchema } from "@/lib/validation/schemas";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse, supabase, user } = await requireAuth();
  if (errorResponse || !supabase || !user) return errorResponse!;

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return jsonError("Mã công việc không hợp lệ.", 400);
  }

  const body = await request.json().catch(() => null);
  const parsed = toggleTaskSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError("Trạng thái công việc không hợp lệ.", 400);
  }

  const { data, error } = await supabase
    .from("care_plan_tasks")
    .update({
      is_completed: parsed.data.is_completed,
      completed_at: parsed.data.is_completed ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .maybeSingle();

  if (error) {
    return mapDatabaseErrorResponse(
      "PATCH /api/care-plans/tasks/[id]",
      "update_care_plan_task",
      error,
      "Không thể cập nhật trạng thái công việc."
    );
  }

  if (!data) {
    return jsonError("Không tìm thấy công việc cần cập nhật.", 404);
  }

  return NextResponse.json({ task: data });
}
