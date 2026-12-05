# Hướng dẫn cấu hình và triển khai DentalCare AI

## 1. Chuẩn bị các dịch vụ miễn phí

1. **Supabase (Free Tier – Hệ thống API Key mới):**
   - Tạo dự án mới tại [https://supabase.com](https://supabase.com).
   - Truy cập **Project Settings → Data API** để lấy `Project URL` (`NEXT_PUBLIC_SUPABASE_URL`).
   - Truy cập **Project Settings → API Keys** để lấy:
     - **Publishable key** (`sb_publishable_...`) → gán cho `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (sử dụng cho Supabase Client phía trình duyệt và phiên SSR người dùng).
     - **Secret key** (`sb_secret_...`) → gán cho `SUPABASE_SECRET_KEY` (chỉ sử dụng phía backend cho thao tác đặc quyền như xóa tài khoản xác thực; tuyệt đối không dùng ở frontend).
     - Không sử dụng nhóm khóa cũ (Legacy Anon Key / Service Role Key).
   - Vào **SQL Editor**, chạy lần lượt 4 tệp trong thư mục `supabase/migrations/`:
     1. `001_initial_schema.sql`
     2. `002_rls_and_storage.sql`
     3. `003_seed_data.sql`
     4. `004_grants_and_rls_permissions.sql`
   - Vào **Authentication → URL Configuration**:
     - Đặt **Site URL** là `http://localhost:3000` (khi phát triển) hoặc tên miền Vercel của bạn (khi triển khai).
     - Thêm Redirect URL: `http://localhost:3000/api/auth/callback` và `https://<ten-du-an>.vercel.app/api/auth/callback`.

2. **Google Gemini API (Free Tier):**
   - Tạo API Key miễn phí tại Google AI Studio ([https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)).
   - Biến `GEMINI_MODEL` là **tùy chọn**. Nếu để trống hoặc không khai báo, hệ thống tự động sử dụng mô hình mặc định ổn định `gemini-2.5-flash` (hỗ trợ cả văn bản và phân tích hình ảnh, tương thích hạn mức miễn phí).

## 2. Chạy dự án trên máy cá nhân

1. Tạo tệp `.env.local` từ `.env.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
GEMINI_API_KEY=AIza...
GEMINI_MODEL=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

2. Cài đặt gói phụ thuộc và khởi chạy:

```bash
npm install
npm run dev
```

3. Mở trình duyệt truy cập `http://localhost:3000`.

## 3. Tạo tài khoản Quản trị viên (Administrator)

1. Đăng ký một tài khoản bình thường tại `/register`.
2. Mở **Supabase Dashboard → SQL Editor** và chạy:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'email-quan-tri@example.com';
```

3. Đăng xuất và đăng nhập lại (hoặc tải lại trang), mục **Trang quản trị hệ thống** sẽ xuất hiện trong menu tài khoản và bạn có thể truy cập `/admin`.

## 4. Đưa mã nguồn lên GitHub

```bash
git init
git add .
git commit -m "Khoi tao du an DentalCare AI hoan chinh"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/dentalcare-ai.git
git push -u origin main
```

Lưu ý: Tệp `.gitignore` đã loại trừ `.env`, `.env.local`, `.next` và `node_modules` để bảo đảm tuyệt đối không lộ khóa API lên GitHub.

## 5. Triển khai lên Vercel

1. Truy cập [https://vercel.com](https://vercel.com), chọn **Add New Project** và nhập kho lưu trữ GitHub của dự án.
2. Ở mục **Environment Variables**, thêm các biến môi trường:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (tùy chọn; để trống sẽ tự động dùng `gemini-2.5-flash`)
   - `NEXT_PUBLIC_APP_URL` (`https://<ten-du-an>.vercel.app`)
3. Nhấn **Deploy**. Vercel sẽ tự động chạy `npm run build` và xuất bản ứng dụng.
4. Quay lại **Supabase → Authentication → URL Configuration** để cập nhật `Site URL` và `Redirect URLs` theo đường dẫn Vercel vừa tạo.
