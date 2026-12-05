"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  HeartPulse,
  Lock,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, StaggerCard, StaggerGrid } from "@/components/motion/reveal";

const REASONS = [
  {
    title: "Có cấu trúc, không lan man như tìm kiếm thủ công",
    description:
      "Thay vì tự lọc hàng chục trang kết quả gây hoang mang, mọi tư vấn đều rõ ràng theo ba phần: làm ngay, lộ trình và mốc khám.",
    icon: Sparkles,
  },
  {
    title: "Sàng lọc dấu hiệu nguy hiểm theo nguyên tắc an toàn",
    description:
      "Ưu tiên nhận diện sớm các dấu hiệu cần cấp cứu như khó thở, khó nuốt, sưng lan nhanh hoặc chảy máu kéo dài.",
    icon: ShieldAlert,
  },
  {
    title: "Cá nhân hóa và theo dõi liên tục theo thời gian",
    description:
      "Kết nối liền mạch giữa tư vấn AI, kế hoạch chăm sóc cá nhân và biểu đồ thói quen giúp bạn duy trì kỷ luật mỗi ngày.",
    icon: HeartPulse,
  },
  {
    title: "Quyền riêng tư được thiết kế từ tầng cơ sở dữ liệu",
    description:
      "Áp dụng Row Level Security trên toàn bộ bảng dữ liệu sức khỏe, ảnh lưu trong kho riêng tư bằng Signed URL ngắn hạn.",
    icon: Lock,
  },
];

export function DashboardPreviewSection() {
  return (
    <section className="relative overflow-hidden py-20 lg:py-28 bg-slate-950 text-white">
      {/* Subtle architectural dark grid + luminous spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dark-grid opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-sky-500/20 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-teal-500/20 blur-[120px]"
      />

      <div className="container relative z-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Copy & 4 Reasons */}
          <div className="lg:col-span-6 space-y-7">
            <Reveal className="space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-300" />
                Vì sao người dùng chọn DentalCare AI
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:leading-[1.15]">
                Trải nghiệm như một{" "}
                <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-teal-300 bg-clip-text text-transparent">
                  trung tâm chăm sóc răng miệng
                </span>{" "}
                dành riêng cho bạn
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Không chỉ trả lời từng câu hỏi rời rạc, DentalCare AI đồng bộ
                toàn bộ kế hoạch chăm sóc, nhật ký vệ sinh và lịch sử sàng lọc
                vào một không gian quản lý trực quan.
              </p>
            </Reveal>

            <StaggerGrid className="grid gap-4 sm:grid-cols-2">
              {REASONS.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerCard key={item.title}>
                    <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-colors hover:border-sky-400/30 hover:bg-white/[0.07]">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-teal-500/25 text-cyan-300 ring-1 ring-sky-400/25">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3.5 text-sm font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300/90">
                        {item.description}
                      </p>
                    </div>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>

            <Reveal className="pt-1">
              <Button
                size="lg"
                asChild
                className="bg-white text-slate-950 hover:bg-sky-50 shadow-[0_12px_32px_-8px_rgba(56,189,248,0.4)]"
              >
                <Link href="/dashboard">
                  Khám phá trang tổng quan cá nhân
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Reveal>
          </div>

          {/* Right: High-Contrast Personal Dashboard Preview */}
          <Reveal delay={0.1} className="lg:col-span-6">
            <div className="relative rounded-[1.75rem] border border-white/15 bg-slate-900/85 p-5 sm:p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] backdrop-blur-2xl space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Bảng điều khiển cá nhân
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">
                    Tổng quan chăm sóc hôm nay
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                  <CalendarCheck className="h-3.5 w-3.5" />
                  Đạt 92% mục tiêu tuần
                </span>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <p className="text-[11px] text-slate-400">Hôm nay</p>
                  <p className="mt-1 text-2xl font-extrabold text-sky-300">
                    90%
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[90%] rounded-full bg-gradient-to-r from-sky-400 to-teal-400" />
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <p className="text-[11px] text-slate-400">Kế hoạch AI</p>
                  <p className="mt-1 text-2xl font-extrabold text-teal-300">
                    6/7
                  </p>
                  <p className="mt-1.5 text-[10px] text-slate-400">
                    Công việc tuần này
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                  <p className="text-[11px] text-slate-400">Tái khám</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">
                    6 tháng
                  </p>
                  <p className="mt-1.5 text-[10px] text-sky-300">
                    Nhắc lịch định kỳ
                  </p>
                </div>
              </div>

              {/* Daily Routine Card */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-white">
                    <ClipboardList className="h-4 w-4 text-sky-400" />
                    Nhiệm vụ chăm sóc theo kế hoạch cá nhân
                  </span>
                  <span className="text-slate-400">Đồng bộ Supabase</span>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      icon: Sun,
                      period: "Buổi sáng",
                      task: "Chải răng 2 phút góc 45 độ bằng kem chứa fluor",
                      done: true,
                    },
                    {
                      icon: Moon,
                      period: "Buổi tối",
                      task: "Làm sạch kẽ răng bằng chỉ nha khoa trước khi đánh răng",
                      done: true,
                    },
                    {
                      icon: Sparkles,
                      period: "Buổi tối",
                      task: "Vệ sinh bề mặt lưỡi nhẹ nhàng và súc miệng nước lọc",
                      done: false,
                    },
                  ].map((row) => {
                    const Icon = row.icon;
                    return (
                      <div
                        key={row.task}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              row.done ? "text-emerald-400" : "text-slate-500"
                            }`}
                          />
                          <span
                            className={`text-xs truncate ${
                              row.done
                                ? "text-slate-200 font-medium"
                                : "text-slate-400"
                            }`}
                          >
                            {row.task}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-sky-200 shrink-0">
                          <Icon className="h-3 w-3" />
                          {row.period}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
