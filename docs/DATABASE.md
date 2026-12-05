# Thiết kế cơ sở dữ liệu Supabase PostgreSQL

## 1. Danh sách 16 bảng dữ liệu

| STT | Tên bảng | Mục đích | Quyền truy cập (RLS) |
| --- | --- | --- | --- |
| 1 | `profiles` | Hồ sơ người dùng liên kết `auth.users`, lưu vai trò (`user`/`admin`) và trạng thái đồng ý AI | Chủ sở hữu đọc và sửa hồ sơ (cấm sửa `role`) |
| 2 | `conversations` | Danh sách cuộc hội thoại tư vấn AI | Chỉ chủ sở hữu (`auth.uid() = user_id`) |
| 3 | `messages` | Tin nhắn nhiều lượt trong từng cuộc hội thoại kèm cờ cảnh báo khẩn cấp | Chỉ chủ sở hữu |
| 4 | `symptom_assessments` | Biểu mẫu triệu chứng và kết quả phân loại 3 mức độ thăm khám | Chỉ chủ sở hữu |
| 5 | `oral_health_profiles` | Hồ sơ độ tuổi, thói quen, tình trạng răng và mục tiêu chăm sóc | Chỉ chủ sở hữu |
| 6 | `care_plans` | Kế hoạch chăm sóc răng miệng cá nhân hóa do AI tạo | Chỉ chủ sở hữu |
| 7 | `care_plan_tasks` | Từng công việc buổi sáng, buổi tối, hằng tuần có đánh dấu hoàn thành | Chỉ chủ sở hữu |
| 8 | `habit_logs` | Nhật ký thói quen theo từng ngày (duy nhất theo `user_id, log_date`) | Chỉ chủ sở hữu |
| 9 | `dental_images` | Siêu dữ liệu hình ảnh răng miệng lưu trong Supabase Storage riêng tư | Chỉ chủ sở hữu |
| 10 | `image_assessments` | Mô tả quan sát bề mặt, đánh giá độ rõ ảnh và điểm trao đổi nha sĩ | Chỉ chủ sở hữu |
| 11 | `article_categories` | 9 danh mục chủ đề thư viện kiến thức nha khoa | Công khai đọc; Quản trị viên quản lý |
| 12 | `articles` | Bài viết kiến thức nha khoa hỗ trợ Markdown | Công khai đọc bài đã xuất bản; Quản trị viên quản lý |
| 13 | `suggested_questions` | Câu hỏi gợi ý hiển thị trong giao diện tư vấn AI | Công khai đọc câu đang bật; Quản trị viên quản lý |
| 14 | `notifications` | Nhắc nhở trong ứng dụng, cảnh báo và thành tích thói quen | Chỉ chủ sở hữu |
| 15 | `ai_usage_logs` | Nhật ký kỹ thuật gọi AI (chức năng, mô hình, độ trễ, trạng thái, mã lỗi) | Người dùng ghi/đọc lượt của mình; Quản trị viên đọc số liệu kỹ thuật |
| 16 | `system_settings` | Cấu hình hệ thống (giới hạn tần suất AI, miễn trừ trách nhiệm, bảo trì) | Công khai đọc mục `is_public`; Quản trị viên quản lý |

## 2. Quan hệ khóa ngoại và chỉ mục

- Mọi bảng dữ liệu người dùng đều tham chiếu `auth.users(id) ON DELETE CASCADE` để đảm bảo xóa sạch dữ liệu khi người dùng xóa tài khoản.
- `messages.conversation_id -> conversations(id) ON DELETE CASCADE`.
- `care_plan_tasks.care_plan_id -> care_plans(id) ON DELETE CASCADE`.
- `image_assessments.image_id -> dental_images(id) ON DELETE CASCADE`.
- `articles.category_id -> article_categories(id) ON DELETE SET NULL`.
- Tạo 16 chỉ mục (index) cho các khóa truy vấn thường xuyên như `(user_id, last_message_at DESC)`, `(user_id, log_date DESC)`, `(category_id, is_published, created_at DESC)`, `(user_id, feature, created_at DESC)`.

## 3. Triggers và Functions quan trọng

- `handle_updated_at()`: Tự động cập nhật `updated_at = NOW()` trên cả 16 bảng khi cập nhật bản ghi.
- `handle_new_user()`: Tự động khởi tạo bản ghi `profiles` với `role = 'user'` và thông báo chào mừng khi có người dùng đăng ký mới.
- `prevent_role_self_elevation()`: Chặn mọi thao tác cập nhật cột `profiles.role` từ phiên người dùng sử dụng Publishable Key; chỉ cho phép cập nhật vai trò từ môi trường quản trị Supabase SQL Editor hoặc máy chủ dùng `SUPABASE_SECRET_KEY`.
- `get_my_role()`: Hàm `SECURITY DEFINER` đọc vai trò hiện tại của người dùng phục vụ chính sách cập nhật `profiles` mà không gây đệ quy RLS.
- Migration `004_grants_and_rls_permissions.sql`: Cấp quyền tối thiểu (`GRANT`) ở tầng bảng và hàm PostgreSQL cho `anon`, `authenticated`, `service_role` đồng thời giữ nguyên Row Level Security (RLS) bật nghiêm ngặt trên cả 16 bảng.
- `is_admin()`: Hàm kiểm tra quyền quản trị viên phục vụ chính sách RLS cho CMS và thống kê.
- `get_admin_dashboard_stats()`: Trả về duy nhất số liệu tổng hợp phục vụ trang quản trị, tuyệt đối không tiết lộ dữ liệu sức khỏe cá nhân.

## 4. Cấu hình Storage riêng tư

- Bucket: `dental-images` (`public = false`, giới hạn `5242880` byte = 5 MB, chỉ cho phép `image/jpeg`, `image/png`, `image/webp`).
- Đường dẫn tệp theo mẫu `{user_id}/{uuid}.{ext}`.
- Chính sách Storage RLS bảo đảm người dùng chỉ có thể tải lên, xem và xóa tệp nằm trong thư mục trùng với `auth.uid()`.

## 5. Cấp quyền Quản trị viên (Administrator)

Do hệ thống chặn tự nâng quyền ở giao diện ứng dụng, để cấp quyền quản trị cho một tài khoản cụ thể, thực thi lệnh SQL sau trong **Supabase SQL Editor**:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@example.com';
```
