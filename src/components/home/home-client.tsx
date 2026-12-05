"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  MessageSquareHeart,
  Quote,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Reveal, StaggerCard, StaggerGrid } from "@/components/motion/reveal";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { HeroShowcase } from "@/components/home/hero-showcase";
import { DashboardPreviewSection } from "@/components/home/dashboard-preview-section";
import type { Article } from "@/types/database";

const VALUE_PILLARS = [
  {
    title: "Tư vấn chuẩn 3 phần",
    description: "Việc cần làm ngay, lộ trình chăm sóc và mốc thời gian thăm khám rõ ràng.",
    icon: Sparkles,
  },
  {
    title: "Sàng lọc an toàn 3 mức",
    description: "Phân loại tại nhà, hẹn khám nha sĩ hoặc ưu tiên cấp cứu tức thì.",
    icon: ShieldAlert,
  },
  {
    title: "Cá nhân hóa bền vững",
    description: "Thiết kế lịch chăm sóc theo độ tuổi, răng niềng, răng nhạy cảm và mục tiêu.",
    icon: ClipboardList,
  },
  {
    title: "Bảo mật dữ liệu riêng tư",
    description: "Phân quyền từng tài khoản, ảnh sức khỏe dùng Signed URL ngắn hạn.",
    icon: Lock,
  },
];

const SECONDARY_FEATURES = [
  {
    href: "/care-plan",
    title: "Kế hoạch chăm sóc cá nhân hóa",
    description:
      "AI tự động thiết kế lịch sáng, tối, hằng tuần, lưu ý dinh dưỡng và mốc kiểm tra răng định kỳ có đánh dấu hoàn thành.",
    icon: ClipboardList,
    accent: "from-cyan-600 to-teal-500",
    tag: "Gemini Structured",
  },
  {
    href: "/habits",
    title: "Theo dõi thói quen & biểu đồ tiến độ",
    description:
      "Ghi nhận đánh răng, chỉ nha khoa, vệ sinh lưỡi mỗi ngày kèm chuỗi duy trì và biểu đồ 7 ngày – 30 ngày trực quan.",
    icon: CalendarCheck,
    accent: "from-sky-600 to-indigo-500",
    tag: "Phân tích 30 ngày",
  },
  {
    href: "/image-review",
    title: "Xem xét hình ảnh răng miệng riêng tư",
    description:
      "Tải ảnh lên kho lưu trữ bảo mật để nhận mô tả đặc điểm bề mặt quan sát được và câu hỏi cần trao đổi với nha sĩ.",
    icon: Camera,
    accent: "from-teal-600 to-emerald-500",
    tag: "Gemini Vision",
  },
  {
    href: "/guides",
    title: "Hướng dẫn vệ sinh 8 chủ đề chuẩn",
    description:
      "Quy trình từng bước kèm minh họa trực quan cho đánh răng, chỉ nha khoa, tăm nước, vệ sinh lưỡi, răng niềng và trẻ em.",
    icon: Sparkles,
    accent: "from-blue-600 to-sky-500",
    tag: "Trực quan từng bước",
  },
];

const CARE_JOURNEY = [
  {
    step: "01",
    title: "Chia sẻ tình trạng hoặc mục tiêu",
    description:
      "Đặt câu hỏi trực tiếp bằng tiếng Việt, chọn triệu chứng trên biểu mẫu hoặc tải ảnh rõ nét lên kho riêng tư.",
  },
  {
    step: "02",
    title: "Nhận hướng dẫn an toàn chuẩn 3 phần",
    description:
      "Trợ lý tổng hợp ngay các bước chăm sóc phù hợp, không dùng từ viết tắt khó hiểu và luôn ưu tiên cảnh báo nguy hiểm.",
  },
  {
    step: "03",
    title: "Xây dựng thói quen hằng ngày",
    description:
      "Áp dụng kế hoạch buổi sáng – buổi tối cá nhân hóa và theo dõi sự tiến bộ qua biểu đồ trực quan mỗi tuần.",
  },
  {
    step: "04",
    title: "Thăm khám nha sĩ đúng thời điểm",
    description:
      "Chuẩn bị sẵn thông tin triệu chứng và câu hỏi quan trọng để buổi khám trực tiếp cùng bác sĩ đạt hiệu quả cao nhất.",
  },
];

