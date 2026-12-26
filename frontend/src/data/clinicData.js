export const CLINIC_INFO = {
  name: "Bệnh Viện Quân Y 7A - Quân Khu 7",
  shortName: "Bệnh Viện Quân Y 7A",
  unitTitle: "Cục Hậu Cần Quân Khu 7 - Bộ Quốc Phòng",
  foundedDate: "20/05/1976",
  slogan: "Sự an toàn của người bệnh là ưu tiên hàng đầu của chúng tôi",
  motto: "Hiện đại - Chuyên sâu - Thân thiện",
  hotline: "028 38366789",
  emergencyPhone: "028 3923 7801",
  email: "toctxh7a@gmail.com",
  address: "Số 466 Nguyễn Trãi, Phường 8, Quận 5, TP. Hồ Chí Minh",
  shortAddress: "466 Nguyễn Trãi, Q.5, TP.HCM",
  website: "https://www.bvquany7a.vn",
  coordinates: { lat: 10.755180, lng: 106.671028 },
  phuSanAnDong: {
    name: "Cơ Sở Phụ Sản An Đông (Bệnh Viện Quân Y 7A)",
    address: "Số 83 An Dương Vương, Phường 8, Quận 5, TP. Hồ Chí Minh",
    phones: ["028 38337183", "028 38335501"],
    email: "phusanandong.bv7a@gmail.com"
  },
  boardOfDirectors: [
    { role: "Giám đốc", name: "Thượng tá, BS.CKII Đỗ Ngọc Thành" },
    { role: "Phó Giám đốc", name: "Đại tá, BS.CKII Trần Hồng Tâm" },
    { role: "Phó Giám đốc", name: "Thượng tá, BS.CKII Bùi Thanh Hoàng" },
    { role: "Phó Giám đốc", name: "Trung tá, BS.CKII Nguyễn Minh Tâm" }
  ],
  operatingHours: {
    weekdays: "Thứ 2 - Thứ 6: 07:00 - 11:30 | 13:00 - 16:30",
    saturday: "Thứ 7: 07:00 - 12:00 (Khám theo yêu cầu & BHYT)",
    sunday: "Chủ Nhật: Khám cấp cứu & điều trị nội trú 24/24",
    emergency: "Khoa Hồi Sức Cấp Cứu: Trực chiến 24/7 tất cả các ngày"
  },
  accreditation: "Bệnh Viện Đa Khoa Hạng I - Tuyến Cuối Quân Khu 7",
  militaryHonor: "Đơn Vị Anh Hùng Lực Lượng Vũ Trang Nhân Dân",
  license: "Cơ sở khám chữa bệnh Quân y Hạng I - Trực thuộc Bộ Quốc Phòng"
};

export const CLINIC_ADVANTAGES = [
  {
    id: "adv-1",
    icon: "Award",
    title: "Bệnh Viện Đa Khoa Hạng I",
    desc: "Bệnh viện tuyến cuối của Quân khu 7 với bề dày truyền thống y đức, kỷ luật quân đội và chuyên môn kỹ thuật cao."
  },
  {
    id: "adv-2",
    icon: "Users",
    title: "Đội Ngũ Thầy Thuốc Quân Y",
    desc: "Quy tụ các Đại tá, Thượng tá, PGS, TS, Bác sĩ CKII giàu kinh nghiệm, tận tụy chăm sóc bộ đội và nhân dân."
  },
  {
    id: "adv-3",
    icon: "Cpu",
    title: "Mũi Nhọn Chấn Thương Chỉnh Hình",
    desc: "Thế mạnh hàng đầu khu vực phía Nam về phẫu thuật cột sống, thay khớp háng, khớp gối và vi phẫu thuật kết hợp xương."
  },
  {
    id: "adv-4",
    icon: "ShieldCheck",
    title: "Khám BHYT Toàn Dân Thông Tuyến",
    desc: "Tiếp nhận tất cả thẻ BHYT trên toàn quốc hưởng 100% quyền lợi đúng tuyến, thủ tục giải quyết nhanh gọn, minh bạch."
  }
];

