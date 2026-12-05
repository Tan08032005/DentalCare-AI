"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Camera,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Shield,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const CARE_ITEMS = [
  {
    href: "/care-plan",
    label: "Kế hoạch cá nhân",
    description: "Lộ trình chăm sóc sáng, tối và hằng tuần theo hồ sơ riêng",
    icon: ClipboardList,
    accent: "from-sky-500 to-cyan-500",
  },
  {
    href: "/habits",
    label: "Theo dõi thói quen",
    description: "Nhật ký vệ sinh mỗi ngày kèm biểu đồ tiến độ 30 ngày",
    icon: CalendarCheck,
    accent: "from-teal-500 to-emerald-500",
  },
  {
    href: "/image-review",
    label: "Xem xét hình ảnh AI",
    description: "Mô tả sơ bộ bề mặt răng miệng trong kho ảnh riêng tư",
    icon: Camera,
    accent: "from-blue-600 to-sky-500",
  },
];

const KNOWLEDGE_ITEMS = [
  {
    href: "/guides",
    label: "Hướng dẫn vệ sinh",
    description: "8 quy trình từng bước trực quan kèm minh họa chuẩn",
    icon: Sparkles,
    accent: "from-cyan-500 to-teal-500",
  },
  {
    href: "/library",
    label: "Thư viện nha khoa",
    description: "9 chuyên mục kiến thức phòng ngừa bệnh răng miệng",
    icon: BookOpen,
    accent: "from-sky-600 to-indigo-500",
  },
];

