import { SPECIALTIES, DOCTORS, HEALTH_ARTICLES } from '../data/clinicData';

const KEYS = {
  APPOINTMENTS: 'qy7a_appointments',
  DOCTORS: 'qy7a_doctors',
  SPECIALTIES: 'qy7a_specialties',
  ARTICLES: 'qy7a_articles',
  INQUIRIES: 'qy7a_inquiries',
  ADMIN_AUTH: 'qy7a_admin_auth'
};

const SEED_APPOINTMENTS = [
  {
    bookingCode: 'QY7A-842105',
    fullName: 'Nguyễn Văn Hùng',
    phone: '0903456789',
    email: 'nvhung.q5@gmail.com',
    gender: 'Nam',
    birthYear: '1962',
    specialtyId: 'chan-thuong-chinh-hinh',
    specialtyName: 'Khoa Chấn Thương Chỉnh Hình (B1)',
    doctorId: 'bs-le-quang-tri',
    doctorName: 'Đại tá, PGS. TS. BS. Lê Quang Trí',
    appointmentDate: '2026-12-02',
    timeSlot: '08:30 - 10:00 (Ca 2)',
    insuranceType: 'bhyt',
    symptoms: 'Đau cột sống thắt lưng lan xuống chân trái, đã chụp X-quang tuyến trước, xin hội chẩn bơm xi măng sinh học.',
    createdAt: '2026-12-01T07:45:00.000Z',
    status: 'Đã xác nhận'
  },
  {
    bookingCode: 'QY7A-739412',
    fullName: 'Trần Thị Mai Hoa',
    phone: '0918234567',
    email: 'maihoa.tran@gmail.com',
    gender: 'Nữ',
    birthYear: '1994',
    specialtyId: 'phu-san-an-dong',
    specialtyName: 'Khoa Phụ Sản An Đông (Quân Y 7A)',
    doctorId: 'bs-phan-thi-thu-thuy',
    doctorName: 'Thượng tá, BS. CKII. Phan Thị Thu Thủy',
    appointmentDate: '2026-12-02',
    timeSlot: '07:00 - 08:30 (Ca 1)',
    insuranceType: 'bhyt',
    symptoms: 'Khám thai định kỳ tuần 32, siêu âm Doppler màu và tư vấn gói sinh trọn gói An Đông.',
    createdAt: '2026-12-01T08:10:00.000Z',
    status: 'Chờ duyệt'
  },
  {
    bookingCode: 'QY7A-615928',
    fullName: 'Phạm Quốc Tuấn',
    phone: '0987654321',
    email: 'tuan.pq@outlook.com',
    gender: 'Nam',
    birthYear: '1958',
    specialtyId: 'tim-than-khop',
    specialtyName: 'Khoa Nội Tim - Thận - Khớp (A1)',
    doctorId: 'bs-le-thi-kim-anh',
    doctorName: 'Trung tá, BS. CKII. Lê Thị Kim Anh',
    appointmentDate: '2026-12-01',
    timeSlot: '10:00 - 11:30 (Ca 3)',
    insuranceType: 'bhyt',
    symptoms: 'Tái khám tăng huyết áp mạn tính, lấy thuốc BHYT định kỳ hàng tháng và đo ECG.',
    createdAt: '2026-11-30T14:20:00.000Z',
    status: 'Đang khám'
  },
  {
    bookingCode: 'QY7A-590341',
    fullName: 'Lê Minh Khôi',
    phone: '0932112233',
    email: 'minhkhoi.le@gmail.com',
    gender: 'Nam',
    birthYear: '1986',
    specialtyId: 'ngoai-tong-hop',
    specialtyName: 'Khoa Ngoại Tổng Hợp (B2)',
    doctorId: 'bs-nguyen-van-dung',
    doctorName: 'Đại tá, BS. CKII. Nguyễn Văn Dũng',
    appointmentDate: '2026-12-01',
    timeSlot: '13:00 - 14:30 (Ca 4)',
    insuranceType: 'service',
    symptoms: 'Đau âm ỉ vùng hạ sườn phải sau bữa ăn nhiều dầu mỡ, nghi sỏi túi mật cần siêu âm & nội soi.',
    createdAt: '2026-11-30T09:15:00.000Z',
    status: 'Hoàn thành'
  },
  {
    bookingCode: 'QY7A-482190',
    fullName: 'Võ Thị Bích Ngọc',
    phone: '0974556677',
    email: 'bichngoc.vo@gmail.com',
    gender: 'Nữ',
    birthYear: '1975',
    specialtyId: 'y-hoc-co-truyen',
    specialtyName: 'Khoa Y Học Cổ Truyền & PHCN (A5)',
    doctorId: 'bs-vu-thi-lan',
    doctorName: 'Trung tá, ThS. BS. Vũ Thị Lan',
    appointmentDate: '2026-12-03',
    timeSlot: '14:30 - 16:30 (Ca 5)',
    insuranceType: 'bhyt',
    symptoms: 'Tê bì vai gáy, thoái hóa đốt sống cổ C5-C6, đăng ký châm cứu & kéo giãn cột sống.',
    createdAt: '2026-12-01T09:05:00.000Z',
    status: 'Chờ duyệt'
  },
  {
    bookingCode: 'QY7A-319044',
    fullName: 'Đặng Hoàng Nam',
    phone: '0909887766',
    email: '',
    gender: 'Nam',
    birthYear: '1991',
    specialtyId: 'tao-hinh-tham-my',
    specialtyName: 'Đơn Vị Tạo Hình Thẩm Mỹ (Khu Kỹ Thuật Cao)',
    doctorId: 'bs-nguyen-minh-tuan',
    doctorName: 'Thượng tá, ThS. BS. Nguyễn Minh Tuấn',
    appointmentDate: '2026-12-01',
    timeSlot: '08:30 - 10:00 (Ca 2)',
    insuranceType: 'service',
    symptoms: 'Tư vấn điều trị sẹo lồi sau tai nạn giao thông bằng laser công nghệ cao.',
    createdAt: '2026-11-29T16:40:00.000Z',
    status: 'Đã hủy theo yêu cầu'
  }
];