export const SPECIALTIES = [
  {
    id: "chan-thuong-chinh-hinh",
    name: "Khoa Chấn Thương Chỉnh Hình (B1)",
    lead: "Thượng tá, BS. CKI. Trần Đình Chiến",
    desc: "Mũi nhọn hàng đầu: Bơm xi măng sinh học tạo hình thân đốt sống (Vertebroplasty), phẫu thuật thay khớp háng/gối nhân tạo, kết hợp xương vi phẫu và điều trị chấn thương thể thao.",
    icon: "Bone",
    tag: "Chuyên khoa mũi nhọn",
    doctorCount: 12,
    patientsAnnual: "26.000+",
    procedures: ["Tạo hình đốt sống bằng xi măng sinh học", "Phẫu thuật thay khớp háng bán phần/toàn phần", "Nội soi tái tạo dây chằng khớp gối", "Phẫu thuật kết hợp xương gãy phức tạp"]
  },
  {
    id: "tim-than-khop",
    name: "Khoa Nội Tim - Thận - Khớp (A1)",
    lead: "Trung tá, BS. CKII. Lê Thị Kim Anh",
    desc: "Chẩn đoán và điều trị chuyên sâu bệnh lý tăng huyết áp, suy tim mạn tính, rối loạn nhịp, bệnh cầu thận, hội chứng thận hư, viêm khớp dạng thấp và thoái hóa khớp.",
    icon: "HeartPulse",
    tag: "Kỹ thuật cao",
    doctorCount: 8,
    patientsAnnual: "18.500+",
    procedures: ["Siêu âm tim Doppler màu mạch máu", "Đo điện tâm đồ gắng sức", "Theo dõi Holter huyết áp & ECG 24h", "Tiêm khớp và màng hoạt dịch điều trị viêm"]
  },
  {
    id: "ngoai-tong-hop",
    name: "Khoa Ngoại Tổng Hợp (B2)",
    lead: "Đại tá, BS. CKII. Nguyễn Văn Dũng",
    desc: "Thực hiện phẫu thuật nội soi ổ bụng thế hệ mới: phẫu thuật cắt túi mật, ruột thừa, bệnh lý đại trực tràng, dạ dày, thoát vị bẹn và phẫu thuật trĩ kỹ thuật Longo không đau.",
    icon: "Stethoscope",
    tag: "Phẫu thuật nội soi",
    doctorCount: 9,
    patientsAnnual: "14.200+",
    procedures: ["Phẫu thuật nội soi cắt ruột thừa/túi mật", "Phẫu thuật trĩ phương pháp Longo", "Tán sỏi đường mật qua da", "Phẫu thuật thoát vị bẹn đặt lưới"]
  },
  {
    id: "than-nhan-tao",
    name: "Khoa Thận Nhân Tạo (Lọc Máu)",
    lead: "Thượng tá, BS. CKI. Nguyễn Văn Thắng",
    desc: "Trung tâm lọc máu hiện đại trang bị dàn máy chạy thận Fresenius Medical Care (Đức), quy trình vô trùng tuyệt đối, phục vụ bệnh nhân suy thận mạn giai đoạn cuối.",
    icon: "Activity",
    tag: "Chuẩn Đức Fresenius",
    doctorCount: 6,
    patientsAnnual: "32.000 lượt lọc",
    procedures: ["Thận nhân tạo chu kỳ chuẩn quốc tế", "Lọc máu cấp cứu suy thận cấp", "Đặt catheter tĩnh mạch trung tâm hầm ngực", "Chăm sóc và bảo tồn cầu tay chạy thận AVF"]
  },
  {
    id: "hoi-suc-cap-cuu",
    name: "Khoa Hồi Sức Cấp Cứu (ICU)",
    lead: "Thượng tá, BS. CKI. Phạm Minh Tâm",
    desc: "Trực cấp cứu 24/24 tiếp nhận mọi ca cấp cứu chấn thương, tai nạn, ngộ độc, nhồi máu cơ tim, sốc nhiễm khuẩn và đột quỵ cấp, phối hợp xe cấp cứu ngoại viện.",
    icon: "HeartHandshake",
    tag: "Trực chiến 24/7",
    doctorCount: 10,
    patientsAnnual: "22.000+",
    procedures: ["Hồi sinh tim phổi nâng cao (ACLS)", "Đặt nội khí quản và thở máy xâm lấn", "Theo dõi huyết động liên tục đa thông số", "Cấp cứu đa chấn thương và sốc mất máu"]
  },
  {
    id: "y-hoc-co-truyen",
    name: "Khoa Y Học Cổ Truyền & PHCN (A5)",
    lead: "Trung tá, ThS. BS. Vũ Thị Lan",
    desc: "Kết hợp Đông - Tây y: châm cứu, điện châm, cấy chỉ, xoa bóp bấm huyệt, kéo giãn cột sống thắt lưng và cổ, phục hồi chức năng sau tai biến và phẫu thuật xương.",
    icon: "Smile",
    tag: "Đông - Tây y kết hợp",
    doctorCount: 7,
    patientsAnnual: "16.800+",
    procedures: ["Điện châm và thủy châm giảm đau", "Cấy chỉ điều trị đau thần kinh tọa", "Kéo giãn cột sống kỹ thuật số", "Tập vận động phục hồi chức năng sau mổ"]
  },
  {
    id: "noi-than-kinh",
    name: "Khoa Nội Thần Kinh & Đột Quỵ (A3)",
    lead: "Thượng tá, BS. CKII. Đặng Văn Thành",
    desc: "Chuyên sâu điều trị đột quỵ nhồi máu não, xuất huyết não, đau nửa đầu Migraine, rối loạn tiền đình, bệnh lý thoái hóa thần kinh Parkinson và di chứng thần kinh.",
    icon: "Baby",
    tag: "Khung giờ vàng",
    doctorCount: 6,
    patientsAnnual: "12.600+",
    procedures: ["Đo lưu huyết não và điện não đồ vi tính", "Chẩn đoán sớm nguy cơ đột quỵ não", "Điều trị đau dây thần kinh số V, số VII", "Điều trị rối loạn giấc ngủ và suy nhược thần kinh"]
  },
  {
    id: "chan-doan-hinh-anh",
    name: "Khoa CĐHA & Xét Nghiệm Tự Động",
    lead: "Đại tá, TS. BS. Lê Văn Hòa",
    desc: "Hệ thống chụp cộng hưởng từ MRI 1.5 Tesla, máy chụp CT Scanner đa lát cắt, X-quang kỹ thuật số DR, hệ thống xét nghiệm sinh hóa - miễn dịch tự động chuẩn y khoa.",
    icon: "FlaskConical",
    tag: "Chính xác tuyệt đối",
    doctorCount: 11,
    patientsAnnual: "45.000+",
    procedures: ["Chụp cộng hưởng từ MRI sọ não, cột sống, khớp", "Chụp cắt lớp vi tính CT Scanner 128 dãy", "X-quang kỹ thuật số liều xạ thấp", "Xét nghiệm máu, đường huyết, mỡ máu tự động"]
  },
  {
    id: "phu-san-an-dong",
    name: "Khoa Phụ Sản An Đông (Quân Y 7A)",
    lead: "Thượng tá, BS. CKII. Phan Thị Thu Thủy",
    desc: "Đơn vị sản phụ khoa lâu năm uy tín tại Quận 5: sinh con trọn gói, chăm sóc mẹ và bé sơ sinh toàn diện, tầm soát ung thư cổ tử cung, phục hồi sàn chậu sau sinh.",
    icon: "Baby",
    tag: "Uy tín lâu đời",
    doctorCount: 8,
    patientsAnnual: "15.000+",
    procedures: ["Theo dõi thai kỳ & sinh thường/sinh mổ trọn gói", "Phục hồi sàn chậu sau sinh kỹ thuật cao", "Tầm soát ung thư cổ tử cung & buồng trứng", "Phẫu thuật nội soi phụ khoa ít xâm lấn"]
  },
  {
    id: "tao-hinh-tham-my",
    name: "Đơn Vị Tạo Hình Thẩm Mỹ (Khu Kỹ Thuật Cao)",
    lead: "Thượng tá, ThS. BS. Nguyễn Minh Tuấn",
    desc: "Thuộc Khu Chẩn đoán và Điều trị Kỹ thuật cao Quân Y 7A: Phẫu thuật tạo hình vi phẫu phục hồi sẹo bỏng, khuyết hổng sau tai nạn, phẫu thuật thẩm mỹ an toàn chuẩn viện Quân y.",
    icon: "Smile",
    tag: "Khu Kỹ thuật cao",
    doctorCount: 5,
    patientsAnnual: "8.500+",
    procedures: ["Phẫu thuật vi phẫu tạo hình sẹo di chứng", "Tạo hình thành bụng & chỉnh hình thẩm mỹ", "Điều trị sẹo lồi, sẹo xấu bằng laser công nghệ cao", "Phẫu thuật thẩm mỹ mí mắt, nâng mũi an toàn"]
  },
  {
    id: "noi-tieu-hoa-benh-mau",
    name: "Khoa Nội Tiêu Hóa - Bệnh Máu (A2)",
    lead: "Khoa Lâm Sàng Nội A2",
    desc: "Chẩn đoán và điều trị chuyên sâu các bệnh lý dạ dày, đại tràng, gan mật, xuất huyết tiêu hóa, xơ gan và các bệnh lý huyết học lâm sàng.",
    icon: "Stethoscope",
    tag: "Khối Nội khoa",
    doctorCount: 7,
    patientsAnnual: "14.500+",
    procedures: ["Nội soi chẩn đoán dạ dày - đại tràng", "Điều trị viêm gan virus & xơ gan", "Điều trị xuất huyết tiêu hóa cấp", "Tầm soát thiếu máu & rối loạn đông máu"]
  },
  {
    id: "noi-truyen-nhiem-da-lieu",
    name: "Khoa Nội Truyền Nhiễm - Da Liễu (A4)",
    lead: "Khoa Lâm Sàng Nội A4",
    desc: "Tiếp nhận khám và điều trị các bệnh lý truyền nhiễm, sốt xuất huyết, viêm gan siêu vi, thủy đậu, zona thần kinh và các bệnh da liễu mạn tính.",
    icon: "Activity",
    tag: "Khối Nội khoa",
    doctorCount: 6,
    patientsAnnual: "11.200+",
    procedures: ["Điều trị sốt xuất huyết & bệnh truyền nhiễm", "Chăm sóc & điều trị Zona thần kinh", "Điều trị viêm da cơ địa, vảy nến, nấm da", "Tư vấn phòng ngừa lây nhiễm bệnh dịch"]
  },
  {
    id: "khoa-mat",
    name: "Khoa Mắt",
    lead: "Khoa Chuyên Khoa Mắt",
    desc: "Khám và phẫu thuật các bệnh lý nhãn khoa: đục thủy tinh thể (Phaco), mộng thịt, quặm mi, tăng nhãn áp (Glaucoma) và tật khúc xạ.",
    icon: "Smile",
    tag: "Chuyên khoa lẻ",
    doctorCount: 5,
    patientsAnnual: "13.000+",
    procedures: ["Phẫu thuật đục thủy tinh thể Phaco", "Cắt mộng thịt ghép kết mạc tự thân", "Đo nhãn áp & soi đáy mắt chuyên sâu", "Điều trị viêm kết mạc, viêm loét giác mạc"]
  },
  {
    id: "khoa-tai-mui-hong",
    name: "Khoa Tai - Mũi - Họng",
    lead: "Khoa Chuyên Khoa Tai - Mũi - Họng",
    desc: "Nội soi chẩn đoán Tai - Mũi - Họng ống mềm, phẫu thuật nội soi mũi xoang (FESS), cắt Amidan, nạo VA và xử trí dị vật đường ăn/thở.",
    icon: "Stethoscope",
    tag: "Chuyên khoa lẻ",
    doctorCount: 6,
    patientsAnnual: "16.000+",
    procedures: ["Nội soi Tai - Mũi - Họng ống mềm", "Phẫu thuật nội soi mũi xoang (FESS)", "Cắt Amidan công nghệ Coblator ít đau", "Đo thính lực & điều trị ù tai, chóng mặt"]
  },
  {
    id: "khoa-rang-ham-mat",
    name: "Khoa Răng - Hàm - Mặt",
    lead: "Khoa Chuyên Khoa Răng - Hàm - Mặt",
    desc: "Điều trị chấn thương hàm mặt, nhổ răng khôn mọc lệch/ngầm không đau, điều trị nha chu, nội nha và phục hình răng thẩm mỹ chuẩn Quân y.",
    icon: "Smile",
    tag: "Chuyên khoa lẻ",
    doctorCount: 6,
    patientsAnnual: "12.400+",
    procedures: ["Phẫu thuật chấn thương hàm mặt", "Tiểu phẫu nhổ răng khôn mọc ngầm", "Điều trị tủy răng & viêm nha chu", "Cấy ghép Implant & phục hình sứ"]
  }
];

