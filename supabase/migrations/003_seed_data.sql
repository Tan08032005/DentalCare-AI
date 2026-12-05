-- DentalCare AI - Seed Data (Categories, Evidence-Based Articles, Suggested Questions, System Settings)
-- Note: Contains no real patient data and no fabricated citations.

-- 1. Article Categories (9 core topics)
INSERT INTO public.article_categories (slug, name, description, icon_name, sort_order)
VALUES
  ('sau-rang', 'Sâu răng', 'Cơ chế hình thành sâu răng, dấu hiệu sớm và biện pháp dự phòng bảo vệ men răng.', 'ShieldAlert', 1),
  ('viem-nuou', 'Viêm nướu', 'Nguyên nhân gây sưng đỏ, chảy máu chân răng và cách chăm sóc mô nướu khỏe mạnh.', 'HeartPulse', 2),
  ('hoi-mieng', 'Hôi miệng', 'Tìm hiểu các nguyên nhân thường gặp gây mùi hơi thở và cách cải thiện an toàn.', 'Wind', 3),
  ('rang-nhay-cam', 'Răng nhạy cảm', 'Lý do răng ê buốt khi ăn nóng, lạnh, chua và giải pháp giảm nhạy cảm hiệu quả.', 'Sparkles', 4),
  ('chinh-nha', 'Chỉnh nha', 'Hướng dẫn vệ sinh, ăn uống và theo dõi răng miệng trong quá trình niềng răng.', 'Smile', 5),
  ('rang-khon', 'Răng khôn', 'Nhận biết quá trình mọc răng khôn, dấu hiệu biến chứng và thời điểm cần khám nha sĩ.', 'Activity', 6),
  ('cham-soc-rang-tre-em', 'Chăm sóc răng trẻ em', 'Hướng dẫn bảo vệ răng sữa và răng vĩnh viễn theo từng giai đoạn phát triển của trẻ.', 'Baby', 7),
  ('che-do-an-uong', 'Chế độ ăn uống', 'Thực phẩm có lợi cho men răng, nướu và những thói quen ăn uống cần hạn chế.', 'Apple', 8),
  ('phong-ngua-benh-rang-mieng', 'Phòng ngừa bệnh răng miệng', 'Quy trình vệ sinh chuẩn, khám định kỳ và thói quen duy trì sức khỏe răng miệng bền vững.', 'ShieldCheck', 9)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon_name = EXCLUDED.icon_name,
  sort_order = EXCLUDED.sort_order;

-- 2. Articles (Evidence-based educational content in Vietnamese)
INSERT INTO public.articles (category_id, slug, title, excerpt, content, reading_time_minutes, source_reference, is_published, is_featured)
SELECT
  c.id,
  v.slug,
  v.title,
  v.excerpt,
  v.content,
  v.reading_time_minutes,
  v.source_reference,
  TRUE,
  v.is_featured
