"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AiConsentBox } from "@/components/shared/consent-box";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { cn, formatDateTimeVi } from "@/lib/utils";
import type { DentalImage } from "@/types/database";

const QUALITY_LABELS = {
  clear: { label: "Ảnh rõ nét", variant: "success" as const },
  unclear: { label: "Ảnh chưa đủ rõ", variant: "warning" as const },
  unusable: { label: "Không thể quan sát rõ", variant: "destructive" as const },
};

export default function ImageReviewPage() {
  const [images, setImages] = useState<DentalImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<DentalImage | null>(null);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadImages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/images");
      const data = await res.json();
      if (res.ok) {
        const list: DentalImage[] = data.images ?? [];
        setImages(list);
        if (list.length > 0) {
          setSelectedImage((prev) => prev ?? list[0]);
        }
      }
    } catch {
      toast.error("Không thể tải danh sách hình ảnh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadImages();
  }, [loadImages]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (!picked) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(picked.type)) {
      toast.error("Chỉ hỗ trợ định dạng ảnh JPEG, PNG hoặc WEBP.");
      return;
    }
    if (picked.size > 5 * 1024 * 1024) {
      toast.error("Dung lượng ảnh tối đa là 5 MB.");
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(URL.createObjectURL(picked));
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error("Vui lòng chọn một hình ảnh răng miệng để xem xét.");
      return;
    }
    if (!consent) {
      toast.error("Vui lòng xác nhận đồng ý tải ảnh lên và gửi đến dịch vụ AI.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("consent", "true");
      if (notes.trim()) formData.append("notes", notes.trim());

      const res = await fetch("/api/images", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể xem xét hình ảnh lúc này.");
        return;
      }

      const created: DentalImage = data.image;
      setImages((prev) => [created, ...prev]);
      setSelectedImage(created);
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setNotes("");
      toast.success("Đã hoàn tất mô tả sơ bộ hình ảnh.");
    } catch {
      toast.error("Có lỗi kết nối trong quá trình tải ảnh.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/images/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Không thể xóa hình ảnh.");
        return;
      }
      const nextList = images.filter((item) => item.id !== id);
      setImages(nextList);
      if (selectedImage?.id === id) {
        setSelectedImage(nextList[0] ?? null);
      }
      toast.success("Đã xóa vĩnh viễn hình ảnh và kết quả phân tích.");
    } catch {
      toast.error("Lỗi kết nối khi xóa hình ảnh.");
    } finally {
      setDeletingId(null);
    }
  };

  const assessment = selectedImage?.assessment;

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <Badge variant="secondary">
          <Camera className="h-3.5 w-3.5" />
          Hỗ trợ quan sát hình ảnh bằng trí tuệ nhân tạo
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Xem xét hình ảnh răng miệng riêng tư
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Tải ảnh răng miệng lên kho lưu trữ riêng tư được bảo vệ bằng đường dẫn
          ký số. Trí tuệ nhân tạo chỉ mô tả các đặc điểm có thể quan sát trên bề
          mặt và gợi ý câu hỏi trao đổi cùng nha sĩ, tuyệt đối không thay thế
          chẩn đoán y khoa.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Upload Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="border-sky-100 shadow-soft">
            <CardHeader>
              <CardTitle>Tải ảnh răng miệng lên</CardTitle>
              <CardDescription>
                Chụp ở nơi đủ ánh sáng tự nhiên, lấy nét rõ vùng cần quan sát.
                Hỗ trợ JPEG, PNG, WEBP tối đa 5 MB.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="space-y-5">
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 p-6 text-center cursor-pointer hover:border-sky-400 hover:bg-sky-50/70 transition-colors">
                  {previewUrl ? (
                    <div className="space-y-3 w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Ảnh xem trước trước khi gửi"
                        className="mx-auto max-h-56 rounded-xl object-contain border border-sky-100 bg-white"
                      />
                      <p className="text-xs font-medium text-sky-800 truncate">
                        {file?.name}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                        <Upload className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        Nhấp để chọn hình ảnh từ thiết bị
                      </p>
                      <p className="text-xs text-slate-500">
                        Ảnh được lưu trong vùng riêng tư chỉ mình bạn xem được
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>

                <div className="space-y-2">
                  <Label htmlFor="image-notes">
                    Ghi chú vị trí hoặc điều bạn băn khoăn (không bắt buộc)
                  </Label>
                  <Textarea
                    id="image-notes"
                    placeholder="Ví dụ: Vùng nướu cạnh răng hàm dưới có vẻ hơi đỏ nhẹ trong hai ngày qua..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[84px]"
                  />
                </div>

                <AiConsentBox
                  id="image-consent"
                  checked={consent}
                  onCheckedChange={setConsent}
                  description="Tôi xác nhận đồng ý lưu trữ hình ảnh trong kho riêng tư của tài khoản và gửi hình ảnh này tới dịch vụ trí tuệ nhân tạo để nhận mô tả sơ bộ. Tôi hiểu kết quả không phải chẩn đoán bệnh lý và tôi có thể xóa ảnh cùng kết quả bất kỳ lúc nào."
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={uploading || !file}
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Đang tải lên và phân tích hình ảnh...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Xem xét hình ảnh với DentalCare AI
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Saved Images History */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Lock className="h-4 w-4 text-teal-600" />
                Kho hình ảnh riêng tư của bạn ({images.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : images.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có hình ảnh nào được lưu trữ.
                </p>
              ) : (
                images.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedImage(item)}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border p-2.5 cursor-pointer transition-colors",
                      selectedImage?.id === item.id
                        ? "border-sky-400 bg-sky-50/70"
                        : "border-slate-100 hover:border-sky-200"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {item.signed_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.signed_url}
                          alt={item.file_name}
                          className="h-12 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-400 shrink-0">
                          <Camera className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {item.file_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDateTimeVi(item.created_at)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={deletingId === item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0"
                      aria-label="Xóa hình ảnh"
                    >
                      {deletingId === item.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Assessment Detail Panel */}
        <div className="lg:col-span-7 space-y-6">
          {selectedImage && assessment ? (
            <Card className="border-sky-200 shadow-soft-lg">
              <CardHeader className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={QUALITY_LABELS[assessment.image_quality].variant}>
                      {QUALITY_LABELS[assessment.image_quality].label}
                    </Badge>
                    <span className="text-xs text-slate-500">
                      {formatDateTimeVi(selectedImage.created_at)}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={deletingId === selectedImage.id}
                    onClick={() => handleDelete(selectedImage.id)}
                    className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    Xóa ảnh và kết quả
                  </Button>
                </div>

                {selectedImage.signed_url && (
                  <div className="overflow-hidden rounded-2xl border border-sky-100 bg-slate-950/5 flex justify-center p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedImage.signed_url}
                      alt="Hình ảnh răng miệng riêng tư"
                      className="max-h-72 rounded-xl object-contain"
                    />
                  </div>
                )}

                {assessment.quality_warning && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-950">
                    <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold">Cảnh báo về chất lượng hình ảnh</p>
                      <p className="text-xs leading-relaxed">
                        {assessment.quality_warning}
                      </p>
                    </div>
                  </div>
                )}
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Eye className="h-4 w-4 text-sky-600" />
                    Đặc điểm bề mặt có thể quan sát được
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {assessment.observable_features.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4 space-y-2">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-teal-950">
                    <MessageSquareText className="h-4 w-4 text-teal-700" />
                    Những vấn đề nên trao đổi trực tiếp với nha sĩ
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {assessment.dentist_discussion_points.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-sky-100 bg-white p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-sky-800">
                      Phần 1: Việc cần thực hiện ngay
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {assessment.immediate_actions.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-sky-100 bg-white p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                      Phần 2: Lộ trình chăm sóc
                    </h4>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {assessment.care_roadmap.map((item) => (
                        <li key={item}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-800">
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    Phần 3: Các mốc thời gian và dấu hiệu cần chú ý
                  </h4>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {assessment.warning_timeline.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <MedicalDisclaimer compact customText={assessment.disclaimer} />
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed border-sky-200 bg-sky-50/30">
              <CardContent className="p-10 text-center space-y-3">
                <Camera className="mx-auto h-11 w-11 text-sky-500" />
                <h3 className="text-base font-bold text-slate-900">
                  Chưa có kết quả phân tích nào được chọn
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Tải lên hình ảnh răng miệng rõ nét ở khung bên trái để nhận mô
                  tả sơ bộ các đặc điểm quan sát được và câu hỏi chuẩn bị cho
                  buổi khám nha khoa.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