export const DOCTORS = [
  {
    id: "bs-do-ngoc-thanh",
    name: "Thượng tá, BS. CKII. Đỗ Ngọc Thành",
    specialtyId: "ngoai-tong-hop",
    specialtyName: "Ban Giám Đốc Bệnh Viện Quân Y 7A",
    title: "Giám Đốc Bệnh Viện Quân Y 7A",
    degree: "Bác Sĩ Chuyên Khoa Cấp II",
    expYears: 27,
    workHistory: "Giám đốc Bệnh viện Quân y 7A, trực tiếp chỉ đạo điều hành chuyên môn toàn viện, phát triển kỹ thuật cao và công tác khám chữa bệnh BHYT cho bộ đội và nhân dân.",
    avatar: "https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png",
    rating: 4.99,
    reviewCount: 410,
    schedule: "Thứ 2, Thứ 4 (Chỉ đạo chuyên môn & Hội chẩn viện)",
    fee: "Theo quy định BHYT / Khám Quân y"
  },
  {
    id: "bs-tran-hong-tam",
    name: "Đại tá, BS. CKII. Trần Hồng Tâm",
    specialtyId: "chan-thuong-chinh-hinh",
    specialtyName: "Ban Giám Đốc Bệnh Viện Quân Y 7A",
    title: "Phó Giám Đốc Bệnh Viện Quân Y 7A",
    degree: "Bác Sĩ Chuyên Khoa Cấp II",
    expYears: 29,
    workHistory: "Phó Giám đốc Bệnh viện Quân y 7A, phụ trách khối Ngoại khoa, chỉ đạo chuyên môn và hội chẩn các ca phẫu thuật phức tạp tuyến cuối Quân khu 7.",
    avatar: "https://www.bvquany7a.vn/upload/product/chua-benh1571904720_210x170.jpg",
    rating: 4.98,
    reviewCount: 380,
    schedule: "Thứ 2 đến Thứ 6 (Hội chẩn khối Ngoại)",
    fee: "Theo quy định BHYT / Khám Quân y"
  },
  {
    id: "bs-bui-thanh-hoang",
    name: "Thượng tá, BS. CKII. Bùi Thanh Hoàng",
    specialtyId: "tim-than-khop",
    specialtyName: "Ban Giám Đốc Bệnh Viện Quân Y 7A",
    title: "Phó Giám Đốc Bệnh Viện Quân Y 7A",
    degree: "Bác Sĩ Chuyên Khoa Cấp II",
    expYears: 25,
    workHistory: "Phó Giám đốc Bệnh viện Quân y 7A, phụ trách khối Nội khoa, nâng cao chất lượng điều trị nội trú và công tác tuyến Quân khu 7.",
    avatar: "https://www.bvquany7a.vn/upload/product/kham-benh-can-bo-chinh-sach1571904568_210x170.jpg",
    rating: 4.97,
    reviewCount: 340,
    schedule: "Thứ 2 đến Thứ 6 (Hội chẩn khối Nội)",
    fee: "Theo quy định BHYT / Khám Quân y"
  },
  {
    id: "bs-nguyen-minh-tam",
    name: "Trung tá, BS. CKII. Nguyễn Minh Tâm",
    specialtyId: "hoi-suc-cap-cuu",
    specialtyName: "Ban Giám Đốc Bệnh Viện Quân Y 7A",
    title: "Phó Giám Đốc Bệnh Viện Quân Y 7A",
    degree: "Bác Sĩ Chuyên Khoa Cấp II",
    expYears: 23,
    workHistory: "Phó Giám đốc Bệnh viện Quân y 7A, phụ trách công tác Hồi sức cấp cứu, Cận lâm sàng và Khu Chẩn đoán - Điều trị Kỹ thuật cao.",
    avatar: "https://www.bvquany7a.vn/upload/product/hoat-dong1571905861_210x170.jpg",
    rating: 4.96,
    reviewCount: 315,
    schedule: "Thứ 2 đến Thứ 6 (Điều hành Cận lâm sàng & Cấp cứu)",
    fee: "Theo quy định BHYT / Khám Quân y"
  },
  {
    id: "bs-le-quang-tri",
    name: "Đại tá, PGS. TS. BS. Lê Quang Trí",
    specialtyId: "chan-thuong-chinh-hinh",
    specialtyName: "Khoa Chấn Thương Chỉnh Hình (B1)",
    title: "Chuyên Gia Cao Cấp - Nguyên Giám Đốc Bệnh Viện",
    degree: "Phó Giáo Sư - Tiến Sĩ Y Học Ngoại Khoa",
    expYears: 32,
    workHistory: "Thầy thuốc Nhân dân, chuyên gia đầu ngành về phẫu thuật cột sống, bơm xi măng sinh học tạo hình đốt sống và chấn thương chỉnh hình Quân đội.",
    avatar: "https://www.bvquany7a.vn/upload/product/kham-benh-can-bo-chinh-sach1571904568_210x170.jpg",
    rating: 4.99,
    reviewCount: 540,
    schedule: "Thứ 2, Thứ 4 (Hội chẩn & Khám chuyên gia)",
    fee: "Theo quy định BHYT / Khám Quân y"
  },
  {
    id: "bs-tran-dinh-chien",
    name: "Thượng tá, BS. CKI. Trần Đình Chiến",
    specialtyId: "chan-thuong-chinh-hinh",
    specialtyName: "Khoa Chấn Thương Chỉnh Hình (B1)",
    title: "Trưởng Khoa Chấn Thương Chỉnh Hình",
    degree: "Bác Sĩ Chuyên Khoa I Chấn Thương Chỉnh Hình",
    expYears: 24,
    workHistory: "Hơn 20 năm phẫu thuật thay khớp háng, khớp gối, phẫu thuật kết hợp xương phức tạp cho thương bệnh binh và nhân dân.",
    avatar: "https://www.bvquany7a.vn/upload/product/chua-benh1571904720_210x170.jpg",
    rating: 4.96,
    reviewCount: 420,
    schedule: "Thứ 2 đến Thứ 6 (07:30 - 16:30)",
    fee: "Theo quy định BHYT / Dịch vụ"
  },
  {
    id: "bs-nguyen-van-dung",
    name: "Đại tá, BS. CKII. Nguyễn Văn Dũng",
    specialtyId: "ngoai-tong-hop",
    specialtyName: "Khoa Ngoại Tổng Hợp (B2)",
    title: "Trưởng Khoa Ngoại Tổng Hợp",
    degree: "Bác Sĩ Chuyên Khoa Cấp II Ngoại Khoa",
    expYears: 28,
    workHistory: "Chuyên gia phẫu thuật nội soi tiêu hóa, gan mật tụy, nguyên phẫu thuật viên chính các ca mổ phức tạp tuyến Quân khu 7.",
    avatar: "https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png",
    rating: 4.94,
    reviewCount: 380,
    schedule: "Thứ 3, Thứ 5, Thứ 7 (07:30 - 16:00)",
    fee: "Theo quy định BHYT / Dịch vụ"
  },
  {
    id: "bs-le-thi-kim-anh",
    name: "Trung tá, BS. CKII. Lê Thị Kim Anh",
    specialtyId: "tim-than-khop",
    specialtyName: "Khoa Nội Tim - Thận - Khớp (A1)",
    title: "Trưởng Khoa Nội Tim - Thận - Khớp",
    degree: "Bác Sĩ Chuyên Khoa Cấp II Nội Khoa",
    expYears: 21,
    workHistory: "Chuyên gia điều trị nội khoa tim mạch, tăng huyết áp, đái tháo đường và các bệnh lý khớp mạn tính người cao tuổi.",
    avatar: "https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-va-truong-dai-hoc-nguyen-tat-thanh-tiep-tuc-phoi-hop-to-chuc-thuc-tap-lam-sang-cho-sinh-vien1790208877_180x120.jpg",
    rating: 4.97,
    reviewCount: 490,
    schedule: "Thứ 2 đến Thứ 6 (07:00 - 16:30)",
    fee: "Theo quy định BHYT / Dịch vụ"
  },
  {
    id: "bs-pham-minh-tam",
    name: "Thượng tá, BS. CKI. Phạm Minh Tâm",
    specialtyId: "hoi-suc-cap-cuu",
    specialtyName: "Khoa Hồi Sức Cấp Cứu (ICU)",
    title: "Trưởng Khoa Hồi Sức Cấp Cứu",
    degree: "Bác Sĩ Chuyên Khoa I Hồi Sức Cấp Cứu",
    expYears: 20,
    workHistory: "Chuyên gia xử trí cấp cứu đa chấn thương, hồi sinh tim phổi, cấp cứu ngộ độc và trực cấp cứu ngoại viện 24/24.",
    avatar: "https://www.bvquany7a.vn/upload/product/hoat-dong1571905861_210x170.jpg",
    rating: 4.93,
    reviewCount: 310,
    schedule: "Trực cấp cứu theo ca 24/24",
    fee: "Theo quy định BHYT / Khẩn cấp"
  },
  {
    id: "bs-vu-thi-lan",
    name: "Trung tá, ThS. BS. Vũ Thị Lan",
    specialtyId: "y-hoc-co-truyen",
    specialtyName: "Khoa Y Học Cổ Truyền & PHCN (A5)",
    title: "Trưởng Khoa Y Học Cổ Truyền",
    degree: "Thạc Sĩ Y Học Cổ Truyền",
    expYears: 18,
    workHistory: "Chuyên gia châm cứu, cấy chỉ, phục hồi chức năng sau di chứng tai biến mạch máu não và thoái hóa cột sống.",
    avatar: "https://www.bvquany7a.vn/upload/hinhanh/1646101099_1366x500.jpg",
    rating: 4.95,
    reviewCount: 365,
    schedule: "Thứ 2 đến Thứ 7 (07:30 - 16:30)",
    fee: "Theo quy định BHYT / Dịch vụ"
  },
  {
    id: "bs-phan-thi-thu-thuy",
    name: "Thượng tá, BS. CKII. Phan Thị Thu Thủy",
    specialtyId: "phu-san-an-dong",
    specialtyName: "Khoa Phụ Sản An Đông (Quân Y 7A)",
    title: "Phụ Trách Khoa Phụ Sản An Đông",
    degree: "Bác Sĩ Chuyên Khoa Cấp II Phụ Sản",
    expYears: 22,
    workHistory: "Hơn 22 năm công tác trong lĩnh vực sản phụ khoa tại Quân Y 7A, theo dõi thai kỳ nguy cơ cao, đỡ sinh an toàn và phẫu thuật nội soi phụ khoa.",
    avatar: "https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-va-truong-dai-hoc-nguyen-tat-thanh-tiep-tuc-phoi-hop-to-chuc-thuc-tap-lam-sang-cho-sinh-vien1790208877_180x120.jpg",
    rating: 4.98,
    reviewCount: 460,
    schedule: "Thứ 2 đến Thứ 6 (07:30 - 16:30)",
    fee: "Theo quy định BHYT / Dịch vụ"
  },
  {
    id: "bs-nguyen-minh-tuan",
    name: "Thượng tá, ThS. BS. Nguyễn Minh Tuấn",
    specialtyId: "tao-hinh-tham-my",
    specialtyName: "Đơn Vị Tạo Hình Thẩm Mỹ (Khu Kỹ Thuật Cao)",
    title: "Phụ Trách Đơn Vị Tạo Hình Thẩm Mỹ",
    degree: "Thạc Sĩ Phẫu Thuật Tạo Hình - Vi Phẫu",
    expYears: 19,
    workHistory: "Chuyên gia phẫu thuật vi phẫu tạo hình khuyết hổng mô mềm, phục hồi di chứng chấn thương và phẫu thuật thẩm mỹ an toàn chuẩn Bệnh viện Quân đội.",
    avatar: "https://www.bvquany7a.vn/upload/product/chua-benh1571904720_210x170.jpg",
    rating: 4.96,
    reviewCount: 290,
    schedule: "Thứ 2 đến Thứ 6 (08:00 - 16:00)",
    fee: "Theo bảng giá Khu Kỹ thuật cao"
  }
];