const SAFETY_GUARANTEES = [
  {
    title: "Không chẩn đoán bệnh hay kê đơn thuốc",
    description:
      "Mọi phản hồi chỉ phục vụ mục đích giáo dục sức khỏe răng miệng và chăm sóc dự phòng, không thay thế bác sĩ nha khoa.",
  },
  {
    title: "Cảnh báo khẩn cấp không bao giờ bị trì hoãn",
    description:
      "Khi phát hiện khó thở, khó nuốt, sưng lan nhanh vùng mặt hoặc chảy máu không kiểm soát, hệ thống ưu tiên khuyến nghị cấp cứu ngay.",
  },
  {
    title: "Minh bạch quyền đồng ý trước khi gửi AI",
    description:
      "Người dùng chủ động xác nhận đồng ý trước khi gửi thông tin triệu chứng hoặc hình ảnh đến dịch vụ trí tuệ nhân tạo.",
  },
  {
    title: "Toàn quyền kiểm soát và xóa dữ liệu cá nhân",
    description:
      "Bạn có thể xóa từng hội thoại, xóa vĩnh viễn ảnh trong Storage hoặc xóa sạch toàn bộ dữ liệu cá nhân bất kỳ lúc nào.",
  },
];

const EXPERIENCE_SCENARIOS = [
  {
    name: "Minh Anh",
    role: "Người đang niềng răng mắc cài",
    quote:
      "Kế hoạch chăm sóc buổi sáng và buổi tối kết hợp hướng dẫn vệ sinh quanh mắc cài giúp mình không còn bỏ sót bước dùng bàn chải kẽ và chỉ nha khoa.",
    focus: "Kế hoạch cá nhân & Hướng dẫn vệ sinh",
  },
  {
    name: "Quốc Bảo",
    role: "Nhân viên văn phòng, răng nhạy cảm",
    quote:
      "Mình thích cách trợ lý trả lời ngắn gọn đúng ba phần: nên làm gì ngay, chăm sóc tiếp ra sao và khi nào cần hẹn nha sĩ. Dễ hiểu và rất an tâm.",
    focus: "Trợ lý tư vấn AI & Đánh giá triệu chứng",
  },
  {
    name: "Thanh Hà",
    role: "Phụ huynh có con nhỏ 5 tuổi",
    quote:
      "Thư viện bài viết và phần theo dõi thói quen giúp hai mẹ con duy trì đều đặn thói quen đánh răng đủ hai phút mỗi tối trước khi đi ngủ.",
    focus: "Theo dõi thói quen & Thư viện nha khoa",
  },
];

const FALLBACK_ARTICLES = [
  {
    slug: "hieu-ve-sau-rang-va-cach-phong-ngua-hieu-qua",
    title: "Hiểu về sâu răng và cách phòng ngừa hiệu quả từ giai đoạn sớm",
    excerpt:
      "Tìm hiểu cơ chế mảng bám và axit tác động lên men răng, dấu hiệu nhận biết sớm và quy trình bảo vệ men răng mỗi ngày.",
    reading_time_minutes: 5,
    categoryName: "Sâu răng",
  },
  {
    slug: "viem-nuou-nguyen-nhan-dau-hieu-va-cham-soc-dung-cach",
    title: "Viêm nướu: Nguyên nhân, dấu hiệu và cách chăm sóc mô nướu khỏe mạnh",
    excerpt:
      "Chảy máu chân răng khi chải răng là tín hiệu cảnh báo phổ biến. Tìm hiểu cách chăm sóc an toàn và thời điểm cần lấy vôi răng.",
    reading_time_minutes: 5,
    categoryName: "Viêm nướu",
  },
  {
    slug: "quy-trinh-cham-soc-rang-mieng-du-phong-chuan-moi-ngay",
    title: "Quy trình chăm sóc răng miệng dự phòng chuẩn mỗi ngày",
    excerpt:
      "Áp dụng bốn trụ cột chăm sóc dự phòng giúp duy trì men răng chắc khỏe, hơi thở tự tin và giảm nguy cơ bệnh lý nha chu.",
    reading_time_minutes: 5,
    categoryName: "Phòng ngừa",
  },
];

