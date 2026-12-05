"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

export function MarkdownRenderer({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-h2:mt-5 prose-h2:mb-2 prose-h2:text-lg prose-h3:text-base prose-p:leading-relaxed prose-p:text-slate-700 prose-strong:text-slate-900 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-li:text-slate-700 prose-a:text-sky-700",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