export const PRICING_PACKAGES = [
  {
    id: "standard-bhyt",
    name: "Gói Khám Sức Khỏe Tiêu Chuẩn (Thông Tuyến BHYT)",
    subtitle: "Dành cho người có thẻ BHYT quân nhân, thân nhân và nhân dân toàn quốc",
    price: "Hưởng 100% BHYT",
    originalPrice: "Theo khung Bộ Y Tế",
    discount: "Đúng tuyến BHYT",
    badge: "BHYT Toàn Quốc",
    category: "Cơ bản",
    description: "Khám lâm sàng nội ngoại tổng quát, đo sinh hiệu, xét nghiệm máu, men gan, chức năng thận, đường huyết và chụp X-quang phổi.",
    features: [
      "Khám lâm sàng Nội khoa tổng quát",
      "Khám Ngoại khoa & Chấn thương chỉnh hình",
      "Tổng phân tích tế bào máu ngoại vi (18 thông số)",
      "Đo đường huyết lúc đói (Glucose)",
      "Đánh giá chức năng gan (AST, ALT)",
      "Đánh giá chức năng thận (Ure, Creatinin)",
      "Chụp X-quang tim phổi thẳng kỹ thuật số DR",
      "Điện tâm đồ (ECG) 12 chuyển đạo"
    ],
    recommendedFor: "Mọi đối tượng có thẻ BHYT, người lao động kiểm tra sức khỏe định kỳ hàng năm."
  },
  {
    id: "co-xuong-khop-chuyensau",
    name: "Gói Tầm Soát & Điều Trị Cơ Xương Khớp Chuyên Sâu",
    subtitle: "Thế mạnh chuyên khoa nổi tiếng nhất tại Bệnh Viện Quân Y 7A",
    price: "1.650.000 đ",
    originalPrice: "2.200.000 đ",
    discount: "Hỗ trợ 25%",
    badge: "Thế mạnh Quân Y 7A",
    category: "Chuyên sâu",
    isPopular: true,
    description: "Đánh giá chi tiết mật độ xương, thoái hóa khớp gối, cột sống thắt lưng, phát hiện sớm thoát vị đĩa đệm và lún xẹp đốt sống.",
    features: [
      "Bác sĩ Chuyên khoa Chấn thương Chỉnh hình (Khoa B1) trực tiếp khám",
      "Đo mật độ xương (DEXA scan) chẩn đoán loãng xương",
      "Chụp X-quang khớp gối/cột sống thẳng nghiêng kỹ thuật số",
      "Siêu âm khớp gối/khớp vai phát hiện tràn dịch và viêm bao hoạt dịch",
      "Xét nghiệm Acid Uric (tầm soát bệnh Gút)",
      "Xét nghiệm Calci, Phospho máu",
      "Xét nghiệm yếu tố dạng thấp (RF) & máu lắng (沉)",
      "Tư vấn phác đồ bơm xi măng sinh học hoặc tập PHCN nếu có chỉ định"
    ],
    recommendedFor: "Người trên 40 tuổi, người đau nhức xương khớp, thoái hóa cột sống, tiền sử chấn thương thể thao."
  },
  {
    id: "tam-soat-toandien-dotquy",
    name: "Gói Khám Toàn Diện & Tầm Soát Đột Quỵ Não",
    subtitle: "Tầm soát chuyên sâu bệnh tim mạch, xơ vữa mạch máu và nguy cơ tai biến",
    price: "2.850.000 đ",
    originalPrice: "3.600.000 đ",
    discount: "Hỗ trợ 20%",
    badge: "Cao cấp Quân Y",
    category: "Toàn diện",
    description: "Ứng dụng máy chụp cộng hưởng từ MRI 1.5 Tesla hoặc CT-Scanner kiểm tra chi tiết mạch máu não và chức năng cơ quan đích.",
    features: [
      "Hội chẩn cùng Đại tá, PGS. TS. BS Chuyên khoa cấp cao",
      "Chụp cộng hưởng từ MRI sọ não hoặc CT-Scanner đa dãy",
      "Siêu âm Doppler màu mạch máu cảnh tầm soát mảng xơ vữa",
      "Siêu âm Doppler tim màu khảo sát cấu trúc và phân suất tống máu",
      "Bộ mỡ máu toàn phần (Cholesterol, Triglycerid, HDL-C, LDL-C)",
      "HbA1c theo dõi đường huyết 3 tháng gần nhất",
      "Siêu âm ổ bụng tổng quát màu 4D",
      "Kê đơn thuốc điện tử và hồ sơ theo dõi sức khỏe dài hạn"
    ],
    recommendedFor: "Người có tiền sử tăng huyết áp, đái tháo đường, rối loạn mỡ máu, người trung niên và cao tuổi."
  }
];

