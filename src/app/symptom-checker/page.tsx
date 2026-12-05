"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertOctagon,
  CalendarClock,
  CheckCircle2,
  Clock,
  History,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AiConsentBox } from "@/components/shared/consent-box";
import { MedicalDisclaimer } from "@/components/shared/medical-disclaimer";
import { cn, formatDateTimeVi } from "@/lib/utils";
import type { SymptomAssessment, TriageLevel } from "@/types/database";

const PAIN_LOCATIONS = [
  "Răng cửa hàm trên",
  "Răng cửa hàm dưới",
  "Răng hàm trên",
  "Răng hàm dưới",
  "Vùng răng khôn trong cùng",
  "Nướu hoặc lợi",
  "Lưỡi hoặc niêm mạc má",
  "Khớp thái dương hàm",
];

const COMMON_SYMPTOMS = [
  "Đau nhức âm ỉ",
  "Đau nhói khi ăn nhai",
  "Ê buốt khi uống lạnh hoặc nóng",
  "Đau tăng về đêm",
  "Chảy máu chân răng",
  "Nướu sưng đỏ",
  "Hôi miệng kéo dài",
  "Răng lung lay",
  "Có ổ mủ hoặc nốt sưng ở nướu",
  "Khó há miệng",
];

const DURATIONS = [
  "Mới xuất hiện hôm nay",
  "Từ 2 đến 3 ngày",
  "Từ 4 đến 7 ngày",
  "Từ 1 đến 2 tuần",
  "Kéo dài trên 2 tuần",
];

const TRIAGE_CONFIG: Record<
  TriageLevel,
  {
    label: string;
    description: string;
    badgeVariant: "success" | "warning" | "destructive";
    boxClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  home_care: {
    label: "Có thể theo dõi và chăm sóc tại nhà",
    description:
      "Chưa ghi nhận dấu hiệu cảnh báo cấp tính. Hãy áp dụng chăm sóc đúng cách và tiếp tục theo dõi sát.",
    badgeVariant: "success",
    boxClass: "border-emerald-200 bg-emerald-50/70 text-emerald-950",
    icon: CheckCircle2,
  },
  schedule_visit: {
    label: "Nên sắp xếp lịch khám nha khoa",
    description:
      "Các triệu chứng hiện tại cần được bác sĩ nha khoa kiểm tra trực tiếp để xác định nguyên nhân và xử lý kịp thời.",
    badgeVariant: "warning",
    boxClass: "border-amber-200 bg-amber-50/80 text-amber-950",
    icon: CalendarClock,
  },
  emergency: {
    label: "Cần được đánh giá y tế khẩn cấp",
    description:
      "Phát hiện dấu hiệu cảnh báo nguy hiểm. Bạn cần đến cơ sở y tế hoặc khoa cấp cứu gần nhất ngay lập tức.",
    badgeVariant: "destructive",
    boxClass: "border-rose-300 bg-rose-50 text-rose-950",
    icon: AlertOctagon,
  },
};