type DropdownKey = "care" | "knowledge" | "account" | null;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    setOpenMenu(null);
    setMobileOpen(false);
    await signOut();
    toast.success("Bạn đã đăng xuất thành công.");
    router.push("/");
    router.refresh();
  };

  const displayName =
    profile?.full_name?.trim() || user?.email?.split("@")[0] || "Tài khoản";
  const isAdmin = profile?.role === "admin";

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const isCareActive = CARE_ITEMS.some((i) => isActive(i.href));
  const isKnowledgeActive = KNOWLEDGE_ITEMS.some((i) => isActive(i.href));

  return (
    <div
      ref={navRef}
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled ? "pt-2 pb-1" : "pt-3 pb-1.5"
      )}
    >
      <div className="container">
        <header
          className={cn(
            "relative flex items-center justify-between gap-3 rounded-2xl border border-white/90 ring-1 ring-sky-900/[0.07] floating-nav-glass px-3.5 sm:px-5 transition-all duration-300",
            scrolled ? "h-14" : "h-16"
          )}
        >
          {/* Left: Brand Logo */}
          <BrandLogo showSubtitle={!scrolled} compact={scrolled} />

          {/* Center: Compact Smart Navigation Pill */}
          <nav
            className="hidden lg:flex items-center gap-1 rounded-2xl bg-slate-100/75 p-1 ring-1 ring-slate-200/70"
            aria-label="Điều hướng chính"
          >
            {/* Direct Link: AI Chat */}
            <Link
              href="/chat"
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                isActive("/chat")
                  ? "text-sky-800"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {isActive("/chat") && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_-2px_rgba(2,132,199,0.22)] ring-1 ring-sky-200/80"
                />
              )}
              <MessageSquareHeart className="relative z-10 h-4 w-4 text-sky-600" />
              <span className="relative z-10">Tư vấn AI</span>
            </Link>

            {/* Direct Link: Symptom Checker */}
            <Link
              href="/symptom-checker"
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                isActive("/symptom-checker")
                  ? "text-sky-800"
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              {isActive("/symptom-checker") && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_-2px_rgba(2,132,199,0.22)] ring-1 ring-sky-200/80"
                />
              )}
              <Activity className="relative z-10 h-4 w-4 text-teal-600" />
              <span className="relative z-10">Triệu chứng</span>
            </Link>

            {/* Dropdown: Care & Tracking */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) => (prev === "care" ? null : "care"))
                }
                aria-expanded={openMenu === "care"}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  isCareActive || openMenu === "care"
                    ? "text-sky-800"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {isCareActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_-2px_rgba(2,132,199,0.22)] ring-1 ring-sky-200/80"
                  />
                )}
                <ClipboardList className="relative z-10 h-4 w-4 text-sky-600" />
                <span className="relative z-10">Chăm sóc</span>
                <ChevronDown
                  className={cn(
                    "relative z-10 h-3.5 w-3.5 text-slate-400 transition-transform duration-200",
                    openMenu === "care" && "rotate-180 text-sky-600"
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === "care" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-1/2 top-full z-50 mt-3 w-[340px] -translate-x-1/2 rounded-2xl border border-sky-100 bg-white/95 p-2.5 shadow-[0_20px_50px_-12px_rgba(2,132,199,0.22)] backdrop-blur-2xl ring-1 ring-slate-900/[0.04]"
                  >
                    <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Công cụ chăm sóc cá nhân
                    </p>
                    <div className="space-y-1">
                      {CARE_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              "group flex items-start gap-3 rounded-xl p-2.5 transition-all",
                              active
                                ? "bg-sky-50/90 ring-1 ring-sky-200/80"
                                : "hover:bg-slate-50"
                            )}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-sm transition-transform group-hover:scale-105`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">
                                {item.label}
                              </p>
                              <p className="text-xs leading-snug text-slate-500">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dropdown: Knowledge */}
            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenMenu((prev) =>
                    prev === "knowledge" ? null : "knowledge"
                  )
                }
                aria-expanded={openMenu === "knowledge"}
                className={cn(
                  "relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
                  isKnowledgeActive || openMenu === "knowledge"
                    ? "text-sky-800"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {isKnowledgeActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_10px_-2px_rgba(2,132,199,0.22)] ring-1 ring-sky-200/80"
                  />
                )}
                <BookOpen className="relative z-10 h-4 w-4 text-teal-600" />
                <span className="relative z-10">Kiến thức</span>
                <ChevronDown
                  className={cn(
                    "relative z-10 h-3.5 w-3.5 text-slate-400 transition-transform duration-200",
                    openMenu === "knowledge" && "rotate-180 text-sky-600"
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === "knowledge" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-1/2 top-full z-50 mt-3 w-[320px] -translate-x-1/2 rounded-2xl border border-sky-100 bg-white/95 p-2.5 shadow-[0_20px_50px_-12px_rgba(2,132,199,0.22)] backdrop-blur-2xl ring-1 ring-slate-900/[0.04]"
                  >
                    <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Tài nguyên nha khoa dự phòng
                    </p>
                    <div className="space-y-1">
                      {KNOWLEDGE_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                              "group flex items-start gap-3 rounded-xl p-2.5 transition-all",
                              active
                                ? "bg-sky-50/90 ring-1 ring-sky-200/80"
                                : "hover:bg-slate-50"
                            )}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white shadow-sm transition-transform group-hover:scale-105`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-sm font-bold text-slate-900 group-hover:text-sky-800">
                                {item.label}
                              </p>
                              <p className="text-xs leading-snug text-slate-500">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Executive User Area / Auth CTAs */}
          <div className="flex items-center gap-2">
            {loading ? (
              <div className="h-9 w-32 animate-pulse rounded-xl bg-sky-100/80" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className={cn(
                    "hidden sm:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all",
                    isActive("/dashboard")
                      ? "bg-sky-50 text-sky-800 ring-1 ring-sky-200"
                      : "text-slate-600 hover:bg-sky-50/80 hover:text-sky-900"
                  )}
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-sky-600" />
                  <span>Tổng quan</span>
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu((prev) =>
                        prev === "account" ? null : "account"
                      )
                    }
                    className="group inline-flex items-center gap-2.5 rounded-xl border border-sky-200/80 bg-white/95 pl-1.5 pr-3 py-1.5 text-left shadow-sm transition-all hover:border-sky-300 hover:shadow-md"
                  >
                    <div className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-dental-gradient text-xs font-extrabold text-white shadow-sm">
                      {displayName.charAt(0).toUpperCase()}
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                    </div>
                    <div className="hidden sm:flex flex-col leading-tight">
                      <span className="max-w-[110px] truncate text-xs font-bold text-slate-900">
                        {displayName}
                      </span>
                      <span className="text-[10px] font-medium text-teal-700">
                        {isAdmin ? "Quản trị viên" : "Thành viên"}
                      </span>
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-slate-400 transition-transform duration-200",
                        openMenu === "account" && "rotate-180 text-sky-600"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {openMenu === "account" && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute right-0 top-full z-50 mt-3 w-64 rounded-2xl border border-sky-100 bg-white/95 p-2 shadow-[0_20px_50px_-12px_rgba(2,132,199,0.22)] backdrop-blur-2xl ring-1 ring-slate-900/[0.04]"
                      >
                        <div className="mb-1.5 rounded-xl bg-gradient-to-br from-sky-50/90 to-teal-50/70 p-3 border border-sky-100/80">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            {displayName}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {user.email}
                          </p>
                        </div>

                        <div className="space-y-0.5">
                          <Link
                            href="/dashboard"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-900"
                          >
                            <LayoutDashboard className="h-4 w-4 text-sky-600" />
                            Trang tổng quan cá nhân
                          </Link>
                          <Link
                            href="/account"
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-900"
                          >
                            <User className="h-4 w-4 text-teal-600" />
                            Quản lý tài khoản
                          </Link>
                          {isAdmin && (
                            <Link
                              href="/admin"
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-sky-800 bg-sky-50/70 hover:bg-sky-100/70"
                            >
                              <Shield className="h-4 w-4 text-sky-700" />
                              Trang quản trị hệ thống
                            </Link>
                          )}
                        </div>

                        <div className="mt-1.5 border-t border-slate-100 pt-1.5">
                          <button
                            type="button"
                            onClick={handleSignOut}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                          >
                            <LogOut className="h-4 w-4" />
                            Đăng xuất
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Đăng nhập</Link>
                </Button>
                <Button size="sm" asChild className="group rounded-xl">
                  <Link href="/register">
                    Bắt đầu miễn phí
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </Button>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-sky-100 bg-white text-slate-700 shadow-sm hover:bg-sky-50"
              aria-label="Mở menu điều hướng"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </header>

        {/* Modern Floating Mobile Sheet */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden mt-2.5 rounded-2xl border border-white/90 bg-white/95 p-4 shadow-[0_24px_60px_-14px_rgba(2,132,199,0.26)] backdrop-blur-2xl ring-1 ring-sky-900/[0.06] space-y-4"
            >
              <div className="space-y-1">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Trợ lý trí tuệ nhân tạo
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/chat"
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold",
                      isActive("/chat")
                        ? "border-sky-300 bg-sky-50 text-sky-900"
                        : "border-slate-100 bg-slate-50/70 text-slate-700"
                    )}
                  >
                    <MessageSquareHeart className="h-4 w-4 text-sky-600 shrink-0" />
                    Tư vấn AI
                  </Link>
                  <Link
                    href="/symptom-checker"
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border p-3 text-sm font-semibold",
                      isActive("/symptom-checker")
                        ? "border-teal-300 bg-teal-50 text-teal-900"
                        : "border-slate-100 bg-slate-50/70 text-slate-700"
                    )}
                  >
                    <Activity className="h-4 w-4 text-teal-600 shrink-0" />
                    Triệu chứng
                  </Link>
                </div>
              </div>

              <div className="space-y-1">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Chăm sóc cá nhân
                </p>
                <div className="space-y-1">
                  {CARE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold",
                          isActive(item.href)
                            ? "bg-sky-50 text-sky-800"
                            : "text-slate-700 hover:bg-slate-50"
                        )}
                      >
                        <Icon className="h-4 w-4 text-sky-600" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Kiến thức nha khoa
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {KNOWLEDGE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold",
                          isActive(item.href)
                            ? "border-sky-300 bg-sky-50 text-sky-900"
                            : "border-slate-100 bg-white text-slate-700"
                        )}
                      >
                        <Icon className="h-4 w-4 text-teal-600 shrink-0" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                {user ? (
                  <div className="space-y-2">
                    <Button variant="outline" asChild className="w-full justify-start">
                      <Link href="/dashboard">
                        <LayoutDashboard className="h-4 w-4 text-sky-600" />
                        Trang tổng quan cá nhân
                      </Link>
                    </Button>
                    {isAdmin && (
                      <Button variant="secondary" asChild className="w-full justify-start">
                        <Link href="/admin">
                          <Shield className="h-4 w-4" />
                          Trang quản trị hệ thống
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={handleSignOut}
                    >
                      <LogOut className="h-4 w-4" />
                      Đăng xuất
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button variant="outline" asChild>
                      <Link href="/login">Đăng nhập</Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register">Tạo tài khoản</Link>
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