export const EQUIPMENT_LIST = [
  {
    name: "Hệ Thống Chụp Cộng Hưởng Từ MRI 1.5 Tesla",
    desc: "Chẩn đoán hình ảnh độ phân giải cực cao, không xâm lấn, phát hiện sớm tổn thương sọ não, cột sống, tủy sống và dây chằng khớp gối.",
    img: "https://www.bvquany7a.vn/upload/news/mam-song-no-hoa-giua-muon-trung-kho-khan1783070196_180x120.jpg"
  },
  {
    name: "Máy Chụp Cắt Lớp Vi Tính CT-Scanner Đa Dãy",
    desc: "Tốc độ quét nhanh, liều xạ thấp, hỗ trợ dựng hình 3D trong cấp cứu đa chấn thương gãy xương, đột quỵ và tầm soát u phổi, gan mật.",
    img: "https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png"
  },
  {
    name: "Hệ Thống Tăng Sáng Truyền Hình C-Arm Phẫu Thuật",
    desc: "Thiết bị hỗ trợ dẫn đường phẫu thuật chấn thương chỉnh hình: bơm xi măng sinh học đốt sống, nắn chỉnh kết hợp xương với độ chính xác đến từng milimet.",
    img: "https://www.bvquany7a.vn/upload/hinhanh/1646101099_1366x500.jpg"
  },
  {
    name: "Trung Tâm Lọc Máu Thận Nhân Tạo Fresenius (Đức)",
    desc: "Hệ thống máy thận nhân tạo thông minh thế hệ mới, màng lọc tương thích sinh học cao giúp lọc sạch độc chất ure, creatinin an toàn.",
    img: "https://www.bvquany7a.vn/upload/news/cuu-song-benh-nhan-nhiem-toan-lactic-nang-lien-quan-metformin1785833346_180x120.jpg"
  },
  {
    name: "Hệ Thống Phẫu Thuật & Nội Soi Tiêu Hóa Karl Storz",
    desc: "Công nghệ nội soi phóng đại độ nét cao chuẩn Đức, phát hiện sớm polyp tiền ung thư ống tiêu hóa và hỗ trợ mổ nội soi ổ bụng ít xâm lấn.",
    img: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800"
  },
  {
    name: "Máy Đo Mật Độ Xương DEXA Toàn Thân",
    desc: "Tiêu chuẩn vàng của Tổ chức Y tế Thế giới (WHO) trong chẩn đoán mức độ loãng xương, tiên lượng nguy cơ gãy xương ở người lớn tuổi.",
    img: "https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-va-truong-dai-hoc-nguyen-tat-thanh-tiep-tuc-phoi-hop-to-chuc-thuc-tap-lam-sang-cho-sinh-vien1790208877_180x120.jpg"
  }
];