FROM (
  VALUES
    (
      'sau-rang',
      'hieu-ve-sau-rang-va-cach-phong-ngua-hieu-qua',
      'Hiểu về sâu răng và cách phòng ngừa hiệu quả từ giai đoạn sớm',
      'Tìm hiểu cách mảng bám và axit tác động lên men răng, dấu hiệu nhận biết sâu răng sớm và các thói quen bảo vệ răng hằng ngày.',
      E'## Sâu răng hình thành như thế nào\n\nSâu răng là tình trạng tổn thương mô cứng của răng khi axit do vi khuẩn trong mảng bám tạo ra làm mất khoáng men răng. Mỗi khi bạn ăn thực phẩm chứa đường hoặc tinh bột, vi khuẩn trên bề mặt răng sẽ chuyển hóa chúng thành axit. Nếu mảng bám không được làm sạch đều đặn, quá trình mất khoáng diễn ra liên tục sẽ tạo thành lỗ sâu.\n\n## Những dấu hiệu sớm cần lưu ý\n\n- Xuất hiện các đốm trắng đục hoặc vết đổi màu nâu nhạt trên bề mặt răng.\n- Cảm giác ê buốt thoáng qua khi uống nước lạnh hoặc ăn đồ ngọt.\n- Thức ăn dễ giắt vào một vị trí cố định trên mặt nhai hoặc kẽ răng.\n- Đau âm ỉ hoặc đau tăng khi nhai ở giai đoạn tổn thương tiến sâu vào ngà răng.\n\n## Các biện pháp phòng ngừa đáng tin cậy\n\n1. Đánh răng ít nhất hai lần mỗi ngày, mỗi lần đủ hai phút bằng kem đánh răng có chứa fluor phù hợp với lứa tuổi.\n2. Làm sạch kẽ răng hằng ngày bằng chỉ nha khoa hoặc bàn chải kẽ để loại bỏ mảng bám ở những vùng bàn chải thường khó tiếp cận.\n3. Hạn chế ăn vặt nhiều đường giữa các bữa chính và uống đủ nước lọc sau bữa ăn.\n4. Khám răng định kỳ mỗi sáu tháng để nha sĩ phát hiện sớm các tổn thương men răng trước khi lan sâu.\n\n## Khi nào cần đến nha sĩ\n\nBạn nên sắp xếp lịch khám sớm nếu nhận thấy lỗ sâu rõ rệt, cơn đau kéo dài sau khi kích thích nóng lạnh hoặc cảm giác đau nhức về đêm. Việc thăm khám sớm giúp bảo tồn mô răng tối đa và hạn chế nguy cơ viêm tủy.',
      5,
      'Tài liệu giáo dục sức khỏe răng miệng của Tổ chức Y tế Thế giới và Hiệp hội Nha khoa Hoa Kỳ',
      TRUE
    ),
    (
      'viem-nuou',
      'viem-nuou-nguyen-nhan-dau-hieu-va-cham-soc-dung-cach',
      'Viêm nướu: Nguyên nhân, dấu hiệu và cách chăm sóc mô nướu khỏe mạnh',
      'Chảy máu chân răng khi đánh răng là tín hiệu cảnh báo phổ biến của viêm nướu. Tìm hiểu cách xử lý an toàn và phòng ngừa tiến triển thành viêm nha chu.',
      E'## Viêm nướu là gì\n\nViêm nướu là giai đoạn sớm của bệnh lý quanh răng, xảy ra khi mảng bám tích tụ dọc theo đường viền nướu gây kích ứng mô mềm. Nếu được phát hiện và chăm sóc đúng cách ở giai đoạn này, tình trạng viêm nướu thường có thể cải thiện tốt.\n\n## Dấu hiệu thường gặp\n\n- Nướu chuyển màu đỏ sậm hơn bình thường thay vì hồng nhạt săn chắc.\n- Nướu sưng nhẹ, nhạy cảm hoặc dễ chảy máu khi chải răng hay dùng chỉ nha khoa.\n- Hơi thở có mùi kéo dài dù đã vệ sinh răng miệng.\n\n## Hướng dẫn chăm sóc hỗ trợ tại nhà\n\n1. Không bỏ qua việc chải răng ở vùng bị chảy máu; thay vào đó hãy dùng bàn chải lông mềm và chải nhẹ nhàng nghiêng bốn mươi lăm độ hướng về đường viền nướu.\n2. Sử dụng chỉ nha khoa đều đặn mỗi tối để loại bỏ mảng bám giữa các kẽ răng.\n3. Súc miệng nhẹ bằng nước muối sinh lý hoặc dung dịch súc miệng dịu nhẹ không chứa cồn nồng độ cao.\n4. Tránh hút thuốc lá vì thuốc lá làm giảm lưu lượng máu nuôi dưỡng mô nướu và che giấu dấu hiệu chảy máu.\n\n## Thời điểm cần thăm khám nha khoa\n\nMảng bám đã khoáng hóa thành vôi răng không thể tự làm sạch bằng bàn chải tại nhà. Nếu nướu vẫn chảy máu sau bảy đến mười ngày cải thiện vệ sinh, hoặc xuất hiện tụt nướu, răng lung lay, có mủ, bạn cần đến cơ sở nha khoa để lấy vôi răng và đánh giá chuyên môn.',
      5,
      'Hướng dẫn chăm sóc nha chu cơ bản của Hiệp hội Nha khoa Hoa Kỳ',
      TRUE
    ),
    (
      'hoi-mieng',
      'nguyen-nhan-gay-hoi-mieng-va-cach-cai-thien-ben-vung',
      'Nguyên nhân gây hôi miệng và cách cải thiện hơi thở bền vững',
      'Phần lớn tình trạng mùi hơi thở bắt nguồn từ khoang miệng. Khám phá quy trình vệ sinh lưỡi, kẽ răng và các yếu tố liên quan cần kiểm tra.',
      E'## Nguồn gốc phổ biến của hôi miệng\n\nTrong đa số trường hợp, mùi hơi thở khó chịu phát sinh từ các hợp chất lưu huỳnh dễ bay hơi do vi khuẩn phân giải cặn thức ăn và tế bào bong tróc trên bề mặt lưỡi, kẽ răng hoặc túi nướu. Khô miệng vào buổi sáng hoặc do uống ít nước cũng làm giảm khả năng rửa trôi tự nhiên của nước bọt.\n\n## Các bước cải thiện hơi thở hằng ngày\n\n1. Làm sạch lưỡi mỗi ngày bằng dụng cụ cạo lưỡi chuyên dụng hoặc mặt sau của bàn chải theo chiều từ trong ra ngoài nhẹ nhàng.\n2. Kết hợp đánh răng đủ hai phút và dùng chỉ nha khoa trước khi ngủ để không còn thức ăn đọng qua đêm.\n3. Uống nước lọc đều đặn trong ngày để duy trì độ ẩm khoang miệng.\n4. Hạn chế thực phẩm có mùi nồng, thuốc lá và đồ uống chứa cồn vào buổi tối.\n\n## Khi nào cần kiểm tra chuyên sâu\n\nNếu bạn đã duy trì vệ sinh răng, kẽ răng và lưỡi đúng cách trong hai tuần nhưng mùi hơi thở vẫn kéo dài, hãy đến nha sĩ để kiểm tra sâu răng ẩn, vôi răng dưới nướu hoặc viêm nha chu. Trong một số trường hợp, nguyên nhân có thể liên quan đến tai mũi họng hoặc tiêu hóa cần bác sĩ chuyên khoa đánh giá.',
      4,
      'Tài liệu truyền thông giáo dục sức khỏe răng miệng cộng đồng',
      FALSE
    ),
    (
      'rang-nhay-cam',
      'rang-nhay-cam-e-buot-vi-sao-xay-ra-va-cach-giam-kho-chiu',
      'Răng nhạy cảm ê buốt: Vì sao xảy ra và cách bảo vệ men răng',
      'Cảm giác buốt nhói khi uống nước lạnh hoặc ăn trái cây chua xuất phát từ sự lộ ngà răng. Tìm hiểu cách chọn bàn chải và thói quen chăm sóc phù hợp.',
      E'## Cơ chế gây ê buốt răng\n\nBên dưới lớp men răng cứng là lớp ngà răng chứa hàng nghìn ống nhỏ dẫn truyền cảm giác đến dây thần kinh trong tủy răng. Khi men răng bị mòn hoặc nướu bị tụt làm lộ phần chân răng, các kích thích nhiệt độ, đồ chua, đồ ngọt hoặc luồng khí lạnh sẽ nhanh chóng gây cảm giác ê buốt.\n\n## Thói quen dễ làm răng nhạy cảm hơn\n\n- Chải răng quá mạnh tay hoặc sử dụng bàn chải lông cứng.\n- Thường xuyên uống nước có ga, nước chanh đậm đặc hoặc ăn thực phẩm có tính axit cao.\n- Chải răng ngay lập tức sau khi vừa ăn uống đồ chua khi men răng đang tạm thời mềm hơn.\n- Nghiến răng trong lúc ngủ làm mòn mặt nhai.\n\n## Cách chăm sóc giúp giảm ê buốt\n\n1. Chuyển sang bàn chải lông siêu mềm và thao tác chải nhẹ nhàng.\n2. Sử dụng kem đánh răng dành cho răng nhạy cảm có chứa hoạt chất hỗ trợ bít ống ngà và fluor.\n3. Sau khi dùng thực phẩm hoặc đồ uống chua, hãy súc miệng bằng nước lọc và chờ ít nhất ba mươi phút trước khi chải răng.\n4. Đặt lịch khám nha khoa nếu cơn ê buốt tập trung ở một chiếc răng cụ thể hoặc kéo dài dai dẳng để loại trừ sâu răng và nứt răng.',
      5,
      'Hướng dẫn dự phòng mòn men răng của Hiệp hội Nha khoa Hoa Kỳ',
      TRUE
    ),
    (
      'chinh-nha',
      'cham-soc-rang-mieng-toan-dien-khi-dang-nieng-rang',
      'Chăm sóc răng miệng toàn diện khi đang niềng răng',
      'Mắc cài và dây cung tạo ra nhiều vị trí dễ tích tụ mảng bám. Áp dụng quy trình vệ sinh chuyên biệt giúp giữ men răng sáng khỏe suốt hành trình chỉnh nha.',
      E'## Vì sao người niềng răng cần quy trình vệ sinh kỹ hơn\n\nKhí cụ chỉnh nha như mắc cài, dây cung và thun buộc dễ giữ lại vụn thức ăn. Nếu mảng bám tồn đọng quanh mắc cài trong thời gian dài, men răng dễ xuất hiện vết trắng mất khoáng hoặc gây viêm nướu sưng đỏ.\n\n## Bộ công cụ hỗ trợ nên có\n\n- Bàn chải chỉnh nha có rãnh giữa hoặc bàn chải điện đầu nhỏ lông mềm.\n- Bàn chải kẽ răng để làm sạch khoảng trống dưới dây cung và quanh từng mắc cài.\n- Chỉ nha khoa chuyên dụng có đầu luồn hoặc máy tăm nước ở mức áp lực vừa phải.\n- Sáp chỉnh nha để giảm cọ xát khi mắc cài gây khó chịu cho niêm mạc má hoặc môi.\n\n## Nguyên tắc ăn uống và theo dõi\n\n1. Cắt nhỏ thức ăn cứng như táo, ổi, cà rốt thay vì cắn trực tiếp bằng răng cửa.\n2. Tránh thực phẩm quá dai, dẻo hoặc cứng dễ làm bung mắc cài và cong dây cung.\n3. Vệ sinh răng sau các bữa ăn chính hoặc tối thiểu súc miệng kỹ bằng nước lọc ngay sau khi ăn.\n4. Tái khám đúng hẹn chỉnh nha và thông báo ngay cho bác sĩ nếu dây cung chọc vào má hoặc bong mắc cài.',
      6,
      'Tài liệu hướng dẫn chăm sóc bệnh nhân chỉnh nha cơ bản',
      FALSE
    ),
    (
      'rang-khon',
      'dau-hieu-moc-rang-khon-va-thoi-diem-can-kham-nha-si',
      'Dấu hiệu mọc răng khôn và thời điểm cần khám nha sĩ',
      'Răng khôn thường mọc ở độ tuổi trưởng thành khi cung hàm đã ổn định. Nhận biết biểu hiện bình thường và các dấu hiệu cảnh báo cần can thiệp kịp thời.',
      E'## Quá trình mọc răng khôn\n\nRăng khôn là nhóm răng hàm lớn thứ ba, thường bắt đầu mọc từ khoảng mười bảy đến hai mươi lăm tuổi. Do là những răng mọc sau cùng, cung hàm đôi khi không còn đủ khoảng trống khiến răng mọc lệch, mọc ngầm hoặc chỉ nhú một phần qua nướu.\n\n## Biểu hiện thường gặp khi răng khôn đang mọc\n\n- Cảm giác căng tức nhẹ hoặc khó chịu ở vùng nướu phía trong cùng của hàm.\n- Nướu vùng góc hàm hơi đỏ và dễ giắt thức ăn khi nhai.\n\n## Cách chăm sóc vệ sinh an toàn\n\n1. Giữ sạch vùng răng trong cùng bằng bàn chải đầu nhỏ lông mềm để hạn chế vi khuẩn tích tụ dưới nắp nướu.\n2. Súc miệng nhẹ nhàng bằng nước muối sinh lý ấm sau bữa ăn.\n3. Ưu tiên thức ăn mềm, dễ nhai và tránh nhai vật cứng tại bên hàm đang khó chịu.\n\n## Các dấu hiệu cảnh báo cần đi khám ngay\n\nBạn cần đến nha sĩ sớm nếu đau lặp lại nhiều đợt, nướu sưng to, có mùi hôi hoặc dịch mủ vùng góc hàm, hoặc đau lan sang tai. Đặc biệt, nếu xuất hiện sưng má lan nhanh, sốt cao, khó há miệng, khó nuốt hoặc khó thở, hãy đến cơ sở y tế cấp cứu ngay lập tức.',
      5,
      'Tài liệu giáo dục sức khỏe răng miệng cộng đồng',
      FALSE
    ),
    (
      'cham-soc-rang-tre-em',
      'huong-dan-cham-soc-rang-mieng-cho-tre-em-theo-do-tuoi',
      'Hướng dẫn chăm sóc răng miệng cho trẻ em theo từng độ tuổi',
      'Răng sữa đóng vai trò quan trọng trong việc ăn nhai, phát âm và giữ chỗ cho răng vĩnh viễn. Tìm hiểu cách chăm sóc răng cho trẻ từ những chiếc răng đầu tiên.',
      E'## Tầm quan trọng của việc bảo vệ răng sữa\n\nNhiều phụ huynh cho rằng răng sữa sẽ thay nên không cần chăm sóc kỹ. Thực tế, răng sữa khỏe mạnh giúp trẻ ăn nhai tốt, phát âm rõ và định hướng vị trí mọc cho răng vĩnh viễn bên dưới.\n\n## Hướng dẫn chăm sóc theo từng giai đoạn\n\n- **Dưới một tuổi**: Lau sạch nướu cho trẻ bằng gạc mềm ẩm sau khi bú. Ngay khi chiếc răng đầu tiên nhú lên, bắt đầu chải nhẹ bằng bàn chải dành riêng cho trẻ nhỏ.\n- **Từ một đến dưới ba tuổi**: Chải răng hai lần mỗi ngày với lượng kem đánh răng có fluor chỉ bằng một hạt gạo mỏng.\n- **Từ ba đến sáu tuổi**: Sử dụng lượng kem đánh răng bằng hạt đậu nhỏ và luôn có người lớn hướng dẫn để trẻ nhổ bọt kem, tránh nuốt.\n- **Từ sáu tuổi trở lên**: Bắt đầu theo dõi răng hàm vĩnh viễn mọc sớm và tập cho trẻ sử dụng chỉ nha khoa với sự giám sát của cha mẹ.\n\n## Thói quen lành mạnh cho trẻ\n\n1. Không cho trẻ ngậm bình sữa hoặc nước ngọt đi ngủ để phòng sâu răng sớm.\n2. Đưa trẻ đi khám nha khoa định kỳ từ sớm để trẻ làm quen với môi trường phòng khám và phát hiện sớm các bất thường mọc răng.',
      5,
      'Khuyến cáo chăm sóc răng miệng trẻ em của Tổ chức Y tế Thế giới và Hiệp hội Nha khoa Hoa Kỳ',
      FALSE
    ),
    (
      'che-do-an-uong',
      'che-do-an-uong-giup-men-rang-chac-khoe-va-giam-sau-rang',
      'Chế độ ăn uống giúp men răng chắc khỏe và giảm nguy cơ sâu răng',
      'Những gì bạn ăn và tần suất ăn trong ngày tác động trực tiếp đến độ bền men răng và sức khỏe nướu. Cùng xây dựng thói quen dinh dưỡng thân thiện với răng miệng.',
      E'## Nhóm thực phẩm có lợi cho răng miệng\n\n- **Thực phẩm giàu canxi và phốt pho**: Sữa ít đường, sữa chua không đường, phô mai, cá nhỏ ăn cả xương và đậu phụ giúp hỗ trợ quá trình tái khoáng men răng.\n- **Rau củ và trái cây giòn giàu chất xơ**: Táo, lê, cà rốt, cần tây kích thích tiết nước bọt giúp làm sạch cơ học nhẹ nhàng và trung hòa axit.\n- **Thực phẩm giàu vitamin C**: Ớt chuông, bông cải xanh, ổi giúp duy trì độ bền vững của mô nướu.\n- **Nước lọc**: Là lựa chọn tốt nhất giúp rửa trôi vụn thức ăn và duy trì độ ẩm khoang miệng.\n\n## Những thói quen ăn uống nên điều chỉnh\n\n1. Giảm tần suất nhâm nhi đồ ngọt, bánh kẹo dính răng và nước ngọt có ga trong suốt cả ngày vì mỗi lần nạp đường tạo ra một đợt axit kéo dài.\n2. Nếu dùng đồ uống có tính axit hoặc đường, nên dùng gọn trong bữa ăn chính và uống tráng miệng bằng nước lọc ngay sau đó.\n3. Tránh nhai đá viên hoặc dùng răng cắn mở bao bì cứng để bảo vệ men răng khỏi nguy cơ nứt mẻ.',
      4,
      'Khuyến nghị dinh dưỡng bảo vệ sức khỏe răng miệng của Tổ chức Y tế Thế giới',
      FALSE
    ),
    (
      'phong-ngua-benh-rang-mieng',
      'quy-trinh-cham-soc-rang-mieng-du-phong-chuan-moi-ngay',
      'Quy trình chăm sóc răng miệng dự phòng chuẩn mỗi ngày',
      'Phòng bệnh luôn đơn giản và tiết kiệm hơn điều trị. Áp dụng nguyên tắc chăm sóc buổi sáng, buổi tối và lịch khám định kỳ để bảo vệ nụ cười lâu dài.',
      E'## Bốn trụ cột của chăm sóc răng miệng dự phòng\n\nMột thói quen chăm sóc răng miệng hiệu quả không cần quá phức tạp nhưng đòi hỏi sự đều đặn và đúng kỹ thuật mỗi ngày.\n\n1. **Chải răng đúng kỹ thuật hai lần mỗi ngày**: Chải đủ hai phút vào buổi sáng và buổi tối trước khi ngủ bằng bàn chải lông mềm, thay đầu bàn chải mỗi ba tháng hoặc sớm hơn khi lông bị xòe.\n2. **Làm sạch kẽ răng hằng ngày**: Sử dụng chỉ nha khoa vào buổi tối trước khi đánh răng để giải phóng mảng bám ở các mặt tiếp xúc giữa hai răng.\n3. **Chăm sóc lưỡi và nước bọt**: Vệ sinh lưỡi nhẹ nhàng mỗi ngày và uống đủ nước để giữ hệ vi sinh khoang miệng cân bằng.\n4. **Khám răng và lấy vôi răng định kỳ**: Thăm khám mỗi sáu tháng một lần hoặc theo lịch hẹn riêng của nha sĩ để phát hiện sớm sâu răng, viêm nướu và kiểm soát vôi răng.\n\n## Lợi ích lâu dài của chăm sóc dự phòng\n\nDuy trì sức khỏe răng miệng ổn định không chỉ giúp bạn tự tin trong giao tiếp và ăn nhai thoải mái mà còn giảm đáng kể nguy cơ gặp phải các đợt đau răng cấp tính và chi phí điều trị phức tạp về sau.',
      5,
      'Hướng dẫn dự phòng sức khỏe răng miệng cộng đồng của Tổ chức Y tế Thế giới',
      TRUE
    )
) AS v(category_slug, slug, title, excerpt, content, reading_time_minutes, source_reference, is_featured)
JOIN public.article_categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  content = EXCLUDED.content,
  reading_time_minutes = EXCLUDED.reading_time_minutes,
  source_reference = EXCLUDED.source_reference,
  is_featured = EXCLUDED.is_featured;