export default function SymptomCheckerPage() {
  const [painLocation, setPainLocation] = useState(PAIN_LOCATIONS[2]);
  const [customLocation, setCustomLocation] = useState("");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [painLevel, setPainLevel] = useState(4);
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [hasSwelling, setHasSwelling] = useState(false);
  const [hasBleeding, setHasBleeding] = useState(false);
  const [hasFever, setHasFever] = useState(false);
  const [hasEmergencySigns, setHasEmergencySigns] = useState(false);
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [history, setHistory] = useState<SymptomAssessment[]>([]);
  const [activeResult, setActiveResult] = useState<SymptomAssessment | null>(null);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/symptoms");
      const data = await res.json();
      if (res.ok) {
        setHistory(data.assessments ?? []);
        if (data.assessments?.length > 0) {
          setActiveResult((prev) => prev ?? data.assessments[0]);
        }
      }
    } catch {
      // Ignore silently on initial load
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((item) => item !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalLocation = customLocation.trim() || painLocation;
    if (selectedSymptoms.length === 0) {
      toast.error("Vui lòng chọn ít nhất một triệu chứng đang gặp phải.");
      return;
    }
    if (!consentAccepted) {
      toast.error(
        "Vui lòng xác nhận đồng ý gửi thông tin triệu chứng đến dịch vụ trí tuệ nhân tạo."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pain_location: finalLocation,
          symptoms: selectedSymptoms,
          pain_level: painLevel,
          duration,
          has_swelling: hasSwelling,
          has_bleeding: hasBleeding,
          has_fever: hasFever,
          has_emergency_signs: hasEmergencySigns,
          additional_notes: additionalNotes.trim(),
          consentAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể thực hiện đánh giá triệu chứng.");
        return;
      }

      const created: SymptomAssessment = data.assessment;
      setActiveResult(created);
      setHistory((prev) => [created, ...prev]);
      toast.success("Đã hoàn tất phân tích mức độ ưu tiên thăm khám.");
    } catch {
      toast.error("Có lỗi kết nối máy chủ.");
    } finally {
      setSubmitting(false);
    }
  };

  const activeTriage = activeResult ? TRIAGE_CONFIG[activeResult.triage_level] : null;
  const ActiveTriageIcon = activeTriage?.icon ?? CheckCircle2;

  return (
    <div className="container py-8 lg:py-12 space-y-8">
      <div className="space-y-2 max-w-3xl">
        <Badge variant="secondary">
          <Activity className="h-3.5 w-3.5" />
          Sàng lọc mức độ ưu tiên thăm khám
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Đánh giá triệu chứng răng miệng
        </h1>
        <p className="text-slate-600 leading-relaxed">
          Cung cấp thông tin chi tiết về vị trí khó chịu, mức độ đau và các dấu
          hiệu đi kèm. DentalCare AI hỗ trợ phân loại mức độ cần thăm khám nhưng
          không đưa ra chẩn đoán bệnh chính thức.
        </p>
      </div>

      {/* Immediate Red Flag Warning Banner */}
      {hasEmergencySigns && (
        <div className="rounded-2xl border-2 border-rose-400 bg-rose-50 p-5 flex items-start gap-4 shadow-soft">
          <AlertOctagon className="h-7 w-7 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-extrabold text-rose-900">
              Cảnh báo khẩn cấp: Hãy đến cơ sở y tế ngay lập tức
            </h2>
            <p className="text-sm leading-relaxed text-rose-800">
              Các dấu hiệu như khó thở, khó nuốt, sưng lan nhanh vùng mặt hoặc
              cổ, hay chảy máu không kiểm soát cần được bác sĩ cấp cứu đánh giá
              ngay. Đừng chờ đợi phản hồi trực tuyến để trì hoãn việc đến bệnh
              viện.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Symptom Form */}
        <div className="lg:col-span-7">
          <Card className="border-sky-100 shadow-soft">
            <CardHeader>
              <CardTitle>Biểu mẫu thông tin triệu chứng</CardTitle>
              <CardDescription>
                Điền đầy đủ thông tin giúp trợ lý đưa ra hướng dẫn an toàn và sát
                với tình trạng thực tế nhất.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Emergency Signs First for Safety */}
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="emergency-signs"
                      checked={hasEmergencySigns}
                      onCheckedChange={(v) => setHasEmergencySigns(v === true)}
                      className="mt-0.5 border-rose-400 data-[state=checked]:bg-rose-600 data-[state=checked]:border-rose-600"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="emergency-signs"
                        className="text-sm font-bold text-rose-900 cursor-pointer flex items-center gap-1.5"
                      >
                        <ShieldAlert className="h-4 w-4 text-rose-600" />
                        Tôi đang có dấu hiệu nguy hiểm
                      </Label>
                      <p className="text-xs leading-relaxed text-rose-800">
                        Đánh dấu ngay nếu bạn bị khó thở, khó nuốt, sưng lan
                        nhanh vùng mặt hoặc cổ, sốt cao kèm sưng lớn hoặc chảy
                        máu không kiểm soát.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="space-y-2.5">
                  <Label>Vị trí đau hoặc khó chịu</Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {PAIN_LOCATIONS.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          setPainLocation(loc);
                          setCustomLocation("");
                        }}
                        className={cn(
                          "rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all",
                          painLocation === loc && !customLocation
                            ? "border-sky-500 bg-sky-50 text-sky-900 ring-1 ring-sky-500/30"
                            : "border-slate-200 bg-white text-slate-700 hover:border-sky-200"
                        )}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                  <Input
                    placeholder="Hoặc nhập vị trí cụ thể khác (không bắt buộc)..."
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                  />
                </div>

                {/* Symptoms */}
                <div className="space-y-2.5">
                  <Label>Triệu chứng đang gặp phải (chọn một hoặc nhiều)</Label>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_SYMPTOMS.map((sym) => {
                      const active = selectedSymptoms.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => toggleSymptom(sym)}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
                            active
                              ? "border-teal-600 bg-teal-600 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/50"
                          )}
                        >
                          {sym}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pain Scale */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pain-level">Mức độ đau (0 đến 10)</Label>
                    <Badge
                      variant={
                        painLevel >= 7
                          ? "destructive"
                          : painLevel >= 4
                            ? "warning"
                            : "default"
                      }
                    >
                      Mức {painLevel} / 10
                    </Badge>
                  </div>
                  <input
                    id="pain-level"
                    type="range"
                    min={0}
                    max={10}
                    value={painLevel}
                    onChange={(e) => setPainLevel(Number(e.target.value))}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>0 – Không đau</span>
                    <span>5 – Đau vừa</span>
                    <span>10 – Đau dữ dội</span>
                  </div>
                </div>

                {/* Duration */}
                <div className="space-y-2.5">
                  <Label>Thời gian xuất hiện triệu chứng</Label>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {DURATIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setDuration(item)}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                          duration === item
                            ? "border-sky-500 bg-sky-50 text-sky-900"
                            : "border-slate-200 bg-white text-slate-700 hover:border-sky-200"
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Companion Flags */}
                <div className="space-y-2.5">
                  <Label>Tình trạng đi kèm</Label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                      <Checkbox
                        checked={hasSwelling}
                        onCheckedChange={(v) => setHasSwelling(v === true)}
                      />
                      Sưng nướu / sưng má
                    </label>
                    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                      <Checkbox
                        checked={hasBleeding}
                        onCheckedChange={(v) => setHasBleeding(v === true)}
                      />
                      Có chảy máu
                    </label>
                    <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 cursor-pointer hover:bg-slate-50">
                      <Checkbox
                        checked={hasFever}
                        onCheckedChange={(v) => setHasFever(v === true)}
                      />
                      Có sốt
                    </label>
                  </div>
                </div>

                {/* Additional notes */}
                <div className="space-y-2">
                  <Label htmlFor="additional-notes">
                    Thông tin liên quan khác (không bắt buộc)
                  </Label>
                  <Textarea
                    id="additional-notes"
                    placeholder="Ví dụ: Mới trám răng gần đây, đang niềng răng, triệu chứng nặng hơn khi nhai đồ cứng..."
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                  />
                </div>

                <AiConsentBox
                  id="symptom-consent"
                  checked={consentAccepted}
                  onCheckedChange={setConsentAccepted}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Đang phân tích mức độ ưu tiên...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Đánh giá triệu chứng với DentalCare AI
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Result & History Column */}
        <div className="lg:col-span-5 space-y-6">
          {activeResult && activeTriage ? (
            <Card className="border-sky-200 shadow-soft-lg">
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={activeTriage.badgeVariant}>
                    {activeTriage.label}
                  </Badge>
                  <span className="text-xs text-slate-400">
                    {formatDateTimeVi(activeResult.created_at)}
                  </span>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-4 flex items-start gap-3",
                    activeTriage.boxClass
                  )}
                >
                  <ActiveTriageIcon className="h-5 w-5 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <p className="font-bold">{activeTriage.label}</p>
                    <p className="text-xs leading-relaxed opacity-90">
                      {activeResult.ai_summary}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-3.5 text-sm">
                  <p className="font-bold text-sky-950 flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-sky-600" />
                    Khung thời gian khuyến nghị
                  </p>
                  <p className="mt-1 text-slate-700">
                    {activeResult.recommended_timeframe}
                  </p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Phần 1: Những việc cần thực hiện ngay
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {activeResult.immediate_actions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Phần 2: Lộ trình chăm sóc răng miệng
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {activeResult.care_roadmap.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Phần 3: Các dấu hiệu cảnh báo cần chú ý
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {activeResult.warning_signs.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <MedicalDisclaimer compact customText={activeResult.disclaimer} />
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed border-sky-200 bg-sky-50/30">
              <CardContent className="p-8 text-center space-y-3">
                <Activity className="mx-auto h-10 w-10 text-sky-500" />
                <h3 className="text-base font-bold text-slate-900">
                  Kết quả phân loại sẽ hiển thị tại đây
                </h3>
                <p className="text-sm text-slate-600">
                  Điền biểu mẫu bên trái để nhận phân loại mức độ ưu tiên thăm
                  khám và hướng dẫn chăm sóc an toàn.
                </p>
              </CardContent>
            </Card>
          )}

          {/* History Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4 text-sky-600" />
                Lịch sử đánh giá gần đây
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {loadingHistory ? (
                <div className="space-y-2">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : history.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Chưa có bản ghi đánh giá triệu chứng nào.
                </p>
              ) : (
                history.slice(0, 6).map((item) => {
                  const cfg = TRIAGE_CONFIG[item.triage_level];
                  const isSelected = activeResult?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveResult(item)}
                      className={cn(
                        "w-full rounded-xl border p-3 text-left transition-all",
                        isSelected
                          ? "border-sky-400 bg-sky-50/70"
                          : "border-slate-100 bg-white hover:border-sky-200"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {item.pain_location}
                        </span>
                        <Badge variant={cfg.badgeVariant} className="shrink-0">
                          Mức đau {item.pain_level}/10
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 truncate">
                        {item.symptoms.join(", ")} • {formatDateTimeVi(item.created_at)}
                      </p>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
