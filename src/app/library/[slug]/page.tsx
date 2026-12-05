import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Eye,
  MessageSquareHeart,
  ShieldCheck,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { formatDateVi } from "@/lib/utils";
import type { Article } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  const { data: article } = await supabase
    .from("articles")
    .select("*, category:article_categories(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!article) {
    notFound();
  }

  await supabase.rpc("increment_article_views", { article_slug: slug });

  const { data: relatedArticles } = await supabase
    .from("articles")
    .select("id, slug, title, excerpt, reading_time_minutes, created_at")
    .eq("is_published", true)
    .eq("category_id", article.category_id)
    .neq("id", article.id)
    .limit(3);

  const typedArticle = article as Article;

  return (
    <div className="container py-10 lg:py-14 max-w-4xl space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4 -ml-2">
          <Link href="/library">
            <ArrowLeft className="h-4 w-4" />
            Quay lại thư viện kiến thức
          </Link>
        </Button>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
            <Badge variant="secondary">
              {typedArticle.category?.name ?? "Kiến thức nha khoa"}
            </Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {typedArticle.reading_time_minutes} phút đọc
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {(typedArticle.view_count ?? 0) + 1} lượt xem
            </span>
            <span>Cập nhật {formatDateVi(typedArticle.updated_at)}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-tight">
            {typedArticle.title}
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            {typedArticle.excerpt}
          </p>
        </div>
      </div>

      <Card className="border-sky-100 shadow-soft">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <MarkdownRenderer content={typedArticle.content} />

          {typedArticle.source_reference && (
            <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-4 flex items-start gap-3 text-xs text-slate-700">
              <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-teal-950">Nguồn tham khảo chuyên môn</p>
                <p className="mt-0.5">{typedArticle.source_reference}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-sky-100 bg-dental-soft p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">
            Bạn còn thắc mắc liên quan đến chủ đề này?
          </h2>
          <p className="text-sm text-slate-600">
            Đặt câu hỏi trực tiếp cho DentalCare AI để được hướng dẫn cụ thể theo
            tình trạng răng miệng của bạn.
          </p>
        </div>
        <Button asChild className="shrink-0">
          <Link href="/chat">
            <MessageSquareHeart className="h-4 w-4" />
            Hỏi trợ lý AI ngay
          </Link>
        </Button>
      </div>

      {relatedArticles && relatedArticles.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-sky-600" />
            Bài viết cùng chuyên mục
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {relatedArticles.map((item) => (
              <Link
                key={item.id}
                href={`/library/${item.slug}`}
                className="group block"
              >
                <Card className="h-full hover:border-sky-300">
                  <CardHeader className="space-y-2">
                    <CardTitle className="text-base line-clamp-2 group-hover:text-sky-700">
                      {item.title}
                    </CardTitle>
                    <CardDescription className="text-xs line-clamp-3">
                      {item.excerpt}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