export const CLINIC_FAQS = [
  {
    q: "Bệnh nhân có thẻ BHYT đăng ký tại trạm y tế hoặc bệnh viện khác có được khám tại BV Quân y 7A không?",
    a: "Hoàn toàn ĐƯỢC và hưởng 100% quyền lợi BHYT đúng tuyến! Theo quy định thông tuyến khám chữa bệnh BHYT, mọi người dân có thẻ BHYT trên phạm vi toàn quốc khi đến khám chữa bệnh ngoại trú hoặc nội trú tại Bệnh Viện Quân Y 7A đều được thanh toán theo đúng mức hưởng trên thẻ mà không cần giấy chuyển viện."
  },
  {
    q: "Kỹ thuật bơm xi măng sinh học tạo hình thân đốt sống (Khoa B1) tại BV Quân y 7A có ưu điểm gì?",
    a: "Đây là kỹ thuật mũi nhọn nổi tiếng do Đại tá, PGS. TS. BS. Lê Quang Trí trực tiếp chủ trì. Kỹ thuật xâm lấn tối thiểu qua da, không cần mổ hở, thời gian thực hiện chỉ khoảng 30 - 45 phút. Bệnh nhân lún xẹp đốt sống do loãng xương hoặc chấn thương có thể hết đau tức thì và tự đi lại được ngay trong ngày."
  },
  {
    q: "Bệnh viện Quân y 7A có khám chữa bệnh vào Thứ 7 và ngày nghỉ không?",
    a: "Có. Khoa Khám bệnh làm việc sáng Thứ 7 từ 07h00 đến 12h00 (tiếp nhận cả khám BHYT và khám dịch vụ theo yêu cầu). Riêng Khoa Hồi Sức Cấp Cứu và các khu điều trị nội trú luôn duy trì kíp trực chiến 24/24 tất cả các ngày trong năm, sẵn sàng tiếp nhận cấp cứu khẩn cấp."
  },
  {
    q: "Vị trí Bệnh viện Quân y 7A ở đâu và có chỗ đỗ xe ô tô không?",
    a: "Bệnh viện tọa lạc tại số 466 Nguyễn Trãi, Phường 8, Quận 5, TP.HCM (ngay trung tâm Quận 5, thuận tiện di chuyển từ Quận 1, Quận 6, Quận 8, Quận 10, Quận 11). Bệnh viện có khuôn viên rộng rãi với bãi đỗ xe máy và xe ô tô có lực lượng vệ binh quân đội trông giữ an toàn 24/24."
  },
  {
    q: "Đối tượng nào được ưu tiên khi đăng ký khám tại Bệnh viện Quân y 7A?",
    a: "Bệnh viện thực hiện chế độ ưu tiên tiếp đón theo điều lệnh Quân đội: Bà Mẹ Việt Nam Anh Hùng, thương binh, bệnh binh, quân nhân tại ngũ, người cao tuổi từ 75 tuổi trở lên, người khuyết tật nặng và các trường hợp cấp cứu khẩn cấp."
  }
];