const SEED_INQUIRIES = [
  {
    id: 'inq-101',
    name: 'Nguyễn Thị Lan Hương',
    phone: '0908123456',
    question: 'Mẹ tôi có thẻ BHYT đăng ký ở Bệnh viện tỉnh Long An, đến BV Quân y 7A mổ thay khớp gối có cần xin giấy chuyển tuyến không?',
    createdAt: '2026-12-01T08:30:00.000Z',
    status: 'Chưa xử lý'
  },
  {
    id: 'inq-102',
    name: 'Trần Minh Đức',
    phone: '0913987654',
    question: 'Xin hỏi lịch chụp MRI 1.5 Tesla cột sống vào sáng Thứ 7 và có lấy kết quả trong buổi sáng được không?',
    createdAt: '2026-12-01T07:15:00.000Z',
    status: 'Chưa xử lý'
  },
  {
    id: 'inq-103',
    name: 'Lê Thanh Sơn',
    phone: '0982334455',
    question: 'Tôi muốn đăng ký gói khám tầm soát cơ xương khớp chuyên sâu cho ba 70 tuổi vào tuần sau.',
    createdAt: '2026-11-30T15:50:00.000Z',
    status: 'Đã tư vấn'
  }
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Storage write failed:', err);
  }
}

export function getAppointments() {
  const existing = safeRead(KEYS.APPOINTMENTS, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const legacy = safeRead('medicare_appointments', null);
  if (legacy && Array.isArray(legacy) && legacy.length > 0) {
    safeWrite(KEYS.APPOINTMENTS, legacy);
    return legacy;
  }
  safeWrite(KEYS.APPOINTMENTS, SEED_APPOINTMENTS);
  return SEED_APPOINTMENTS;
}

export function saveAppointments(list) {
  safeWrite(KEYS.APPOINTMENTS, list);
  return list;
}

export function getDoctors() {
  const existing = safeRead(KEYS.DOCTORS, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const initialized = DOCTORS.map((doc) => ({
    ...doc,
    dutyStatus: doc.dutyStatus || 'Đang trực khám'
  }));
  safeWrite(KEYS.DOCTORS, initialized);
  return initialized;
}

export function saveDoctors(list) {
  safeWrite(KEYS.DOCTORS, list);
  return list;
}

export function getSpecialties() {
  const existing = safeRead(KEYS.SPECIALTIES, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  safeWrite(KEYS.SPECIALTIES, SPECIALTIES);
  return SPECIALTIES;
}

export function saveSpecialties(list) {
  safeWrite(KEYS.SPECIALTIES, list);
  return list;
}

export function getArticles() {
  const existing = safeRead(KEYS.ARTICLES, null);
  if (existing && Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  safeWrite(KEYS.ARTICLES, HEALTH_ARTICLES);
  return HEALTH_ARTICLES;
}

export function saveArticles(list) {
  safeWrite(KEYS.ARTICLES, list);
  return list;
}

export function getInquiries() {
  const existing = safeRead(KEYS.INQUIRIES, null);
  if (existing && Array.isArray(existing)) {
    return existing;
  }
  safeWrite(KEYS.INQUIRIES, SEED_INQUIRIES);
  return SEED_INQUIRIES;
}

export function addInquiry(inquiry) {
  const current = getInquiries();
  const next = [
    {
      id: 'inq-' + Date.now(),
      ...inquiry,
      createdAt: new Date().toISOString(),
      status: 'Chưa xử lý'
    },
    ...current
  ];
  safeWrite(KEYS.INQUIRIES, next);
  return next;
}

export function saveInquiries(list) {
  safeWrite(KEYS.INQUIRIES, list);
  return list;
}

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(KEYS.ADMIN_AUTH);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAdminSession(user) {
  try {
    if (user) {
      sessionStorage.setItem(KEYS.ADMIN_AUTH, JSON.stringify(user));
    } else {
      sessionStorage.removeItem(KEYS.ADMIN_AUTH);
    }
  } catch (err) {
    console.error(err);
  }
}
