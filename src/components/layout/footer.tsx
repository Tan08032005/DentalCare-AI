import Link from "next/link";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Lock, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { MEDICAL_DISCLAIMER_TEXT } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-sky-100/90 bg-white/85 backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
      />
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo showSubtitle />
            <p className="text-sm leading-relaxed text-slate-600 max-w-sm">
              Nền tảng trợ lý trí tuệ nhân tạo hỗ trợ chăm sóc sức khỏe răng
              miệng dự phòng, xây dựng thói quen vệ sinh khoa học và nhận biết
              kịp thời các dấu hiệu cần đến bác sĩ nha khoa.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/70 bg-sky-50/80 px-3 py-1 font-semibold text-sky-800">
                <Lock className="h-3.5 w-3.5" />
                Bảo mật RLS riêng tư
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200/70 bg-teal-50/80 px-3 py-1 font-semibold text-teal-800">
                <Sparkles className="h-3.5 w-3.5" />
                Tích hợp Gemini AI
              </span>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-900">
              Tính năng AI
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/chat" className="hover:text-sky-700 transition-colors">
                  Trợ lý tư vấn AI
                </Link>
              </li>
              <li>
                <Link
                  href="/symptom-checker"
                  className="hover:text-sky-700 transition-colors"
                >
                  Đánh giá triệu chứng
                </Link>
              </li>
              <li>
                <Link href="/care-plan" className="hover:text-sky-700 transition-colors">
                  Kế hoạch cá nhân
                </Link>
              </li>
              <li>
                <Link href="/habits" className="hover:text-sky-700 transition-colors">
                  Theo dõi thói quen
                </Link>
              </li>
              <li>
                <Link
                  href="/image-review"
                  className="hover:text-sky-700 transition-colors"
                >
                  Xem xét hình ảnh
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-900">
              Tài nguyên
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600">
              <li>
                <Link href="/guides" className="hover:text-sky-700 transition-colors">
                  Hướng dẫn vệ sinh
                </Link>
              </li>
              <li>
                <Link href="/library" className="hover:text-sky-700 transition-colors">
                  Thư viện nha khoa
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-sky-700 transition-colors">
                  Tổng quan cá nhân
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-sky-700 transition-colors">
                  Quản lý tài khoản
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-sky-200/70 bg-gradient-to-br from-sky-50/90 via-white to-teal-50/70 p-5 space-y-2.5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900">
                <ShieldAlert className="h-4 w-4 text-sky-600 shrink-0" />
                Tuyên bố miễn trừ trách nhiệm y tế
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {MEDICAL_DISCLAIMER_TEXT}
              </p>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Nếu bạn gặp khó thở, khó nuốt, sưng lan nhanh vùng mặt hoặc chảy
                máu không kiểm soát, hãy đến cơ sở y tế cấp cứu ngay lập tức.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-slate-600">
            DentalCare AI – Nền tảng chăm sóc sức khỏe răng miệng dự phòng.
          </p>
          <p className="inline-flex items-center gap-1.5 text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            Thiết kế hướng đến an toàn sức khỏe và quyền riêng tư của người dùng.
          </p>
        </div>
      </div>
    </footer>
  );
}
