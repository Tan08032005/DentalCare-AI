export interface HygieneGuideStep {
  title: string;
  detail: string;
}

export interface HygieneGuide {
  id: string;
  title: string;
  subtitle: string;
  category: "Cơ bản hằng ngày" | "Chăm sóc chuyên biệt";
  duration: string;
  frequency: string;
  illustrationKey:
    | "brushing"
    | "flossing"
    | "water-flosser"
    | "tongue"
    | "mouthwash"
    | "braces"
    | "dentures"
    | "children";
  summary: string;
  tools: string[];
  steps: HygieneGuideStep[];
  commonMistakes: string[];
  proTip: string;
}

export const HYGIENE_GUIDES: HygieneGuide[] = [
  {
    id: "danh-rang-dung-cach",
    title: "Đánh răng đúng cách",
    subtitle: "Kỹ thuật Bass cải tiến bảo vệ men răng và đường viền nướu",
    category: "Cơ bản hằng ngày",
    duration: "2 phút mỗi lần",
    frequency: "Ít nhất 2 lần mỗi ngày",
    illustrationKey: "brushing",
    summary:
      "Chải răng đúng góc độ và lực nhẹ giúp loại bỏ mảng bám dọc viền nướu mà không làm mòn men răng hay tổn thương mô mềm.",
    tools: [
      "Bàn chải lông mềm hoặc siêu mềm có đầu bàn chải vừa khuôn hàm",
      "Kem đánh răng chứa fluor phù hợp lứa tuổi",
    ],
    steps: [
      {
        title: "Đặt bàn chải nghiêng góc 45 độ",
        detail:
          "Đặt lông bàn chải hướng về phía đường viền nướu ở góc khoảng 45 độ để các đầu lông tiếp cận khe nướu nhẹ nhàng.",
      },
      {
        title: "Chải theo chuyển động rung ngắn và xoay tròn",
        detail:
          "Di chuyển bàn chải theo các vòng tròn nhỏ hoặc rung nhẹ từng nhóm hai đến ba răng thay vì kéo ngang mạnh tay.",
      },
      {
        title: "Làm sạch đầy đủ cả ba bề mặt răng",
        detail:
          "Chải lần lượt mặt ngoài, mặt trong hướng về phía lưỡi và mặt nhai của cả hàm trên lẫn hàm dưới, chia đều 30 giây cho mỗi góc hàm.",
      },
      {
        title: "Chải mặt trong răng cửa theo chiều dọc",
        detail:
          "Dựng dọc đầu bàn chải để chải nhẹ nhàng mặt trong nhóm răng cửa trên và dưới — nơi vôi răng thường tích tụ nhiều nhất.",
      },
      {
        title: "Nhổ bọt kem và hạn chế súc lại quá nhiều nước",
        detail:
          "Sau khi chải đủ hai phút, nhổ sạch bọt kem và chỉ súc nhẹ một lượng nước nhỏ để fluor có thêm thời gian bảo vệ men răng.",
      },
    ],
    commonMistakes: [
      "Chải răng ngang với lực quá mạnh gây mòn cổ răng và tụt nướu.",
      "Đánh răng ngay lập tức sau khi vừa uống nước chanh, nước ngọt có ga hoặc ăn đồ chua.",
      "Sử dụng bàn chải đã xòe lông quá ba tháng không thay mới.",
    ],
    proTip:
      "Hãy thay bàn chải hoặc đầu bàn chải điện mỗi ba tháng một lần, hoặc sớm hơn nếu lông bàn chải bị tòe hay sau khi bạn vừa hồi phục sau đợt ốm.",
  },
  {
    id: "su-dung-chi-nha-khoa",
    title: "Sử dụng chỉ nha khoa",
    subtitle: "Làm sạch mảng bám ở kẽ răng nơi lông bàn chải không chạm tới",
    category: "Cơ bản hằng ngày",
    duration: "2 đến 3 phút",
    frequency: "1 lần mỗi tối trước khi ngủ",
    illustrationKey: "flossing",
    summary:
      "Bàn chải chỉ làm sạch khoảng ba phần năm bề mặt răng. Dùng chỉ nha khoa mỗi tối là bước thiết yếu để phòng sâu răng kẽ và viêm nướu.",
    tools: ["Chỉ nha khoa dạng sợi có sáp hoặc không sáp", "Gương soi đủ sáng"],
    steps: [
      {
        title: "Lấy đoạn chỉ dài khoảng 40 đến 45 centimet",
        detail:
          "Quấn hai đầu chỉ quanh hai ngón giữa, giữ lại một đoạn căng dài khoảng 3 đến 5 centimet giữa hai ngón cái và ngón trỏ.",
      },
      {
        title: "Đưa chỉ qua điểm tiếp xúc nhẹ nhàng",
        detail:
          "Trượt sợi chỉ theo chuyển động kéo cưa dịu nhẹ qua kẽ răng, tuyệt đối không giật mạnh xuống làm bật chỉ đâm vào nướu.",
      },
      {
        title: "Ôm sợi chỉ thành hình chữ C quanh thân răng",
        detail:
          "Uốn cong sợi chỉ ôm sát một mặt bên của răng, trượt lên xuống nhẹ nhàng từ dưới đường viền nướu lên tới cạnh cắn.",
      },
      {
        title: "Lặp lại cho mặt răng kế cận và đổi đoạn chỉ sạch",
        detail:
          "Chuyển sang mặt răng đối diện trong cùng kẽ răng đó, sau đó cuộn sang đoạn chỉ mới sạch trước khi chuyển sang kẽ tiếp theo.",
      },
    ],
    commonMistakes: [
      "Đè mạnh sợi chỉ thẳng xuống nướu gây rách và chảy máu lợi.",
      "Dùng một đoạn chỉ duy nhất cho toàn bộ hàm răng làm lây lan mảng bám.",
      "Bỏ qua nhóm răng hàm phía trong cùng.",
    ],
    proTip:
      "Sử dụng chỉ nha khoa trước khi đánh răng buổi tối giúp làm bong mảng bám kẽ răng để hoạt chất fluor từ kem đánh răng tiếp cận tốt hơn.",
  },
  {
    id: "su-dung-may-tam-nuoc",
    title: "Sử dụng máy tăm nước",
    subtitle: "Hỗ trợ xịt rửa vụn thức ăn nhẹ nhàng cho kẽ răng và khí cụ",
    category: "Cơ bản hằng ngày",
    duration: "1 đến 2 phút",
    frequency: "Sau bữa ăn hoặc mỗi tối",
    illustrationKey: "water-flosser",
    summary:
      "Máy tăm nước sử dụng tia nước xung áp lực kiểm soát để cuốn trôi vụn thức ăn và mảng bám mềm, đặc biệt hữu ích với người niềng răng hoặc mang cầu răng.",
    tools: [
      "Máy tăm nước có chế độ điều chỉnh áp lực",
      "Nước ấm sạch đổ đầy bình chứa",
    ],
    steps: [
      {
        title: "Bắt đầu từ mức áp lực thấp nhất",
        detail:
          "Đổ nước ấm vào bình chứa, lắp đúng đầu vòi phù hợp và chọn mức áp lực thấp khi mới làm quen để tránh kích ứng nướu.",
      },
      {
        title: "Cúi người về phía bồn rửa và khép nhẹ môi",
        detail:
          "Đưa đầu vòi vào trong miệng trước khi bật công tắc, khép hờ môi để nước chảy gọn xuống bồn rửa mà không bắn tung tóe.",
      },
      {
        title: "Hướng tia nước vuông góc với đường viền nướu",
        detail:
          "Bắt đầu từ răng hàm trong cùng, di chuyển chậm dọc theo viền nướu và dừng lại khoảng hai giây ở mỗi kẽ răng ở cả mặt ngoài lẫn mặt trong.",
      },
      {
        title: "Đổ hết nước thừa và vệ sinh đầu vòi",
        detail:
          "Tắt máy trước khi rút đầu vòi khỏi miệng, đổ bỏ lượng nước còn lại trong bình và để nơi khô thoáng tránh ẩm mốc.",
      },
    ],
    commonMistakes: [
      "Chọn mức áp lực quá mạnh ngay từ đầu khiến nướu bị đau rát.",
      "Dùng máy tăm nước thay thế hoàn toàn chỉ nha khoa khi vẫn có mảng bám dính chặt ở kẽ răng khít.",
    ],
    proTip:
      "Kết hợp chỉ nha khoa và máy tăm nước mang lại hiệu quả làm sạch vượt trội, đặc biệt cho người có răng chen chúc hoặc đang chỉnh nha.",
  },
  {
    id: "ve-sinh-luoi",
    title: "Vệ sinh lưỡi",
    subtitle: "Loại bỏ lớp rêu lưỡi giúp hơi thở thơm tho và vị giác rõ hơn",
    category: "Cơ bản hằng ngày",
    duration: "30 giây",
    frequency: "1 đến 2 lần mỗi ngày",
    illustrationKey: "tongue",
    summary:
      "Bề mặt lưỡi có nhiều gai nhỏ dễ giữ lại cặn thức ăn và vi khuẩn tạo mùi hôi. Làm sạch lưỡi đều đặn giúp giảm đáng kể nguyên nhân gây hôi miệng.",
    tools: [
      "Dụng cụ cạo lưỡi chuyên dụng bằng thép không gỉ hoặc nhựa y tế trơn nhẵn",
      "Hoặc mặt chải lưỡi mềm ở mặt sau bàn chải",
    ],
    steps: [
      {
        title: "Thè lưỡi thoải mái trước gương",
        detail:
          "Thư giãn cơ lưỡi để quan sát rõ vùng rêu trắng tập trung ở phần giữa và phía sau lưng lưỡi.",
      },
      {
        title: "Đặt dụng cụ nhẹ nhàng từ phía trong ra đầu lưỡi",
        detail:
          "Đặt dụng cụ ở vùng sâu nhất mà bạn vẫn thấy dễ chịu không bị buồn nôn, kéo nhẹ một đường dứt khoát từ trong ra ngoài.",
      },
      {
        title: "Rửa sạch dụng cụ sau mỗi lần kéo",
        detail:
          "Xả nước sạch để loại bỏ mảng rêu bám trên dụng cụ, lặp lại ba đến năm lượt cho vùng giữa và hai bên lưỡi.",
      },
      {
        title: "Súc miệng bằng nước sạch",
        detail:
          "Súc miệng lại với nước lọc và rửa sạch, lau khô dụng cụ cạo lưỡi sau khi hoàn thành.",
      },
    ],
    commonMistakes: [
      "Ấn quá mạnh làm trầy xước hoặc chảy máu gai lưỡi.",
      "Kéo dụng cụ qua lại hai chiều khiến cặn bẩn bị đẩy ngược vào trong.",
    ],
    proTip:
      "Nếu dễ bị phản xạ buồn nôn, hãy hít thở nhẹ bằng mũi và bắt đầu từ phần giữa lưỡi trước khi tiến dần về phía sau.",
  },
  {
    id: "su-dung-nuoc-suc-mieng",
    title: "Sử dụng nước súc miệng",
    subtitle: "Bước bổ trợ giúp cân bằng khoang miệng và hỗ trợ bảo vệ men răng",
    category: "Cơ bản hằng ngày",
    duration: "30 đến 60 giây",
    frequency: "1 đến 2 lần mỗi ngày",
    illustrationKey: "mouthwash",
    summary:
      "Nước súc miệng giúp tiếp cận những vùng khó chải và mang lại cảm giác sạch mát, nhưng chỉ đóng vai trò hỗ trợ bên cạnh chải răng và chỉ nha khoa.",
    tools: [
      "Nước súc miệng không chứa cồn nồng độ cao hoặc nước muối sinh lý chuẩn",
      "Nắp đong đúng dung tích khuyến cáo trên nhãn sản phẩm",
    ],
    steps: [
      {
        title: "Đong lượng dung dịch vừa đủ",
        detail:
          "Đổ khoảng 15 đến 20 mililít dung dịch (hoặc theo đúng hướng dẫn in trên chai) vào nắp đong.",
      },
      {
        title: "Súc đều khắp khoang miệng trong 30 giây",
        detail:
          "Đẩy dung dịch luân chuyển mạnh mẽ qua các kẽ răng, hai bên má và vùng vòm họng nhẹ nhàng, tuyệt đối không nuốt.",
      },
      {
        title: "Nhổ sạch dung dịch",
        detail:
          "Nhổ hết nước súc miệng ra bồn rửa và hạn chế ăn uống trong khoảng 20 đến 30 phút nếu sản phẩm chứa fluor.",
      },
    ],
    commonMistakes: [
      "Lạm dụng nước súc miệng có nồng độ cồn cao gây khô miệng và rát niêm mạc.",
      "Dùng nước súc miệng thay thế hoàn toàn cho việc đánh răng buổi tối.",
      "Súc miệng ngay lập tức sau khi đánh răng bằng dung dịch không chứa fluor làm trôi lớp fluor bảo vệ.",
    ],
    proTip:
      "Thời điểm lý tưởng để dùng nước súc miệng là sau bữa trưa hoặc tách biệt với thời điểm đánh răng khoảng 30 phút.",
  },
  {
    id: "cham-soc-rang-khi-nieng",
    title: "Chăm sóc răng khi niềng",
    subtitle: "Quy trình làm sạch chuyên sâu quanh mắc cài và dây cung",
    category: "Chăm sóc chuyên biệt",
    duration: "4 đến 5 phút mỗi lần",
    frequency: "Sau mỗi bữa ăn chính và trước khi ngủ",
    illustrationKey: "braces",
    summary:
      "Mắc cài và dây cung tạo nhiều khe giữ thức ăn. Vệ sinh đúng kỹ thuật giúp phòng đốm trắng mất khoáng men răng và giữ nướu hồng hào suốt quá trình chỉnh nha.",
    tools: [
      "Bàn chải chỉnh nha lông mềm hoặc bàn chải điện đầu nhỏ",
      "Bàn chải kẽ răng kích thước phù hợp",
      "Chỉ nha khoa có đầu luồn hoặc máy tăm nước",
      "Sáp chỉnh nha y tế",
    ],
    steps: [
      {
        title: "Súc miệng sơ bằng nước lọc sau khi ăn",
        detail:
          "Làm trôi các mảnh vụn thức ăn lớn bám quanh mắc cài trước khi bắt đầu chải răng.",
      },
      {
        title: "Chải góc 45 độ từ trên xuống và từ dưới lên quanh mắc cài",
        detail:
          "Chải kỹ đường viền nướu phía trên mắc cài, bề mặt mắc cài và cạnh phía dưới dây cung cho từng răng một.",
      },
      {
        title: "Dùng bàn chải kẽ luồn dưới dây cung",
        detail:
          "Đưa bàn chải kẽ đi qua khoảng trống giữa hai mắc cài theo chiều dọc nhẹ nhàng để làm sạch mảng bám hai bên cánh mắc cài.",
      },
      {
        title: "Làm sạch kẽ răng bằng chỉ luồn hoặc máy tăm nước",
        detail:
          "Luồn chỉ nha khoa dưới dây cung vào buổi tối để làm sạch sâu vùng tiếp xúc giữa các răng.",
      },
      {
        title: "Kiểm tra lại trước gương",
        detail:
          "Soi gương kiểm tra độ sáng bóng của mắc cài và viền nướu, dùng sáp chỉnh nha che tạm nếu có điểm cọ xát gây rát môi má.",
      },
    ],
    commonMistakes: [
      "Cắn trực tiếp hoa quả cứng hoặc thực phẩm giòn dai dễ gây bung mắc cài.",
      "Chải qua loa chỉ ở mặt trước mà quên vùng viền nướu sát lợi.",
    ],
    proTip:
      "Luôn mang theo bộ bàn chải kẽ nhỏ gọn và gương mini khi đi học hoặc đi làm để xử lý nhanh thức ăn giắt sau bữa trưa.",
  },
  {
    id: "cham-soc-rang-gia",
    title: "Chăm sóc răng giả",
    subtitle: "Giữ hàm tháo lắp và phục hình răng sạch khuẩn, bền đẹp và êm ái",
    category: "Chăm sóc chuyên biệt",
    duration: "3 phút mỗi tối",
    frequency: "Hằng ngày sau ăn và trước khi đi ngủ",
    illustrationKey: "dentures",
    summary:
      "Răng giả tháo lắp vẫn có thể tích tụ mảng bám, vôi răng và nấm men nếu không được vệ sinh đúng cách. Chăm sóc tốt giúp bảo vệ niêm mạc nướu nâng đỡ bên dưới.",
    tools: [
      "Bàn chải chuyên dụng cho hàm giả hoặc bàn chải lông mềm riêng",
      "Dung dịch hoặc viên ngâm làm sạch hàm giả chuyên dụng",
      "Khăn mềm lót bồn rửa khi vệ sinh tránh rơi vỡ",
    ],
    steps: [
      {
        title: "Tháo và tráng rửa hàm giả sau bữa ăn",
        detail:
          "Đặt một chiếc khăn mềm hoặc xả ít nước trong bồn rửa để phòng rơi vỡ, sau đó rửa trôi vụn thức ăn dưới vòi nước mát.",
      },
      {
        title: "Chải nhẹ nhàng bằng bàn chải mềm",
        detail:
          "Làm sạch tất cả các mặt hàm giả bằng nước sạch hoặc dung dịch vệ sinh chuyên dụng; tránh dùng kem đánh răng có hạt mài mòn mạnh.",
      },
      {
        title: "Vệ sinh nướu, vòm miệng và lưỡi",
        detail:
          "Dùng bàn chải lông siêu mềm hoặc gạc ẩm làm sạch nhẹ nhàng mô nướu, lưỡi và các răng thật còn lại.",
      },
      {
        title: "Tháo hàm giả và ngâm qua đêm",
        detail:
          "Ngâm hàm tháo lắp trong nước mát sạch hoặc dung dịch ngâm chuyên dụng vào ban đêm để mô nướu được nghỉ ngơi và tránh cong vênh nhựa hàm.",
      },
    ],
    commonMistakes: [
      "Ngâm hoặc rửa hàm giả bằng nước sôi làm biến dạng khung nhựa.",
      "Đeo hàm tháo lắp liên tục cả khi ngủ gây viêm niêm mạc và nhiễm nấm miệng.",
      "Tự mài chỉnh hàm tại nhà khi bị cấn đau thay vì đến nha sĩ điều chỉnh.",
    ],
    proTip:
      "Hãy tái khám nha khoa định kỳ để bác sĩ kiểm tra độ khít sát của hàm giả khi xương hàm thay đổi theo thời gian.",
  },
  {
    id: "cham-soc-rang-mieng-cho-tre-em",
    title: "Chăm sóc răng miệng cho trẻ em",
    subtitle: "Xây dựng nền tảng răng sữa khỏe mạnh và thói quen tích cực từ sớm",
    category: "Chăm sóc chuyên biệt",
    duration: "2 phút mỗi lần",
    frequency: "2 lần mỗi ngày có người lớn giám sát",
    illustrationKey: "children",
    summary:
      "Răng sữa giúp trẻ ăn nhai tốt, phát âm rõ ràng và giữ khoảng cho răng vĩnh viễn. Sự đồng hành của phụ huynh quyết định lớn đến sức khỏe răng miệng của trẻ.",
    tools: [
      "Gạc mềm vô trùng cho trẻ chưa mọc răng",
      "Bàn chải đầu nhỏ lông siêu mềm theo độ tuổi",
      "Kem đánh răng chứa fluor nồng độ an toàn cho trẻ em",
    ],
    steps: [
      {
        title: "Lấy đúng lượng kem đánh răng theo độ tuổi",
        detail:
          "Trẻ dưới ba tuổi chỉ dùng lượng kem bằng một hạt gạo mỏng; trẻ từ ba đến sáu tuổi dùng lượng bằng một hạt đậu nhỏ.",
      },
      {
        title: "Chải răng cùng trẻ trong tư thế dễ quan sát",
        detail:
          "Phụ huynh đứng phía sau hoặc bên cạnh trẻ để nâng đỡ nhẹ cằm và chải đều các mặt răng trong, răng ngoài và mặt nhai.",
      },
      {
        title: "Tập cho trẻ nhổ bọt kem và không nuốt",
        detail:
          "Hướng dẫn trẻ nhổ sạch bọt kem sau khi chải xong và tạo không khí vui vẻ để trẻ yêu thích giờ vệ sinh răng miệng.",
      },
      {
        title: "Dùng chỉ nha khoa khi hai răng mọc sát nhau",
        detail:
          "Ngay khi các răng sữa chạm nhau, phụ huynh nên hỗ trợ làm sạch kẽ răng nhẹ nhàng mỗi tối trước khi ngủ.",
      },
    ],
    commonMistakes: [
      "Cho trẻ bú bình sữa hoặc uống nước trái cây ngọt khi nằm ngủ ban đêm.",
      "Để trẻ nhỏ dưới bảy tuổi tự đánh răng hoàn toàn mà không có người lớn kiểm tra lại.",
      "Chờ đến khi trẻ đau răng mới đưa đi khám nha sĩ lần đầu.",
    ],
    proTip:
      "Hãy đưa trẻ đi khám nha khoa lần đầu khi chiếc răng sữa đầu tiên mọc hoặc chậm nhất vào sinh nhật một tuổi để trẻ làm quen nhẹ nhàng với phòng khám.",
  },
];
