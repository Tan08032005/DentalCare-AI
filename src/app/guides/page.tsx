"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Repeat,
  Sparkles,
  Wrench,
} from "lucide-react";
import { HYGIENE_GUIDES, type HygieneGuide } from "@/lib/data/hygiene-guides";
import { GuideIllustration } from "@/components/guides/guide-illustration";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Reveal, StaggerCard, StaggerGrid } from "@/components/motion/reveal";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";

export default function HygieneGuidesPage() {
  const [filter, setFilter] = useState<"Tất cả" | "Cơ bản hằng ngày" | "Chăm sóc chuyên biệt">("Tất cả");
  const [selectedGuide, setSelectedGuide] = useState<HygieneGuide | null>(null);

  const filtered =
    filter === "Tất cả"
      ? HYGIENE_GUIDES
      : HYGIENE_GUIDES.filter((g) => g.category === filter);

  return (
    <div className="container py-10 lg:py-14 space-y-10">
      <Reveal className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3 max-w-2xl">
          <Badge variant="default">
            <Sparkles className="h-3.5 w-3.5" />
            Hướng dẫn vệ sinh răng miệng chuẩn mực
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Thực hành đúng kỹ thuật cho từng nhu cầu chăm sóc răng miệng
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Chọn chủ đề bạn quan tâm để xem hình ảnh minh họa, dụng cụ cần chuẩn
            bị, hướng dẫn từng bước và những lỗi thường gặp cần tránh.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["Tất cả", "Cơ bản hằng ngày", "Chăm sóc chuyên biệt"] as const).map(
            (tab) => (
              <Button
                key={tab}
                variant={filter === tab ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(tab)}
              >
                {tab}
              </Button>
            )
          )}
        </div>
      </Reveal>

      <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((guide) => (
          <StaggerCard key={guide.id}>
            <Card className="h-full flex flex-col justify-between hover:border-sky-300 hover:shadow-soft-lg overflow-hidden">
              <CardHeader className="space-y-4">
                <GuideIllustration type={guide.illustrationKey} />
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      guide.category === "Cơ bản hằng ngày"
                        ? "default"
                        : "secondary"
                    }
                  >
                    {guide.category}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {guide.duration}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <CardTitle className="text-lg">{guide.title}</CardTitle>
                  <CardDescription className="line-clamp-3">
                    {guide.summary}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-600 bg-sky-50/70 rounded-xl px-3 py-2">
                  <Repeat className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                  <span>{guide.frequency}</span>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => setSelectedGuide(guide)}
                >
                  Xem hướng dẫn {guide.steps.length} bước
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </StaggerCard>
        ))}
      </StaggerGrid>

      <Reveal className="rounded-3xl border border-sky-100 bg-white p-6 sm:p-8 shadow-soft flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900">
            Cần lịch trình vệ sinh riêng phù hợp với tình trạng răng của bạn?
          </h2>
          <p className="text-sm text-slate-600">
            Để DentalCare AI xây dựng kế hoạch buổi sáng, buổi tối và hằng tuần
            cá nhân hóa cho bạn.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Button asChild>
            <Link href="/care-plan">Lập kế hoạch cá nhân</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/chat">Hỏi trợ lý AI</Link>
          </Button>
        </div>
      </Reveal>

      <MedicalDisclaimer />

      {/* Detailed Step-by-Step Guide Dialog */}
      <Dialog
        open={Boolean(selectedGuide)}
        onOpenChange={(open) => !open && setSelectedGuide(null)}
      >
        <DialogContent className="max-w-2xl">
          {selectedGuide && (
            <div className="space-y-6">
              <DialogHeader className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">{selectedGuide.category}</Badge>
                  <Badge variant="outline">
                    <Clock className="h-3 w-3" />
                    {selectedGuide.duration}
                  </Badge>
                  <Badge variant="secondary">
                    <Repeat className="h-3 w-3" />
                    {selectedGuide.frequency}
                  </Badge>
                </div>
                <DialogTitle className="text-2xl">
                  {selectedGuide.title}
                </DialogTitle>
                <DialogDescription>{selectedGuide.subtitle}</DialogDescription>
              </DialogHeader>

              <GuideIllustration type={selectedGuide.illustrationKey} />

              {/* Tools */}
              <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4 space-y-2">
                <h4 className="flex items-center gap-2 text-sm font-bold text-sky-950">
                  <Wrench className="h-4 w-4 text-sky-600" />
                  Dụng cụ cần chuẩn bị
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-700">
                  {selectedGuide.tools.map((tool) => (
                    <li key={tool} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                      <span>{tool}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Step by step */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Quy trình thực hiện từng bước
                </h4>
                <div className="space-y-3">
                  {selectedGuide.steps.map((step, idx) => (
                    <div
                      key={step.title}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-dental-gradient text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900">
                          {step.title}
                        </p>
                        <p className="text-sm leading-relaxed text-slate-600">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Common Mistakes */}
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 space-y-2">
                <h4 className="flex items-center gap-2 text-sm font-bold text-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Những lỗi thường gặp cần tránh
                </h4>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-amber-950/85">
                  {selectedGuide.commonMistakes.map((mistake) => (
                    <li key={mistake}>{mistake}</li>
                  ))}
                </ul>
              </div>

              {/* Pro Tip */}
              <div className="rounded-2xl border border-teal-200/80 bg-teal-50/60 p-4 flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-teal-950">
                    Lời khuyên thực hành
                  </p>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {selectedGuide.proTip}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
