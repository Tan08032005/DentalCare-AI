import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  showSubtitle = false,
  compact = false,
}: {
  className?: string;
  showSubtitle?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-3 group focus:outline-none", className)}
    >
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-2xl bg-dental-gradient text-white shadow-[0_8px_20px_-6px_rgba(2,132,199,0.55),inset_0_1px_1px_rgba(255,255,255,0.4)] ring-1 ring-sky-400/30 transition-all duration-300 group-hover:scale-[1.04] group-hover:shadow-[0_10px_24px_-4px_rgba(13,148,136,0.5)]",
          compact ? "h-9 w-9 rounded-xl" : "h-10 w-10"
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-transparent via-white/10 to-white/30"
        />
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn("relative z-10", compact ? "h-5 w-5" : "h-6 w-6")}
          aria-hidden="true"
        >
          <path
            d="M11.5 6.8C8.6 6.8 6.6 9.2 6.6 12.4C6.6 15.9 8.4 18.8 9.3 22.3C9.8 24.2 10.7 25.8 12.1 25.8C13.5 25.8 14 23.7 14.7 21.7C15.1 20.6 15.5 20.1 16 20.1C16.5 20.1 16.9 20.6 17.3 21.7C18 23.7 18.5 25.8 19.9 25.8C21.3 25.8 22.2 24.2 22.7 22.3C23.6 18.8 25.4 15.9 25.4 12.4C25.4 9.2 23.4 6.8 20.5 6.8C18.7 6.8 17.4 7.7 16 7.7C14.6 7.7 13.3 6.8 11.5 6.8Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M23.6 4.2L24.4 6.4L26.6 7.2L24.4 8L23.6 10.2L22.8 8L20.6 7.2L22.8 6.4L23.6 4.2Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className="text-[16px] font-extrabold tracking-[-0.02em] text-slate-900">
            DentalCare
          </span>
          <span className="inline-flex items-center rounded-md bg-dental-gradient px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
            AI
          </span>
        </div>
        {showSubtitle && (
          <span className="mt-1 text-[11px] font-medium tracking-[-0.01em] text-slate-500">
            Trợ lý nha khoa thông minh
          </span>
        )}
      </div>
    </Link>
  );
}
