"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Eye,
  Search,
  Sparkles,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { cn, formatDateVi } from "@/lib/utils";
import type { Article, ArticleCategory } from "@/types/database";

export default function LibraryPage() {
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("category", selectedCategory);
      if (debouncedSearch) params.set("q", debouncedSearch);

      const res = await fetch(`/api/articles?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories ?? []);
        setArticles(data.articles ?? []);
        setConfigured(data.configured !== false);
      }
    } catch {
      // Keep graceful empty state
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedSearch]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  return (
    <div className="container py-10 lg:py-14 space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5 max-w-2xl">
          <Badge variant="default">
            <BookOpen className="h-3.5 w-3.5" />
            Thư viện kiến thức nha khoa tin cậy
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Tìm hiểu kiến thức chăm sóc và phòng ngừa bệnh răng miệng
          </h1>
          <p className="text-slate-600 leading-relaxed">
            Nội dung được biên soạn theo định hướng chăm sóc dự phòng cộng đồng,
            dễ hiểu cho mọi lứa tuổi và phân chia theo chín nhóm chủ đề thiết
            yếu.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm bài viết nha khoa..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "rounded-full border px-4 py-1.5 text-xs font-semibold transition-all",
            selectedCategory === "all"
              ? "border-sky-600 bg-sky-600 text-white shadow-sm"
              : "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
          )}
        >
          Tất cả chủ đề
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.slug)}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-semibold transition-all",
              selectedCategory === cat.slug
                ? "border-sky-600 bg-sky-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:border-sky-300"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-64 w-full" />
          ))}
        </div>
      ) : !configured ? (
        <Card className="border-dashed border-sky-200 bg-sky-50/40">
          <CardContent className="p-8 text-center space-y-3">
            <BookOpen className="mx-auto h-10 w-10 text-sky-500" />
            <h3 className="text-lg font-bold text-slate-900">
              Thư viện bài viết cần kết nối cơ sở dữ liệu Supabase
            </h3>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Sau khi cấu hình biến môi trường Supabase và chạy tệp seed dữ liệu
              mẫu trong thư mục <code>supabase/migrations</code>, toàn bộ bài viết
              theo chín chủ đề nha khoa sẽ tự động hiển thị tại đây.
            </p>
            <Button variant="outline" asChild>
              <Link href="/guides">Xem hướng dẫn vệ sinh răng miệng</Link>
            </Button>
          </CardContent>
        </Card>
      ) : articles.length === 0 ? (
        <Card className="border-dashed border-sky-200">
          <CardContent className="p-10 text-center space-y-3">
            <Search className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="text-base font-bold text-slate-900">
              Không tìm thấy bài viết phù hợp
            </h3>
            <p className="text-sm text-slate-600">
              Hãy thử từ khóa khác hoặc chọn lại danh mục tất cả chủ đề.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory("all");
                setSearchTerm("");
              }}
            >
              Xóa bộ lọc
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/library/${article.slug}`}
              className="group block h-full"
            >
              <Card className="h-full flex flex-col justify-between hover:border-sky-300 hover:shadow-soft-lg hover:-translate-y-1">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">
                      {article.category?.name ?? "Nha khoa dự phòng"}
                    </Badge>
                    {article.is_featured && (
                      <Badge variant="default">
                        <Sparkles className="h-3 w-3" />
                        Nổi bật
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="line-clamp-2 group-hover:text-sky-700 transition-colors">
                    {article.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3">
                    {article.excerpt}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-3">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {article.reading_time_minutes} phút đọc
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {article.view_count} lượt xem
                    </span>
                    <span>{formatDateVi(article.created_at)}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 group-hover:gap-2.5 transition-all">
                    Xem chi tiết bài viết
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
}