export function HomeClient({
  featuredArticles,
}: {
  featuredArticles: Article[];
}) {
  const articlesToRender =
    featuredArticles.length > 0
      ? featuredArticles.slice(0, 3).map((a) => ({
          slug: a.slug,
          title: a.title,
          excerpt: a.excerpt,
          reading_time_minutes: a.reading_time_minutes,
          categoryName: a.category?.name ?? "Kiến thức nha khoa",
        }))
      : FALLBACK_ARTICLES;

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 pb-20 lg:pt-16 lg:pb-28">
        {/* Architectural clinical grid & luminous aurora */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-clinical-grid [mask-image:linear-gradient(to_bottom,white_55%,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-sky-300/30 via-cyan-200/25 to-teal-300/30 blur-[110px]"
        />

        <div className="container">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Hero Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-sky-900 shadow-[0_4px_16px_-4px_rgba(2,132,199,0.18)] backdrop-blur-md">
                <span className="flex h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
                <span>Nền tảng chăm sóc răng miệng ứng dụng Gemini AI</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-slate-950 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.09]">
                Chăm sóc răng miệng{" "}
                <span className="text-dental-gradient">thông minh hơn</span>{" "}
                mỗi ngày cùng DentalCare AI
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-[17px]">
                Hỏi đáp kiến thức nha khoa bằng tiếng Việt dễ hiểu, sàng lọc mức
                độ cần thăm khám, xây dựng kế hoạch cá nhân hóa và theo dõi thói
                quen bảo vệ nụ cười trên một nền tảng duy nhất.
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Button size="lg" asChild className="group h-[52px] px-7">
                  <Link href="/chat">
                    <MessageSquareHeart className="h-5 w-5" />
                    Bắt đầu tư vấn AI
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-[52px] px-6">
                  <Link href="/symptom-checker">
                    <Activity className="h-5 w-5 text-teal-600" />
                    Đánh giá triệu chứng
                  </Link>
                </Button>
              </div>

              {/* Compact Trust & Metrics Row */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-sky-200/70 max-w-lg">
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-slate-900">
                    3 phần
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">
                    Cấu trúc tư vấn khoa học, dễ làm theo
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-sky-700">
                    11 tính năng
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">
                    Đồng bộ tư vấn, kế hoạch và thói quen
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-teal-700">
                    100%
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-500">
                    Ưu tiên an toàn và bảo mật riêng tư
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Hero Right: Interactive Live Product Preview */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <HeroShowcase />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. VALUE PROPOSITION STRIP */}
      <section className="py-6">
        <div className="container">
          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <StaggerCard key={pillar.title}>
                  <div className="h-full rounded-2xl border border-white/95 bg-white/90 p-5 card-elevated ring-1 ring-sky-900/[0.04] flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-50 to-teal-50 text-sky-700 ring-1 ring-sky-200/70">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-slate-900">
                        {pillar.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-slate-600">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </StaggerCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 3. FEATURE HIGHLIGHTS - MODERN BENTO GRID */}
      <section className="py-20 lg:py-24">
        <div className="container space-y-12">
          <Reveal className="mx-auto max-w-2xl text-center space-y-3.5">
            <Badge variant="default">Hệ sinh thái chăm sóc răng miệng</Badge>
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl">
              Mọi công cụ thông minh gói gọn trong một nền tảng
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Từ hỏi đáp nhanh cùng trí tuệ nhân tạo đến lập kế hoạch chăm sóc
              cá nhân và theo dõi tiến độ mỗi ngày.
            </p>
          </Reveal>

          {/* Top Row: Two Signature Featured Bento Cards */}
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Featured Bento 1: AI Consultation */}
            <Reveal className="lg:col-span-7">
              <Link href="/chat" className="group block h-full">
                <div className="relative h-full overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/40 to-cyan-50/60 p-7 sm:p-8 card-elevated transition-all duration-300 group-hover:-translate-y-1 group-hover:card-elevated-hover">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-dental-gradient text-white shadow-md">
                      <MessageSquareHeart className="h-6 w-6" />
                    </div>
                    <Badge variant="default">Hội thoại nhiều lượt • Lưu lịch sử</Badge>
                  </div>

                  <div className="mt-6 space-y-2.5 max-w-lg">
                    <h3 className="text-2xl font-extrabold tracking-tight text-slate-950 group-hover:text-sky-800 transition-colors">
                      Trợ lý tư vấn nha khoa bằng trí tuệ nhân tạo
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-600">
                      Đặt câu hỏi tự nhiên bằng tiếng Việt, nhận câu trả lời định
                      dạng mạch lạc theo chuẩn ba phần, đổi tên hoặc quản lý
                      nhiều cuộc hội thoại riêng biệt.
                    </p>
                  </div>

                  {/* Mini visual conversation chips */}
                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-sky-100 bg-white/90 p-3.5 text-xs text-slate-700 shadow-sm">
                      <span className="font-bold text-sky-800 block mb-1">
                        Câu hỏi gợi ý thông minh
                      </span>
                      Chảy máu chân răng buổi sáng cần xử lý và chăm sóc thế nào?
                    </div>
                    <div className="rounded-2xl border border-teal-100 bg-white/90 p-3.5 text-xs text-slate-700 shadow-sm">
                      <span className="font-bold text-teal-800 block mb-1">
                        Cấu trúc 3 phần rõ ràng
                      </span>
                      Việc làm ngay • Lộ trình chăm sóc • Mốc cần khám nha sĩ
                    </div>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-sky-700 group-hover:gap-3 transition-all">
                    Mở trợ lý tư vấn AI
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </Reveal>

            {/* Featured Bento 2: Symptom Triage */}
            <Reveal delay={0.08} className="lg:col-span-5">
              <Link href="/symptom-checker" className="group block h-full">
                <div className="relative h-full overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-white via-teal-50/40 to-emerald-50/50 p-7 sm:p-8 card-elevated transition-all duration-300 group-hover:-translate-y-1 group-hover:card-elevated-hover flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 text-white shadow-md">
                        <Activity className="h-6 w-6" />
                      </div>
                      <Badge variant="secondary">Cảnh báo sớm 3 mức</Badge>
                    </div>

                    <div className="mt-6 space-y-2.5">
                      <h3 className="text-2xl font-extrabold tracking-tight text-slate-950 group-hover:text-teal-800 transition-colors">
                        Đánh giá triệu chứng răng miệng
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-600">
                        Nhập vị trí đau, mức độ khó chịu và dấu hiệu đi kèm để
                        phân loại mức độ ưu tiên thăm khám một cách an toàn.
                      </p>
                    </div>

                    <div className="mt-6 space-y-2">
                      <div className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                        <span>Theo dõi và chăm sóc tại nhà</span>
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2 text-xs font-semibold text-amber-900">
                        <span>Nên sắp xếp lịch khám nha khoa</span>
                        <span className="h-2 w-2 rounded-full bg-amber-500" />
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-rose-200/80 bg-rose-50/80 px-3.5 py-2 text-xs font-semibold text-rose-900">
                        <span>Cần đánh giá y tế khẩn cấp</span>
                        <span className="h-2 w-2 rounded-full bg-rose-500" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-teal-700 group-hover:gap-3 transition-all">
                    Kiểm tra triệu chứng ngay
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </Reveal>
          </div>

          {/* Bottom Row: 4 Compact Bento Feature Cards */}
          <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SECONDARY_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <StaggerCard key={feature.href}>
                  <Link href={feature.href} className="group block h-full">
                    <Card className="h-full flex flex-col justify-between border-sky-100/90 hover:border-sky-300 hover:card-elevated-hover">
                      <CardHeader className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.accent} text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <Badge variant="outline" className="text-[10px] px-2.5 py-0.5">
                            {feature.tag}
                          </Badge>
                        </div>
                        <CardTitle className="text-base group-hover:text-sky-700 transition-colors">
                          {feature.title}
                        </CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                          {feature.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 group-hover:gap-2.5 transition-all">
                          Trải nghiệm ngay
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                </StaggerCard>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 4. CARE JOURNEY TIMELINE */}
      <section className="py-16 lg:py-20 bg-white/75 border-y border-sky-100/80">
        <div className="container space-y-12">
          <Reveal className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="secondary">Lộ trình sử dụng thông minh</Badge>
            <h2 className="text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl">
              Bốn bước chủ động bảo vệ nụ cười khỏe mạnh
            </h2>
          </Reveal>

          <div className="relative">
            {/* Horizontal connecting line on desktop */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute left-10 right-10 top-11 h-0.5 bg-gradient-to-r from-sky-200 via-cyan-300 to-teal-200"
            />

            <StaggerGrid className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CARE_JOURNEY.map((item) => (
                <StaggerCard key={item.step}>
                  <div className="relative h-full rounded-2xl border border-sky-100/90 bg-white p-6 card-elevated">
                    <div className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-dental-gradient text-sm font-extrabold text-white shadow-md">
                      {item.step}
                    </div>
                    <h3 className="mt-5 text-base font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 5. WHY DENTALCARE AI + HIGH-CONTRAST DASHBOARD PREVIEW */}
      <DashboardPreviewSection />

      {/* 6. SAFETY & TRUSTED KNOWLEDGE SECTION */}
      <section className="py-20 lg:py-24">
        <div className="container space-y-16">
          {/* Safety Guardrails */}
          <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-white via-sky-50/50 to-teal-50/40 p-7 sm:p-10 card-elevated">
            <div className="grid gap-8 lg:grid-cols-12 items-start">
              <Reveal className="lg:col-span-4 space-y-3">
                <Badge variant="default">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Chuẩn mực an toàn y tế
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  Thiết kế đặt sự an toàn của người dùng lên hàng đầu
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  Mọi tính năng AI trong DentalCare AI đều tuân thủ giới hạn y
                  khoa rõ ràng, minh bạch quyền riêng tư và hỗ trợ bạn phối hợp
                  tốt hơn với bác sĩ nha khoa.
                </p>
              </Reveal>

              <StaggerGrid className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
                {SAFETY_GUARANTEES.map((item) => (
                  <StaggerCard key={item.title}>
                    <div className="h-full rounded-2xl border border-white bg-white/95 p-5 shadow-sm ring-1 ring-sky-100">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" />
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-600">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </StaggerCard>
                ))}
              </StaggerGrid>
            </div>
          </div>

          {/* Featured Knowledge Library Articles */}
          <div className="space-y-8">
            <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2 max-w-2xl">
                <Badge variant="secondary">
                  <BookOpen className="h-3.5 w-3.5" />
                  Thư viện kiến thức nha khoa
                </Badge>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
                  Kiến thức dự phòng chọn lọc dễ áp dụng
                </h2>
              </div>
              <Button variant="outline" asChild>
                <Link href="/library">
                  Xem toàn bộ 9 chuyên mục
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Reveal>

            <StaggerGrid className="grid gap-6 md:grid-cols-3">
              {articlesToRender.map((article) => (
                <StaggerCard key={article.slug}>
                  <Link
                    href={`/library/${article.slug}`}
                    className="group block h-full"
                  >
                    <Card className="h-full flex flex-col justify-between hover:border-sky-300 hover:card-elevated-hover">
                      <CardHeader className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary">{article.categoryName}</Badge>
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            {article.reading_time_minutes} phút đọc
                          </span>
                        </div>
                        <CardTitle className="line-clamp-2 text-base group-hover:text-sky-700 transition-colors">
                          {article.title}
                        </CardTitle>
                        <CardDescription className="line-clamp-3 text-xs">
                          {article.excerpt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 group-hover:gap-2.5 transition-all">
                          Đọc bài viết chi tiết
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </div>
      </section>

      {/* 7. ILLUSTRATIVE USER EXPERIENCE HIGHLIGHTS */}
      <section className="py-16 lg:py-20 bg-white/75 border-y border-sky-100/80">
        <div className="container space-y-10">
          <Reveal className="mx-auto max-w-2xl text-center space-y-2.5">
            <Badge variant="outline">
              <UserCheck className="h-3.5 w-3.5 text-sky-600" />
              Tình huống trải nghiệm tiêu biểu
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
              Đồng hành phù hợp với từng nhu cầu chăm sóc răng miệng
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Minh họa cách các nhóm người dùng phổ thông ứng dụng DentalCare AI
              trong sinh hoạt hằng ngày.
            </p>
          </Reveal>

          <StaggerGrid className="grid gap-6 md:grid-cols-3">
            {EXPERIENCE_SCENARIOS.map((item) => (
              <StaggerCard key={item.name}>
                <div className="h-full rounded-2xl border border-sky-100 bg-white p-6 card-elevated flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <Quote className="h-7 w-7 text-sky-200" />
                    <p className="text-sm leading-relaxed text-slate-700">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="border-t border-slate-100 pt-4 space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-dental-gradient text-xs font-extrabold text-white">
                        {item.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">{item.role}</p>
                      </div>
                    </div>
                    <Badge variant="default" className="text-[10px]">
                      {item.focus}
                    </Badge>
                  </div>
                </div>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* 8. FINAL HIGH-IMPACT CTA SECTION */}
      <section className="py-16 lg:py-24">
        <div className="container space-y-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-dental-gradient p-8 sm:p-12 lg:p-16 text-white shadow-[0_28px_70px_-16px_rgba(2,132,199,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-white/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-16 -bottom-16 h-72 w-72 rounded-full bg-teal-300/20 blur-3xl"
              />

              <div className="relative z-10 mx-auto max-w-3xl text-center space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sẵn sàng bắt đầu hành trình chăm sóc răng miệng khoa học
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-tight">
                  Chủ động bảo vệ sức khỏe răng miệng của bạn ngay hôm nay
                </h2>
                <p className="mx-auto max-w-xl text-sm sm:text-base leading-relaxed text-sky-50/95">
                  Tạo tài khoản miễn phí để lưu lịch sử tư vấn AI, sở hữu kế
                  hoạch chăm sóc cá nhân hóa và theo dõi tiến độ mỗi ngày.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                  <Button
                    size="lg"
                    asChild
                    className="bg-white text-sky-900 hover:bg-sky-50 shadow-lg"
                  >
                    <Link href="/register">
                      Tạo tài khoản miễn phí
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="border-white/35 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  >
                    <Link href="/chat">Trò chuyện cùng DentalCare AI</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>

          <MedicalDisclaimer compact />
        </div>
      </section>
    </div>
  );
}
