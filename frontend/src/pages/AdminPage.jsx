import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  UserCheck,
  Building2,
  Newspaper,
  MessageSquare,
  LogOut,
  ShieldCheck,
  Search,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Trash2,
  Edit3,
  Eye,
  Download,
  ExternalLink,
  Menu,
  X,
  Activity,
  Phone,
  FileText,
  Lock,
  User,
  AlertCircle,
  RefreshCw,
  Stethoscope,
  QrCode,
  BellRing,
  DoorOpen,
  Database
} from 'lucide-react';
import { CLINIC_INFO, TIME_SLOTS } from '../data/clinicData';
import {
  getAppointments,
  saveAppointments,
  getDoctors,
  saveDoctors,
  getSpecialties,
  getArticles,
  saveArticles,
  getInquiries,
  saveInquiries
} from '../utils/hospitalStore';
import {
  apiRequest,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  STATUS_LABELS,
  DUTY_LABELS
} from '../services/api';
import Pagination from '../components/Pagination';
import AdminRagPanel from '../components/AdminRagPanel';

const APPT_PAGE_SIZE = 8;

const ALL_SLOTS = [...TIME_SLOTS.morning, ...TIME_SLOTS.afternoon, ...TIME_SLOTS.evening];

const API_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'CONFIRMED', label: 'Đã xác nhận' },
  { value: 'CHECKED_IN', label: 'Đã check-in' },
  { value: 'IN_PROGRESS', label: 'Đang khám' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' }
];

const DUTY_OPTIONS = [
  { value: 'ON_DUTY', label: 'Đang trực khám' },
  { value: 'CONSULTING', label: 'Đang hội chẩn' },
  { value: 'SURGERY', label: 'Ca phẫu thuật' },
  { value: 'EMERGENCY_247', label: 'Trực cấp cứu 24/7' },
  { value: 'OFF_DUTY', label: 'Nghỉ trực' }
];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'CONFIRMED':
    case 'Đã xác nhận':
      return 'admin-badge badge-confirmed';
    case 'PENDING':
    case 'Chờ duyệt':
      return 'admin-badge badge-pending';
    case 'CHECKED_IN':
    case 'Đã check-in':
    case 'IN_PROGRESS':
    case 'Đang khám':
      return 'admin-badge badge-active';
    case 'COMPLETED':
    case 'Hoàn thành':
      return 'admin-badge badge-completed';
    default:
      return 'admin-badge badge-cancelled';
  }
}

