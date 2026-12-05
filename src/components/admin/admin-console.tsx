"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Cpu,
  Edit3,
  FolderKanban,
  HelpCircle,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTimeVi } from "@/lib/utils";
import type {
  AdminDashboardStats,
  AiUsageLog,
  Article,
  ArticleCategory,
  SuggestedQuestion,
  SystemSetting,
} from "@/types/database";

const FEATURE_LABELS: Record<string, string> = {
  chat: "Tư vấn AI",
  symptom_assessment: "Đánh giá triệu chứng",
  care_plan: "Lập kế hoạch cá nhân",
  image_assessment: "Xem xét hình ảnh",
};

export function AdminConsole() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [logs, setLogs] = useState<AiUsageLog[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [questions, setQuestions] = useState<SuggestedQuestion[]>([]);
  const [settings, setSettings] = useState<SystemSetting[]>([]);

  // Category form
  const [catEditId, setCatEditId] = useState<string | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catSort, setCatSort] = useState("0");

  // Article form
  const [artEditId, setArtEditId] = useState<string | null>(null);
  const [artTitle, setArtTitle] = useState("");
  const [artCategoryId, setArtCategoryId] = useState("");
  const [artExcerpt, setArtExcerpt] = useState("");
  const [artContent, setArtContent] = useState("");
  const [artSource, setArtSource] = useState("");
  const [artReadTime, setArtReadTime] = useState("5");
  const [artPublished, setArtPublished] = useState(true);
  const [artFeatured, setArtFeatured] = useState(false);

  // Suggested question form
  const [qEditId, setQEditId] = useState<string | null>(null);
  const [qText, setQText] = useState("");
  const [qCategory, setQCategory] = useState("Chung");
  const [qSort, setQSort] = useState("0");
  const [qActive, setQActive] = useState(true);

  // Settings editor
  const [settingDrafts, setSettingDrafts] = useState<Record<string, string>>({});
  const [savingAction, setSavingAction] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, catRes, artRes, qRes, setRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/categories"),
        fetch("/api/admin/articles"),
        fetch("/api/admin/suggested-questions"),
        fetch("/api/admin/settings"),
      ]);

      const [statsData, catData, artData, qData, setData] = await Promise.all([
        statsRes.json(),
        catRes.json(),
        artRes.json(),
        qRes.json(),
        setRes.json(),
      ]);

      if (statsRes.ok) {
        setStats(statsData.stats ?? null);
        setLogs(statsData.recentLogs ?? []);
      }
      if (catRes.ok) setCategories(catData.categories ?? []);
      if (artRes.ok) setArticles(artData.articles ?? []);
      if (qRes.ok) setQuestions(qData.questions ?? []);
      if (setRes.ok) {
        const list: SystemSetting[] = setData.settings ?? [];
        setSettings(list);
        const drafts: Record<string, string> = {};
        list.forEach((s) => {
          drafts[s.key] = JSON.stringify(s.value, null, 2);
        });
        setSettingDrafts(drafts);
      }
    } catch {
      toast.error("Không thể tải dữ liệu quản trị.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // --- Category CRUD ---
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAction("category");
    try {
      const res = await fetch("/api/admin/categories", {
        method: catEditId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(catEditId ? { id: catEditId } : {}),
          name: catName,
          description: catDesc,
          sort_order: Number(catSort) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu danh mục.");
        return;
      }
      toast.success(catEditId ? "Đã cập nhật danh mục." : "Đã thêm danh mục mới.");
      setCatEditId(null);
      setCatName("");
      setCatDesc("");
      setCatSort("0");
      await loadAll();
    } finally {
      setSavingAction(null);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã xóa danh mục.");
      await loadAll();
    } else {
      toast.error("Không thể xóa danh mục.");
    }
  };

  // --- Article CRUD ---
  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAction("article");
    try {
      const res = await fetch("/api/admin/articles", {
        method: artEditId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(artEditId ? { id: artEditId } : {}),
          title: artTitle,
          category_id: artCategoryId || null,
          excerpt: artExcerpt,
          content: artContent,
          source_reference: artSource || null,
          reading_time_minutes: Number(artReadTime) || 5,
          is_published: artPublished,
          is_featured: artFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu bài viết.");
        return;
      }
      toast.success(artEditId ? "Đã cập nhật bài viết." : "Đã xuất bản bài viết mới.");
      setArtEditId(null);
      setArtTitle("");
      setArtCategoryId("");
      setArtExcerpt("");
      setArtContent("");
      setArtSource("");
      setArtReadTime("5");
      setArtPublished(true);
      setArtFeatured(false);
      await loadAll();
    } finally {
      setSavingAction(null);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    const res = await fetch(`/api/admin/articles?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Đã xóa bài viết.");
      await loadAll();
    } else {
      toast.error("Không thể xóa bài viết.");
    }
  };

  // --- Suggested Questions CRUD ---
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAction("question");
    try {
      const res = await fetch("/api/admin/suggested-questions", {
        method: qEditId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(qEditId ? { id: qEditId } : {}),
          question: qText,
          category: qCategory,
          sort_order: Number(qSort) || 0,
          is_active: qActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể lưu câu hỏi gợi ý.");
        return;
      }
      toast.success(qEditId ? "Đã cập nhật câu hỏi." : "Đã thêm câu hỏi gợi ý.");
      setQEditId(null);
      setQText("");
      setQCategory("Chung");
      setQSort("0");
      setQActive(true);
      await loadAll();
    } finally {
      setSavingAction(null);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    const res = await fetch(`/api/admin/suggested-questions?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Đã xóa câu hỏi gợi ý.");
      await loadAll();
    } else {
      toast.error("Không thể xóa câu hỏi.");
    }
  };

  // --- System Settings ---
  const handleSaveSetting = async (setting: SystemSetting) => {
    setSavingAction(`setting-${setting.key}`);
    try {
      const parsedJson = JSON.parse(settingDrafts[setting.key] || "{}");
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: setting.key,
          value: parsedJson,
          description: setting.description,
          is_public: setting.is_public,
        }),
      });
      if (!res.ok) {
        toast.error("Không thể cập nhật cấu hình.");
        return;
      }
      toast.success(`Đã cập nhật cấu hình "${setting.key}".`);
      await loadAll();
    } catch {
      toast.error("Cú pháp JSON không hợp lệ. Vui lòng kiểm tra lại.");
    } finally {
      setSavingAction(null);
    }
  };

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Badge variant="default">
            <Shield className="h-3.5 w-3.5" />
            Khu vực dành riêng cho Quản trị viên
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Bảng điều khiển quản trị DentalCare AI
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Quản lý thư viện kiến thức nha khoa, câu hỏi gợi ý, cấu hình hệ
            thống và theo dõi chỉ số vận hành trí tuệ nhân tạo.
          </p>
        </div>

        <Button variant="outline" onClick={loadAll} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Làm mới dữ liệu
        </Button>
      </div>

      {/* Privacy Safeguard Notice */}
      <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 flex items-start gap-3 text-xs text-teal-950">
        <Lock className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Nguyên tắc bảo vệ quyền riêng tư:</strong> Giao diện quản trị
          chỉ hiển thị số liệu thống kê tổng hợp và nhật ký kỹ thuật. Quản trị
          viên không thể truy cập nội dung hội thoại, hồ sơ triệu chứng, kế
          hoạch cá nhân hay hình ảnh răng miệng riêng tư của người dùng.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          {/* Aggregate KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Tổng người dùng</p>
                  <p className="mt-1 text-3xl font-extrabold text-sky-700">
                    {stats?.total_users ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    +{stats?.new_users_30d ?? 0} trong 30 ngày qua
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                  <Users className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Tổng lượt gọi AI</p>
                  <p className="mt-1 text-3xl font-extrabold text-teal-700">
                    {stats?.total_ai_calls ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {stats?.ai_calls_24h ?? 0} lượt trong 24 giờ qua
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                  <Cpu className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Lỗi / Giới hạn AI (7 ngày)
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-amber-600">
                    {stats?.ai_errors_7d ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Theo dõi nhật ký kỹ thuật bên dưới
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Bài viết đã xuất bản
                  </p>
                  <p className="mt-1 text-3xl font-extrabold text-slate-900">
                    {stats?.published_articles ?? 0}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {stats?.total_categories ?? 0} danh mục • {stats?.active_questions ?? 0} câu gợi ý
                  </p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
                  <BookOpen className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="articles" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="articles">
                <BookOpen className="h-4 w-4" />
                Bài viết ({articles.length})
              </TabsTrigger>
              <TabsTrigger value="categories">
                <FolderKanban className="h-4 w-4" />
                Danh mục ({categories.length})
              </TabsTrigger>
              <TabsTrigger value="questions">
                <HelpCircle className="h-4 w-4" />
                Câu hỏi gợi ý ({questions.length})
              </TabsTrigger>
              <TabsTrigger value="logs">
                <Activity className="h-4 w-4" />
                Giám sát AI và lỗi
              </TabsTrigger>
              <TabsTrigger value="settings">
                <Settings className="h-4 w-4" />
                Cấu hình hệ thống
              </TabsTrigger>
            </TabsList>

            {/* ARTICLES TAB */}
            <TabsContent value="articles" className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="text-base">
                      {artEditId ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveArticle} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label>Tiêu đề bài viết</Label>
                        <Input
                          required
                          value={artTitle}
                          onChange={(e) => setArtTitle(e.target.value)}
                          placeholder="Nhập tiêu đề bài viết nha khoa..."
                        />
                      </div>
                      <div className="grid gap-3 grid-cols-2">
                        <div className="space-y-1.5">
                          <Label>Danh mục</Label>
                          <select
                            value={artCategoryId}
                            onChange={(e) => setArtCategoryId(e.target.value)}
                            className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                          >
                            <option value="">Chọn danh mục</option>
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1.5">
                          <Label>Thời gian đọc (phút)</Label>
                          <Input
                            type="number"
                            min={1}
                            max={60}
                            value={artReadTime}
                            onChange={(e) => setArtReadTime(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Mô tả tóm tắt</Label>
                        <Textarea
                          required
                          value={artExcerpt}
                          onChange={(e) => setArtExcerpt(e.target.value)}
                          className="min-h-[70px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Nội dung bài viết (hỗ trợ Markdown)</Label>
                        <Textarea
                          required
                          value={artContent}
                          onChange={(e) => setArtContent(e.target.value)}
                          className="min-h-[160px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Nguồn tham khảo đáng tin cậy (không bịa đặt)</Label>
                        <Input
                          value={artSource}
                          onChange={(e) => setArtSource(e.target.value)}
                          placeholder="Ví dụ: Tài liệu giáo dục sức khỏe răng miệng cộng đồng"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <label className="flex items-center gap-2 text-sm">
                          <Switch
                            checked={artPublished}
                            onCheckedChange={setArtPublished}
                          />
                          Xuất bản
                        </label>
                        <label className="flex items-center gap-2 text-sm">
                          <Switch
                            checked={artFeatured}
                            onCheckedChange={setArtFeatured}
                          />
                          Nổi bật
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          className="flex-1"
                          disabled={savingAction === "article"}
                        >
                          {savingAction === "article" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Save className="h-4 w-4" />
                          )}
                          {artEditId ? "Lưu chỉnh sửa" : "Tạo bài viết"}
                        </Button>
                        {artEditId && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setArtEditId(null);
                              setArtTitle("");
                              setArtExcerpt("");
                              setArtContent("");
                              setArtSource("");
                            }}
                          >
                            Hủy
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                  <CardHeader>
                    <CardTitle className="text-base">Danh sách bài viết</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5 max-h-[640px] overflow-y-auto">
                    {articles.map((art) => (
                      <div
                        key={art.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant={art.is_published ? "success" : "outline"}>
                              {art.is_published ? "Đã xuất bản" : "Bản nháp"}
                            </Badge>
                            {art.category?.name && (
                              <Badge variant="secondary">{art.category.name}</Badge>
                            )}
                          </div>
                          <p className="text-sm font-bold text-slate-900">
                            {art.title}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2">
                            {art.excerpt}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setArtEditId(art.id);
                              setArtTitle(art.title);
                              setArtCategoryId(art.category_id ?? "");
                              setArtExcerpt(art.excerpt);
                              setArtContent(art.content);
                              setArtSource(art.source_reference ?? "");
                              setArtReadTime(String(art.reading_time_minutes));
                              setArtPublished(art.is_published);
                              setArtFeatured(art.is_featured);
                            }}
                          >
                            <Edit3 className="h-4 w-4 text-sky-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteArticle(art.id)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* CATEGORIES TAB */}
            <TabsContent value="categories">
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="text-base">
                      {catEditId ? "Sửa danh mục" : "Thêm danh mục kiến thức"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveCategory} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label>Tên danh mục</Label>
                        <Input
                          required
                          value={catName}
                          onChange={(e) => setCatName(e.target.value)}
                          placeholder="Ví dụ: Phục hình răng"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Mô tả ngắn</Label>
                        <Textarea
                          value={catDesc}
                          onChange={(e) => setCatDesc(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Thứ tự hiển thị</Label>
                        <Input
                          type="number"
                          value={catSort}
                          onChange={(e) => setCatSort(e.target.value)}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          className="flex-1"
                          disabled={savingAction === "category"}
                        >
                          <Plus className="h-4 w-4" />
                          {catEditId ? "Lưu danh mục" : "Thêm danh mục"}
                        </Button>
                        {catEditId && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setCatEditId(null);
                              setCatName("");
                              setCatDesc("");
                            }}
                          >
                            Hủy
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                  <CardHeader>
                    <CardTitle className="text-base">Danh mục hiện có</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5"
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {cat.name}{" "}
                            <span className="text-xs font-normal text-slate-400">
                              ({cat.slug})
                            </span>
                          </p>
                          <p className="text-xs text-slate-600">{cat.description}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setCatEditId(cat.id);
                              setCatName(cat.name);
                              setCatDesc(cat.description);
                              setCatSort(String(cat.sort_order));
                            }}
                          >
                            <Edit3 className="h-4 w-4 text-sky-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteCategory(cat.id)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* SUGGESTED QUESTIONS TAB */}
            <TabsContent value="questions">
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="lg:col-span-5">
                  <CardHeader>
                    <CardTitle className="text-base">
                      {qEditId ? "Sửa câu hỏi gợi ý" : "Thêm câu hỏi gợi ý mới"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSaveQuestion} className="space-y-4">
                      <div className="space-y-1.5">
                        <Label>Nội dung câu hỏi gợi ý</Label>
                        <Textarea
                          required
                          value={qText}
                          onChange={(e) => setQText(e.target.value)}
                          className="min-h-[80px]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label>Nhóm chủ đề</Label>
                          <Input
                            required
                            value={qCategory}
                            onChange={(e) => setQCategory(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Thứ tự</Label>
                          <Input
                            type="number"
                            value={qSort}
                            onChange={(e) => setQSort(e.target.value)}
                          />
                        </div>
                      </div>
                      <label className="flex items-center gap-2 text-sm">
                        <Switch checked={qActive} onCheckedChange={setQActive} />
                        Đang hiển thị cho người dùng
                      </label>
                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          className="flex-1"
                          disabled={savingAction === "question"}
                        >
                          <Save className="h-4 w-4" />
                          {qEditId ? "Lưu câu hỏi" : "Thêm câu hỏi"}
                        </Button>
                        {qEditId && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              setQEditId(null);
                              setQText("");
                            }}
                          >
                            Hủy
                          </Button>
                        )}
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-7">
                  <CardHeader>
                    <CardTitle className="text-base">Danh sách câu hỏi gợi ý</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2.5">
                    {questions.map((q) => (
                      <div
                        key={q.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Badge variant={q.is_active ? "success" : "outline"}>
                              {q.is_active ? "Đang bật" : "Đang ẩn"}
                            </Badge>
                            <Badge variant="secondary">{q.category}</Badge>
                          </div>
                          <p className="text-sm font-medium text-slate-800">
                            {q.question}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setQEditId(q.id);
                              setQText(q.question);
                              setQCategory(q.category);
                              setQSort(String(q.sort_order));
                              setQActive(q.is_active);
                            }}
                          >
                            <Edit3 className="h-4 w-4 text-sky-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteQuestion(q.id)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* LOGS & AI MONITORING TAB */}
            <TabsContent value="logs" className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(FEATURE_LABELS).map(([key, label]) => (
                  <Card key={key}>
                    <CardContent className="p-4">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-900">
                        {stats?.calls_by_feature?.[key] ?? 0} lượt
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Nhật ký vận hành và lỗi kỹ thuật AI gần nhất
                  </CardTitle>
                  <CardDescription>
                    Chỉ lưu trạng thái, độ trễ và mã lỗi kỹ thuật — không lưu nội
                    dung sức khỏe cá nhân.
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4">Thời gian</th>
                        <th className="py-2.5 pr-4">Chức năng</th>
                        <th className="py-2.5 pr-4">Mô hình</th>
                        <th className="py-2.5 pr-4">Trạng thái</th>
                        <th className="py-2.5 pr-4">Độ trễ</th>
                        <th className="py-2.5">Mã lỗi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {logs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-500">
                            Chưa có dữ liệu gọi AI nào được ghi nhận.
                          </td>
                        </tr>
                      ) : (
                        logs.map((log) => (
                          <tr key={log.id}>
                            <td className="py-2.5 pr-4 text-xs text-slate-600 whitespace-nowrap">
                              {formatDateTimeVi(log.created_at)}
                            </td>
                            <td className="py-2.5 pr-4 font-medium text-slate-900">
                              {FEATURE_LABELS[log.feature] ?? log.feature}
                            </td>
                            <td className="py-2.5 pr-4 text-xs text-slate-600">
                              {log.model}
                            </td>
                            <td className="py-2.5 pr-4">
                              <Badge
                                variant={
                                  log.status === "success"
                                    ? "success"
                                    : log.status === "rate_limited"
                                      ? "warning"
                                      : "destructive"
                                }
                              >
                                {log.status}
                              </Badge>
                            </td>
                            <td className="py-2.5 pr-4 text-xs text-slate-600">
                              {log.latency_ms ? `${log.latency_ms} ms` : "-"}
                            </td>
                            <td className="py-2.5 text-xs font-mono text-rose-700">
                              {log.error_code ?? "-"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* SYSTEM SETTINGS TAB */}
            <TabsContent value="settings" className="space-y-4">
              {settings.map((setting) => (
                <Card key={setting.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base font-mono">
                        {setting.key}
                      </CardTitle>
                      <Badge variant={setting.is_public ? "default" : "outline"}>
                        {setting.is_public ? "Công khai" : "Nội bộ"}
                      </Badge>
                    </div>
                    <CardDescription>{setting.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Textarea
                      value={settingDrafts[setting.key] ?? ""}
                      onChange={(e) =>
                        setSettingDrafts((prev) => ({
                          ...prev,
                          [setting.key]: e.target.value,
                        }))
                      }
                      className="font-mono text-xs min-h-[100px]"
                    />
                    <Button
                      size="sm"
                      onClick={() => handleSaveSetting(setting)}
                      disabled={savingAction === `setting-${setting.key}`}
                    >
                      {savingAction === `setting-${setting.key}` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      Lưu cấu hình
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
