import { PrismaClient, Role, Gender, DutyStatus, RoomStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('=== Bat dau nap du lieu mau (Seed) Benh Vien Quan Y 7A ===');

  // 1. Seed Users (Admin & Patient demo accounts)
  const adminPasswordHash = await bcrypt.hash('7a@2026', 10);
  const patientPasswordHash = await bcrypt.hash('BenhNhan@2026', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin7a@bvquany7a.vn' },
    update: {},
    create: {
      email: 'admin7a@bvquany7a.vn',
      phone: '02838366789',
      passwordHash: adminPasswordHash,
      fullName: 'Đại tá, BS. Quản Trị Hệ Thống 7A',
      gender: Gender.MALE,
      address: '466 Nguyễn Trãi, Phường 8, Quận 5, TP. Hồ Chí Minh',
      role: Role.ADMIN,
      isActive: true
    }
  });

  const patientUser = await prisma.user.upsert({
    where: { email: 'benhnhan.demo@gmail.com' },
    update: {},
    create: {
      email: 'benhnhan.demo@gmail.com',
      phone: '0903456789',
      passwordHash: patientPasswordHash,
      fullName: 'Nguyễn Văn Hùng',
      gender: Gender.MALE,
      dateOfBirth: new Date('1968-05-15'),
      address: 'Phường 8, Quận 5, TP. Hồ Chí Minh',
      cccdNumber: '079068012345',
      bhytNumber: 'DN4790123456789',
      role: Role.PATIENT,
      isActive: true
    }
  });

  console.log(`+ Da tao tai khoan: Admin (${adminUser.email}), Patient (${patientUser.email})`);

  // 2. Seed Specialties (Chuyen khoa chinh quy Benh Vien Quan Y 7A)
  const specialtiesData = [
    {
      slug: 'chan-thuong-chinh-hinh',
      code: 'B1',
      name: 'Khoa Chấn Thương Chỉnh Hình (B1)',
      leadDoctorName: 'Thượng tá, BS. CKI. Trần Đình Chiến',
      description: 'Mũi nhọn hàng đầu: Bơm xi măng sinh học tạo hình thân đốt sống (Vertebroplasty), phẫu thuật thay khớp háng/gối nhân tạo, kết hợp xương vi phẫu.',
      tag: 'Chuyên khoa mũi nhọn',
      icon: 'Bone',
      procedures: [
        'Tạo hình đốt sống bằng xi măng sinh học',
        'Phẫu thuật thay khớp háng bán phần/toàn phần',
        'Nội soi tái tạo dây chằng khớp gối',
        'Phẫu thuật kết hợp xương gãy phức tạp'
      ]
    },
    {
      slug: 'tim-than-khop',
      code: 'A1',
      name: 'Khoa Nội Tim - Thận - Khớp (A1)',
      leadDoctorName: 'Trung tá, BS. CKII. Lê Thị Kim Anh',
      description: 'Chẩn đoán và điều trị chuyên sâu bệnh lý tăng huyết áp, suy tim mạn tính, rối loạn nhịp, bệnh cầu thận, viêm khớp dạng thấp và thoái hóa khớp.',
      tag: 'Kỹ thuật cao',
      icon: 'HeartPulse',
      procedures: [
        'Siêu âm tim Doppler màu mạch máu',
        'Đo điện tâm đồ gắng sức',
        'Theo dõi Holter huyết áp & ECG 24h',
        'Tiêm khớp và màng hoạt dịch điều trị viêm'
      ]
    },
    {
      slug: 'ngoai-tong-hop',
      code: 'B2',
      name: 'Khoa Ngoại Tổng Hợp (B2)',
      leadDoctorName: 'Đại tá, BS. CKII. Nguyễn Văn Dũng',
      description: 'Thực hiện phẫu thuật nội soi ổ bụng thế hệ mới: cắt túi mật, ruột thừa, đại trực tràng, thoát vị bẹn và phẫu thuật trĩ Longo không đau.',
      tag: 'Phẫu thuật nội soi',
      icon: 'Stethoscope',
      procedures: [
        'Phẫu thuật nội soi cắt ruột thừa/túi mật',
        'Phẫu thuật trĩ phương pháp Longo',
        'Tán sỏi đường mật qua da',
        'Phẫu thuật thoát vị bẹn đặt lưới'
      ]
    },
    {
      slug: 'than-nhan-tao',
      code: 'A14',
      name: 'Khoa Thận Nhân Tạo (Lọc Máu)',
      leadDoctorName: 'Thượng tá, BS. CKI. Nguyễn Văn Thắng',
      description: 'Trung tâm lọc máu hiện đại trang bị dàn máy chạy thận Fresenius Medical Care (Đức), quy trình vô trùng tuyệt đối.',
      tag: 'Chuẩn Đức Fresenius',
      icon: 'Activity',
      procedures: [
        'Thận nhân tạo chu kỳ chuẩn quốc tế',
        'Lọc máu cấp cứu suy thận cấp',
        'Đặt catheter tĩnh mạch trung tâm hầm ngực',
        'Chăm sóc và bảo tồn cầu tay chạy thận AVF'
      ]
    },
    {
      slug: 'hoi-suc-cap-cuu',
      code: 'ICU',
      name: 'Khoa Hồi Sức Cấp Cứu (ICU)',
      leadDoctorName: 'Thượng tá, BS. CKI. Phạm Minh Tâm',
      description: 'Trực cấp cứu 24/24 tiếp nhận mọi ca cấp cứu đa chấn thương, tai nạn, nhồi máu cơ tim, đột quỵ cấp.',
      tag: 'Trực chiến 24/7',
      icon: 'HeartHandshake',
      procedures: [
        'Hồi sinh tim phổi nâng cao (ACLS)',
        'Đặt nội khí quản và thở máy xâm lấn',
        'Theo dõi huyết động liên tục đa thông số',
        'Cấp cứu đa chấn thương và sốc mất máu'
      ]
    },
    {
      slug: 'y-hoc-co-truyen',
      code: 'A5',
      name: 'Khoa Y Học Cổ Truyền & PHCN (A5)',
      leadDoctorName: 'Trung tá, ThS. BS. Vũ Thị Lan',
      description: 'Kết hợp Đông - Tây y: châm cứu, điện châm, cấy chỉ, kéo giãn cột sống kỹ thuật số, phục hồi chức năng sau tai biến.',
      tag: 'Đông - Tây y kết hợp',
      icon: 'Smile',
      procedures: [
        'Điện châm và thủy châm giảm đau',
        'Cấy chỉ điều trị đau thần kinh tọa',
        'Kéo giãn cột sống kỹ thuật số',
        'Tập vận động phục hồi chức năng sau mổ'
      ]
    },
    {
      slug: 'phu-san-an-dong',
      code: 'PS-AD',
      name: 'Khoa Phụ Sản An Đông (Quân Y 7A)',
      leadDoctorName: 'Thượng tá, BS. CKII. Phan Thị Thu Thủy',
      description: 'Đơn vị sản phụ khoa lâu năm uy tín tại Quận 5: sinh con trọn gói, chăm sóc mẹ và bé sơ sinh, tầm soát ung thư cổ tử cung.',
      tag: 'Uy tín lâu đời',
      icon: 'Baby',
      procedures: [
        'Theo dõi thai kỳ & sinh thường/sinh mổ trọn gói',
        'Phục hồi sàn chậu sau sinh kỹ thuật cao',
        'Tầm soát ung thư cổ tử cung & buồng trứng',
        'Phẫu thuật nội soi phụ khoa ít xâm lấn'
      ]
    },
    {
      slug: 'tao-hinh-tham-my',
      code: 'KTC-TM',
      name: 'Đơn Vị Tạo Hình Thẩm Mỹ (Khu Kỹ Thuật Cao)',
      leadDoctorName: 'Thượng tá, ThS. BS. Nguyễn Minh Tuấn',
      description: 'Thuộc Khu Chẩn đoán và Điều trị Kỹ thuật cao Quân Y 7A: vi phẫu phục hồi sẹo bỏng, khuyết hổng sau tai nạn và phẫu thuật thẩm mỹ an toàn.',
      tag: 'Khu Kỹ thuật cao',
      icon: 'Smile',
      procedures: [
        'Phẫu thuật vi phẫu tạo hình sẹo di chứng',
        'Tạo hình thành bụng & chỉnh hình thẩm mỹ',
        'Điều trị sẹo lồi bằng laser công nghệ cao',
        'Phẫu thuật thẩm mỹ mí mắt, nâng mũi an toàn'
      ]
    },
    {
      slug: 'noi-tieu-hoa-benh-mau',
      code: 'A2',
      name: 'Khoa Nội Tiêu Hóa - Bệnh Máu (A2)',
      leadDoctorName: 'Khoa Lâm Sàng Nội A2',
      description: 'Chẩn đoán và điều trị chuyên sâu bệnh lý dạ dày, đại tràng, gan mật, xuất huyết tiêu hóa và huyết học lâm sàng.',
      tag: 'Khối Nội khoa',
      icon: 'Stethoscope',
      procedures: [
        'Nội soi chẩn đoán dạ dày - đại tràng',
        'Điều trị viêm gan virus & xơ gan',
        'Điều trị xuất huyết tiêu hóa cấp',
        'Tầm soát thiếu máu & rối loạn đông máu'
      ]
    },
    {
      slug: 'noi-truyen-nhiem-da-lieu',
      code: 'A4',
      name: 'Khoa Nội Truyền Nhiễm - Da Liễu (A4)',
      leadDoctorName: 'Khoa Lâm Sàng Nội A4',
      description: 'Khám và điều trị các bệnh lý truyền nhiễm, sốt xuất huyết, viêm gan siêu vi, zona thần kinh và các bệnh da liễu mạn tính.',
      tag: 'Khối Nội khoa',
      icon: 'Activity',
      procedures: [
        'Điều trị sốt xuất huyết & bệnh truyền nhiễm',
        'Chăm sóc & điều trị Zona thần kinh',
        'Điều trị viêm da cơ địa, vảy nến, nấm da'
      ]
    },
    {
      slug: 'khoa-mat',
      code: 'MAT',
      name: 'Khoa Mắt',
      leadDoctorName: 'Khoa Chuyên Khoa Mắt',
      description: 'Khám và phẫu thuật các bệnh lý nhãn khoa: đục thủy tinh thể (Phaco), mộng thịt, quặm mi, tăng nhãn áp và tật khúc xạ.',
      tag: 'Chuyên khoa lẻ',
      icon: 'Smile',
      procedures: [
        'Phẫu thuật đục thủy tinh thể Phaco',
        'Cắt mộng thịt ghép kết mạc tự thân',
        'Đo nhãn áp & soi đáy mắt chuyên sâu'
      ]
    },
    {
      slug: 'khoa-tai-mui-hong',
      code: 'TMH',
      name: 'Khoa Tai - Mũi - Họng',
      leadDoctorName: 'Khoa Chuyên Khoa Tai - Mũi - Họng',
      description: 'Nội soi chẩn đoán Tai - Mũi - Họng ống mềm, phẫu thuật nội soi mũi xoang (FESS), cắt Amidan công nghệ Coblator.',
      tag: 'Chuyên khoa lẻ',
      icon: 'Stethoscope',
      procedures: [
        'Nội soi Tai - Mũi - Họng ống mềm',
        'Phẫu thuật nội soi mũi xoang (FESS)',
        'Cắt Amidan công nghệ Coblator ít đau'
      ]
    },
    {
      slug: 'khoa-rang-ham-mat',
      code: 'RHM',
      name: 'Khoa Răng - Hàm - Mặt',
      leadDoctorName: 'Khoa Chuyên Khoa Răng - Hàm - Mặt',
      description: 'Điều trị chấn thương hàm mặt, tiểu phẫu nhổ răng khôn mọc lệch/ngầm, điều trị nội nha và phục hình răng.',
      tag: 'Chuyên khoa lẻ',
      icon: 'Smile',
      procedures: [
        'Phẫu thuật chấn thương hàm mặt',
        'Tiểu phẫu nhổ răng khôn mọc ngầm',
        'Điều trị tủy răng & viêm nha chu'
      ]
    }
  ];

  const specialtyMap = new Map<string, string>();
  for (const item of specialtiesData) {
    const spec = await prisma.specialty.upsert({
      where: { slug: item.slug },
      update: item,
      create: item
    });
    specialtyMap.set(spec.slug, spec.id);
  }
  console.log(`+ Da nap ${specialtyMap.size} Chuyen khoa.`);

  // 3. Seed Clinic Rooms (Tang 1 & Tang 2 - san sang cho Ban do Noi vien A* Tuan 9)
  const roomsData = [
    { roomCode: 'P101', name: 'Phòng Khám Chấn Thương Chỉnh Hình 01', building: 'Khu Khám Bệnh A', floor: 1, specialtySlug: 'chan-thuong-chinh-hinh', description: 'Tiếp nhận khám cột sống, khớp gối, hội chẩn B1' },
    { roomCode: 'P102', name: 'Phòng Khám Nội Tim - Thận - Khớp 01', building: 'Khu Khám Bệnh A', floor: 1, specialtySlug: 'tim-than-khop', description: 'Khám BHYT tim mạch, huyết áp, đo ECG' },
    { roomCode: 'P103', name: 'Phòng Khám Ngoại Tổng Hợp (B2)', building: 'Khu Khám Bệnh A', floor: 1, specialtySlug: 'ngoai-tong-hop', description: 'Khám tiêu hóa, gan mật, tư vấn phẫu thuật nội soi' },
    { roomCode: 'P104', name: 'Phòng Trực Cấp Cứu & Phân Loại ICU', building: 'Khu Cấp Cứu', floor: 1, specialtySlug: 'hoi-suc-cap-cuu', description: 'Cấp cứu 24/7, tiếp nhận báo động đỏ' },
    { roomCode: 'P201', name: 'Phòng Khám Phụ Sản An Đông 01', building: 'Khu Khám Bệnh A', floor: 2, specialtySlug: 'phu-san-an-dong', description: 'Khám thai, siêu âm Doppler màu 4D' },
    { roomCode: 'P202', name: 'Phòng Điều Trị YHCT & PHCN (A5)', building: 'Khu Khám Bệnh A', floor: 2, specialtySlug: 'y-hoc-co-truyen', description: 'Châm cứu, cấy chỉ, kéo giãn cột sống' },
    { roomCode: 'P203', name: 'Đơn Nguyên Lọc Máu Fresenius (A14)', building: 'Khu Kỹ Thuật Cao', floor: 2, specialtySlug: 'than-nhan-tao', description: 'Chạy thận nhân tạo chu kỳ chuẩn Đức' },
    { roomCode: 'P204', name: 'Phòng Tư Vấn Tạo Hình & Vi Phẫu', building: 'Khu Kỹ Thuật Cao', floor: 2, specialtySlug: 'tao-hinh-tham-my', description: 'Tư vấn tái tạo sẹo di chứng và thẩm mỹ y khoa' },
    { roomCode: 'P105', name: 'Phòng Khám Nội Tiêu Hóa - Bệnh Máu (A2)', building: 'Khu Khám Bệnh A', floor: 1, specialtySlug: 'noi-tieu-hoa-benh-mau', description: 'Khám tiêu hóa, gan mật, bệnh máu' },
    { roomCode: 'P106', name: 'Phòng Khám Truyền Nhiễm - Da Liễu (A4)', building: 'Khu Khám Bệnh A', floor: 1, specialtySlug: 'noi-truyen-nhiem-da-lieu', description: 'Khám truyền nhiễm, da liễu' },
    { roomCode: 'P205', name: 'Phòng Khám Mắt', building: 'Khu Khám Bệnh A', floor: 2, specialtySlug: 'khoa-mat', description: 'Khám nhãn khoa, đo nhãn áp, soi đáy mắt' },
    { roomCode: 'P206', name: 'Phòng Khám Tai - Mũi - Họng', building: 'Khu Khám Bệnh A', floor: 2, specialtySlug: 'khoa-tai-mui-hong', description: 'Nội soi Tai - Mũi - Họng ống mềm' },
    { roomCode: 'P207', name: 'Phòng Khám Răng - Hàm - Mặt', building: 'Khu Khám Bệnh A', floor: 2, specialtySlug: 'khoa-rang-ham-mat', description: 'Khám nha khoa, tiểu phẫu răng hàm mặt' }
  ];

  const roomMap = new Map<string, string>();
  for (const r of roomsData) {
    const specialtyId = specialtyMap.get(r.specialtySlug)!;
    const room = await prisma.clinicRoom.upsert({
      where: { roomCode: r.roomCode },
      update: { name: r.name, building: r.building, floor: r.floor, specialtyId, description: r.description, status: RoomStatus.ACTIVE },
      create: { roomCode: r.roomCode, name: r.name, building: r.building, floor: r.floor, specialtyId, description: r.description, status: RoomStatus.ACTIVE }
    });
    roomMap.set(room.roomCode, room.id);
  }
  console.log(`+ Da nap ${roomMap.size} Phong kham (Tang 1 & Tang 2).`);

  // 4. Seed Doctors
  const doctorsData = [
    {
      code: 'BS-QY7A-009',
      fullName: 'Thượng tá, BS. CKII. Đỗ Ngọc Thành',
      militaryRank: 'Thượng tá',
      title: 'Giám Đốc Bệnh Viện Quân Y 7A',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II',
      specialtySlug: 'ngoai-tong-hop',
      expYears: 27,
      workHistory: 'Giám đốc Bệnh viện Quân y 7A, trực tiếp chỉ đạo điều hành chuyên môn toàn viện, phát triển kỹ thuật cao và công tác khám chữa bệnh BHYT.',
      avatarUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600',
      consultationFee: 250000,
      feeNote: 'Khám chuyên gia / Hội chẩn viện',
      dutyStatus: DutyStatus.CONSULTING,
      rating: 4.99,
      reviewCount: 410
    },
    {
      code: 'BS-QY7A-010',
      fullName: 'Đại tá, BS. CKII. Trần Hồng Tâm',
      militaryRank: 'Đại tá',
      title: 'Phó Giám Đốc Bệnh Viện Quân Y 7A',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II',
      specialtySlug: 'chan-thuong-chinh-hinh',
      expYears: 29,
      workHistory: 'Phó Giám đốc Bệnh viện Quân y 7A, phụ trách khối Ngoại khoa và hội chẩn các ca phẫu thuật phức tạp tuyến cuối Quân khu 7.',
      avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600',
      consultationFee: 200000,
      feeNote: 'Khám chuyên gia / BHYT Quân y',
      dutyStatus: DutyStatus.CONSULTING,
      rating: 4.98,
      reviewCount: 380
    },
    {
      code: 'BS-QY7A-011',
      fullName: 'Thượng tá, BS. CKII. Bùi Thanh Hoàng',
      militaryRank: 'Thượng tá',
      title: 'Phó Giám Đốc Bệnh Viện Quân Y 7A',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II',
      specialtySlug: 'tim-than-khop',
      expYears: 25,
      workHistory: 'Phó Giám đốc Bệnh viện Quân y 7A, phụ trách khối Nội khoa và nâng cao chất lượng điều trị nội trú.',
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
      consultationFee: 200000,
      feeNote: 'Khám chuyên gia / BHYT Quân y',
      dutyStatus: DutyStatus.CONSULTING,
      rating: 4.97,
      reviewCount: 340
    },
    {
      code: 'BS-QY7A-012',
      fullName: 'Trung tá, BS. CKII. Nguyễn Minh Tâm',
      militaryRank: 'Trung tá',
      title: 'Phó Giám Đốc Bệnh Viện Quân Y 7A',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II',
      specialtySlug: 'hoi-suc-cap-cuu',
      expYears: 23,
      workHistory: 'Phó Giám đốc Bệnh viện Quân y 7A, phụ trách công tác Hồi sức cấp cứu, Cận lâm sàng và Khu Kỹ thuật cao.',
      avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600',
      consultationFee: 200000,
      feeNote: 'Khám chuyên gia / BHYT Quân y',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.96,
      reviewCount: 315
    },
    {
      code: 'BS-QY7A-001',
      fullName: 'Đại tá, PGS. TS. BS. Lê Quang Trí',
      militaryRank: 'Đại tá',
      title: 'Chuyên Gia Cao Cấp - Nguyên Giám Đốc Bệnh Viện',
      degree: 'Phó Giáo Sư - Tiến Sĩ Y Học Ngoại Khoa',
      specialtySlug: 'chan-thuong-chinh-hinh',
      expYears: 32,
      workHistory: 'Chuyên gia đầu ngành về phẫu thuật cột sống, bơm xi măng sinh học tạo hình đốt sống và chấn thương chỉnh hình Quân đội.',
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600',
      consultationFee: 250000,
      feeNote: 'Khám chuyên gia / BHYT Quân y',
      dutyStatus: DutyStatus.CONSULTING,
      rating: 4.99,
      reviewCount: 540
    },
    {
      code: 'BS-QY7A-002',
      fullName: 'Thượng tá, BS. CKI. Trần Đình Chiến',
      militaryRank: 'Thượng tá',
      title: 'Trưởng Khoa Chấn Thương Chỉnh Hình',
      degree: 'Bác Sĩ Chuyên Khoa I Chấn Thương Chỉnh Hình',
      specialtySlug: 'chan-thuong-chinh-hinh',
      expYears: 24,
      workHistory: 'Hơn 24 năm phẫu thuật thay khớp háng, khớp gối, kết hợp xương phức tạp cho thương bệnh binh và nhân dân.',
      avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600',
      consultationFee: 150000,
      feeNote: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.96,
      reviewCount: 420
    },
    {
      code: 'BS-QY7A-003',
      fullName: 'Đại tá, BS. CKII. Nguyễn Văn Dũng',
      militaryRank: 'Đại tá',
      title: 'Trưởng Khoa Ngoại Tổng Hợp',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II Ngoại Khoa',
      specialtySlug: 'ngoai-tong-hop',
      expYears: 28,
      workHistory: 'Chuyên gia phẫu thuật nội soi tiêu hóa, gan mật tụy, phẫu thuật viên chính tuyến cuối Quân khu 7.',
      avatarUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600',
      consultationFee: 150000,
      feeNote: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.94,
      reviewCount: 380
    },
    {
      code: 'BS-QY7A-004',
      fullName: 'Trung tá, BS. CKII. Lê Thị Kim Anh',
      militaryRank: 'Trung tá',
      title: 'Trưởng Khoa Nội Tim - Thận - Khớp',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II Nội Khoa',
      specialtySlug: 'tim-than-khop',
      expYears: 21,
      workHistory: 'Chuyên gia điều trị nội khoa tim mạch, tăng huyết áp, đái tháo đường và các bệnh lý khớp mạn tính.',
      avatarUrl: 'https://images.unsplash.com/photo-1594824813593-9c86950e32f7?auto=format&fit=crop&q=80&w=600',
      consultationFee: 150000,
      feeNote: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.97,
      reviewCount: 490
    },
    {
      code: 'BS-QY7A-005',
      fullName: 'Thượng tá, BS. CKI. Phạm Minh Tâm',
      militaryRank: 'Thượng tá',
      title: 'Trưởng Khoa Hồi Sức Cấp Cứu',
      degree: 'Bác Sĩ Chuyên Khoa I Hồi Sức Cấp Cứu',
      specialtySlug: 'hoi-suc-cap-cuu',
      expYears: 20,
      workHistory: 'Chuyên gia xử trí cấp cứu đa chấn thương, hồi sinh tim phổi nâng cao và trực cấp cứu ngoại viện 24/24.',
      avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600',
      consultationFee: 150000,
      feeNote: 'Theo quy định BHYT / Khẩn cấp',
      dutyStatus: DutyStatus.EMERGENCY_247,
      rating: 4.93,
      reviewCount: 310
    },
    {
      code: 'BS-QY7A-006',
      fullName: 'Trung tá, ThS. BS. Vũ Thị Lan',
      militaryRank: 'Trung tá',
      title: 'Trưởng Khoa Y Học Cổ Truyền & PHCN',
      degree: 'Thạc Sĩ Y Học Cổ Truyền',
      specialtySlug: 'y-hoc-co-truyen',
      expYears: 18,
      workHistory: 'Chuyên gia châm cứu, cấy chỉ, phục hồi chức năng sau di chứng tai biến và thoái hóa cột sống.',
      avatarUrl: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&q=80&w=600',
      consultationFee: 120000,
      feeNote: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.95,
      reviewCount: 365
    },
    {
      code: 'BS-QY7A-007',
      fullName: 'Thượng tá, BS. CKII. Phan Thị Thu Thủy',
      militaryRank: 'Thượng tá',
      title: 'Phụ Trách Khoa Phụ Sản An Đông',
      degree: 'Bác Sĩ Chuyên Khoa Cấp II Phụ Sản',
      specialtySlug: 'phu-san-an-dong',
      expYears: 22,
      workHistory: 'Hơn 22 năm theo dõi thai kỳ nguy cơ cao, đỡ sinh an toàn và phẫu thuật nội soi phụ khoa tại Quân Y 7A.',
      avatarUrl: 'https://images.unsplash.com/photo-1594824813593-9c86950e32f7?auto=format&fit=crop&q=80&w=600',
      consultationFee: 150000,
      feeNote: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.98,
      reviewCount: 460
    },
    {
      code: 'BS-QY7A-008',
      fullName: 'Thượng tá, ThS. BS. Nguyễn Minh Tuấn',
      militaryRank: 'Thượng tá',
      title: 'Phụ Trách Đơn Vị Tạo Hình Thẩm Mỹ',
      degree: 'Thạc Sĩ Phẫu Thuật Tạo Hình - Vi Phẫu',
      specialtySlug: 'tao-hinh-tham-my',
      expYears: 19,
      workHistory: 'Chuyên gia phẫu thuật vi phẫu tạo hình khuyết hổng mô mềm, phục hồi di chứng chấn thương và thẩm mỹ chuẩn Quân y.',
      avatarUrl: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600',
      consultationFee: 200000,
      feeNote: 'Theo bảng giá Khu Kỹ thuật cao',
      dutyStatus: DutyStatus.ON_DUTY,
      rating: 4.96,
      reviewCount: 290
    }
  ];

  const doctorMap = new Map<string, string>();
  for (const d of doctorsData) {
    const specialtyId = specialtyMap.get(d.specialtySlug)!;
    const { specialtySlug: _unused, ...rest } = d;
    const doc = await prisma.doctor.upsert({
      where: { code: d.code },
      update: { ...rest, specialtyId },
      create: { ...rest, specialtyId }
    });
    doctorMap.set(doc.code, doc.id);
  }
  console.log(`+ Da nap ${doctorMap.size} Bac si Quan Y.`);

  // 5. Seed Doctor Schedules (Lich lam viec theo khung gio chuan)
  const schedulesData = [
    // PGS.TS Le Quang Tri (Thu 2 & Thu 4 sang - hoi chan & kham chuyen gia)
    { docCode: 'BS-QY7A-001', roomCode: 'P101', dayOfWeek: 1, shiftName: 'Sáng', startTime: '08:00', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 2 },
    { docCode: 'BS-QY7A-001', roomCode: 'P101', dayOfWeek: 3, shiftName: 'Sáng', startTime: '08:00', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 2 },

    // BS Tran Dinh Chien (Thu 2 - Thu 6 sang & chieu)
    { docCode: 'BS-QY7A-002', roomCode: 'P101', dayOfWeek: 2, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-002', roomCode: 'P101', dayOfWeek: 2, shiftName: 'Chiều', startTime: '13:30', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-002', roomCode: 'P101', dayOfWeek: 4, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-002', roomCode: 'P101', dayOfWeek: 5, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },

    // BS Nguyen Van Dung (Thu 3, Thu 5, Thu 7)
    { docCode: 'BS-QY7A-003', roomCode: 'P103', dayOfWeek: 2, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-003', roomCode: 'P103', dayOfWeek: 4, shiftName: 'Chiều', startTime: '13:30', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-003', roomCode: 'P103', dayOfWeek: 6, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 2 },

    // BS Le Thi Kim Anh (Thu 2 - Thu 6)
    { docCode: 'BS-QY7A-004', roomCode: 'P102', dayOfWeek: 1, shiftName: 'Sáng', startTime: '07:00', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 4 },
    { docCode: 'BS-QY7A-004', roomCode: 'P102', dayOfWeek: 3, shiftName: 'Chiều', startTime: '13:00', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 4 },
    { docCode: 'BS-QY7A-004', roomCode: 'P102', dayOfWeek: 5, shiftName: 'Sáng', startTime: '07:00', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 4 },

    // BS Vu Thi Lan (YHCT)
    { docCode: 'BS-QY7A-006', roomCode: 'P202', dayOfWeek: 1, shiftName: 'Chiều', startTime: '13:30', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-006', roomCode: 'P202', dayOfWeek: 4, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },

    // BS Phan Thi Thu Thuy (Phu San An Dong)
    { docCode: 'BS-QY7A-007', roomCode: 'P201', dayOfWeek: 1, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-007', roomCode: 'P201', dayOfWeek: 3, shiftName: 'Sáng', startTime: '07:30', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },
    { docCode: 'BS-QY7A-007', roomCode: 'P201', dayOfWeek: 5, shiftName: 'Chiều', startTime: '13:30', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 3 },

    // BS Nguyen Minh Tuan (Tao hinh tham my)
    { docCode: 'BS-QY7A-008', roomCode: 'P204', dayOfWeek: 2, shiftName: 'Chiều', startTime: '13:30', endTime: '16:30', slotDurationMinutes: 30, maxPatientsPerSlot: 2 },
    { docCode: 'BS-QY7A-008', roomCode: 'P204', dayOfWeek: 5, shiftName: 'Sáng', startTime: '08:00', endTime: '11:30', slotDurationMinutes: 30, maxPatientsPerSlot: 2 }
  ];

  let scheduleCount = 0;
  for (const s of schedulesData) {
    const doctorId = doctorMap.get(s.docCode)!;
    const roomId = roomMap.get(s.roomCode)!;
    await prisma.doctorSchedule.upsert({
      where: {
        doctorId_dayOfWeek_startTime_endTime: {
          doctorId,
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime
        }
      },
      update: {
        roomId,
        shiftName: s.shiftName,
        slotDurationMinutes: s.slotDurationMinutes,
        maxPatientsPerSlot: s.maxPatientsPerSlot,
        isActive: true
      },
      create: {
        doctorId,
        roomId,
        dayOfWeek: s.dayOfWeek,
        shiftName: s.shiftName,
        startTime: s.startTime,
        endTime: s.endTime,
        slotDurationMinutes: s.slotDurationMinutes,
        maxPatientsPerSlot: s.maxPatientsPerSlot,
        isActive: true
      }
    });
    scheduleCount++;
  }
  console.log(`+ Da nap ${scheduleCount} khung lich lam viec Bac si.`);
  console.log('=== Hoan tat nap du lieu mau (Seed) thanh cong! ===');
}

main()
  .catch((e) => {
    console.error('Loi khi chay Seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