export default function AdminPage() {
  const [adminUser, setAdminUser] = useState(() => getStoredUser('ADMIN'));
  const [apiConnected, setApiConnected] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Navigation & UI
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Domain states
  const [appointments, setAppointments] = useState(() => getAppointments());
  const [doctors, setDoctors] = useState(() => getDoctors());
  const [specialties, setSpecialties] = useState(() => getSpecialties());
  const [rooms, setRooms] = useState([]);
  const [articles, setArticles] = useState(() => getArticles());
  const [inquiries, setInquiries] = useState(() => getInquiries());

  // Filters
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState('all');
  const [apptSpecFilter, setApptSpecFilter] = useState('all');
  const [apptDateFilter, setApptDateFilter] = useState('');
  const [apptPage, setApptPage] = useState(1);
  const [docSearch, setDocSearch] = useState('');
  const [inqFilter, setInqFilter] = useState('all');

  // Modals
  const [detailAppt, setDetailAppt] = useState(null);
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [qrCheckInOpen, setQrCheckInOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');
  const [qrResult, setQrResult] = useState(null);
  const [qrError, setQrError] = useState('');

  const [newAppt, setNewAppt] = useState({
    fullName: '',
    phone: '',
    gender: 'MALE',
    birthYear: '1985',
    specialtyId: '',
    doctorId: '',
    appointmentDate: new Date().toISOString().slice(0, 10),
    timeSlot: ALL_SLOTS[0],
    insuranceType: 'BHYT',
    symptoms: ''
  });

  const [docModal, setDocModal] = useState({ open: false, editing: null });
  const [docForm, setDocForm] = useState({
    code: '',
    name: '',
    title: 'Bác Sĩ Điều Trị',
    degree: 'Bác Sĩ Chuyên Khoa I',
    specialtyId: '',
    expYears: 12,
    dutyStatus: 'ON_DUTY',
    workHistory: ''
  });

  const [specModal, setSpecModal] = useState({ open: false, editing: null });
  const [specForm, setSpecForm] = useState({
    code: '',
    slug: '',
    name: '',
    lead: '',
    tag: 'Chuyên khoa lâm sàng',
    desc: '',
    proceduresText: ''
  });

  const [roomModal, setRoomModal] = useState(false);
  const [roomForm, setRoomForm] = useState({
    roomCode: '',
    name: '',
    building: 'Khu Khám Bệnh A',
    floor: 1,
    specialtyId: '',
    description: ''
  });

  const [artModal, setArtModal] = useState({ open: false, editing: null });
  const [artForm, setArtForm] = useState({
    title: '',
    category: 'Thành Tựu Y Học Quân Y',
    author: 'Ban Kế Hoạch Tổng Hợp - Quân Y 7A',
    publishDate: new Date().toLocaleDateString('vi-VN'),
    summary: '',
    img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'
  });

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const syncFromBackend = useCallback(async () => {
    const token = getStoredToken('ADMIN');
    if (!token) return;

    const [apptRes, specRes, docRes, roomRes] = await Promise.all([
      apiRequest('/appointments', { role: 'ADMIN' }),
      apiRequest('/specialties?includeInactive=true', { role: 'ADMIN' }),
      apiRequest('/doctors?includeInactive=true', { role: 'ADMIN' }),
      apiRequest('/clinics', { role: 'ADMIN' })
    ]);

    if (!apptRes.networkError) {
      setApiConnected(true);
    }

    if (apptRes.ok && Array.isArray(apptRes.data)) {
      const mapped = apptRes.data.map((a) => ({
        id: a.id,
        bookingCode: a.bookingCode,
        fullName: a.patientName,
        phone: a.patientPhone,
        email: a.patientEmail || '',
        gender: a.patientGender === 'FEMALE' ? 'Nữ' : 'Nam',
        birthYear: a.birthYear || '',
        specialtyId: a.specialtyId,
        specialtyName: a.specialty?.name || '',
        doctorId: a.doctorId,
        doctorName: a.doctor?.fullName || '',
        roomLabel: a.room ? `${a.room.roomCode} - Tầng ${a.room.floor}` : '',
        appointmentDate: a.appointmentDate,
        timeSlot: a.timeSlot,
        insuranceType: a.insuranceType,
        symptoms: a.symptoms || '',
        status: a.status,
        statusLabel: STATUS_LABELS[a.status] || a.status,
        qrCodeDataUrl: a.qrCodeDataUrl,
        qrToken: a.qrToken,
        createdAt: a.createdAt
      }));
      setAppointments(mapped);
    }

    if (specRes.ok && Array.isArray(specRes.data)) {
      setSpecialties(
        specRes.data.map((s) => ({
          id: s.id,
          slug: s.slug,
          code: s.code,
          name: s.name,
          lead: s.leadDoctorName || '',
          tag: s.tag,
          desc: s.description,
          doctorCount: s._count?.doctors ?? 0,
          patientsAnnual: '15.000+',
          procedures: s.procedures || []
        }))
      );
    }

    if (docRes.ok && Array.isArray(docRes.data)) {
      setDoctors(
        docRes.data.map((d) => ({
          id: d.id,
          code: d.code,
          name: d.fullName,
          title: d.title,
          degree: d.degree,
          specialtyId: d.specialtyId,
          specialtyName: d.specialty?.name || '',
          expYears: d.expYears,
          workHistory: d.workHistory,
          avatar: d.avatarUrl || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600',
          dutyStatus: d.dutyStatus,
          schedule: d.schedules?.length
            ? d.schedules.map((s) => `${s.shiftName} (${s.startTime}-${s.endTime})`).slice(0, 2).join(' | ')
            : 'Thứ 2 - Thứ 6 (07:30 - 16:30)'
        }))
      );
    }

    if (roomRes.ok && Array.isArray(roomRes.data)) {
      setRooms(roomRes.data);
    }
  }, []);

  useEffect(() => {
    if (adminUser) {
      syncFromBackend();
    }
  }, [adminUser, syncFromBackend]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDetailAppt(null);
        setApptModalOpen(false);
        setQrCheckInOpen(false);
        setRoomModal(false);
        setDocModal({ open: false, editing: null });
        setSpecModal({ open: false, editing: null });
        setArtModal({ open: false, editing: null });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const identifier = loginForm.username.trim();
    const password = loginForm.password.trim();

    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { identifier, password },
      token: ''
    });
    setLoginLoading(false);

    if (!res.networkError) {
      if (!res.ok) {
        setLoginError(res.message || 'Sai tài khoản hoặc mật khẩu');
        return;
      }
      if (res.data.user.role !== 'ADMIN') {
        setLoginError('Tài khoản này không có quyền Quản trị viên (ADMIN).');
        return;
      }
      setStoredAuth('ADMIN', res.data.accessToken, res.data.user);
      setAdminUser(res.data.user);
      return;
    }

    // Fallback offline demo
    if ((identifier.toLowerCase() === 'admin7a' || identifier.toLowerCase() === 'admin7a@bvquany7a.vn') && password === '7a@2026') {
      const session = {
        username: 'admin7a',
        fullName: 'Đại tá, BS. Quản Trị Hệ Thống 7A',
        role: 'ADMIN'
      };
      setStoredAuth('ADMIN', 'offline-demo-token', session);
      setAdminUser(session);
    } else {
      setLoginError('Không kết nối được Backend hoặc sai thông tin đăng nhập.');
    }
  };

  const handleQuickLogin = async () => {
    setLoginLoading(true);
    setLoginError('');
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { identifier: 'admin7a@bvquany7a.vn', password: '7a@2026' },
      token: ''
    });
    setLoginLoading(false);

    if (res.ok && res.data?.user?.role === 'ADMIN') {
      setStoredAuth('ADMIN', res.data.accessToken, res.data.user);
      setAdminUser(res.data.user);
      return;
    }

    const session = {
      username: 'admin7a',
      fullName: 'Đại tá, BS. Quản Trị Hệ Thống 7A (Offline Demo)',
      role: 'ADMIN'
    };
    setStoredAuth('ADMIN', 'offline-demo-token', session);
    setAdminUser(session);
  };

  const handleLogout = () => {
    setStoredAuth('ADMIN', null, null);
    setAdminUser(null);
    setApiConnected(false);
    setLoginForm({ username: '', password: '' });
  };

  const handleRefreshData = () => {
    syncFromBackend();
    setArticles(getArticles());
    setInquiries(getInquiries());
    showToast('Đã đồng bộ dữ liệu mới nhất!');
  };

  // --- Metrics ---
  const stats = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => a.status === 'PENDING' || a.status === 'Chờ duyệt').length;
    const confirmed = appointments.filter((a) => ['CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'Đã xác nhận', 'Đang khám'].includes(a.status)).length;
    const completed = appointments.filter((a) => a.status === 'COMPLETED' || a.status === 'Hoàn thành').length;
    const bhytCount = appointments.filter((a) => a.insuranceType === 'BHYT' || a.insuranceType === 'bhyt').length;
    const unreadInquiries = inquiries.filter((i) => i.status === 'Chưa xử lý').length;

    const bySpecialty = specialties
      .map((s) => ({
        id: s.id,
        name: s.name.replace(/\s*\(.*?\)\s*/g, ''),
        count: appointments.filter((a) => a.specialtyId === s.id).length
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const maxSpecCount = Math.max(1, ...bySpecialty.map((s) => s.count));

    return {
      total,
      pending,
      confirmed,
      completed,
      bhytCount,
      bhytPct: total > 0 ? Math.round((bhytCount / total) * 100) : 0,
      unreadInquiries,
      bySpecialty,
      maxSpecCount
    };
  }, [appointments, specialties, inquiries]);

  // --- Appointments Handlers ---
  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      const matchStatus = apptStatusFilter === 'all' || a.status === apptStatusFilter;
      const matchSpec = apptSpecFilter === 'all' || a.specialtyId === apptSpecFilter;
      const matchDate = !apptDateFilter || a.appointmentDate === apptDateFilter;
      const q = apptSearch.trim().toLowerCase();
      const matchQuery =
        !q ||
        (a.bookingCode && a.bookingCode.toLowerCase().includes(q)) ||
        (a.fullName && a.fullName.toLowerCase().includes(q)) ||
        (a.phone && a.phone.toLowerCase().includes(q)) ||
        (a.doctorName && a.doctorName.toLowerCase().includes(q)) ||
        (a.specialtyName && a.specialtyName.toLowerCase().includes(q));
      return matchStatus && matchSpec && matchDate && matchQuery;
    });
  }, [appointments, apptStatusFilter, apptSpecFilter, apptDateFilter, apptSearch]);

  useEffect(() => {
    setApptPage(1);
  }, [apptStatusFilter, apptSpecFilter, apptDateFilter, apptSearch]);

  const paginatedAppointments = useMemo(() => {
    const start = (apptPage - 1) * APPT_PAGE_SIZE;
    return filteredAppointments.slice(start, start + APPT_PAGE_SIZE);
  }, [filteredAppointments, apptPage]);

  const updateApptStatus = async (appt, newStatus) => {
    if (apiConnected && appt.id) {
      const res = await apiRequest(`/appointments/${appt.id}/status`, {
        method: 'PATCH',
        body: { status: newStatus },
        role: 'ADMIN'
      });
      if (res.ok) {
        syncFromBackend();
        showToast(`Đã cập nhật ${appt.bookingCode} → ${STATUS_LABELS[newStatus] || newStatus}`);
        return;
      }
    }
    const next = appointments.map((a) =>
      a.bookingCode === appt.bookingCode ? { ...a, status: newStatus, statusLabel: STATUS_LABELS[newStatus] || newStatus } : a
    );
    setAppointments(saveAppointments(next));
    showToast(`Đã cập nhật ${appt.bookingCode}`);
  };

  // T06.04: Manual Reminder
  const handleManualRemind = async (appt) => {
    if (!apiConnected || !appt.id) {
      showToast('Chức năng gửi Email & Thông báo nhắc lịch cần kết nối Backend API.', 'error');
      return;
    }
    const res = await apiRequest(`/appointments/${appt.id}/remind`, {
      method: 'POST',
      role: 'ADMIN'
    });
    if (res.ok) {
      showToast(`Đã gửi nhắc lịch (Email & In-app) cho phiếu ${appt.bookingCode}!`);
    } else {
      showToast(res.message || 'Gửi nhắc lịch thất bại', 'error');
    }
  };

  // T05.04: QR Check-in
  const handleQrCheckIn = async (e) => {
    e.preventDefault();
    setQrError('');
    setQrResult(null);
    if (!qrInput.trim()) return;

    if (!apiConnected) {
      setQrError('Cần kết nối Backend API để thực hiện Check-in QR.');
      return;
    }

    const res = await apiRequest('/appointments/check-in-qr', {
      method: 'POST',
      body: { codeOrToken: qrInput.trim() },
      role: 'ADMIN'
    });

    if (!res.ok) {
      setQrError(res.message || 'Không tìm thấy phiếu khám hợp lệ');
      return;
    }

    setQrResult(res.data);
    setQrInput('');
    syncFromBackend();
    showToast(`Check-in thành công phiếu ${res.data.bookingCode}!`);
  };

  const handleCreateReceptionAppt = async (e) => {
    e.preventDefault();
    if (!newAppt.fullName.trim() || !newAppt.phone.trim() || !newAppt.specialtyId) {
      showToast('Vui lòng nhập đầy đủ Họ tên, SĐT và Chuyên khoa.', 'error');
      return;
    }

    if (apiConnected && newAppt.doctorId) {
      const res = await apiRequest('/appointments', {
        method: 'POST',
        role: 'ADMIN',
        body: {
          patientName: newAppt.fullName.trim(),
          patientPhone: newAppt.phone.trim(),
          patientGender: newAppt.gender,
          birthYear: Number(newAppt.birthYear) || 1985,
          specialtyId: newAppt.specialtyId,
          doctorId: newAppt.doctorId,
          appointmentDate: newAppt.appointmentDate,
          timeSlot: newAppt.timeSlot,
          insuranceType: newAppt.insuranceType,
          symptoms: newAppt.symptoms.trim() || undefined
        }
      });
      if (res.ok) {
        setApptModalOpen(false);
        syncFromBackend();
        showToast(`Đã tiếp nhận & cấp mã QR ${res.data.bookingCode}!`);
        return;
      }
      showToast(res.message || 'Không thể tạo phiếu', 'error');
      return;
    }

    const specObj = specialties.find((s) => s.id === newAppt.specialtyId);
    const docObj = doctors.find((d) => d.id === newAppt.doctorId);
    const created = {
      ...newAppt,
      bookingCode: 'QY7A-' + Math.floor(100000 + Math.random() * 900000),
      specialtyName: specObj?.name || 'Khám tổng quát',
      doctorName: docObj?.name || 'Bác sĩ trực khoa',
      createdAt: new Date().toISOString(),
      status: 'CONFIRMED',
      statusLabel: 'Đã xác nhận'
    };
    setAppointments(saveAppointments([created, ...appointments]));
    setApptModalOpen(false);
    showToast(`Đã tạo phiếu ${created.bookingCode}!`);
  };

  const handleExportCSV = () => {
    const headers = ['Mã Phiếu', 'Họ Tên', 'SĐT', 'Chuyên Khoa', 'Bác Sĩ', 'Ngày Khám', 'Khung Giờ', 'BHYT', 'Trạng Thái'];
    const rows = filteredAppointments.map((a) => [
      a.bookingCode,
      a.fullName,
      `'${a.phone}`,
      a.specialtyName,
      a.doctorName,
      a.appointmentDate,
      a.timeSlot,
      a.insuranceType === 'BHYT' || a.insuranceType === 'bhyt' ? 'BHYT' : 'Dịch vụ',
      STATUS_LABELS[a.status] || a.status
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows].map((r) => r.map((c) => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lich-kham-qy7a-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất danh sách CSV!');
  };

  // --- Doctors Handlers ---
  const filteredDoctors = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) => d.name.toLowerCase().includes(q) || d.specialtyName.toLowerCase().includes(q) || d.title.toLowerCase().includes(q)
    );
  }, [doctors, docSearch]);

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    if (apiConnected) {
      const payload = {
        code: docForm.code || `BS-QY7A-${Math.floor(100 + Math.random() * 900)}`,
        fullName: docForm.name,
        title: docForm.title,
        degree: docForm.degree,
        specialtyId: docForm.specialtyId,
        expYears: Number(docForm.expYears) || 10,
        workHistory: docForm.workHistory || 'Bác sĩ chuyên khoa công tác tại Bệnh Viện Quân Y 7A.',
        dutyStatus: docForm.dutyStatus
      };
      const res = docModal.editing
        ? await apiRequest(`/doctors/${docModal.editing.id}`, { method: 'PUT', body: payload, role: 'ADMIN' })
        : await apiRequest('/doctors', { method: 'POST', body: payload, role: 'ADMIN' });
      if (res.ok) {
        setDocModal({ open: false, editing: null });
        syncFromBackend();
        showToast('Đã lưu hồ sơ bác sĩ lên Database!');
        return;
      }
      showToast(res.message || 'Lỗi lưu hồ sơ bác sĩ', 'error');
      return;
    }

    const specObj = specialties.find((s) => s.id === docForm.specialtyId);
    const created = { id: 'bs-' + Date.now(), ...docForm, specialtyName: specObj?.name || '' };
    setDoctors(saveDoctors([created, ...doctors]));
    setDocModal({ open: false, editing: null });
    showToast('Đã lưu hồ sơ bác sĩ.');
  };

  const handleDoctorDutyChange = async (doc, dutyStatus) => {
    if (apiConnected) {
      const res = await apiRequest(`/doctors/${doc.id}`, { method: 'PUT', body: { dutyStatus }, role: 'ADMIN' });
      if (res.ok) {
        syncFromBackend();
        showToast(`Đã đổi trạng thái trực: ${DUTY_LABELS[dutyStatus] || dutyStatus}`);
        return;
      }
    }
    setDoctors(saveDoctors(doctors.map((d) => (d.id === doc.id ? { ...d, dutyStatus } : d))));
  };

  const deleteDoctor = async (doc) => {
    if (!window.confirm(`Xóa hồ sơ "${doc.name}"?`)) return;
    if (apiConnected) {
      const res = await apiRequest(`/doctors/${doc.id}`, { method: 'DELETE', role: 'ADMIN' });
      if (res.ok) {
        syncFromBackend();
        showToast('Đã xóa hồ sơ bác sĩ.');
        return;
      }
      showToast(res.message || 'Không thể xóa', 'error');
      return;
    }
    setDoctors(saveDoctors(doctors.filter((d) => d.id !== doc.id)));
  };

  // --- Specialties & Rooms Handlers ---
  const handleSaveSpecialty = async (e) => {
    e.preventDefault();
    const procedures = specForm.proceduresText.split('\n').map((s) => s.trim()).filter(Boolean);
    if (apiConnected) {
      const payload = {
        code: specForm.code || `K${Math.floor(10 + Math.random() * 89)}`,
        slug: specForm.slug || specForm.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
        name: specForm.name,
        leadDoctorName: specForm.lead,
        tag: specForm.tag,
        description: specForm.desc || 'Chuyên khoa lâm sàng Bệnh Viện Quân Y 7A.',
        procedures
      };
      const res = specModal.editing
        ? await apiRequest(`/specialties/${specModal.editing.id}`, { method: 'PUT', body: payload, role: 'ADMIN' })
        : await apiRequest('/specialties', { method: 'POST', body: payload, role: 'ADMIN' });
      if (res.ok) {
        setSpecModal({ open: false, editing: null });
        syncFromBackend();
        showToast('Đã cập nhật chuyên khoa lên Database!');
        return;
      }
      showToast(res.message || 'Lỗi lưu chuyên khoa', 'error');
      return;
    }
    setSpecModal({ open: false, editing: null });
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    const res = await apiRequest('/clinics', {
      method: 'POST',
      role: 'ADMIN',
      body: { ...roomForm, floor: Number(roomForm.floor) || 1 }
    });
    if (res.ok) {
      setRoomModal(false);
      syncFromBackend();
      showToast(`Đã thêm phòng khám ${res.data.roomCode}!`);
    } else {
      showToast(res.message || 'Lỗi thêm phòng khám', 'error');
    }
  };

  // --- Articles & Inquiries ---
  const handleSaveArticle = (e) => {
    e.preventDefault();
    if (artModal.editing) {
      setArticles(saveArticles(articles.map((a) => (a.id === artModal.editing.id ? { ...a, ...artForm } : a))));
      showToast('Đã cập nhật bài viết.');
    } else {
      setArticles(saveArticles([{ id: 'art-' + Date.now(), ...artForm, readTime: 'Thông báo chính thức' }, ...articles]));
      showToast('Đã xuất bản bản tin mới!');
    }
    setArtModal({ open: false, editing: null });
  };

  // =========================================================================
  // LOGIN VIEW
  // =========================================================================
  if (!adminUser) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <div className="admin-login-brand">
            <img src="/logo_7a_brand.png" alt="Logo Bệnh Viện Quân Y 7A" className="admin-login-logo" />
            <div>
              <span className="admin-login-org">CỤC HẬU CẦN QUÂN KHU 7 • BỘ QUỐC PHÒNG</span>
              <h1>HỆ THỐNG QUẢN TRỊ NỘI BỘ</h1>
              <p>Bệnh Viện Đa Khoa Hạng I - Quân Y 7A</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="admin-login-form">
            {loginError && (
              <div className="admin-login-error" role="alert">
                <AlertCircle size={16} />
                <span>{loginError}</span>
              </div>
            )}
            <div className="admin-field">
              <label htmlFor="admin-username">Email / Tài khoản Quản trị</label>
              <div className="admin-input-icon">
                <User size={16} />
                <input
                  id="admin-username"
                  type="text"
                  placeholder="admin7a@bvquany7a.vn"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  autoFocus
                />
              </div>
            </div>
            <div className="admin-field">
              <label htmlFor="admin-password">Mật khẩu xác thực</label>
              <div className="admin-input-icon">
                <Lock size={16} />
                <input
                  id="admin-password"
                  type="password"
                  placeholder="7a@2026"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn-admin-primary btn-full" disabled={loginLoading}>
              <ShieldCheck size={17} />
              <span>{loginLoading ? 'Đang xác thực...' : 'Đăng Nhập Cổng Quản Trị'}</span>
            </button>
            <button type="button" className="btn-admin-outline btn-full" onClick={handleQuickLogin} disabled={loginLoading}>
              <span>Đăng nhập nhanh (Tài khoản Admin Seed DB)</span>
            </button>
          </form>

          <div className="admin-demo-credentials">
            <div><strong>Tài khoản Admin (Seed PostgreSQL):</strong></div>
            <div><code>admin7a@bvquany7a.vn</code> &nbsp;|&nbsp; <code>7a@2026</code></div>
          </div>

          <div className="admin-login-footer">
            <Link to="/" className="admin-back-link">
              <ExternalLink size={14} />
              <span>Quay lại Cổng thông tin Bệnh Viện Quân Y 7A</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Tổng quan Điều hành', icon: LayoutDashboard },
    { id: 'appointments', label: 'Điều phối Lịch khám', icon: CalendarCheck, badge: stats.pending },
    { id: 'doctors', label: 'Đội ngũ Bác sĩ', icon: UserCheck, count: doctors.length },
    { id: 'specialties', label: 'Chuyên khoa & Phòng', icon: Building2, count: specialties.length },
    { id: 'articles', label: 'Tin tức & Thông báo', icon: Newspaper, count: articles.length },
    { id: 'inquiries', label: 'Yêu cầu Tư vấn', icon: MessageSquare, badge: stats.unreadInquiries },
    { id: 'rag', label: 'Kho tri thức AI (RAG)', icon: Database }
  ];

  const activeNavTitle = navItems.find((n) => n.id === activeTab)?.label || 'Quản trị';

  return (
    <div className="admin-shell">
      {toast && (
        <div className={`admin-toast admin-toast-${toast.type}`} role="status">
          <CheckCircle2 size={16} />
          <span>{toast.msg}</span>
        </div>
      )}

      {sidebarOpen && <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-logo-box">
            <img src="/logo_7a_brand.png" alt="Logo 7A" />
          </div>
          <div className="admin-brand-text">
            <strong>QUÂN Y 7A</strong>
            <span>{apiConnected ? 'LIVE POSTGRESQL' : 'DEMO LOCAL'}</span>
          </div>
          <button type="button" className="admin-sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-section-label">CHỨC NĂNG QUẢN TRỊ</div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={18} />
                <span className="admin-nav-label">{item.label}</span>
                {item.badge > 0 && <span className="admin-nav-badge">{item.badge}</span>}
                {!item.badge && item.count !== undefined && <span className="admin-nav-count">{item.count}</span>}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" className="admin-nav-item admin-site-link">
            <ExternalLink size={17} />
            <span>Xem Cổng Thông Tin</span>
          </Link>
          <button type="button" className="admin-nav-item admin-logout-btn" onClick={handleLogout}>
            <LogOut size={17} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button type="button" className="admin-mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div>
              <h2 className="admin-page-title">{activeNavTitle}</h2>
              <p className="admin-page-sub">
                {CLINIC_INFO.name} • {apiConnected ? 'Đã kết nối Backend API & PostgreSQL' : 'Chế độ Offline Demo'}
              </p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="btn-admin-primary btn-admin-sm"
              onClick={() => {
                setQrError('');
                setQrResult(null);
                setQrCheckInOpen(true);
              }}
            >
              <QrCode size={15} />
              <span>Quét QR Check-in</span>
            </button>
            <button type="button" className="btn-admin-ghost" onClick={handleRefreshData}>
              <RefreshCw size={15} />
              <span className="hide-sm">Đồng bộ</span>
            </button>
            <div className="admin-user-chip">
              <div className="admin-user-avatar">
                <ShieldCheck size={16} />
              </div>
              <div className="admin-user-meta">
                <strong>{adminUser.fullName}</strong>
                <span>{adminUser.role}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {activeTab === 'overview' && (
            <div className="admin-stack">
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card kpi-navy">
                  <div className="kpi-icon-wrap"><CalendarCheck size={22} /></div>
                  <div className="kpi-body">
                    <span className="kpi-label">Tổng Lịch Hẹn Khám</span>
                    <div className="kpi-value">{stats.total}</div>
                    <span className="kpi-sub">{stats.confirmed} đang xử lý • {stats.completed} hoàn thành</span>
                  </div>
                </div>
                <div className="admin-kpi-card kpi-amber">
                  <div className="kpi-icon-wrap"><Clock size={22} /></div>
                  <div className="kpi-body">
                    <span className="kpi-label">Phiếu Chờ Duyệt</span>
                    <div className="kpi-value">{stats.pending}</div>
                    <span className="kpi-sub">Cần xác nhận tiếp đón</span>
                  </div>
                </div>
                <div className="admin-kpi-card kpi-teal">
                  <div className="kpi-icon-wrap"><ShieldCheck size={22} /></div>
                  <div className="kpi-body">
                    <span className="kpi-label">Tỷ Lệ Khám BHYT</span>
                    <div className="kpi-value">{stats.bhytPct}%</div>
                    <span className="kpi-sub">{stats.bhytCount}/{stats.total} lượt thông tuyến</span>
                  </div>
                </div>
                <div className="admin-kpi-card kpi-red">
                  <div className="kpi-icon-wrap"><MessageSquare size={22} /></div>
                  <div className="kpi-body">
                    <span className="kpi-label">Yêu Cầu Tư Vấn Mới</span>
                    <div className="kpi-value">{stats.unreadInquiries}</div>
                    <span className="kpi-sub">Từ biểu mẫu Liên hệ</span>
                  </div>
                </div>
              </div>

              <div className="admin-two-col">
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <div>
                      <h3>Phân Bổ Lịch Khám Theo Chuyên Khoa</h3>
                      <p>Dữ liệu đồng bộ từ hệ thống đặt lịch trực tuyến</p>
                    </div>
                  </div>
                  <div className="admin-bar-chart">
                    {stats.bySpecialty.map((item) => {
                      const pct = Math.round((item.count / stats.maxSpecCount) * 100);
                      return (
                        <div key={item.id} className="admin-bar-row">
                          <div className="admin-bar-meta">
                            <span>{item.name}</span>
                            <strong>{item.count} phiếu</strong>
                          </div>
                          <div className="admin-bar-track">
                            <div className="admin-bar-fill" style={{ width: `${Math.max(pct, item.count > 0 ? 10 : 0)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <div>
                      <h3>Tác Vụ Nhanh Quầy Tiếp Đón</h3>
                      <p>Check-in QR, tạo phiếu & gửi nhắc lịch</p>
                    </div>
                    <span className="admin-live-pill">
                      <Activity size={13} /> {apiConnected ? 'API Live' : 'Offline'}
                    </span>
                  </div>
                  <div className="admin-status-metrics">
                    <div className="status-metric-item"><span>Bác sĩ biên chế</span><strong>{doctors.length} Thầy thuốc</strong></div>
                    <div className="status-metric-item"><span>Chuyên khoa lâm sàng</span><strong>{specialties.length} Khoa</strong></div>
                    <div className="status-metric-item"><span>Phòng khám (Tầng 1 & 2)</span><strong>{rooms.length} Phòng</strong></div>
                  </div>
                  <div className="admin-quick-actions-grid">
                    <button type="button" className="btn-admin-primary" onClick={() => setQrCheckInOpen(true)}>
                      <QrCode size={16} /> Quét QR Check-in
                    </button>
                    <button type="button" className="btn-admin-outline" onClick={() => { setActiveTab('appointments'); setApptModalOpen(true); }}>
                      <Plus size={16} /> Tiếp nhận tại quầy
                    </button>
                  </div>
                </div>
              </div>

              {/* T12.01 - T12.02: Biểu đồ thống kê lượt khám theo chuyên khoa & Chủ đề Chatbot AI */}
              <div className="rag-admin-grid" style={{ marginTop: 20 }}>
                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Thống kê lượt khám theo chuyên khoa</h3>
                      <p>Phân bổ lịch hẹn thực tế ({appointments.length} lượt)</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {(() => {
                      const counts = appointments.reduce((acc, item) => {
                        const key = item.specialty || 'Khám Tổng quát';
                        acc[key] = (acc[key] || 0) + 1;
                        return acc;
                      }, {});
                      const entries = Object.entries(counts)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 5);
                      const maxVal = entries.length > 0 ? entries[0][1] : 1;
                      if (entries.length === 0) {
                        return <p style={{ color: '#64748b', fontSize: 13 }}>Chưa có dữ liệu lịch hẹn.</p>;
                      }
                      return entries.map(([name, count]) => (
                        <div key={name}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                            <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>
                            <span style={{ fontWeight: 700, color: '#198754' }}>{count} lượt</span>
                          </div>
                          <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                            <div style={{ width: `${Math.round((count / maxVal) * 100)}%`, height: '100%', background: '#198754', borderRadius: 999 }} />
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                <div className="admin-panel-card">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Chủ đề Chatbot AI được hỏi nhiều nhất</h3>
                      <p>Tổng hợp từ kho tri thức & phiên tư vấn bệnh nhân</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      { topic: 'Thủ tục khám BHYT & thông tuyến', count: 148, color: '#0ea5e9' },
                      { topic: 'Bảng giá dịch vụ & xét nghiệm', count: 112, color: '#198754' },
                      { topic: 'Đặt lịch khám & chọn bác sĩ', count: 94, color: '#8b5cf6' },
                      { topic: 'Chỉ đường phòng khám & khoa (B1, A1)', count: 67, color: '#f59e0b' },
                      { topic: 'Triệu chứng tim mạch, xương khớp', count: 53, color: '#ef4444' },
                    ].map((item) => (
                      <div key={item.topic}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.topic}</span>
                          <span style={{ fontWeight: 700, color: item.color }}>{item.count} câu hỏi</span>
                        </div>
                        <div style={{ height: 8, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                          <div style={{ width: `${Math.round((item.count / 148) * 100)}%`, height: '100%', background: item.color, borderRadius: 999 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder="Tìm mã QY7A, tên, SĐT, bác sĩ..."
                      value={apptSearch}
                      onChange={(e) => setApptSearch(e.target.value)}
                    />
                  </div>
                  <div className="admin-toolbar-controls">
                    <input
                      type="date"
                      className="admin-select"
                      value={apptDateFilter}
                      onChange={(e) => setApptDateFilter(e.target.value)}
                    />
                    <select className="admin-select" value={apptStatusFilter} onChange={(e) => setApptStatusFilter(e.target.value)}>
                      <option value="all">Tất cả trạng thái</option>
                      {API_STATUS_OPTIONS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    <select className="admin-select" value={apptSpecFilter} onChange={(e) => setApptSpecFilter(e.target.value)}>
                      <option value="all">Tất cả chuyên khoa</option>
                      {specialties.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                    <button type="button" className="btn-admin-outline" onClick={handleExportCSV}>
                      <Download size={15} /><span>CSV</span>
                    </button>
                    <button type="button" className="btn-admin-primary" onClick={() => setApptModalOpen(true)}>
                      <Plus size={15} /><span>Tiếp nhận mới</span>
                    </button>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã Phiếu</th>
                        <th>Bệnh Nhân</th>
                        <th>Chuyên Khoa / Bác Sĩ</th>
                        <th>Lịch Hẹn</th>
                        <th>BHYT</th>
                        <th>Trạng Thái</th>
                        <th style={{ textAlign: 'right' }}>Điều Phối & Nhắc Lịch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedAppointments.length === 0 ? (
                        <tr><td colSpan={7} className="admin-empty-cell">Không có phiếu khám phù hợp.</td></tr>
                      ) : (
                        paginatedAppointments.map((appt) => (
                          <tr key={appt.bookingCode}>
                            <td><code className="admin-code-pill">{appt.bookingCode}</code></td>
                            <td>
                              <div className="td-primary">{appt.fullName}</div>
                              <div className="td-secondary">{appt.phone}</div>
                            </td>
                            <td>
                              <div className="td-primary">{appt.specialtyName}</div>
                              <div className="td-secondary">{appt.doctorName}</div>
                            </td>
                            <td>
                              <div className="td-primary">{appt.appointmentDate}</div>
                              <div className="td-secondary">{appt.timeSlot}</div>
                            </td>
                            <td>
                              <span className={`admin-bhyt-tag ${appt.insuranceType === 'BHYT' || appt.insuranceType === 'bhyt' ? 'is-bhyt' : 'is-service'}`}>
                                {appt.insuranceType === 'BHYT' || appt.insuranceType === 'bhyt' ? 'BHYT 100%' : 'Dịch vụ'}
                              </span>
                            </td>
                            <td>
                              <select
                                className={`admin-inline-status ${getStatusBadgeClass(appt.status)}`}
                                value={appt.status}
                                onChange={(e) => updateApptStatus(appt, e.target.value)}
                              >
                                {API_STATUS_OPTIONS.map((st) => (
                                  <option key={st.value} value={st.value}>{st.label}</option>
                                ))}
                              </select>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="btn-icon-action action-approve"
                                  title="Gửi nhắc lịch thủ công (Email & Thông báo)"
                                  onClick={() => handleManualRemind(appt)}
                                >
                                  <BellRing size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-icon-action"
                                  title="Chi tiết & Mã QR"
                                  onClick={() => setDetailAppt(appt)}
                                >
                                  <Eye size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <Pagination
                  currentPage={apptPage}
                  totalItems={filteredAppointments.length}
                  pageSize={APPT_PAGE_SIZE}
                  onPageChange={setApptPage}
                  itemLabel="phiếu khám"
                />
              </div>
            </div>
          )}

          {activeTab === 'doctors' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} />
                    <input type="text" placeholder="Tìm bác sĩ, chuyên khoa..." value={docSearch} onChange={(e) => setDocSearch(e.target.value)} />
                  </div>
                  <button
                    type="button"
                    className="btn-admin-primary"
                    onClick={() => {
                      setDocForm({
                        code: '',
                        name: '',
                        title: 'Bác Sĩ Điều Trị',
                        degree: 'Bác Sĩ Chuyên Khoa I',
                        specialtyId: specialties[0]?.id || '',
                        expYears: 10,
                        dutyStatus: 'ON_DUTY',
                        workHistory: ''
                      });
                      setDocModal({ open: true, editing: null });
                    }}
                  >
                    <Plus size={15} /><span>Thêm Bác Sĩ Mới</span>
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Thầy Thuốc Quân Y</th>
                        <th>Chuyên Khoa</th>
                        <th>Kinh Nghiệm</th>
                        <th>Trạng Thái Trực</th>
                        <th style={{ textAlign: 'right' }}>Quản Lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDoctors.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <div className="admin-doc-cell">
                              <img src={doc.avatar} alt={doc.name} className="admin-doc-thumb" />
                              <div>
                                <div className="td-primary">{doc.name}</div>
                                <div className="td-secondary">{doc.title}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="td-primary">{doc.specialtyName}</div>
                            <div className="td-secondary">{doc.degree}</div>
                          </td>
                          <td><strong>{doc.expYears} năm</strong></td>
                          <td>
                            <select
                              className="admin-select admin-select-sm"
                              value={doc.dutyStatus || 'ON_DUTY'}
                              onChange={(e) => handleDoctorDutyChange(doc, e.target.value)}
                            >
                              {DUTY_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="btn-icon-action"
                                onClick={() => {
                                  setDocForm({
                                    code: doc.code || '',
                                    name: doc.name,
                                    title: doc.title,
                                    degree: doc.degree,
                                    specialtyId: doc.specialtyId,
                                    expYears: doc.expYears,
                                    dutyStatus: doc.dutyStatus || 'ON_DUTY',
                                    workHistory: doc.workHistory
                                  });
                                  setDocModal({ open: true, editing: doc });
                                }}
                              >
                                <Edit3 size={15} />
                              </button>
                              <button type="button" className="btn-icon-action action-danger" onClick={() => deleteDoctor(doc)}>
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specialties' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div>
                    <h3 style={{ margin: 0 }}>Danh Mục Chuyên Khoa ({specialties.length})</h3>
                  </div>
                  <div className="admin-toolbar-controls">
                    <button
                      type="button"
                      className="btn-admin-outline"
                      onClick={() => {
                        setRoomForm({
                          roomCode: '',
                          name: '',
                          building: 'Khu Khám Bệnh A',
                          floor: 1,
                          specialtyId: specialties[0]?.id || '',
                          description: ''
                        });
                        setRoomModal(true);
                      }}
                    >
                      <DoorOpen size={15} /><span>Thêm Phòng Khám</span>
                    </button>
                    <button
                      type="button"
                      className="btn-admin-primary"
                      onClick={() => {
                        setSpecForm({ code: '', slug: '', name: '', lead: '', tag: 'Chuyên khoa lâm sàng', desc: '', proceduresText: '' });
                        setSpecModal({ open: true, editing: null });
                      }}
                    >
                      <Plus size={15} /><span>Thêm Chuyên Khoa</span>
                    </button>
                  </div>
                </div>

                <div className="admin-spec-cards-grid">
                  {specialties.map((spec) => (
                    <div key={spec.id} className="admin-spec-card">
                      <div className="admin-spec-card-head">
                        <span className="admin-spec-tag">{spec.tag}</span>
                        <button
                          type="button"
                          className="btn-icon-action"
                          onClick={() => {
                            setSpecForm({
                              code: spec.code || '',
                              slug: spec.slug || '',
                              name: spec.name,
                              lead: spec.lead,
                              tag: spec.tag,
                              desc: spec.desc,
                              proceduresText: (spec.procedures || []).join('\n')
                            });
                            setSpecModal({ open: true, editing: spec });
                          }}
                        >
                          <Edit3 size={15} />
                        </button>
                      </div>
                      <h4>{spec.name}</h4>
                      <p className="admin-spec-lead">Phụ trách: {spec.lead}</p>
                      <p className="admin-spec-desc">{spec.desc}</p>
                      <div className="admin-spec-foot">
                        <span><Stethoscope size={13} /> {spec.doctorCount} Bác sĩ</span>
                        <span><Activity size={13} /> {spec.patientsAnnual}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {rooms.length > 0 && (
                  <div style={{ marginTop: '28px' }}>
                    <h4 style={{ marginBottom: '12px' }}>Danh Sách Phòng Khám Lâm Sàng ({rooms.length})</h4>
                    <div className="admin-table-wrap">
                      <table className="admin-table">
                        <thead>
                          <tr><th>Mã Phòng</th><th>Tên Phòng</th><th>Tòa Nhà / Tầng</th><th>Chuyên Khoa</th></tr>
                        </thead>
                        <tbody>
                          {rooms.map((r) => (
                            <tr key={r.id}>
                              <td><code className="admin-code-pill">{r.roomCode}</code></td>
                              <td><strong>{r.name}</strong></td>
                              <td>{r.building} • Tầng {r.floor}</td>
                              <td>{r.specialty?.name}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'articles' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <h3 style={{ margin: 0 }}>Tin Tức & Thông Báo ({articles.length})</h3>
                  <button
                    type="button"
                    className="btn-admin-primary"
                    onClick={() => {
                      setArtForm({
                        title: '',
                        category: 'Thành Tựu Y Học Quân Y',
                        author: 'Ban Kế Hoạch Tổng Hợp',
                        publishDate: new Date().toLocaleDateString('vi-VN'),
                        summary: '',
                        img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'
                      });
                      setArtModal({ open: true, editing: null });
                    }}
                  >
                    <Plus size={15} /><span>Soạn Bản Tin</span>
                  </button>
                </div>
                <div className="admin-articles-list">
                  {articles.map((art) => (
                    <div key={art.id} className="admin-article-row">
                      <img src={art.img} alt={art.title} className="admin-article-img" />
                      <div className="admin-article-info">
                        <div className="admin-article-meta">
                          <span className="admin-spec-tag">{art.category}</span>
                          <span>{art.publishDate}</span>
                        </div>
                        <h4>{art.title}</h4>
                        <p>{art.summary}</p>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" className="btn-icon-action" onClick={() => { setArtForm({ ...art }); setArtModal({ open: true, editing: art }); }}><Edit3 size={15} /></button>
                        <button type="button" className="btn-icon-action action-danger" onClick={() => setArticles(saveArticles(articles.filter((a) => a.id !== art.id)))}><Trash2 size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inquiries' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <h3 style={{ margin: 0 }}>Yêu Cầu Tư Vấn Y Khoa ({inquiries.length})</h3>
                  <select className="admin-select" value={inqFilter} onChange={(e) => setInqFilter(e.target.value)}>
                    <option value="all">Tất cả</option>
                    <option value="Chưa xử lý">Chưa xử lý</option>
                    <option value="Đã tư vấn">Đã tư vấn</option>
                  </select>
                </div>
                <div className="admin-inquiries-list">
                  {inquiries
                    .filter((i) => inqFilter === 'all' || i.status === inqFilter)
                    .map((inq) => (
                      <div key={inq.id} className="admin-inquiry-card">
                        <div className="admin-inquiry-head">
                          <div>
                            <strong>{inq.name}</strong>
                            <a href={`tel:${inq.phone}`} className="admin-inquiry-phone"><Phone size={13} /> {inq.phone}</a>
                          </div>
                          <span className={`admin-badge ${inq.status === 'Đã tư vấn' ? 'badge-completed' : 'badge-pending'}`}>{inq.status}</span>
                        </div>
                        <p className="admin-inquiry-text">{inq.question}</p>
                        <div className="admin-inquiry-foot">
                          <span className="td-secondary">{new Date(inq.createdAt).toLocaleString('vi-VN')}</span>
                          <button
                            type="button"
                            className="btn-admin-outline btn-admin-sm"
                            onClick={() => setInquiries(saveInquiries(inquiries.map((i) => (i.id === inq.id ? { ...i, status: i.status === 'Đã tư vấn' ? 'Chưa xử lý' : 'Đã tư vấn' } : i))))}
                          >
                            {inq.status === 'Đã tư vấn' ? <><XCircle size={14} /> Chưa xử lý</> : <><CheckCircle2 size={14} /> Đã tư vấn</>}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rag' && <AdminRagPanel showToast={showToast} />}
        </div>
      </div>

      {/* MODAL: QR CHECK-IN (T05.04) */}
      {qrCheckInOpen && (
        <div className="omni-search-backdrop" onClick={() => setQrCheckInOpen(false)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3><QrCode size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Quét Mã QR Check-in Tại Quầy</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setQrCheckInOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleQrCheckIn} className="doc-modal-content">
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Dùng máy quét QR hoặc nhập trực tiếp <strong>Mã phiếu (QY7A-xxxxxx)</strong> / <strong>QR Token</strong> để tự động Check-in cho người bệnh.
              </p>
              <div className="admin-field">
                <label>Mã phiếu / Dữ liệu QR</label>
                <input
                  type="text"
                  autoFocus
                  placeholder="Ví dụ: QY7A-842105 hoặc dán chuỗi JSON từ QR"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                />
              </div>
              {qrError && <div className="admin-login-error" style={{ marginTop: '12px' }}><AlertCircle size={15} />{qrError}</div>}
              {qrResult && (
                <div style={{ marginTop: '14px', padding: '14px', background: '#f0fdf4', border: '1.5px solid #16a34a', borderRadius: '8px' }}>
                  <strong style={{ color: '#166534' }}>✓ CHECK-IN THÀNH CÔNG: {qrResult.bookingCode}</strong>
                  <div style={{ fontSize: '0.84rem', marginTop: '6px' }}>
                    <div><strong>Bệnh nhân:</strong> {qrResult.patientName} ({qrResult.patientPhone})</div>
                    <div><strong>Chuyên khoa:</strong> {qrResult.specialty?.name}</div>
                    <div><strong>Phòng khám:</strong> {qrResult.room ? `${qrResult.room.roomCode} - ${qrResult.room.name} (Tầng ${qrResult.room.floor})` : 'Khu Khám Bệnh A'}</div>
                  </div>
                </div>
              )}
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setQrCheckInOpen(false)}>Đóng</button>
                <button type="submit" className="btn-admin-primary"><CheckCircle2 size={15} /> Xác Nhận Check-in</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: APPOINTMENT DETAIL */}
      {detailAppt && (
        <div className="omni-search-backdrop" onClick={() => setDetailAppt(null)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3><FileText size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Phiếu Khám {detailAppt.bookingCode}</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setDetailAppt(null)}><X size={18} /></button>
            </div>
            <div className="doc-modal-content">
              <div className="admin-detail-grid">
                <div><span>Họ và tên:</span><strong>{detailAppt.fullName}</strong></div>
                <div><span>Số điện thoại:</span><strong>{detailAppt.phone}</strong></div>
                <div><span>Chuyên khoa:</span><strong>{detailAppt.specialtyName}</strong></div>
                <div><span>Bác sĩ:</span><strong>{detailAppt.doctorName}</strong></div>
                <div><span>Ngày khám:</span><strong>{detailAppt.appointmentDate}</strong></div>
                <div><span>Khung giờ:</span><strong>{detailAppt.timeSlot}</strong></div>
              </div>
              {detailAppt.qrCodeDataUrl && (
                <div style={{ textAlign: 'center', marginBottom: '14px' }}>
                  <img src={detailAppt.qrCodeDataUrl} alt="QR" style={{ width: '140px', height: '140px', border: '1px solid #cbd9ea', borderRadius: '8px' }} />
                </div>
              )}
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => handleManualRemind(detailAppt)}>
                  <BellRing size={15} /> Gửi nhắc lịch ngay
                </button>
                <button type="button" className="btn-admin-primary" onClick={() => updateApptStatus(detailAppt, 'CHECKED_IN')}>
                  Đánh dấu Đã check-in
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CREATE APPOINTMENT */}
      {apptModalOpen && (
        <div className="omni-search-backdrop" onClick={() => setApptModalOpen(false)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>Tiếp Nhận & Tạo Phiếu Khám Mới</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setApptModalOpen(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreateReceptionAppt} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field"><label>Họ tên *</label><input type="text" required value={newAppt.fullName} onChange={(e) => setNewAppt({ ...newAppt, fullName: e.target.value })} /></div>
                <div className="admin-field"><label>SĐT *</label><input type="tel" required value={newAppt.phone} onChange={(e) => setNewAppt({ ...newAppt, phone: e.target.value })} /></div>
                <div className="admin-field">
                  <label>Chuyên khoa *</label>
                  <select required value={newAppt.specialtyId} onChange={(e) => setNewAppt({ ...newAppt, specialtyId: e.target.value, doctorId: '' })}>
                    <option value="">-- Chọn khoa --</option>
                    {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="admin-field">
                  <label>Bác sĩ *</label>
                  <select required value={newAppt.doctorId} onChange={(e) => setNewAppt({ ...newAppt, doctorId: e.target.value })}>
                    <option value="">-- Chọn bác sĩ --</option>
                    {doctors.filter((d) => !newAppt.specialtyId || d.specialtyId === newAppt.specialtyId).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="admin-field"><label>Ngày khám</label><input type="date" value={newAppt.appointmentDate} onChange={(e) => setNewAppt({ ...newAppt, appointmentDate: e.target.value })} /></div>
                <div className="admin-field">
                  <label>Khung giờ</label>
                  <select value={newAppt.timeSlot} onChange={(e) => setNewAppt({ ...newAppt, timeSlot: e.target.value })}>
                    {ALL_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setApptModalOpen(false)}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Cấp Mã Phiếu & QR</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD/EDIT DOCTOR */}
      {docModal.open && (
        <div className="omni-search-backdrop" onClick={() => setDocModal({ open: false, editing: null })} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{docModal.editing ? 'Chỉnh Sửa Bác Sĩ' : 'Thêm Bác Sĩ Mới'}</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setDocModal({ open: false, editing: null })}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveDoctor} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field"><label>Mã BS</label><input type="text" value={docForm.code} onChange={(e) => setDocForm({ ...docForm, code: e.target.value })} placeholder="BS-QY7A-015" /></div>
                <div className="admin-field"><label>Họ tên *</label><input type="text" required value={docForm.name} onChange={(e) => setDocForm({ ...docForm, name: e.target.value })} /></div>
                <div className="admin-field">
                  <label>Chuyên khoa *</label>
                  <select required value={docForm.specialtyId} onChange={(e) => setDocForm({ ...docForm, specialtyId: e.target.value })}>
                    {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="admin-field"><label>Chức vụ</label><input type="text" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} /></div>
              </div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setDocModal({ open: false, editing: null })}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Lưu Bác Sĩ</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD/EDIT SPECIALTY */}
      {specModal.open && (
        <div className="omni-search-backdrop" onClick={() => setSpecModal({ open: false, editing: null })} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{specModal.editing ? 'Cập Nhật Chuyên Khoa' : 'Thêm Chuyên Khoa'}</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setSpecModal({ open: false, editing: null })}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveSpecialty} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field"><label>Mã khoa</label><input type="text" value={specForm.code} onChange={(e) => setSpecForm({ ...specForm, code: e.target.value })} placeholder="VD: B3" /></div>
                <div className="admin-field"><label>Tên chuyên khoa *</label><input type="text" required value={specForm.name} onChange={(e) => setSpecForm({ ...specForm, name: e.target.value })} /></div>
                <div className="admin-field"><label>Trưởng khoa</label><input type="text" value={specForm.lead} onChange={(e) => setSpecForm({ ...specForm, lead: e.target.value })} /></div>
                <div className="admin-field"><label>Nhãn</label><input type="text" value={specForm.tag} onChange={(e) => setSpecForm({ ...specForm, tag: e.target.value })} /></div>
              </div>
              <div className="admin-field" style={{ marginTop: '10px' }}><label>Mô tả</label><textarea rows={3} value={specForm.desc} onChange={(e) => setSpecForm({ ...specForm, desc: e.target.value })} /></div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setSpecModal({ open: false, editing: null })}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Lưu Chuyên Khoa</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CLINIC ROOM */}
      {roomModal && (
        <div className="omni-search-backdrop" onClick={() => setRoomModal(false)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>Thêm Phòng Khám Lâm Sàng</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setRoomModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveRoom} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field"><label>Mã phòng *</label><input type="text" required value={roomForm.roomCode} onChange={(e) => setRoomForm({ ...roomForm, roomCode: e.target.value })} placeholder="P108" /></div>
                <div className="admin-field"><label>Tên phòng *</label><input type="text" required value={roomForm.name} onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })} /></div>
                <div className="admin-field"><label>Tầng</label><input type="number" min={1} max={10} value={roomForm.floor} onChange={(e) => setRoomForm({ ...roomForm, floor: e.target.value })} /></div>
                <div className="admin-field">
                  <label>Chuyên khoa *</label>
                  <select required value={roomForm.specialtyId} onChange={(e) => setRoomForm({ ...roomForm, specialtyId: e.target.value })}>
                    {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setRoomModal(false)}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Tạo Phòng Khám</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD/EDIT ARTICLE */}
      {artModal.open && (
        <div className="omni-search-backdrop" onClick={() => setArtModal({ open: false, editing: null })} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{artModal.editing ? 'Chỉnh Sửa Bản Tin' : 'Soạn Bản Tin Mới'}</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setArtModal({ open: false, editing: null })}><X size={18} /></button>
            </div>
            <form onSubmit={handleSaveArticle} className="doc-modal-content">
              <div className="admin-field"><label>Tiêu đề *</label><input type="text" required value={artForm.title} onChange={(e) => setArtForm({ ...artForm, title: e.target.value })} /></div>
              <div className="admin-field" style={{ marginTop: '10px' }}><label>Tóm tắt *</label><textarea rows={4} required value={artForm.summary} onChange={(e) => setArtForm({ ...artForm, summary: e.target.value })} /></div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setArtModal({ open: false, editing: null })}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Xuất Bản</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
