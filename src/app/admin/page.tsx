import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { AdminConsole } from "@/components/admin/admin-console";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    redirect("/");
  }

  const { user, profile } = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/admin");
  }

  if (profile?.role !== "admin") {
    return (
      <div className="container py-20 max-w-lg text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Không có quyền truy cập trang quản trị
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Khu vực này chỉ dành cho tài khoản có quyền quản trị viên
          (Administrator). Người dùng không thể tự nâng quyền quản trị từ giao
          diện ứng dụng.
        </p>
        <Button asChild>
          <Link href="/dashboard">Quay lại trang tổng quan cá nhân</Link>
        </Button>
      </div>
    );
  }

  return <AdminConsole />;
}
