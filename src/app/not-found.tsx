import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center space-y-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 border border-sky-100">
        <SearchX className="h-8 w-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">
        Không tìm thấy trang yêu cầu
      </h1>
      <p className="max-w-md text-sm text-slate-600 leading-relaxed">
        Trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển. Hãy quay
        lại trang chủ để tiếp tục sử dụng DentalCare AI.
      </p>
      <Button asChild>
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Về trang chủ DentalCare AI
        </Link>
      </Button>
    </div>
  );
}