export const TESTIMONIALS = [
  {
    id: "thu-1",
    author: "Bác Đặng Văn Hoan (72 tuổi, Cựu chiến binh Sư đoàn 5)",
    address: "Ngụ tại TP. Tân An, Tỉnh Long An",
    recipient: "Kính gửi: Ban Giám đốc & Kíp mổ Khoa Chấn thương Chỉnh hình (B1)",
    excerpt: "Tôi bị trượt ngã xẹp lún đốt sống thắt lưng L3 do loãng xương nặng, đau đớn không thể trở mình suốt 2 tuần. Được gia đình chuyển đến BV Quân y 7A, Đại tá PGS.TS Lê Quang Trí cùng kíp mổ Khoa B1 đã trực tiếp bơm xi măng sinh học tạo hình thân đốt sống. Chỉ sau 40 phút phẫu thuật qua da, cơn đau giảm hẳn 90%, buổi chiều tôi đã có thể tự ngồi dậy đi lại được. Sự ân cần, tác phong chuẩn mực của người lính Bộ đội Cụ Hồ làm tôi và gia đình vô cùng xúc động.",
    date: "15/10/2026",
    department: "Khoa Chấn thương Chỉnh hình (B1)"
  },
  {
    id: "thu-2",
    author: "Gia đình bà Nguyễn Thị Cúc (68 tuổi)",
    address: "Ngụ tại Phường 8, Quận 5, TP.HCM",
    recipient: "Kính gửi: Ban Lãnh đạo & Đội ngũ Y bác sĩ Đơn nguyên Thận Nhân Tạo",
    excerpt: "Mẹ tôi suy thận mạn giai đoạn cuối, lọc máu chu kỳ tại BV Quân y 7A hơn 4 năm nay. Hệ thống máy lọc thận Fresenius của Đức rất đồng bộ, phòng lọc vô trùng nghiêm ngặt. Dù bệnh nhân rất đông nhưng các bác sĩ, điều dưỡng luôn nhỏ nhẹ, túc trực bên giường bệnh kiểm tra huyết áp từng giờ. Nhờ chính sách BHYT thông tuyến chi trả đúng tuyến 100%, gia đình tôi đã vượt qua được giai đoạn ngặt nghèo nhất.",
    date: "02/11/2026",
    department: "Khoa Thận Lọc Máu (Fresenius)"
  },
  {
    id: "thu-3",
    author: "Đồng chí Trung tá QNCN Trần Quốc Bình",
    address: "Bộ Chỉ huy Quân sự Tỉnh Đồng Nai",
    recipient: "Kính gửi: Kíp trực Khoa Hồi Sức Cấp Cứu (ICU) & Khoa Ngoại B2",
    excerpt: "Trong lúc làm nhiệm vụ huấn luyện, tôi bị viêm ruột thừa cấp hoại tử nguy cơ viêm phúc mạc. Nhận được điện thoại điều phối, kíp cấp cứu 7A đã tiếp nhận khẩn cấp trong đêm, kích hoạt quy trình báo động đỏ và tiến hành phẫu thuật nội soi ổ bụng xử lý triệt để. Tinh thần khẩn trương, 'coi bệnh nhân như người thân ruột thịt' của các đồng chí quân y đã cứu sống tôi kịp thời.",
    date: "20/09/2026",
    department: "Khoa Ngoại B2 & Hồi Sức Cấp Cứu"
  }
];