-- 3. Suggested Questions for AI Consultation
INSERT INTO public.suggested_questions (question, category, sort_order, is_active)
SELECT v.question, v.category, v.sort_order, TRUE
FROM (
  VALUES
    ('Tôi bị chảy máu chân răng khi đánh răng vào buổi sáng, nên chăm sóc như thế nào?', 'Viêm nướu', 1),
    ('Hướng dẫn tôi quy trình đánh răng và dùng chỉ nha khoa đúng cách mỗi ngày.', 'Vệ sinh răng miệng', 2),
    ('Răng tôi hay bị ê buốt khi uống nước lạnh, tôi cần lưu ý những gì?', 'Răng nhạy cảm', 3),
    ('Tôi đang niềng răng mắc cài, cần vệ sinh và ăn uống ra sao để tránh sâu răng?', 'Chỉnh nha', 4),
    ('Răng khôn hàm dưới của tôi đang nhú và hơi đau nhẹ, khi nào cần đi khám nha sĩ?', 'Răng khôn', 5),
    ('Làm thế nào để xây dựng thói quen chăm sóc răng miệng tốt cho trẻ bốn tuổi?', 'Răng trẻ em', 6),
    ('Những loại thực phẩm nào giúp bảo vệ men răng và giảm nguy cơ hôi miệng?', 'Chế độ ăn uống', 7),
    ('Bao lâu tôi nên đi khám răng và lấy vôi răng định kỳ một lần?', 'Phòng ngừa', 8)
) AS v(question, category, sort_order)
WHERE NOT EXISTS (
  SELECT 1 FROM public.suggested_questions sq WHERE sq.question = v.question
);

