"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { cn } from "@/lib/utils";

type PreviewTab = "chat" | "symptom" | "habits";

const TABS: Array<{ id: PreviewTab; label: string; icon: typeof MessageSquareHeart }> = [
  { id: "chat", label: "Tư vấn AI", icon: MessageSquareHeart },
  { id: "symptom", label: "Triệu chứng", icon: Activity },
  { id: "habits", label: "Thói quen", icon: CalendarCheck },
];

const WEEK_BARS = [
  { day: "T2", pct: 80 },
  { day: "T3", pct: 100 },
  { day: "T4", pct: 75 },
  { day: "T5", pct: 100 },
  { day: "T6", pct: 90 },
  { day: "T7", pct: 100 },
  { day: "CN", pct: 88 },
];

export function HeroShowcase() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("chat");

  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      {/* Ambient backdrop glow behind app card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2.25rem] bg-gradient-to-tr from-sky-400/25 via-cyan-300/20 to-teal-400/25 blur-2xl"
      />

      {/* Main Interactive Product Frame */}
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/92 shadow-[0_24px_64px_-16px_rgba(2,132,199,0.24),0_4px_16px_-4px_rgba(15,23,42,0.06)] backdrop-blur-2xl ring-1 ring-sky-900/[0.06]">
        {/* Top Window Chrome + Interactive Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100/90 bg-gradient-to-r from-sky-50/90 via-white to-teal-50/70 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-dental-gradient text-white shadow-sm">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-extrabold text-slate-900">
                DentalCare AI Workspace
              </p>
              <p className="flex items-center gap-1 text-[10px] font-semibold text-teal-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Gemini AI sẵn sàng hỗ trợ
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100/90 p-1 ring-1 ring-slate-200/70">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all",
                    active
                      ? "bg-white text-sky-800 shadow-sm ring-1 ring-sky-200/80"
                      : "text-slate-500 hover:text-slate-800"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Preview Body */}
        <div className="p-5 min-h-[348px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {activeTab === "chat" && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                <div className="ml-auto max-w-[88%] rounded-2xl rounded-tr-md bg-dental-gradient px-4 py-3 text-xs leading-relaxed text-white shadow-sm">
                  Răng hàm của tôi hơi ê buốt khi uống nước lạnh khoảng ba ngày
                  nay, không sưng và không sốt. Tôi nên chăm sóc thế nào?
                </div>

                <div className="rounded-2xl border border-sky-100 bg-gradient-to-b from-sky-50/55 to-white p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-800">
                      <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                      Phản hồi chuẩn 3 phần từ DentalCare AI
                    </span>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      Theo dõi tại nhà
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-start gap-2.5 rounded-xl bg-white p-2.5 border border-sky-100/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sky-100 text-[10px] font-extrabold text-sky-700">
                        1
                      </span>
                      <p className="text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900">Làm ngay:</strong>{" "}
                        Hạn chế đồ uống quá lạnh hoặc có tính axit, chải nhẹ bằng
                        bàn chải lông mềm với nước ấm.
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-xl bg-white p-2.5 border border-teal-100/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-100 text-[10px] font-extrabold text-teal-700">
                        2
                      </span>
                      <p className="text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900">Lộ trình:</strong>{" "}
                        Chuyển sang kem đánh răng chứa fluor hỗ trợ giảm ê buốt
                        và dùng chỉ nha khoa mỗi tối.
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5 rounded-xl bg-white p-2.5 border border-amber-100/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-amber-100 text-[10px] font-extrabold text-amber-700">
                        3
                      </span>
                      <p className="text-xs leading-relaxed text-slate-700">
                        <strong className="text-slate-900">Mốc khám:</strong>{" "}
                        Hẹn nha sĩ kiểm tra nếu ê buốt kéo dài quá 7 ngày hoặc
                        đau nhức về đêm.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "symptom" && (
              <motion.div
                key="symptom"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        Phân loại ưu tiên thăm khám
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Vị trí: Răng hàm dưới • Thời gian: 4 ngày
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                      Mức đau 5 / 10
                    </span>
                  </div>

                  {/* 3-level visual triage meter */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 text-center opacity-55">
                      <p className="text-[10px] font-bold text-emerald-700">Mức 1</p>
                      <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                        Tại nhà
                      </p>
                    </div>
                    <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-2.5 text-center shadow-sm">
                      <p className="text-[10px] font-extrabold text-amber-800">
                        Mức 2 • Khuyến nghị
                      </p>
                      <p className="text-[11px] font-bold text-amber-950 mt-0.5">
                        Hẹn khám nha sĩ
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 text-center opacity-55">
                      <p className="text-[10px] font-bold text-rose-700">Mức 3</p>
                      <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                        Khẩn cấp
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm space-y-1">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-sky-800">
                      <Clock className="h-3.5 w-3.5" />
                      Thời điểm khuyến nghị
                    </p>
                    <p className="text-xs font-semibold text-slate-800">
                      Sắp xếp khám trong 24 – 48 giờ tới
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5 space-y-1">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Sàng lọc cảnh báo đỏ
                    </p>
                    <p className="text-xs font-semibold text-emerald-950">
                      Không có dấu hiệu cấp cứu
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-100 bg-slate-50/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
                  Hệ thống tự động ưu tiên cảnh báo cấp cứu ngay nếu phát hiện
                  khó thở, khó nuốt, sưng lan nhanh hoặc chảy máu không kiểm
                  soát.
                </div>
              </motion.div>
            )}

            {activeTab === "habits" && (
              <motion.div
                key="habits"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50/80 to-teal-50/60 p-4">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-teal-700 shadow-sm">
                      <Flame className="h-3.5 w-3.5 text-amber-500" />
                      Chuỗi duy trì 14 ngày
                    </span>
                    <p className="text-lg font-extrabold text-slate-900">
                      Hoàn thành 88% hôm nay
                    </p>
                    <p className="text-xs text-slate-600">
                      Đánh răng 2/2 • Chỉ nha khoa • Vệ sinh lưỡi
                    </p>
                  </div>

                  {/* Circular progress ring */}
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                    <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="#e0f2fe"
                        strokeWidth="6"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        fill="none"
                        stroke="url(#heroRingGrad)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="163.36"
                        strokeDashoffset="19.6"
                      />
                      <defs>
                        <linearGradient id="heroRingGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#0284c7" />
                          <stop offset="100%" stopColor="#0d9488" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span className="absolute text-xs font-extrabold text-sky-900">
                      88%
                    </span>
                  </div>
                </div>

                {/* Mini 7-day bar chart */}
                <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      Tiến độ chăm sóc 7 ngày gần nhất
                    </span>
                    <span className="font-semibold text-teal-700">
                      Trung bình 90%
                    </span>
                  </div>
                  <div className="grid grid-cols-7 items-end gap-2 h-24 pt-2">
                    {WEEK_BARS.map((bar) => (
                      <div
                        key={bar.day}
                        className="flex flex-col items-center gap-1.5 h-full justify-end"
                      >
                        <div className="w-full rounded-t-lg bg-sky-100/80 relative overflow-hidden h-full flex items-end">
                          <div
                            className="w-full rounded-t-lg bg-dental-gradient transition-all duration-500"
                            style={{ height: `${bar.pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500">
                          {bar.day}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Trust Footer inside frame */}
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <Lock className="h-3.5 w-3.5 text-teal-600" />
              Dữ liệu tách biệt theo tài khoản (RLS)
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Miễn phí trải nghiệm
            </span>
          </div>
        </div>
      </div>

      {/* Floating Ambient Trust Pill - Bottom Left */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:flex absolute -bottom-5 -left-6 items-center gap-2.5 rounded-2xl border border-white/95 bg-white/95 px-3.5 py-2.5 shadow-[0_14px_34px_-8px_rgba(2,132,199,0.25)] backdrop-blur-xl ring-1 ring-sky-900/[0.05]"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="leading-tight">
          <p className="text-xs font-extrabold text-slate-900">An toàn y tế</p>
          <p className="text-[11px] text-slate-500">Cảnh báo sớm, không tự kê đơn</p>
        </div>
      </motion.div>
    </div>
  );
}
