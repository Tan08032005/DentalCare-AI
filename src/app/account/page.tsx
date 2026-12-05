"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Camera,
  ClipboardList,
  Loader2,
  Lock,
  MessageSquareHeart,
  Save,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountPage() {
  const router = useRouter();
  const { user, refreshProfile, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [role, setRole] = useState<"user" | "admin">("user");
  const [summary, setSummary] = useState({
    conversations: 0,
    symptomAssessments: 0,
    carePlans: 0,
    dentalImages: 0,
  });

  // Password change
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Danger zone
  const [confirmDeleteText, setConfirmDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/account/profile");
      const data = await res.json();
      if (res.ok && data.profile) {
        setFullName(data.profile.full_name ?? "");
        setPhone(data.profile.phone ?? "");
        setDob(data.profile.date_of_birth ?? "");
        setAiConsent(Boolean(data.profile.ai_consent_accepted));
        setRole(data.profile.role ?? "user");
        if (data.summary) setSummary(data.summary);
      }
    } catch {
      toast.error("Không thể tải thông tin tài khoản.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          date_of_birth: dob || null,
          ai_consent_accepted: aiConsent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Không thể cập nhật hồ sơ.");
        return;
      }
      await refreshProfile();
      toast.success("Đã cập nhật thông tin tài khoản thành công.");
    } catch {
      toast.error("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Mật khẩu mới cần ít nhất 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Mật khẩu xác nhận không khớp.");
      return;
    }

    setChangingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        toast.error(error.message || "Không thể đổi mật khẩu.");
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Đổi mật khẩu thành công.");
    } catch {
      toast.error("Có lỗi khi cập nhật mật khẩu.");
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteData = async (mode: "data_only" | "full_account") => {
    if (confirmDeleteText.trim().toUpperCase() !== "XAC NHAN XOA") {
      toast.error('Vui lòng nhập chính xác "XAC NHAN XOA" để tiếp tục.');
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Không thể thực hiện thao tác xóa.");
        return;
      }

      toast.success(data.message || "Đã hoàn tất yêu cầu xóa.");
      setConfirmDeleteText("");
      if (mode === "full_account") {
        await signOut();
        router.push("/");
        router.refresh();
      } else {
        await loadAccount();
      }
    } catch {
      toast.error("Có lỗi kết nối máy chủ.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container py-8 lg:py-12 max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Badge variant="default">
            <User className="h-3.5 w-3.5" />
            Quản lý tài khoản và dữ liệu riêng tư
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Cài đặt tài khoản cá nhân
          </h1>
          <p className="text-sm text-slate-600">
            Cập nhật thông tin cá nhân, kiểm soát đồng ý xử lý AI và quản lý dữ
            liệu sức khỏe răng miệng của bạn.
          </p>
        </div>

        {role === "admin" && (
          <Button variant="secondary" asChild>
            <Link href="/admin">
              <Shield className="h-4 w-4" />
              Mở trang quản trị
            </Link>
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <>
          {/* Data Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/chat" className="block">
              <Card className="hover:border-sky-300">
                <CardContent className="p-4 space-y-1">
                  <MessageSquareHeart className="h-5 w-5 text-sky-600" />
                  <p className="text-2xl font-extrabold text-slate-900">
                    {summary.conversations}
                  </p>
                  <p className="text-xs text-slate-500">Cuộc hội thoại tư vấn</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/symptom-checker" className="block">
              <Card className="hover:border-sky-300">
                <CardContent className="p-4 space-y-1">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <p className="text-2xl font-extrabold text-slate-900">
                    {summary.symptomAssessments}
                  </p>
                  <p className="text-xs text-slate-500">Đánh giá triệu chứng</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/care-plan" className="block">
              <Card className="hover:border-sky-300">
                <CardContent className="p-4 space-y-1">
                  <ClipboardList className="h-5 w-5 text-teal-600" />
                  <p className="text-2xl font-extrabold text-slate-900">
                    {summary.carePlans}
                  </p>
                  <p className="text-xs text-slate-500">Kế hoạch chăm sóc</p>
                </CardContent>
              </Card>
            </Link>
            <Link href="/image-review" className="block">
              <Card className="hover:border-sky-300">
                <CardContent className="p-4 space-y-1">
                  <Camera className="h-5 w-5 text-sky-700" />
                  <p className="text-2xl font-extrabold text-slate-900">
                    {summary.dentalImages}
                  </p>
                  <p className="text-xs text-slate-500">Hình ảnh riêng tư</p>
                </CardContent>
              </Card>
            </Link>
          </div>

          {/* Profile Info Form */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cá nhân</CardTitle>
              <CardDescription>
                Email đăng nhập: <span className="font-semibold text-slate-800">{user?.email}</span> • Vai trò:{" "}
                <Badge variant={role === "admin" ? "default" : "outline"}>
                  {role === "admin" ? "Quản trị viên" : "Người dùng"}
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Họ và tên</Label>
                    <Input
                      id="fullName"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Số điện thoại (không bắt buộc)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="max-w-xs space-y-2">
                  <Label htmlFor="dob">Ngày sinh (không bắt buộc)</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between gap-4 rounded-2xl border border-teal-100 bg-teal-50/50 p-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-teal-950">
                      Đồng ý gửi dữ liệu chăm sóc răng miệng cho trợ lý AI
                    </p>
                    <p className="text-xs text-slate-600">
                      Bạn có thể thu hồi hoặc cấp lại quyền này bất kỳ lúc nào.
                    </p>
                  </div>
                  <Switch
                    checked={aiConsent}
                    onCheckedChange={setAiConsent}
                    aria-label="Bật hoặc tắt đồng ý xử lý AI"
                  />
                </div>

                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang lưu thay đổi...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Lưu thông tin cá nhân
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-sky-600" />
                Đổi mật khẩu đăng nhập
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">Mật khẩu mới (tối thiểu 8 ký tự)</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="outline" disabled={changingPassword}>
                  {changingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Đang cập nhật...
                    </>
                  ) : (
                    "Cập nhật mật khẩu"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Danger Zone: Delete Personal Data or Account */}
          <Card className="border-rose-200 bg-rose-50/40">
            <CardHeader>
              <CardTitle className="text-rose-900 flex items-center gap-2">
                <Trash2 className="h-5 w-5 text-rose-600" />
                Xóa dữ liệu cá nhân và tài khoản
              </CardTitle>
              <CardDescription className="text-rose-800/85">
                Hành động này không thể hoàn tác. Bạn có thể chọn xóa sạch toàn
                bộ lịch sử tư vấn, đánh giá triệu chứng, kế hoạch, nhật ký và
                ảnh riêng tư nhưng giữ lại tài khoản, hoặc xóa vĩnh viễn toàn bộ
                tài khoản.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="max-w-sm space-y-2">
                <Label htmlFor="confirm-delete" className="text-rose-950">
                  Nhập chính xác <code>XAC NHAN XOA</code> để mở khóa thao tác
                </Label>
                <Input
                  id="confirm-delete"
                  placeholder="XAC NHAN XOA"
                  value={confirmDeleteText}
                  onChange={(e) => setConfirmDeleteText(e.target.value)}
                  className="bg-white border-rose-200"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={deleting}
                  onClick={() => handleDeleteData("data_only")}
                  className="border-rose-300 text-rose-700 hover:bg-rose-100"
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Chỉ xóa toàn bộ dữ liệu sức khỏe
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  disabled={deleting}
                  onClick={() => handleDeleteData("full_account")}
                >
                  {deleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Xóa vĩnh viễn tài khoản và dữ liệu
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
