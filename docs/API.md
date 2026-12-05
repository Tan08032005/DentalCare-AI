# Tài liệu API Routes

Tất cả API nằm dưới tiền tố `/api` và trả về JSON. Các API riêng tư xác thực phiên người dùng qua Supabase SSR Cookies; các API quản trị kiểm tra thêm `profiles.role === 'admin'`.

## 1. Xác thực
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/api/auth/callback` | Xử lý mã xác thực email và đặt lại mật khẩu của Supabase Auth |

## 2. Tư vấn AI và hội thoại (F02)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/conversations` | Có | Lấy danh sách hội thoại của người dùng và các câu hỏi gợi ý đang bật |
| `POST` | `/api/conversations` | Có | Tạo cuộc hội thoại mới |
| `GET` | `/api/conversations/[id]` | Có | Lấy thông tin hội thoại và toàn bộ tin nhắn thuộc sở hữu người dùng |
| `PATCH` | `/api/conversations/[id]` | Có | Đổi tên cuộc hội thoại |
| `DELETE` | `/api/conversations/[id]` | Có | Xóa cuộc hội thoại và các tin nhắn liên quan |
| `POST` | `/api/chat` | Có | Gửi tin nhắn, kiểm tra đồng ý AI & rate limit, gọi Gemini kèm lịch sử và lưu phản hồi |

## 3. Đánh giá triệu chứng (F03)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/symptoms` | Có | Lấy lịch sử 20 lần đánh giá triệu chứng gần nhất |
| `POST` | `/api/symptoms` | Có | Kiểm tra đầu vào bằng Zod, gọi Gemini Structured Output, áp dụng quy tắc an toàn khẩn cấp và lưu kết quả |

## 4. Kế hoạch chăm sóc cá nhân (F05)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/care-plans` | Có | Lấy hồ sơ răng miệng, kế hoạch đang hoạt động kèm danh sách công việc và lịch sử kế hoạch cũ |
| `POST` | `/api/care-plans` | Có | Lưu hồ sơ răng miệng, gọi Gemini tạo kế hoạch cá nhân hóa mới và lưu danh sách công việc |
| `PATCH` | `/api/care-plans/tasks/[id]` | Có | Đánh dấu hoàn thành hoặc chưa hoàn thành một công việc |

## 5. Theo dõi thói quen và thông báo (F06)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/habits` | Có | Lấy nhật ký 30 ngày gần nhất, chuỗi ngày duy trì và tỷ lệ hoàn thành kế hoạch |
| `POST` | `/api/habits` | Có | Tạo hoặc cập nhật nhật ký thói quen cho một ngày cụ thể |
| `GET` | `/api/notifications` | Có | Lấy 20 thông báo nhắc nhở gần nhất của người dùng |
| `PATCH` | `/api/notifications` | Có | Đánh dấu đã đọc một hoặc toàn bộ thông báo |

## 6. Xem xét hình ảnh răng miệng (F07)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/images` | Có | Lấy danh sách ảnh của người dùng kèm Signed URL ngắn hạn và kết quả phân tích |
| `POST` | `/api/images` | Có | Nhận `FormData` (`file`, `consent`, `notes`), kiểm tra định dạng/dung lượng, lưu Storage riêng tư và gọi Gemini Vision |
| `DELETE` | `/api/images/[id]` | Có | Xóa ảnh trong Storage bucket và xóa bản ghi kết quả phân tích |

## 7. Thư viện kiến thức công khai (F08)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/articles?category=&q=` | Không | Lấy danh mục và bài viết đã xuất bản theo bộ lọc tìm kiếm |
| `GET` | `/api/articles/[slug]` | Không | Lấy chi tiết bài viết, tăng lượt xem và trả về bài viết liên quan |

## 8. Quản lý tài khoản (F09)
| Method | Endpoint | Yêu cầu đăng nhập | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/account/profile` | Có | Lấy hồ sơ cá nhân và số lượng dữ liệu đã lưu |
| `PATCH` | `/api/account/profile` | Có | Cập nhật họ tên, số điện thoại, ngày sinh và đồng ý xử lý AI |
| `DELETE` | `/api/account/delete` | Có | Xóa toàn bộ dữ liệu sức khỏe cá nhân (`mode: "data_only"`) hoặc xóa vĩnh viễn tài khoản (`mode: "full_account"`) |

## 9. Quản trị hệ thống (F11 – Yêu cầu quyền Administrator)
| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `GET` | `/api/admin/stats` | Lấy thống kê tổng hợp từ `get_admin_dashboard_stats()` và nhật ký kỹ thuật `ai_usage_logs` |
| `GET / POST / PATCH / DELETE` | `/api/admin/categories` | Quản lý danh mục kiến thức |
| `GET / POST / PATCH / DELETE` | `/api/admin/articles` | Quản lý bài viết thư viện |
| `GET / POST / PATCH / DELETE` | `/api/admin/suggested-questions` | Quản lý câu hỏi gợi ý cho trợ lý AI |
| `GET / PATCH` | `/api/admin/settings` | Xem và cập nhật cấu hình hệ thống |
