import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-sky-100/70 via-slate-100 to-teal-100/60",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