-- 4. Default System Settings
INSERT INTO public.system_settings (key, value, description, is_public)
VALUES
  (
    'ai_rate_limit_per_hour',
    '{"chat": 30, "symptom_assessment": 10, "care_plan": 5, "image_assessment": 5}'::jsonb,
    'Giới hạn số lượt yêu cầu trí tuệ nhân tạo tối đa mỗi giờ cho mỗi người dùng.',
    FALSE
  ),
  (
    'medical_disclaimer',
    '{"text": "Thông tin từ DentalCare AI chỉ mang tính chất giáo dục và hỗ trợ chăm sóc sức khỏe răng miệng dự phòng, không thay thế việc thăm khám, chẩn đoán hoặc điều trị trực tiếp của bác sĩ nha khoa."}'::jsonb,
    'Nội dung tuyên bố miễn trừ trách nhiệm y tế hiển thị trong ứng dụng.',
    TRUE
  ),
  (
    'system_announcement',
    '{"enabled": false, "message": ""}'::jsonb,
    'Thông báo toàn hệ thống hiển thị trên thanh thông tin nếu được kích hoạt.',
    TRUE
  ),
  (
    'maintenance_mode',
    '{"enabled": false, "message": "Hệ thống đang bảo trì định kỳ, vui lòng quay lại sau ít phút."}'::jsonb,
    'Chế độ bảo trì hệ thống.',
    TRUE
  )
ON CONFLICT (key) DO NOTHING;
