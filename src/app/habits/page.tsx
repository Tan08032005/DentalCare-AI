"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  Droplets,
  Flame,
  Loader2,
  Moon,
  Save,
  Sparkles,
  Sun,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  calculateHabitCompletionRate,
  cn,
  formatDateVi,
  getTodayDateString,
} from "@/lib/utils";
import type { HabitLog, NotificationItem } from "@/types/database";

const HABIT_ITEMS = [
  {
    key: "brushing_morning" as const,
    label: "Đánh răng buổi sáng",
    desc: "Chải đủ 2 phút bằng kem đánh răng có fluor",
    icon: Sun,
    core: true,
  },
  {
    key: "brushing_evening" as const,
    label: "Đánh răng buổi tối",
    desc: "Làm sạch mảng bám toàn hàm trước khi ngủ",
    icon: Moon,
    core: true,
  },
  {
    key: "flossing" as const,
    label: "Sử dụng chỉ nha khoa",
    desc: "Làm sạch kẽ răng ít nhất một lần trong ngày",
    icon: Sparkles,
    core: true,
  },
  {
    key: "tongue_cleaning" as const,
    label: "Vệ sinh lưỡi",
    desc: "Giảm vi khuẩn bề mặt lưỡi và cải thiện hơi thở",
    icon: CheckCircle2,
    core: true,
  },
  {
    key: "mouthwash" as const,
    label: "Sử dụng nước súc miệng",
    desc: "Hỗ trợ làm sạch khoang miệng dịu nhẹ",
    icon: Droplets,
    core: false,
  },
  {
    key: "water_flosser" as const,
    label: "Sử dụng máy tăm nước",
    desc: "Xịt rửa nhẹ vùng kẽ răng hoặc quanh khí cụ",
    icon: Droplets,
    core: false,
  },
];

