# DentalCare AI – Trợ lý chăm sóc răng miệng

DentalCare AI là ứng dụng web hoàn chỉnh ứng dụng trí tuệ nhân tạo (Google Gemini API) kết hợp nền tảng Supabase và Next.js nhằm hỗ trợ người dùng phổ thông tiếp cận kiến thức nha khoa dự phòng, thực hành vệ sinh răng miệng đúng cách, xây dựng kế hoạch chăm sóc cá nhân, theo dõi thói quen hằng ngày và nhận biết sớm dấu hiệu cần đến cơ sở nha khoa thăm khám.

> **Tuyên bố miễn trừ trách nhiệm y tế:** Mọi thông tin và phân tích từ DentalCare AI chỉ phục vụ mục đích giáo dục sức khỏe răng miệng và chăm sóc dự phòng, không phải là chẩn đoán bệnh chính thức, không kê đơn thuốc và không thay thế vai trò thăm khám trực tiếp của bác sĩ nha khoa.

## Công nghệ sử dụng

- **Frontend & Backend:** Next.js 15 (App Router & API Routes), React 19, TypeScript
- **Giao diện & Hoạt ảnh:** Tailwind CSS, shadcn/ui (Radix UI), Lucide Icons, Framer Motion, Recharts
- **Cơ sở dữ liệu, Xác thực & Lưu trữ:** Supabase PostgreSQL (RLS), Supabase Auth, Supabase Storage (Private Bucket + Signed URLs)
- **Trí tuệ nhân tạo:** Google Gemini API (`@google/genai`), hỗ trợ văn bản, hội thoại nhiều lượt, Structured Output (JSON Schema + Zod) và xử lý hình ảnh đa phương thức
- **Triển khai:** Vercel & GitHub

## Chức năng chính (F01 – F11)

- **F01 – Trang chủ:** Giới thiệu DentalCare AI, Hero Section, lưới chức năng, lợi ích chăm sóc dự phòng, bài viết nổi bật và tuyên bố miễn trừ trách nhiệm.
- **F02 – Trợ lý tư vấn nha khoa AI (`/chat`):** Hội thoại nhiều lượt tiếng Việt, câu hỏi gợi ý, lưu lịch sử vào Supabase, tạo/đổi tên/xóa hội thoại, hiển thị Markdown và cảnh báo khẩn cấp.
- **F03 – Đánh giá triệu chứng răng miệng (`/symptom-checker`):** Biểu mẫu thu thập vị trí đau, triệu chứng, thang đau 0–10, thời gian, sưng/chảy máu/sốt và dấu hiệu nguy hiểm; phân loại 3 nhóm ưu tiên (`home_care`, `schedule_visit`, `emergency`).
- **F04 – Hướng dẫn vệ sinh răng miệng (`/guides`):** 8 chủ đề thiết yếu (đánh răng, chỉ nha khoa, máy tăm nước, vệ sinh lưỡi, nước súc miệng, niềng răng, răng giả, trẻ em) kèm minh họa và hướng dẫn từng bước.
- **F05 – Lập kế hoạch chăm sóc cá nhân (`/care-plan`):** Thu thập hồ sơ sức khỏe răng miệng và dùng Gemini tạo kế hoạch sáng/tối/hằng tuần, dinh dưỡng, mốc tái khám có đánh dấu hoàn thành.
- **F06 – Theo dõi thói quen (`/habits`):** Nhật ký đánh răng, chỉ nha khoa, vệ sinh lưỡi hằng ngày, chuỗi duy trì, biểu đồ tiến độ 7 ngày và 30 ngày cùng nhắc nhở trong ứng dụng.
- **F07 – Xem xét hình ảnh răng miệng bằng AI (`/image-review`):** Tải ảnh riêng tư lên Supabase Storage, dùng Gemini Vision mô tả đặc điểm bề mặt quan sát được, gợi ý câu hỏi trao đổi với nha sĩ, cảnh báo ảnh mờ và cho phép xóa vĩnh viễn.
- **F08 – Thư viện kiến thức nha khoa (`/library`):** 9 danh mục nha khoa, tìm kiếm, lọc chuyên mục và trang chi tiết bài viết.
- **F09 – Quản lý tài khoản (`/login`, `/register`, `/forgot-password`, `/account`):** Đăng ký, đăng nhập, quên mật khẩu, cập nhật hồ sơ, quản lý đồng ý AI và xóa dữ liệu cá nhân hoặc toàn bộ tài khoản.
- **F10 – Trang tổng quan cá nhân (`/dashboard`):** Tổng hợp tiến độ thói quen, nhiệm vụ trong ngày, lịch sử tư vấn, đánh giá triệu chứng gần nhất và gợi ý phù hợp.
- **F11 – Trang quản trị (`/admin`):** Thống kê tổng hợp người dùng và lượt gọi AI, theo dõi lỗi kỹ thuật, quản trị danh mục, bài viết, câu hỏi gợi ý và cấu hình hệ thống (tuyệt đối không truy cập nội dung sức khỏe riêng tư của người dùng).

## Hướng dẫn cài đặt và chạy trên máy cá nhân

### 1. Cài đặt thư viện

```bash
npm install
```

### 2. Cấu hình biến môi trường

Dự án sử dụng **hệ thống API Key mới của Supabase** (`Project URL`, `Publishable Key` và `Secret Key`), không sử dụng Legacy Anon Key hay Service Role Key.

Sao chép tệp `.env.example` thành `.env.local` và điền đầy đủ giá trị:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key-here
SUPABASE_SECRET_KEY=sb_secret_your-key-here
GEMINI_API_KEY=your-gemini-api-key
# Tùy chọn: nếu để trống, hệ thống tự động dùng gemini-2.5-flash (hỗ trợ văn bản & hình ảnh, có hạn mức miễn phí)
GEMINI_MODEL=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Khởi tạo cơ sở dữ liệu Supabase

Trong **Supabase Dashboard → SQL Editor**, chạy lần lượt bốn tệp migration:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_and_storage.sql`
3. `supabase/migrations/003_seed_data.sql`
4. `supabase/migrations/004_grants_and_rls_permissions.sql`

### 4. Khởi chạy môi trường phát triển

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### 5. Kiểm tra chất lượng mã nguồn

```bash
npm run typecheck
npm run lint
npm run build
```

## Tài liệu chi tiết

- [Kiến trúc hệ thống](docs/ARCHITECTURE.md)
- [Thiết kế cơ sở dữ liệu Supabase](docs/DATABASE.md)
- [Đặc tả chức năng F01 – F11](docs/FEATURES.md)
- [Tài liệu API Routes](docs/API.md)
- [System Prompt và nguyên tắc an toàn AI](docs/AI_SYSTEM_PROMPT.md)
- [Hướng dẫn triển khai GitHub & Vercel](docs/DEPLOYMENT.md)
