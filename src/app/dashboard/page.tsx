import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  MessageSquareHeart,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { formatDateTimeVi, getTodayDateString } from "@/lib/utils";
import type {
  CarePlan,
  CarePlanTask,
  Conversation,
  HabitLog,
  SymptomAssessment,
} from "@/types/database";

export const dynamic = "force-dynamic";

const TRIAGE_LABELS: Record<
  SymptomAssessment["triage_level"],
  { text: string; variant: "success" | "warning" | "destructive" }
> = {
  home_care: { text: "Theo dõi tại nhà", variant: "success" },
  schedule_visit: { text: "Nên hẹn khám nha sĩ", variant: "warning" },
  emergency: { text: "Cần đánh giá khẩn cấp", variant: "destructive" },
};

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container py-16 text-center space-y-4 max-w-xl">
        <h1 className="text-2xl font-bold text-slate-900">
          Chưa kết nối cơ sở dữ liệu Supabase
        </h1>
        <p className="text-sm text-slate-600">
          Vui lòng cấu hình biến môi trường Supabase theo tệp hướng dẫn triển
          khai để sử dụng trang tổng quan cá nhân.
        </p>
        <Button asChild>
          <Link href="/">Quay lại trang chủ</Link>
        </Button>
      </div>
    );
  }

  const { supabase, user, profile } = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const todayStr = getTodayDateString();

  const [
    convRes,
    symptomRes,
    planRes,
    habitRes,
  ] = await Promise.all([
    supabase
      .from("conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("last_message_at", { ascending: false })
      .limit(4),
    supabase
      .from("symptom_assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("care_plans")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("log_date", { ascending: false })
      .limit(7),
  ]);

  const conversations = (convRes.data ?? []) as Conversation[];
  const symptoms = (symptomRes.data ?? []) as SymptomAssessment[];
  const activePlan = (planRes.data ?? null) as CarePlan | null;
  const recentHabits = (habitRes.data ?? []) as HabitLog[];
  const todayHabit = recentHabits.find((h) => h.log_date === todayStr) ?? null;

  let planTasks: CarePlanTask[] = [];
  if (activePlan) {
    const { data: taskRows } = await supabase
      .from("care_plan_tasks")
      .select("*")
      .eq("care_plan_id", activePlan.id)
      .eq("user_id", user.id)
      .order("sort_order", { ascending: true });
    planTasks = (taskRows ?? []) as CarePlanTask[];
  }

  const dailyTasks = planTasks.filter(
    (t) => t.period === "morning" || t.period === "evening"
  );
  const completedPlanTasks = planTasks.filter((t) => t.is_completed).length;
  const planRate =
    planTasks.length > 0
      ? Math.round((completedPlanTasks / planTasks.length) * 100)
      : 0;
  const todayRate = todayHabit?.completion_rate ?? 0;

  const displayName =
    profile?.full_name?.trim() || user.email?.split("@")[0] || "Bạn";

  const personalizedTips: string[] = [];
  if (!todayHabit?.brushing_morning || !todayHabit?.brushing_evening) {
    personalizedTips.push(
      "Đừng quên hoàn tất đủ hai lần chải răng sáng và tối hôm nay rồi cập nhật trong mục Theo dõi thói quen."
    );
  }
  if (!todayHabit?.flossing) {
    personalizedTips.push(
      "Hãy dành 2 phút dùng chỉ nha khoa trước khi đánh răng buổi tối để làm sạch kẽ răng hiệu quả."
    );
  }
  if (!activePlan) {
    personalizedTips.push(
      "Bạn chưa có kế hoạch chăm sóc cá nhân. Hãy tạo ngay kế hoạch phù hợp với độ tuổi và mục tiêu răng miệng của bạn."
    );
  }
  if (symptoms[0]?.triage_level === "schedule_visit") {
    personalizedTips.push(
      "Kết quả đánh giá triệu chứng gần nhất khuyến nghị bạn sắp xếp lịch khám nha sĩ trong thời gian sớm."
    );
  }
  if (personalizedTips.length === 0) {
    personalizedTips.push(
      "Bạn đang duy trì thói quen chăm sóc răng miệng rất tốt. Hãy nhớ lịch khám và lấy vôi răng định kỳ mỗi sáu tháng."
    );
  }

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-dental-gradient p-6 sm:p-8 text-white shadow-soft-lg flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <User className="h-3.5 w-3.5" />
            Trang tổng quan cá nhân • {user.email}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Xin chào, {displayName}
          </h1>
          <p className="text-sm text-sky-100 max-w-2xl leading-relaxed">
            Theo dõi tiến độ chăm sóc răng miệng hôm nay, xem lại lịch sử tư vấn
            trí tuệ nhân tạo và hoàn thành các nhiệm vụ bảo vệ nụ cười của bạn.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button
            variant="outline"
            asChild
            className="bg-white text-sky-900 border-white hover:bg-sky-50"
          >
            <Link href="/chat">
              <MessageSquareHeart className="h-4 w-4" />
              Tư vấn AI ngay
            </Link>
          </Button>
          {profile?.role === "admin" && (
            <Button
              variant="secondary"
              asChild
              className="bg-sky-950/35 text-white border-white/25 hover:bg-sky-950/50"
            >
              <Link href="/admin">
                <Shield className="h-4 w-4" />
                Trang quản trị
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tiến độ thói quen hôm nay</CardDescription>
            <CardTitle className="text-3xl text-sky-700">{todayRate}%</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={todayRate} />
            <Link
              href="/habits"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Cập nhật nhật ký hôm nay <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tiến độ kế hoạch cá nhân</CardDescription>
            <CardTitle className="text-3xl text-teal-700">{planRate}%</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={planRate} />
            <Link
              href="/care-plan"
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
            >
              {activePlan ? "Xem chi tiết kế hoạch" : "Tạo kế hoạch mới"}{" "}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Hội thoại tư vấn đã lưu</CardDescription>
            <CardTitle className="text-3xl text-slate-900">
              {conversations.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/chat"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Mở trợ lý nha khoa AI <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Đánh giá triệu chứng gần nhất</CardDescription>
            <CardTitle className="text-lg">
              {symptoms[0] ? (
                <Badge variant={TRIAGE_LABELS[symptoms[0].triage_level].variant}>
                  {TRIAGE_LABELS[symptoms[0].triage_level].text}
                </Badge>
              ) : (
                <span className="text-slate-400 text-base font-medium">
                  Chưa có bản ghi
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/symptom-checker"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
            >
              Kiểm tra triệu chứng mới <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Daily tasks + Active Care Plan */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-sky-600" />
                  Các nhiệm vụ chăm sóc trong ngày
                </CardTitle>
                <CardDescription>
                  {activePlan
                    ? activePlan.title
                    : "Chưa có kế hoạch cá nhân đang hoạt động"}
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/care-plan">Quản lý</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {dailyTasks.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-sky-200 p-6 text-center space-y-3">
                  <Sparkles className="mx-auto h-8 w-8 text-sky-500" />
                  <p className="text-sm text-slate-600">
                    Hãy tạo kế hoạch chăm sóc cá nhân hóa để nhận danh sách việc
                    cần làm buổi sáng và buổi tối.
                  </p>
                  <Button size="sm" asChild>
                    <Link href="/care-plan">Lập kế hoạch ngay</Link>
                  </Button>
                </div>
              ) : (
                dailyTasks.slice(0, 6).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5 bg-slate-50/50"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          task.is_completed ? "text-emerald-600" : "text-slate-300"
                        }`}
                      />
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            task.is_completed
                              ? "line-through text-slate-400"
                              : "text-slate-900"
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 line-clamp-1">
                          {task.description}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {task.period === "morning" ? "Buổi sáng" : "Buổi tối"}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Latest Consultations */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquareHeart className="h-5 w-5 text-teal-600" />
                  Lịch sử tư vấn gần nhất
                </CardTitle>
                <CardDescription>
                  Tiếp tục nhanh các cuộc hội thoại cùng DentalCare AI.
                </CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/chat">Mở trò chuyện</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {conversations.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Bạn chưa có cuộc hội thoại nào. Hãy bắt đầu hỏi trợ lý nha
                  khoa AI.
                </p>
              ) : (
                conversations.map((conv) => (
                  <Link
                    key={conv.id}
                    href="/chat"
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 hover:border-sky-200 hover:bg-sky-50/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {conv.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        Cập nhật {formatDateTimeVi(conv.last_message_at)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Personalized Tips + Recent Symptoms + Quick Shortcuts */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-teal-200/80 bg-teal-50/40">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-teal-950">
                <Lightbulb className="h-5 w-5 text-teal-600" />
                Gợi ý chăm sóc phù hợp hôm nay
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {personalizedTips.map((tip) => (
                <div
                  key={tip}
                  className="flex items-start gap-2.5 rounded-xl bg-white/90 border border-teal-100 p-3 text-sm text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-5 w-5 text-sky-600" />
                Đánh giá triệu chứng gần đây
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/symptom-checker">Xem thêm</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {symptoms.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có bản ghi đánh giá triệu chứng nào.
                </p>
              ) : (
                symptoms.map((sym) => (
                  <div
                    key={sym.id}
                    className="rounded-xl border border-slate-100 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {sym.pain_location}
                      </p>
                      <Badge variant={TRIAGE_LABELS[sym.triage_level].variant}>
                        {TRIAGE_LABELS[sym.triage_level].text}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {sym.ai_summary}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDateTimeVi(sym.created_at)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lối tắt nhanh</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" asChild className="justify-start">
                <Link href="/habits">
                  <CalendarCheck className="h-4 w-4 text-sky-600" />
                  Nhật ký thói quen
                </Link>
              </Button>
              <Button variant="outline" asChild className="justify-start">
                <Link href="/image-review">
                  <Camera className="h-4 w-4 text-teal-600" />
                  Xem xét ảnh
                </Link>
              </Button>
              <Button variant="outline" asChild className="justify-start">
                <Link href="/guides">
                  <Sparkles className="h-4 w-4 text-sky-600" />
                  Hướng dẫn vệ sinh
                </Link>
              </Button>
              <Button variant="outline" asChild className="justify-start">
                <Link href="/account">
                  <User className="h-4 w-4 text-teal-600" />
                  Tài khoản
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <MedicalDisclaimer />
    </div>
  );
}
