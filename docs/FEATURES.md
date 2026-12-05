# Đặc tả chức năng DentalCare AI (F01 – F11)

## F01 – Trang chủ (`/`)
- Giới thiệu tổng quan thương hiệu DentalCare AI với Hero Section, thẻ mô phỏng kết quả tư vấn 3 phần và nút bắt đầu nhanh.
- Hiển thị hệ sinh thái 6 chức năng chính với thẻ tương tác có hiệu ứng chuyển động.
- Giới thiệu quy trình 3 bước, lợi ích chăm sóc răng miệng dự phòng và 3 bài viết nổi bật từ Supabase.
- Footer cung cấp điều hướng đầy đủ và tuyên bố miễn trừ trách nhiệm y tế rõ ràng.

## F02 – Trợ lý tư vấn nha khoa AI (`/chat`)
- Kết nối Google Gemini API phía backend với System Prompt nha khoa chuyên biệt.
- Hỗ trợ tạo, đổi tên, xóa cuộc hội thoại và lưu đầy đủ tin nhắn nhiều lượt vào Supabase.
- Hiển thị danh sách câu hỏi gợi ý từ bảng `suggested_questions`.
- Hỗ trợ hiển thị câu trả lời Markdown, trạng thái đang xử lý, xác nhận đồng ý AI và banner cảnh báo khi phát hiện dấu hiệu khẩn cấp.

## F03 – Đánh giá triệu chứng răng miệng (`/symptom-checker`)
- Biểu mẫu đầy đủ: vị trí đau, đa chọn triệu chứng, thang mức độ đau 0–10, thời gian xuất hiện, tình trạng sưng, chảy máu, sốt, dấu hiệu nguy hiểm và ghi chú bổ sung.
- Cảnh báo đỏ tức thì ngay khi người dùng đánh dấu dấu hiệu nguy hiểm (khó thở, khó nuốt, sưng lan nhanh, chảy máu không kiểm soát).
- Sử dụng Gemini Structured Output (kèm cơ chế ghi đè an toàn phía server) phân loại 3 nhóm: theo dõi tại nhà, nên đặt lịch khám nha sĩ, cần đánh giá y tế khẩn cấp.
- Lưu lịch sử đánh giá và tạo thông báo nhắc nhở tự động cho các ca cần khám hoặc khẩn cấp.

## F04 – Hướng dẫn vệ sinh răng miệng (`/guides`)
- Bao gồm đủ 8 chủ đề bắt buộc: Đánh răng đúng cách, Sử dụng chỉ nha khoa, Sử dụng máy tăm nước, Vệ sinh lưỡi, Sử dụng nước súc miệng, Chăm sóc răng khi niềng, Chăm sóc răng giả và Chăm sóc răng miệng cho trẻ em.
- Mỗi chủ đề có hình minh họa vector riêng, bộ lọc nhóm, thời lượng, tần suất, dụng cụ cần chuẩn bị, quy trình từng bước, lỗi thường gặp và lời khuyên thực hành.

## F05 – Lập kế hoạch chăm sóc răng miệng cá nhân (`/care-plan`)
- Thu thập độ tuổi, nhóm đối tượng, tần suất đánh răng, dùng chỉ nha khoa, máy tăm nước, nước súc miệng, niềng răng, răng giả, tình trạng răng miệng, mục tiêu chăm sóc, thói quen ăn uống và lần khám gần nhất.
- Gemini tạo kế hoạch cá nhân hóa có cấu trúc gồm: công việc buổi sáng, công việc buổi tối, công việc hằng tuần, khuyến nghị ăn uống và các mốc thời gian kiểm tra nha khoa.
- Hỗ trợ đánh dấu hoàn thành từng công việc và theo dõi tỷ lệ hoàn thành kế hoạch.

## F06 – Theo dõi thói quen chăm sóc răng miệng (`/habits`)
- Cho phép ghi nhận hằng ngày (và xem/chỉnh sửa các ngày trước): đánh răng sáng/tối, chỉ nha khoa, vệ sinh lưỡi, nước súc miệng, máy tăm nước và ghi chú.
- Tính tự động tỷ lệ hoàn thành trong ngày, chuỗi duy trì liên tiếp (streak), tỷ lệ hoàn thành kế hoạch và trung bình 30 ngày.
- Biểu đồ cột 7 ngày và biểu đồ miền 30 ngày bằng Recharts, lịch sử hoàn thành và hộp nhắc nhở trong ứng dụng.

## F07 – Hỗ trợ xem xét hình ảnh răng miệng bằng AI (`/image-review`)
- Tải ảnh răng miệng (JPEG, PNG, WEBP tối đa 5 MB) sau khi người dùng xác nhận đồng ý.
- Lưu ảnh trong bucket riêng tư `dental-images` và hiển thị bằng Signed URL ngắn hạn.
- Sử dụng Gemini đa phương thức để đánh giá độ rõ nét ảnh, cảnh báo nếu ảnh mờ/thiếu sáng, mô tả đặc điểm bề mặt quan sát được, gợi ý câu hỏi trao đổi nha sĩ và hướng dẫn 3 phần (tuyệt đối không khẳng định chẩn đoán bệnh).
- Cho phép người dùng xóa vĩnh viễn ảnh trong Storage và kết quả phân tích.

## F08 – Thư viện kiến thức nha khoa (`/library`, `/library/[slug]`)
- Gồm 9 chủ đề: Sâu răng, Viêm nướu, Hôi miệng, Răng nhạy cảm, Chỉnh nha, Răng khôn, Chăm sóc răng trẻ em, Chế độ ăn uống và Phòng ngừa bệnh răng miệng.
- Hỗ trợ tìm kiếm theo từ khóa, lọc theo danh mục, đếm lượt xem, nguồn tham khảo trung thực và danh sách bài viết liên quan.

## F09 – Quản lý tài khoản (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/account`)
- Đăng ký, đăng nhập, đăng xuất, quên mật khẩu và đổi mật khẩu qua Supabase Auth.
- Cập nhật họ tên, số điện thoại, ngày sinh, bật/tắt trạng thái đồng ý xử lý AI.
- Cung cấp chức năng xóa sạch dữ liệu sức khỏe cá nhân hoặc xóa vĩnh viễn toàn bộ tài khoản.

## F10 – Trang tổng quan cá nhân (`/dashboard`)
- Hiển thị thông tin tài khoản, tiến độ thói quen hôm nay, tiến độ kế hoạch cá nhân, nhiệm vụ trong ngày, lịch sử tư vấn gần nhất, kết quả đánh giá triệu chứng gần nhất và gợi ý chăm sóc phù hợp theo ngữ cảnh.

## F11 – Trang quản trị (`/admin`)
- Dành riêng cho tài khoản `role = 'admin'` (kiểm tra phía máy chủ ở cả page và API).
- Hiển thị thống kê tổng hợp người dùng, tổng lượt gọi AI theo chức năng, nhật ký lỗi kỹ thuật AI.
- Quản lý toàn diện (thêm, sửa, xóa) danh mục kiến thức, bài viết, câu hỏi gợi ý và cấu hình hệ thống.