export const HEALTH_ARTICLES = [
  {
    id: "art-1",
    title: "Ứng dụng kỹ thuật bơm xi măng sinh học phục hồi lún xẹp cột sống cho người cao tuổi",
    category: "Thành Tựu Y Học Quân Y",
    publishDate: "25/11/2026",
    readTime: "Tin chuyên môn",
    summary: "Báo cáo khoa học từ Khoa B1: Kỹ thuật tạo hình thân đốt sống qua da (Vertebroplasty) dưới sự dẫn đường của hệ thống C-Arm giúp phục hồi chiều cao thân đốt, giảm đau tức thì và ngăn biến chứng loét tỳ đè ở bệnh nhân cao tuổi.",
    author: "Đại tá, PGS. TS. BS. Lê Quang Trí",
    img: "https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png",
    isFeatured: true
  },
  {
    id: "art-2",
    title: "Bệnh Viện Quân Y 7A tổ chức khám bệnh, cấp thuốc miễn phí cho hơn 1.200 đồng bào vùng sâu",
    category: "Hoạt Động Dân Quân Y",
    publishDate: "20/11/2026",
    readTime: "Hoạt động xã hội",
    summary: "Đoàn y bác sĩ Bệnh Viện Quân Y 7A phối hợp cùng Bộ Chỉ huy Quân sự tỉnh thực hiện chương trình khám bệnh, tầm soát cơ xương khớp, siêu âm và tặng quà cho các gia đình thương binh, liệt sĩ và hộ nghèo.",
    author: "Phòng Chính Trị - Quân Y 7A",
    img: "https://www.bvquany7a.vn/upload/news/cuu-song-benh-nhan-nhiem-toan-lactic-nang-lien-quan-metformin1785833346_180x120.jpg",
    isFeatured: false
  },
  {
    id: "art-3",
    title: "Thông báo quyền lợi khám chữa bệnh BHYT thông tuyến toàn quốc tại Bệnh Viện Quân Y 7A",
    category: "Chính Sách & Chế Độ BHYT",
    publishDate: "15/11/2026",
    readTime: "Thông báo người bệnh",
    summary: "Mọi công dân có thẻ BHYT trên phạm vi toàn quốc khi đến khám ngoại trú, điều trị nội trú tại BV Quân y 7A đều được thanh toán đúng mức hưởng 100% theo quy định, thủ tục tiếp nhận số hóa nhanh gọn.",
    author: "Ban Kế Hoạch Tổng Hợp",
    img: "https://www.bvquany7a.vn/upload/news/bo-quoc-phong-australia-trao-tang-he-thong-may-loc-mau-lien-tuc-cho-bo-quoc-phong-viet-nam-tai-benh-vien-quan-y-7acuc-hau-canquan-khu-71658908162_180x120.jpg",
    isFeatured: false
  },
  {
    id: "art-4",
    title: "Triển khai hệ thống chạy thận nhân tạo Fresenius thế hệ mới tại Khoa A14",
    category: "Thành Tựu Y Học Quân Y",
    publishDate: "10/11/2026",
    readTime: "Tin chuyên môn",
    summary: "Khoa Lọc máu (A14) Bệnh viện Quân y 7A vận hành đồng bộ dàn máy lọc máu nhân tạo chuẩn Đức cùng hệ thống xử lý nước RO siêu tinh khiết, đảm bảo an toàn tối đa cho bệnh nhân suy thận mạn.",
    author: "Khoa Thận Nhân Tạo (A14)",
    img: "https://www.bvquany7a.vn/upload/news/mam-song-no-hoa-giua-muon-trung-kho-khan1783070196_180x120.jpg",
    isFeatured: false
  },
  {
    id: "art-5",
    title: "Hướng dẫn chuẩn bị trước khi chụp Cộng hưởng từ MRI 1.5 Tesla & Xét nghiệm máu",
    category: "Cẩm Nang Sức Khỏe",
    publishDate: "05/11/2026",
    readTime: "Cẩm nang người bệnh",
    summary: "Người bệnh cần nhịn ăn 8 tiếng trước khi xét nghiệm đường huyết, mỡ máu; tháo bỏ trang sức kim loại và thông báo cho kỹ thuật viên nếu có đặt máy tạo nhịp tim hoặc nẹp vít kim loại.",
    author: "Khoa Chẩn Đoán Hình Ảnh",
    img: "https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-va-truong-dai-hoc-nguyen-tat-thanh-tiep-tuc-phoi-hop-to-chuc-thuc-tap-lam-sang-cho-sinh-vien1790208877_180x120.jpg",
    isFeatured: false
  },
  {
    id: "art-6",
    title: "Phòng ngừa đột quỵ não và nhận biết sớm dấu hiệu giờ vàng (F.A.S.T)",
    category: "Cẩm Nang Sức Khỏe",
    publishDate: "01/11/2026",
    readTime: "Cẩm nang y khoa",
    summary: "Kiểm soát huyết áp định kỳ, nhận biết méo miệng, yếu liệt tay chân, nói khó và đưa ngay đến Khoa Cấp cứu Bệnh viện Quân y 7A (028 3923 7801) trong khung giờ vàng 3–4,5 giờ đầu.",
    author: "Khoa Nội Thần Kinh (A3)",
    img: "https://www.bvquany7a.vn/upload/hinhanh/1646101099_1366x500.jpg",
    isFeatured: false
  }
];

export const TIME_SLOTS = {
  morning: [
    "07:00 - 08:30 (Ca 1)",
    "08:30 - 10:00 (Ca 2)",
    "10:00 - 11:30 (Ca 3)"
  ],
  afternoon: [
    "13:00 - 14:30 (Ca 4)",
    "14:30 - 16:30 (Ca 5)"
  ],
  evening: [
    "17:00 - 18:30 (Khám ngoài giờ)",
    "18:30 - 20:00 (Khám ngoài giờ)"
  ]
};
