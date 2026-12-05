# Kiến trúc hệ thống DentalCare AI

## 1. Tổng quan kiến trúc

DentalCare AI được xây dựng theo kiến trúc Full-stack Modern Web trên nền tảng **Next.js App Router** kết hợp **Supabase** (PostgreSQL, Auth, Storage sử dụng hệ thống API Key mới với Publishable Key và Secret Key) và **Google Gemini API**. Toàn bộ khóa bí mật (`GEMINI_API_KEY`, `SUPABASE_SECRET_KEY`) được cô lập hoàn toàn phía máy chủ (Server-side only) và không bao giờ xuất hiện ở frontend.

```
Trình duyệt người dùng (Next.js React Client / Server Components)
        │
        ├── Middleware xác thực phiên Supabase (src/middleware.ts)
        │
        ├── Next.js API Routes (/api/*)
        │       ├── Zod Input Validation (src/lib/validation/schemas.ts)
        │       ├── Auth & RBAC Guard (src/lib/api-helpers.ts)
        │       ├── Rate Limit & Technical Metrics (src/lib/ai/rate-limit.ts)
        │       ├── Gemini AI Service (src/lib/ai/gemini.ts) ──► Google Gemini API
        │       └── Supabase Server Client (RLS) ──► Supabase PostgreSQL & Storage
        │
        └── Tài nguyên công khai (Trang chủ, Hướng dẫn vệ sinh, Thư viện bài viết)
```

## 2. Cấu trúc thư mục mã nguồn

```text
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql     # 16 bảng, index, trigger updated_at & chặn tự nâng quyền
│       ├── 002_rls_and_storage.sql    # Chính sách RLS, hàm thống kê quản trị, bucket riêng tư
│       └── 003_seed_data.sql          # 9 danh mục, 9 bài viết mẫu, câu hỏi gợi ý, cấu hình
├── docs/                              # Bộ tài liệu kỹ thuật & triển khai
└── src/
    ├── app/                           # App Router pages & API Route Handlers
    │   ├── api/                       # REST API endpoints cho toàn bộ nghiệp vụ & quản trị
    │   ├── (public pages)             # /, /guides, /library, /library/[slug], /login, /register...
    │   └── (protected pages)          # /dashboard, /chat, /symptom-checker, /care-plan, /habits, /image-review, /account, /admin
    ├── components/
    │   ├── ui/                        # Các thành phần shadcn/ui chuẩn hóa
    │   ├── layout/                    # BrandLogo, Navbar, Footer
    │   ├── motion/                    # Hiệu ứng xuất hiện Framer Motion
    │   ├── shared/                    # MedicalDisclaimer, AiConsentBox, MarkdownRenderer
    │   ├── home/                      # Giao diện Trang chủ
    │   ├── guides/                    # Minh họa SVG kỹ thuật vệ sinh răng miệng
    │   ├── admin/                     # Bảng điều khiển Quản trị viên
    │   └── providers/                 # AuthProvider theo dõi phiên người dùng
    ├── lib/
    │   ├── ai/                        # System Prompt, Gemini Client, Rate Limiter
    │   ├── supabase/                  # Browser, Server và Admin Supabase Clients
    │   ├── validation/                # Zod schemas kiểm tra dữ liệu đầu vào
    │   ├── data/                      # Nội dung 8 chủ đề hướng dẫn vệ sinh (F04)
    │   ├── api-helpers.ts             # requireAuth, requireAdmin, jsonError
    │   ├── env.ts                     # Đọc biến môi trường công khai (NEXT_PUBLIC_*)
    │   ├── env.server.ts              # Đọc biến bí mật server-only (SUPABASE_SECRET_KEY, GEMINI_API_KEY, GEMINI_MODEL)
    │   └── utils.ts                   # Tiện ích định dạng ngày, slug, tính tỷ lệ thói quen
    ├── types/database.ts              # Định nghĩa kiểu TypeScript đồng bộ với 16 bảng
    └── middleware.ts                  # Làm mới phiên Supabase và bảo vệ route riêng tư
```

## 3. Phân lớp bảo mật

1. **Bảo vệ tầng mạng và HTTP Headers (`next.config.ts`):** Thiết lập `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
2. **Xác thực và phân quyền (Auth + RBAC):**
   - `src/middleware.ts` tự động làm mới cookie phiên Supabase Auth và chuyển hướng người dùng chưa đăng nhập khỏi các trang riêng tư.
   - Mỗi API route riêng tư gọi `requireAuth()`; API quản trị gọi `requireAdmin()` kiểm tra cột `profiles.role = 'admin'` trực tiếp từ cơ sở dữ liệu.
3. **Bảo vệ dữ liệu ở tầng cơ sở dữ liệu (Row Level Security):**
   - Mọi bảng sức khỏe cá nhân chỉ cho phép `auth.uid() = user_id`.
   - Trigger `guard_profile_role_change` ngăn chặn hoàn toàn hành vi tự nâng quyền `role` lên `admin`.
   - Quản trị viên chỉ đọc được số liệu tổng hợp qua hàm `get_admin_dashboard_stats()` và nhật ký kỹ thuật `ai_usage_logs` không chứa nội dung y tế nhạy cảm.
4. **Bảo vệ hình ảnh riêng tư:** Bucket `dental-images` đặt `public = false`, chỉ cho phép tải lên định dạng `JPEG/PNG/WEBP` tối đa 5 MB vào thư mục tiền tố `{user_id}/`, và hiển thị qua Signed URL ngắn hạn (1 giờ).
5. **An toàn trí tuệ nhân tạo:** Kiểm tra sự đồng ý của người dùng trước khi gửi dữ liệu đến Gemini, áp dụng giới hạn tần suất theo giờ, kiểm tra từ khóa dấu hiệu khẩn cấp kết hợp cơ chế ép nâng mức `emergency` khi có dấu hiệu nguy hiểm, và xác thực toàn bộ JSON đầu ra bằng Zod.
