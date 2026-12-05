"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";

export function AiConsentBox({
  id,
  checked,
  onCheckedChange,
  description,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-teal-200/80 bg-teal-50/60 p-4">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(val) => onCheckedChange(val === true)}
          className="mt-0.5"
        />
        <div className="space-y-1">
          <Label
            htmlFor={id}
            className="flex items-center gap-1.5 text-sm font-semibold text-teal-950 cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-teal-700" />
            Xác nhận đồng ý xử lý dữ liệu bằng trí tuệ nhân tạo
          </Label>
          <p className="text-xs leading-relaxed text-slate-600">
            {description ||
              "Tôi hiểu và đồng ý gửi thông tin sức khỏe răng miệng vừa nhập đến dịch vụ trí tuệ nhân tạo để nhận gợi ý chăm sóc dự phòng. Tôi hiểu rằng kết quả không phải chẩn đoán y khoa và không thay thế bác sĩ nha khoa."}
          </p>
        </div>
      </div>
    </div>
  );
}
