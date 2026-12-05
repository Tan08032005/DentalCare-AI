import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-[-0.01em] transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-sky-200/80 bg-gradient-to-r from-sky-50 to-cyan-50/80 text-sky-800 shadow-[0_1px_2px_rgba(2,132,199,0.06)]",
        secondary:
          "border-teal-200/80 bg-gradient-to-r from-teal-50 to-emerald-50/70 text-teal-800",
        success: "border-emerald-200 bg-emerald-50 text-emerald-800",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
        destructive: "border-rose-200 bg-rose-50 text-rose-800",
        outline: "border-slate-200/90 bg-white/90 text-slate-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
