"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Apple,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Moon,
  RefreshCw,
  Sparkles,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AiConsentBox } from "@/components/shared/consent-box";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { cn, formatDateVi } from "@/lib/utils";
import type { CarePlan, CarePlanTask, OralHealthProfile } from "@/types/database";

const CONDITION_OPTIONS = [
  "Răng nhạy cảm ê buốt",
  "Dễ chảy máu chân răng",
  "Dễ tích tụ vôi răng",
  "Hơi thở có mùi buổi sáng",
  "Từng bị sâu răng",
  "Mọc răng khôn",
  "Khô miệng",
];

const GOAL_OPTIONS = [
  "Phòng ngừa sâu răng hiệu quả",
  "Cải thiện sức khỏe nướu, giảm chảy máu",
  "Giảm ê buốt men răng",
  "Duy trì hơi thở thơm tho suốt ngày",
  "Chăm sóc răng khi chỉnh nha đúng cách",
  "Xây dựng lịch chăm sóc đều đặn lâu dài",
];

export default function CarePlanPage() {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showBuilder, setShowBuilder] = useState(false);
  const [activePlan, setActivePlan] = useState<CarePlan | null>(null);
  const [historyPlans, setHistoryPlans] = useState<CarePlan[]>([]);

  // Form state
  const [age, setAge] = useState<string>("25");
  const [ageGroup, setAgeGroup] = useState("Người trưởng thành");
  const [brushingFrequency, setBrushingFrequency] = useState("2 lần mỗi ngày");
  const [flossingFrequency, setFlossingFrequency] = useState("Thỉnh thoảng");
  const [usesWaterFlosser, setUsesWaterFlosser] = useState(false);
  const [usesMouthwash, setUsesMouthwash] = useState(false);
  const [hasBraces, setHasBraces] = useState(false);
  const [hasDentures, setHasDentures] = useState(false);
  const [dentalConditions, setDentalConditions] = useState<string[]>([]);
  const [careGoals, setCareGoals] = useState<string[]>([
    "Phòng ngừa sâu răng hiệu quả",
    "Xây dựng lịch chăm sóc đều đặn lâu dài",
  ]);
  const [dietaryHabits, setDietaryHabits] = useState("");
  const [lastDentalVisit, setLastDentalVisit] = useState("Trên 6 tháng trước");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const loadPlanData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/care-plans");
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể tải kế hoạch chăm sóc.");
        return;
      }

      const hp: OralHealthProfile | null = data.oralHealthProfile;
      if (hp) {
        if (hp.age) setAge(String(hp.age));
        setAgeGroup(hp.age_group || "Người trưởng thành");
        setBrushingFrequency(hp.brushing_frequency || "2 lần mỗi ngày");
        setFlossingFrequency(hp.flossing_frequency || "Thỉnh thoảng");
        setUsesWaterFlosser(hp.uses_water_flosser);
        setUsesMouthwash(hp.uses_mouthwash);
        setHasBraces(hp.has_braces);
        setHasDentures(hp.has_dentures);
        setDentalConditions(hp.dental_conditions ?? []);
        if (hp.care_goals?.length) setCareGoals(hp.care_goals);
        setDietaryHabits(hp.dietary_habits ?? "");
        setLastDentalVisit(hp.last_dental_visit ?? "Trên 6 tháng trước");
      }

      setActivePlan(data.activePlan ?? null);
      setHistoryPlans(data.historyPlans ?? []);
      if (!data.activePlan) {
        setShowBuilder(true);
      }
    } catch {
      toast.error("Lỗi kết nối khi tải kế hoạch chăm sóc.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlanData();
  }, [loadPlanData]);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(
      list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (careGoals.length === 0) {
      toast.error("Vui lòng chọn ít nhất một mục tiêu chăm sóc.");
      return;
    }
    if (!consentAccepted) {
      toast.error("Vui lòng xác nhận đồng ý gửi thông tin hồ sơ đến dịch vụ AI.");
      return;
    }

    setGenerating(true);
    try {
      const parsedAge = age.trim() ? Number(age) : null;
      const res = await fetch("/api/care-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: parsedAge && !Number.isNaN(parsedAge) ? parsedAge : null,
          age_group: ageGroup,
          brushing_frequency: brushingFrequency,
          flossing_frequency: flossingFrequency,
          uses_water_flosser: usesWaterFlosser,
          uses_mouthwash: usesMouthwash,
          dental_conditions: dentalConditions,
          has_braces: hasBraces,
          has_dentures: hasDentures,
          care_goals: careGoals,
          dietary_habits: dietaryHabits.trim(),
          last_dental_visit: lastDentalVisit,
          consentAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể tạo kế hoạch chăm sóc.");
        return;
      }

      if (activePlan) {
        setHistoryPlans((prev) => [{ ...activePlan, status: "archived" }, ...prev]);
      }
      setActivePlan(data.plan);
      setShowBuilder(false);
      toast.success("Đã tạo kế hoạch chăm sóc cá nhân hóa thành công.");
    } catch {
      toast.error("Có lỗi kết nối máy chủ.");
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (task: CarePlanTask) => {
    const nextState = !task.is_completed;
    setActivePlan((prev) =>
      prev
        ? {
            ...prev,
            tasks: (prev.tasks ?? []).map((t) =>
              t.id === task.id ? { ...t, is_completed: nextState } : t
            ),
          }
        : prev
    );

    try {
      const res = await fetch(`/api/care-plans/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_completed: nextState }),
      });
      if (!res.ok) {
        throw new Error("Update failed");
      }
    } catch {
      // Revert optimistic update
      setActivePlan((prev) =>
        prev
          ? {
              ...prev,
              tasks: (prev.tasks ?? []).map((t) =>
                t.id === task.id ? { ...t, is_completed: task.is_completed } : t
              ),
            }
          : prev
      );
      toast.error("Không thể cập nhật trạng thái công việc.");
    }
  };

  const tasks = activePlan?.tasks ?? [];
  const morningTasks = tasks.filter((t) => t.period === "morning");
  const eveningTasks = tasks.filter((t) => t.period === "evening");
  const weeklyTasks = tasks.filter((t) => t.period === "weekly");
  const completedTasksCount = tasks.filter((t) => t.is_completed).length;
  const completionPct =
    tasks.length > 0 ? Math.round((completedTasksCount / tasks.length) * 100) : 0;

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="default">
            <ClipboardList className="h-3.5 w-3.5" />
            Cá nhân hóa bằng trí tuệ nhân tạo
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Kế hoạch chăm sóc răng miệng cá nhân
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Thiết lập hồ sơ thói quen và tình trạng răng miệng để nhận lịch chăm
            sóc buổi sáng, buổi tối, hằng tuần, lưu ý dinh dưỡng và mốc kiểm tra
            định kỳ.
          </p>
        </div>

        {activePlan && (
          <Button
            variant={showBuilder ? "outline" : "default"}
            onClick={() => setShowBuilder((prev) => !prev)}
          >
            <RefreshCw className="h-4 w-4" />
            {showBuilder ? "Quay lại kế hoạch hiện tại" : "Tạo kế hoạch mới"}
          </Button>
        )}
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-56 lg:col-span-2" />
          <Skeleton className="h-56" />
        </div>
      ) : showBuilder || !activePlan ? (
        <Card className="border-sky-100 shadow-soft-lg">
          <CardHeader>
            <CardTitle>Hồ sơ chăm sóc răng miệng của bạn</CardTitle>
            <CardDescription>
              Thông tin càng cụ thể, kế hoạch do DentalCare AI thiết kế càng sát
              với thói quen sinh hoạt thực tế của bạn.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="age">Độ tuổi</Label>
                  <Input
                    id="age"
                    type="number"
                    min={1}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ageGroup">Nhóm đối tượng</Label>
                  <select
                    id="ageGroup"
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Trẻ em (dưới 12 tuổi)">Trẻ em (dưới 12 tuổi)</option>
                    <option value="Thanh thiếu niên">Thanh thiếu niên</option>
                    <option value="Người trưởng thành">Người trưởng thành</option>
                    <option value="Phụ nữ mang thai">Phụ nữ mang thai</option>
                    <option value="Người cao tuổi">Người cao tuổi</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastVisit">Lần khám nha khoa gần nhất</Label>
                  <select
                    id="lastVisit"
                    value={lastDentalVisit}
                    onChange={(e) => setLastDentalVisit(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Trong vòng 6 tháng qua">Trong vòng 6 tháng qua</option>
                    <option value="Từ 6 đến 12 tháng trước">Từ 6 đến 12 tháng trước</option>
                    <option value="Trên 1 năm trước">Trên 1 năm trước</option>
                    <option value="Chưa từng khám định kỳ">Chưa từng khám định kỳ</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="brushingFreq">Tần suất đánh răng hiện tại</Label>
                  <select
                    id="brushingFreq"
                    value={brushingFrequency}
                    onChange={(e) => setBrushingFrequency(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="1 lần mỗi ngày">1 lần mỗi ngày</option>
                    <option value="2 lần mỗi ngày">2 lần mỗi ngày</option>
                    <option value="3 lần mỗi ngày">3 lần mỗi ngày</option>
                    <option value="Chưa đều đặn">Chưa đều đặn</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="flossingFreq">Tần suất dùng chỉ nha khoa</Label>
                  <select
                    id="flossingFreq"
                    value={flossingFrequency}
                    onChange={(e) => setFlossingFrequency(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                  >
                    <option value="Hằng ngày">Hằng ngày</option>
                    <option value="Vài lần mỗi tuần">Vài lần mỗi tuần</option>
                    <option value="Thỉnh thoảng">Thỉnh thoảng</option>
                    <option value="Chưa sử dụng">Chưa sử dụng</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Đang niềng răng", state: hasBraces, setter: setHasBraces },
                  { label: "Đang dùng răng giả", state: hasDentures, setter: setHasDentures },
                  {
                    label: "Có máy tăm nước",
                    state: usesWaterFlosser,
                    setter: setUsesWaterFlosser,
                  },
                  {
                    label: "Dùng nước súc miệng",
                    state: usesMouthwash,
                    setter: setUsesMouthwash,
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50"
                  >
                    <Checkbox
                      checked={item.state}
                      onCheckedChange={(v) => item.setter(v === true)}
                    />
                    {item.label}
                  </label>
                ))}
              </div>

              <div className="space-y-2.5">
                <Label>Tình trạng răng miệng đáng lưu ý (nếu có)</Label>
                <div className="flex flex-wrap gap-2">
                  {CONDITION_OPTIONS.map((cond) => {
                    const active = dentalConditions.includes(cond);
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() =>
                          toggleItem(dentalConditions, setDentalConditions, cond)
                        }
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                          active
                            ? "border-sky-600 bg-sky-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
                        )}
                      >
                        {cond}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <Label>Mục tiêu chăm sóc răng miệng (chọn ít nhất một)</Label>
                <div className="flex flex-wrap gap-2">
                  {GOAL_OPTIONS.map((goal) => {
                    const active = careGoals.includes(goal);
                    return (
                      <button
                        key={goal}
                        type="button"
                        onClick={() => toggleItem(careGoals, setCareGoals, goal)}
                        className={cn(
                          "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                          active
                            ? "border-teal-600 bg-teal-600 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                        )}
                      >
                        {goal}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dietaryHabits">
                  Thói quen ăn uống đáng lưu ý (không bắt buộc)
                </Label>
                <Textarea
                  id="dietaryHabits"
                  placeholder="Ví dụ: Hay uống cà phê sáng, thích đồ ngọt hoặc nước có ga vào buổi chiều..."
                  value={dietaryHabits}
                  onChange={(e) => setDietaryHabits(e.target.value)}
                />
              </div>

              <AiConsentBox
                id="care-plan-consent"
                checked={consentAccepted}
                onCheckedChange={setConsentAccepted}
              />

              <Button type="submit" size="lg" className="w-full" disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    DentalCare AI đang xây dựng kế hoạch cá nhân...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Tạo kế hoạch chăm sóc cá nhân hóa
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Active Plan Header Card */}
          <Card className="border-sky-200 bg-dental-soft shadow-soft-lg">
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="success">Kế hoạch đang áp dụng</Badge>
                <span className="text-xs text-slate-500">
                  Tạo ngày {formatDateVi(activePlan.created_at)}
                </span>
              </div>
              <CardTitle className="text-2xl">{activePlan.title}</CardTitle>
              <CardDescription className="text-slate-700">
                {activePlan.summary}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">
                    Tiến độ hoàn thành công việc trong kế hoạch
                  </span>
                  <span className="font-bold text-sky-700">
                    {completedTasksCount}/{tasks.length} công việc ({completionPct}%)
                  </span>
                </div>
                <Progress value={completionPct} />
              </div>

              {activePlan.immediate_actions?.length > 0 && (
                <div className="rounded-2xl border border-sky-100 bg-white p-4 space-y-2">
                  <p className="text-sm font-bold text-sky-950">
                    Những việc ưu tiên thực hiện ngay
                  </p>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {activePlan.immediate_actions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Task Tabs */}
          <Tabs defaultValue="morning" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="morning">
                <Sun className="h-4 w-4 text-amber-500" />
                Buổi sáng ({morningTasks.length})
              </TabsTrigger>
              <TabsTrigger value="evening">
                <Moon className="h-4 w-4 text-sky-600" />
                Buổi tối ({eveningTasks.length})
              </TabsTrigger>
              <TabsTrigger value="weekly">
                <CalendarRange className="h-4 w-4 text-teal-600" />
                Hằng tuần ({weeklyTasks.length})
              </TabsTrigger>
              <TabsTrigger value="diet">
                <Apple className="h-4 w-4 text-emerald-600" />
                Ăn uống và mốc khám
              </TabsTrigger>
            </TabsList>

            {[
              { key: "morning", list: morningTasks },
              { key: "evening", list: eveningTasks },
              { key: "weekly", list: weeklyTasks },
            ].map((group) => (
              <TabsContent key={group.key} value={group.key}>
                <div className="grid gap-3 md:grid-cols-2">
                  {group.list.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task)}
                      className={cn(
                        "flex items-start gap-3.5 rounded-2xl border p-4 cursor-pointer transition-all",
                        task.is_completed
                          ? "border-emerald-200 bg-emerald-50/50"
                          : "border-sky-100 bg-white hover:border-sky-300 shadow-soft"
                      )}
                    >
                      <Checkbox
                        checked={task.is_completed}
                        onCheckedChange={() => handleToggleTask(task)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1"
                      />
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={cn(
                              "text-sm font-bold",
                              task.is_completed
                                ? "line-through text-slate-400"
                                : "text-slate-900"
                            )}
                          >
                            {task.title}
                          </p>
                          <Badge variant="outline" className="text-[11px] shrink-0">
                            {task.frequency}
                          </Badge>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {task.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}

            <TabsContent value="diet">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Apple className="h-5 w-5 text-emerald-600" />
                      Thói quen ăn uống cần lưu ý
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {activePlan.dietary_recommendations.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CalendarClock className="h-5 w-5 text-sky-600" />
                      Các mốc thời gian kiểm tra sức khỏe răng miệng
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {activePlan.checkup_milestones.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {historyPlans.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Các kế hoạch trước đây</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {historyPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">{plan.title}</p>
                      <p className="text-xs text-slate-500">
                        Tạo ngày {formatDateVi(plan.created_at)}
                      </p>
                    </div>
                    <Badge variant="outline">Đã lưu trữ</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