export default function HabitsPage() {
  const todayStr = getTodayDateString();
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [streak, setStreak] = useState(0);
  const [planCompletionRate, setPlanCompletionRate] = useState(0);

  const [formState, setFormState] = useState({
    brushing_morning: false,
    brushing_evening: false,
    flossing: false,
    tongue_cleaning: false,
    mouthwash: false,
    water_flosser: false,
    notes: "",
  });

  const syncFormForDate = useCallback(
    (dateKey: string, allLogs: HabitLog[]) => {
      const found = allLogs.find((l) => l.log_date === dateKey);
      if (found) {
        setFormState({
          brushing_morning: found.brushing_morning,
          brushing_evening: found.brushing_evening,
          flossing: found.flossing,
          tongue_cleaning: found.tongue_cleaning,
          mouthwash: found.mouthwash,
          water_flosser: found.water_flosser,
          notes: found.notes ?? "",
        });
      } else {
        setFormState({
          brushing_morning: false,
          brushing_evening: false,
          flossing: false,
          tongue_cleaning: false,
          mouthwash: false,
          water_flosser: false,
          notes: "",
        });
      }
    },
    []
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [habitRes, notifRes] = await Promise.all([
        fetch("/api/habits"),
        fetch("/api/notifications"),
      ]);
      const habitData = await habitRes.json();
      if (habitRes.ok) {
        const fetchedLogs: HabitLog[] = habitData.logs ?? [];
        setLogs(fetchedLogs);
        setStreak(habitData.streak ?? 0);
        setPlanCompletionRate(habitData.planCompletionRate ?? 0);
        syncFormForDate(selectedDate, fetchedLogs);
      }
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData.notifications ?? []);
      }
    } catch {
      toast.error("Không thể tải dữ liệu theo dõi thói quen.");
    } finally {
      setLoading(false);
    }
  }, [selectedDate, syncFormForDate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    syncFormForDate(newDate, logs);
  };

  const currentRate = calculateHabitCompletionRate(formState);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          log_date: selectedDate,
          ...formState,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu nhật ký thói quen.");
        return;
      }

      toast.success("Đã lưu nhật ký chăm sóc răng miệng.");
      await loadData();
    } catch {
      toast.error("Lỗi kết nối khi lưu nhật ký.");
    } finally {
      setSaving(false);
    }
  };

  const handleMarkRead = async (id?: string) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { id } : {}),
      });
      setNotifications((prev) =>
        prev.map((n) => (!id || n.id === id ? { ...n, is_read: true } : n))
      );
    } catch {
      // Ignore silently
    }
  };

  // Build 7-day weekly and 30-day monthly chart series
  const { weeklySeries, monthlySeries, monthlyAverage } = useMemo(() => {
    const byDate = new Map(logs.map((l) => [l.log_date, l]));

    const buildDays = (count: number) => {
      const result: Array<{ date: string; label: string; rate: number; brushingCount: number }> = [];
      for (let i = count - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`;
        const entry = byDate.get(key);
        const brushingCount = entry
          ? Number(entry.brushing_morning) + Number(entry.brushing_evening)
          : 0;
        result.push({
          date: key,
          label: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
          rate: entry?.completion_rate ?? 0,
          brushingCount,
        });
      }
      return result;
    };

    const week = buildDays(7);
    const month = buildDays(30);
    const activeDays = month.filter((m) => m.rate > 0);
    const avg =
      activeDays.length > 0
        ? Math.round(
            activeDays.reduce((acc, item) => acc + item.rate, 0) / activeDays.length
          )
        : 0;

    return { weeklySeries: week, monthlySeries: month, monthlyAverage: avg };
  }, [logs]);

  const missingCoreToday = HABIT_ITEMS.filter(
    (item) => item.core && !formState[item.key]
  );

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-2xl">
          <Badge variant="default">
            <CalendarCheck className="h-3.5 w-3.5" />
            Theo dõi kỷ luật chăm sóc hằng ngày
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Theo dõi thói quen chăm sóc răng miệng
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Ghi nhận đánh răng, chỉ nha khoa và các nhiệm vụ vệ sinh mỗi ngày để
            xem biểu đồ tiến độ theo tuần và tháng.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor="habit-date" className="text-xs font-semibold text-slate-600">
            Chọn ngày:
          </Label>
          <input
            id="habit-date"
            type="date"
            max={todayStr}
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="h-10 rounded-xl border border-sky-200 bg-white px-3 text-sm font-medium text-slate-800 focus:border-sky-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Top KPI Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Hoàn thành ngày đang chọn
              </p>
              <p className="mt-1 text-3xl font-extrabold text-sky-700">
                {currentRate}%
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Chuỗi ngày duy trì đều đặn
              </p>
              <p className="mt-1 text-3xl font-extrabold text-teal-700">
                {streak} ngày
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Flame className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Tỷ lệ hoàn thành kế hoạch
              </p>
              <p className="mt-1 text-3xl font-extrabold text-sky-800">
                {planCompletionRate}%
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
              <TrendingUp className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Trung bình 30 ngày gần đây
              </p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-700">
                {monthlyAverage}%
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CalendarCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-7" />
          <Skeleton className="h-96 lg:col-span-5" />
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Daily Habit Checklist */}
          <div className="lg:col-span-7 space-y-6">
            <Card className="border-sky-100 shadow-soft">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Nhật ký ngày {formatDateVi(selectedDate)}</CardTitle>
                    <CardDescription>
                      Nhấp vào từng mục để đánh dấu hoàn thành nhiệm vụ chăm sóc
                      trong ngày.
                    </CardDescription>
                  </div>
                  <Badge variant={currentRate >= 80 ? "success" : "default"}>
                    {currentRate}%
                  </Badge>
                </div>
                <Progress value={currentRate} />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  {HABIT_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const checked = formState[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            [item.key]: !prev[item.key],
                          }))
                        }
                        className={cn(
                          "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                          checked
                            ? "border-teal-400 bg-teal-50/70 shadow-sm"
                            : "border-slate-200 bg-white hover:border-sky-300"
                        )}
                      >
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                            checked
                              ? "bg-teal-600 text-white"
                              : "bg-sky-50 text-sky-600"
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-sm font-bold text-slate-900">
                              {item.label}
                            </p>
                            {item.core && (
                              <span className="text-[10px] font-semibold text-sky-700 bg-sky-100/80 px-1.5 py-0.5 rounded-full">
                                Cốt lõi
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="habit-notes">Ghi chú trong ngày (không bắt buộc)</Label>
                  <Textarea
                    id="habit-notes"
                    placeholder="Ví dụ: Hôm nay nướu không còn chảy máu khi dùng chỉ nha khoa..."
                    value={formState.notes}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    className="min-h-[80px]"
                  />
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang lưu nhật ký...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Lưu tiến độ ngày {formatDateVi(selectedDate)}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Charts */}
            <Card>
              <CardHeader>
                <CardTitle>Biểu đồ tiến độ chăm sóc</CardTitle>
                <CardDescription>
                  Theo dõi tỷ lệ hoàn thành thói quen theo tuần và tháng.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="week">
                  <TabsList>
                    <TabsTrigger value="week">7 ngày gần nhất</TabsTrigger>
                    <TabsTrigger value="month">30 ngày gần nhất</TabsTrigger>
                  </TabsList>

                  <TabsContent value="week" className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklySeries}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <Tooltip
                          formatter={(val: number) => [`${val}%`, "Tỷ lệ hoàn thành"]}
                        />
                        <Bar
                          dataKey="rate"
                          fill="#0284c7"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </TabsContent>

                  <TabsContent value="month" className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlySeries}>
                        <defs>
                          <linearGradient id="habitGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={4} />
                        <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
                        <Tooltip
                          formatter={(val: number) => [`${val}%`, "Tỷ lệ hoàn thành"]}
                        />
                        <Area
                          type="monotone"
                          dataKey="rate"
                          stroke="#0d9488"
                          strokeWidth={2.5}
                          fill="url(#habitGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Reminders & Completion History */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="border-sky-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="h-4 w-4 text-sky-600" />
                    Nhắc nhở trong ứng dụng
                  </CardTitle>
                  <CardDescription>
                    Các nhiệm vụ cần hoàn thiện và thông báo chăm sóc mới nhất.
                  </CardDescription>
                </div>
                {notifications.some((n) => !n.is_read) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMarkRead()}
                  >
                    Đọc tất cả
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedDate === todayStr && missingCoreToday.length > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs space-y-1">
                    <p className="font-bold text-amber-950">
                      Còn {missingCoreToday.length} thói quen cốt lõi hôm nay chưa
                      đánh dấu:
                    </p>
                    <p className="text-amber-900">
                      {missingCoreToday.map((i) => i.label).join(", ")}.
                    </p>
                  </div>
                )}

                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Hiện chưa có thông báo nhắc nhở mới.
                  </p>
                ) : (
                  notifications.slice(0, 5).map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => !notif.is_read && handleMarkRead(notif.id)}
                      className={cn(
                        "rounded-xl border p-3 text-xs space-y-1 cursor-pointer transition-colors",
                        notif.is_read
                          ? "border-slate-100 bg-white text-slate-500"
                          : "border-sky-200 bg-sky-50/60 text-slate-800"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900">{notif.title}</p>
                        {!notif.is_read && (
                          <span className="h-2 w-2 rounded-full bg-sky-600 shrink-0" />
                        )}
                      </div>
                      <p className="leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lịch sử hoàn thành gần đây</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {logs.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Chưa có nhật ký nào. Hãy lưu tiến độ đầu tiên của bạn hôm nay.
                  </p>
                ) : (
                  logs.slice(0, 10).map((log) => {
                    const brushes =
                      Number(log.brushing_morning) + Number(log.brushing_evening);
                    return (
                      <button
                        key={log.id}
                        type="button"
                        onClick={() => handleDateChange(log.log_date)}
                        className={cn(
                          "w-full flex items-center justify-between rounded-xl border p-3 text-left transition-colors",
                          selectedDate === log.log_date
                            ? "border-sky-400 bg-sky-50/70"
                            : "border-slate-100 hover:border-sky-200"
                        )}
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {formatDateVi(log.log_date)}
                          </p>
                          <p className="text-xs text-slate-500">
                            Đánh răng {brushes}/2 lần • Chỉ nha khoa:{" "}
                            {log.flossing ? "Có" : "Chưa"}
                          </p>
                        </div>
                        <Badge
                          variant={
                            log.completion_rate >= 80
                              ? "success"
                              : log.completion_rate >= 50
                                ? "default"
                                : "outline"
                          }
                        >
                          {log.completion_rate}%
                        </Badge>
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
