"use client";

import { ShieldAlert } from "lucide-react";
import { MEDICAL_DISCLAIMER_TEXT } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function MedicalDisclaimer({
  className,
  compact = false,
  customText,
}: {
  className?: string;
  compact?: boolean;
  customText?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3.5 rounded-2xl border border-sky-200/75 bg-gradient-to-r from-sky-50/85 via-white/95 to-teal-50/70 text-slate-700 shadow-sm",
        compact ? "p-3.5 text-xs" : "p-5 text-sm",
        className
      )}
    >
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100/90 text-sky-700 ring-1 ring-sky-200/80">
        <ShieldAlert className="h-4 w-4" />
      </div>
      <div className="space-y-1 leading-relaxed">
        <p className="font-bold text-slate-900">
          Lưu ý miễn trừ trách nhiệm y tế
        </p>
        <p className="text-slate-600">{customText || MEDICAL_DISCLAIMER_TEXT}</p>
      </div>
    </div>
  );
}
