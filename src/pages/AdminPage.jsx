import { useState, useMemo, useEffect } from 'react';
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
  Stethoscope
} from 'lucide-react';
import { CLINIC_INFO, TIME_SLOTS } from '../data/clinicData';
import {
  getAppointments,
  saveAppointments,
  getDoctors,
  saveDoctors,
  getSpecialties,
  saveSpecialties,
  getArticles,
  saveArticles,
  getInquiries,
  saveInquiries,
  getAdminSession,
  setAdminSession
} from '../utils/hospitalStore';

const ALL_SLOTS = [
  ...TIME_SLOTS.morning,
  ...TIME_SLOTS.afternoon,
  ...TIME_SLOTS.evening
];

const STATUS_OPTIONS = [
  'Chờ duyệt',
  'Đã xác nhận',
  'Đang khám',
  'Hoàn thành',
  'Đã hủy theo yêu cầu'
];

const DUTY_OPTIONS = [
  'Đang trực khám',
  'Đang hội chẩn',
  'Ca phẫu thuật',
  'Trực cấp cứu 24/7',
  'Nghỉ trực'
];

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Đã xác nhận':
      return 'admin-badge badge-confirmed';
    case 'Chờ duyệt':
      return 'admin-badge badge-pending';
    case 'Đang khám':
      return 'admin-badge badge-active';
    case 'Hoàn thành':
      return 'admin-badge badge-completed';
    default:
      return 'admin-badge badge-cancelled';
  }
}

export default function AdminPage() {
  const [adminUser, setAdminUser] = useState(() => getAdminSession());
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Navigation & UI
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Domain states synced with localStorage
  const [appointments, setAppointments] = useState(() => getAppointments());
  const [doctors, setDoctors] = useState(() => getDoctors());
  const [specialties, setSpecialties] = useState(() => getSpecialties());
  const [articles, setArticles] = useState(() => getArticles());
  const [inquiries, setInquiries] = useState(() => getInquiries());

  // Filters
  const [apptSearch, setApptSearch] = useState('');
  const [apptStatusFilter, setApptStatusFilter] = useState('all');
  const [apptSpecFilter, setApptSpecFilter] = useState('all');
  const [docSearch, setDocSearch] = useState('');
  const [inqFilter, setInqFilter] = useState('all');

  // Modals
  const [detailAppt, setDetailAppt] = useState(null);
  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [newAppt, setNewAppt] = useState({
    fullName: '',
    phone: '',
    gender: 'Nam',
    birthYear: '1985',
    specialtyId: '',
    doctorId: '',
    appointmentDate: new Date().toISOString().slice(0, 10),
    timeSlot: ALL_SLOTS[0],
    insuranceType: 'bhyt',
    symptoms: ''
  });

  const [docModal, setDocModal] = useState({ open: false, editing: null });
  const [docForm, setDocForm] = useState({
    name: '',
    title: '',
    degree: '',
    specialtyId: '',
    expYears: 15,
    schedule: 'Thứ 2 đến Thứ 6 (07:30 - 16:30)',
    fee: 'Theo quy định BHYT / Dịch vụ',
    dutyStatus: 'Đang trực khám',
    workHistory: '',
    avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600'
  });

  const [specModal, setSpecModal] = useState({ open: false, editing: null });
  const [specForm, setSpecForm] = useState({
    name: '',
    lead: '',
    tag: 'Chuyên khoa lâm sàng',
    doctorCount: 8,
    patientsAnnual: '12.000+',
    desc: '',
    proceduresText: ''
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

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDetailAppt(null);
        setApptModalOpen(false);
        setDocModal({ open: false, editing: null });
        setSpecModal({ open: false, editing: null });
        setArtModal({ open: false, editing: null });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const u = loginForm.username.trim().toLowerCase();
    const p = loginForm.password.trim();
    if ((u === 'admin7a' || u === 'admin' || u === 'quantri') && (p === '7a@2026' || p === 'admin123' || p === '123456')) {
      const session = {
        username: u,
        fullName: 'Đại tá, BS. Quản Trị Hệ Thống',
        role: 'Ban Giám Đốc / Phòng Kế Hoạch Tổng Hợp',
        loginAt: new Date().toLocaleTimeString('vi-VN')
      };
      setAdminSession(session);
      setAdminUser(session);
      setLoginError('');
    } else {
      setLoginError('Sai tên đăng nhập hoặc mật khẩu. Vui lòng dùng tài khoản mẫu bên dưới.');
    }
  };

  const handleQuickLogin = () => {
    const session = {
      username: 'admin7a',
      fullName: 'Đại tá, BS. Quản Trị Hệ Thống',
      role: 'Ban Giám Đốc / Phòng Kế Hoạch Tổng Hợp',
      loginAt: new Date().toLocaleTimeString('vi-VN')
    };
    setAdminSession(session);
    setAdminUser(session);
    setLoginError('');
  };

  const handleLogout = () => {
    setAdminSession(null);
    setAdminUser(null);
    setLoginForm({ username: '', password: '' });
  };

  const handleRefreshData = () => {
    setAppointments(getAppointments());
    setDoctors(getDoctors());
    setSpecialties(getSpecialties());
    setArticles(getArticles());
    setInquiries(getInquiries());
    showToast('Đã đồng bộ dữ liệu mới nhất từ hệ thống!');
  };

  // --- Metrics ---
  const stats = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => a.status === 'Chờ duyệt').length;
    const confirmed = appointments.filter((a) => a.status === 'Đã xác nhận' || a.status === 'Đang khám').length;
    const completed = appointments.filter((a) => a.status === 'Hoàn thành').length;
    const cancelled = appointments.filter((a) => a.status.includes('hủy')).length;
    const bhytCount = appointments.filter((a) => a.insuranceType === 'bhyt' || a.insuranceType === 'BHYT').length;
    const unreadInquiries = inquiries.filter((i) => i.status === 'Chưa xử lý').length;

    const bySpecialty = specialties.map((s) => ({
      id: s.id,
      name: s.name.replace(/\s*\(.*?\)\s*/g, ''),
      count: appointments.filter((a) => a.specialtyId === s.id).length
    })).sort((a, b) => b.count - a.count).slice(0, 6);

    const maxSpecCount = Math.max(1, ...bySpecialty.map((s) => s.count));

    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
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
      const q = apptSearch.trim().toLowerCase();
      const matchQuery = !q ||
        (a.bookingCode && a.bookingCode.toLowerCase().includes(q)) ||
        (a.fullName && a.fullName.toLowerCase().includes(q)) ||
        (a.phone && a.phone.toLowerCase().includes(q)) ||
        (a.doctorName && a.doctorName.toLowerCase().includes(q)) ||
        (a.specialtyName && a.specialtyName.toLowerCase().includes(q));
      return matchStatus && matchSpec && matchQuery;
    });
  }, [appointments, apptStatusFilter, apptSpecFilter, apptSearch]);

  const updateApptStatus = (code, newStatus) => {
    const next = appointments.map((a) => (a.bookingCode === code ? { ...a, status: newStatus } : a));
    setAppointments(saveAppointments(next));
    if (detailAppt && detailAppt.bookingCode === code) {
      setDetailAppt({ ...detailAppt, status: newStatus });
    }
    showToast(`Đã cập nhật mã ${code} sang trạng thái "${newStatus}".`);
  };

  const deleteAppointment = (code) => {
    if (!window.confirm(`Xóa vĩnh viễn phiếu khám mã ${code}?`)) return;
    const next = appointments.filter((a) => a.bookingCode !== code);
    setAppointments(saveAppointments(next));
    if (detailAppt && detailAppt.bookingCode === code) setDetailAppt(null);
    showToast(`Đã xóa phiếu khám ${code}.`, 'info');
  };

  const handleCreateReceptionAppt = (e) => {
    e.preventDefault();
    if (!newAppt.fullName.trim() || !newAppt.phone.trim() || !newAppt.specialtyId) {
      showToast('Vui lòng nhập đầy đủ Họ tên, SĐT và Chuyên khoa.', 'error');
      return;
    }
    const specObj = specialties.find((s) => s.id === newAppt.specialtyId);
    const docObj = doctors.find((d) => d.id === newAppt.doctorId);
    const created = {
      ...newAppt,
      bookingCode: 'QY7A-' + Math.floor(100000 + Math.random() * 900000),
      specialtyName: specObj ? specObj.name : 'Khám tổng quát',
      doctorName: docObj ? docObj.name : 'Bác sĩ trực chuyên khoa',
      createdAt: new Date().toISOString(),
      status: 'Đã xác nhận'
    };
    const next = [created, ...appointments];
    setAppointments(saveAppointments(next));
    setApptModalOpen(false);
    setNewAppt({
      fullName: '',
      phone: '',
      gender: 'Nam',
      birthYear: '1985',
      specialtyId: '',
      doctorId: '',
      appointmentDate: new Date().toISOString().slice(0, 10),
      timeSlot: ALL_SLOTS[0],
      insuranceType: 'bhyt',
      symptoms: ''
    });
    showToast(`Đã tạo phiếu tiếp nhận ${created.bookingCode} thành công!`);
  };

  const handleExportCSV = () => {
    const headers = ['Mã Phiếu', 'Họ Tên', 'SĐT', 'Năm Sinh', 'Chuyên Khoa', 'Bác Sĩ', 'Ngày Khám', 'Khung Giờ', 'Đối Tượng', 'Trạng Thái'];
    const rows = filteredAppointments.map((a) => [
      a.bookingCode,
      a.fullName,
      `'${a.phone}`,
      a.birthYear || '',
      a.specialtyName,
      a.doctorName,
      a.appointmentDate,
      a.timeSlot,
      a.insuranceType === 'bhyt' ? 'BHYT Thông Tuyến' : 'Dịch vụ',
      a.status
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `danh-sach-lich-kham-qy7a-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất danh sách lịch khám ra tệp CSV (Excel)!');
  };

  // --- Doctors Handlers ---
  const filteredDoctors = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.specialtyName.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q)
    );
  }, [doctors, docSearch]);

  const openAddDoctor = () => {
    setDocForm({
      name: '',
      title: 'Bác Sĩ Điều Trị',
      degree: 'Bác Sĩ Chuyên Khoa I',
      specialtyId: specialties[0]?.id || '',
      expYears: 12,
      schedule: 'Thứ 2 đến Thứ 6 (07:30 - 16:30)',
      fee: 'Theo quy định BHYT / Dịch vụ',
      dutyStatus: 'Đang trực khám',
      workHistory: '',
      avatar: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600'
    });
    setDocModal({ open: true, editing: null });
  };

  const openEditDoctor = (doc) => {
    setDocForm({
      name: doc.name,
      title: doc.title,
      degree: doc.degree,
      specialtyId: doc.specialtyId,
      expYears: doc.expYears,
      schedule: doc.schedule,
      fee: doc.fee,
      dutyStatus: doc.dutyStatus || 'Đang trực khám',
      workHistory: doc.workHistory,
      avatar: doc.avatar
    });
    setDocModal({ open: true, editing: doc });
  };

  const handleSaveDoctor = (e) => {
    e.preventDefault();
    if (!docForm.name.trim() || !docForm.specialtyId) {
      showToast('Vui lòng nhập Tên bác sĩ và chọn Chuyên khoa.', 'error');
      return;
    }
    const specObj = specialties.find((s) => s.id === docForm.specialtyId);
    const specialtyName = specObj ? specObj.name : '';

    if (docModal.editing) {
      const next = doctors.map((d) =>
        d.id === docModal.editing.id
          ? { ...d, ...docForm, expYears: Number(docForm.expYears) || 10, specialtyName }
          : d
      );
      setDoctors(saveDoctors(next));
      showToast(`Đã cập nhật hồ sơ ${docForm.name}.`);
    } else {
      const created = {
        id: 'bs-' + Date.now(),
        ...docForm,
        expYears: Number(docForm.expYears) || 10,
        specialtyName,
        rating: 4.95,
        reviewCount: 120
      };
      setDoctors(saveDoctors([created, ...doctors]));
      showToast(`Đã thêm ${docForm.name} vào đội ngũ Quân Y 7A.`);
    }
    setDocModal({ open: false, editing: null });
  };

  const handleDoctorDutyChange = (id, dutyStatus) => {
    const next = doctors.map((d) => (d.id === id ? { ...d, dutyStatus } : d));
    setDoctors(saveDoctors(next));
    showToast('Đã cập nhật trạng thái trực ban của bác sĩ.');
  };

  const deleteDoctor = (doc) => {
    if (!window.confirm(`Xóa hồ sơ "${doc.name}" khỏi danh sách?`)) return;
    const next = doctors.filter((d) => d.id !== doc.id);
    setDoctors(saveDoctors(next));
    showToast(`Đã xóa hồ sơ ${doc.name}.`, 'info');
  };

  // --- Specialties Handlers ---
  const openEditSpecialty = (spec) => {
    setSpecForm({
      name: spec.name,
      lead: spec.lead,
      tag: spec.tag,
      doctorCount: spec.doctorCount,
      patientsAnnual: spec.patientsAnnual,
      desc: spec.desc,
      proceduresText: (spec.procedures || []).join('\n')
    });
    setSpecModal({ open: true, editing: spec });
  };

  const openAddSpecialty = () => {
    setSpecForm({
      name: '',
      lead: '',
      tag: 'Chuyên khoa lâm sàng',
      doctorCount: 6,
      patientsAnnual: '10.000+',
      desc: '',
      proceduresText: ''
    });
    setSpecModal({ open: true, editing: null });
  };

  const handleSaveSpecialty = (e) => {
    e.preventDefault();
    if (!specForm.name.trim()) {
      showToast('Vui lòng nhập tên chuyên khoa.', 'error');
      return;
    }
    const procedures = specForm.proceduresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (specModal.editing) {
      const next = specialties.map((s) =>
        s.id === specModal.editing.id
          ? {
              ...s,
              name: specForm.name,
              lead: specForm.lead,
              tag: specForm.tag,
              doctorCount: Number(specForm.doctorCount) || 5,
              patientsAnnual: specForm.patientsAnnual,
              desc: specForm.desc,
              procedures: procedures.length > 0 ? procedures : s.procedures
            }
          : s
      );
      setSpecialties(saveSpecialties(next));
      showToast(`Đã cập nhật thông tin ${specForm.name}.`);
    } else {
      const created = {
        id: 'khoa-' + Date.now(),
        name: specForm.name,
        lead: specForm.lead || 'Đang phân công',
        tag: specForm.tag,
        icon: 'Stethoscope',
        doctorCount: Number(specForm.doctorCount) || 5,
        patientsAnnual: specForm.patientsAnnual || '5.000+',
        desc: specForm.desc,
        procedures: procedures.length > 0 ? procedures : ['Khám và điều trị chuyên khoa theo phác đồ Quân y']
      };
      setSpecialties(saveSpecialties([...specialties, created]));
      showToast(`Đã thêm mới ${specForm.name}.`);
    }
    setSpecModal({ open: false, editing: null });
  };

  // --- Articles Handlers ---
  const openAddArticle = () => {
    setArtForm({
      title: '',
      category: 'Thành Tựu Y Học Quân Y',
      author: 'Phòng Kế Hoạch Tổng Hợp - Quân Y 7A',
      publishDate: new Date().toLocaleDateString('vi-VN'),
      summary: '',
      img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800'
    });
    setArtModal({ open: true, editing: null });
  };

  const openEditArticle = (art) => {
    setArtForm({
      title: art.title,
      category: art.category,
      author: art.author,
      publishDate: art.publishDate,
      summary: art.summary,
      img: art.img
    });
    setArtModal({ open: true, editing: art });
  };

  const handleSaveArticle = (e) => {
    e.preventDefault();
    if (!artForm.title.trim() || !artForm.summary.trim()) {
      showToast('Vui lòng nhập Tiêu đề và Tóm tắt bài viết.', 'error');
      return;
    }
    if (artModal.editing) {
      const next = articles.map((a) => (a.id === artModal.editing.id ? { ...a, ...artForm } : a));
      setArticles(saveArticles(next));
      showToast('Đã cập nhật bài viết và đồng bộ lên Cổng Tin Tức.');
    } else {
      const created = {
        id: 'art-' + Date.now(),
        ...artForm,
        readTime: 'Thông báo chính thức',
        isFeatured: false
      };
      setArticles(saveArticles([created, ...articles]));
      showToast('Đã xuất bản thông báo mới lên trang Tin Tức!');
    }
    setArtModal({ open: false, editing: null });
  };

  const deleteArticle = (art) => {
    if (!window.confirm(`Xóa bài viết "${art.title}"?`)) return;
    const next = articles.filter((a) => a.id !== art.id);
    setArticles(saveArticles(next));
    showToast('Đã xóa bài viết.', 'info');
  };

  // --- Inquiries Handlers ---
  const filteredInquiries = useMemo(() => {
    if (inqFilter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === inqFilter);
  }, [inquiries, inqFilter]);

  const toggleInquiryStatus = (id) => {
    const next = inquiries.map((i) =>
      i.id === id ? { ...i, status: i.status === 'Đã tư vấn' ? 'Chưa xử lý' : 'Đã tư vấn' } : i
    );
    setInquiries(saveInquiries(next));
    showToast('Đã cập nhật trạng thái xử lý yêu cầu tư vấn.');
  };

  const deleteInquiry = (id) => {
    if (!window.confirm('Xóa yêu cầu tư vấn này?')) return;
    const next = inquiries.filter((i) => i.id !== id);
    setInquiries(saveInquiries(next));
    showToast('Đã xóa yêu cầu tư vấn.', 'info');
  };

  // =========================================================================
  // LOGIN VIEW (When not authenticated)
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
              <label htmlFor="admin-username">Tài khoản Cán bộ / Quản trị</label>
              <div className="admin-input-icon">
                <User size={16} />
                <input
                  id="admin-username"
                  type="text"
                  placeholder="Nhập tài khoản (vd: admin7a)"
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
                  placeholder="Nhập mật khẩu (vd: 7a@2026)"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" className="btn-admin-primary btn-full">
              <ShieldCheck size={17} />
              <span>Đăng Nhập Cổng Quản Trị</span>
            </button>

            <button
              type="button"
              className="btn-admin-outline btn-full"
              onClick={handleQuickLogin}
            >
              <span>Đăng nhập nhanh (Chế độ Trình diễn)</span>
            </button>
          </form>

          <div className="admin-demo-credentials">
            <div><strong>Thông tin đăng nhập mẫu:</strong></div>
            <div>Tài khoản: <code>admin7a</code> &nbsp;|&nbsp; Mật khẩu: <code>7a@2026</code></div>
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

  // =========================================================================
  // AUTHENTICATED ADMIN DASHBOARD SHELL
  // =========================================================================
  const navItems = [
    { id: 'overview', label: 'Tổng quan Điều hành', icon: LayoutDashboard },
    { id: 'appointments', label: 'Quản lý Lịch khám', icon: CalendarCheck, badge: stats.pending },
    { id: 'doctors', label: 'Đội ngũ Bác sĩ', icon: UserCheck, count: doctors.length },
    { id: 'specialties', label: 'Khoa phòng Lâm sàng', icon: Building2, count: specialties.length },
    { id: 'articles', label: 'Tin tức & Thông báo', icon: Newspaper, count: articles.length },
    { id: 'inquiries', label: 'Yêu cầu Tư vấn', icon: MessageSquare, badge: stats.unreadInquiries }
  ];

  const activeNavTitle = navItems.find((n) => n.id === activeTab)?.label || 'Quản trị';

  return (
    <div className="admin-shell">
      {/* Toast Notification */}
      {toast && (
        <div className={`admin-toast admin-toast-${toast.type}`} role="status">
          <CheckCircle2 size={16} />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* LEFT SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-logo-box">
            <img src="/logo_7a_brand.png" alt="Logo 7A" />
          </div>
          <div className="admin-brand-text">
            <strong>QUÂN Y 7A</strong>
            <span>ADMIN PORTAL</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Đóng thanh điều hướng"
          >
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
                {!item.badge && item.count !== undefined && (
                  <span className="admin-nav-count">{item.count}</span>
                )}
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

      {/* MAIN WORKSPACE */}
      <div className="admin-main">
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu quản trị"
            >
              <Menu size={20} />
            </button>
            <div>
              <h2 className="admin-page-title">{activeNavTitle}</h2>
              <p className="admin-page-sub">
                {CLINIC_INFO.name} • Trực ban tác chiến 24/7
              </p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="btn-admin-ghost"
              onClick={handleRefreshData}
              title="Đồng bộ dữ liệu mới nhất"
            >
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

        {/* TAB CONTENT */}
        <div className="admin-content">
          {/* ===============================================================
              TAB 1: OVERVIEW DASHBOARD
              =============================================================== */}
          {activeTab === 'overview' && (
            <div className="admin-stack">
              {/* KPI Grid */}
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card kpi-navy">
                  <div className="kpi-icon-wrap">
                    <CalendarCheck size={22} />
                  </div>
                  <div className="kpi-body">
                    <span className="kpi-label">Tổng Lịch Hẹn Khám</span>
                    <div className="kpi-value">{stats.total}</div>
                    <span className="kpi-sub">
                      {stats.confirmed} đang xử lý • {stats.completed} hoàn thành
                    </span>
                  </div>
                </div>

                <div className="admin-kpi-card kpi-amber">
                  <div className="kpi-icon-wrap">
                    <Clock size={22} />
                  </div>
                  <div className="kpi-body">
                    <span className="kpi-label">Phiếu Chờ Duyệt</span>
                    <div className="kpi-value">{stats.pending}</div>
                    <span className="kpi-sub">Cần tiếp đón & xác nhận lịch</span>
                  </div>
                </div>

                <div className="admin-kpi-card kpi-teal">
                  <div className="kpi-icon-wrap">
                    <ShieldCheck size={22} />
                  </div>
                  <div className="kpi-body">
                    <span className="kpi-label">Tỷ Lệ Khám BHYT</span>
                    <div className="kpi-value">{stats.bhytPct}%</div>
                    <span className="kpi-sub">
                      {stats.bhytCount}/{stats.total} lượt thông tuyến toàn quốc
                    </span>
                  </div>
                </div>

                <div className="admin-kpi-card kpi-red">
                  <div className="kpi-icon-wrap">
                    <MessageSquare size={22} />
                  </div>
                  <div className="kpi-body">
                    <span className="kpi-label">Yêu Cầu Tư Vấn Mới</span>
                    <div className="kpi-value">{stats.unreadInquiries}</div>
                    <span className="kpi-sub">Từ biểu mẫu Liên hệ & Hotline</span>
                  </div>
                </div>
              </div>

              {/* Charts & Status Row */}
              <div className="admin-two-col">
                {/* Bar Chart: Appointments by Specialty */}
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <div>
                      <h3>Phân Bổ Lịch Khám Theo Chuyên Khoa</h3>
                      <p>Thống kê số lượng phiếu đăng ký trực tuyến</p>
                    </div>
                    <button
                      type="button"
                      className="btn-admin-link"
                      onClick={() => setActiveTab('specialties')}
                    >
                      Quản lý khoa →
                    </button>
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
                            <div
                              className="admin-bar-fill"
                              style={{ width: `${Math.max(pct, item.count > 0 ? 10 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Operational Status & Quick Actions */}
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <div>
                      <h3>Trạng Thái Hoạt Động Toàn Viện</h3>
                      <p>Hệ thống trực ban & lực lượng biên chế</p>
                    </div>
                    <span className="admin-live-pill">
                      <Activity size={13} /> Trực chiến 24/7
                    </span>
                  </div>

                  <div className="admin-status-metrics">
                    <div className="status-metric-item">
                      <span>Bác sĩ biên chế đang quản lý</span>
                      <strong>{doctors.length} Thầy thuốc</strong>
                    </div>
                    <div className="status-metric-item">
                      <span>Chuyên khoa lâm sàng & kỹ thuật cao</span>
                      <strong>{specialties.length} Khoa / Đơn vị</strong>
                    </div>
                    <div className="status-metric-item">
                      <span>Bản tin y khoa đang công bố</span>
                      <strong>{articles.length} Bài viết</strong>
                    </div>
                    <div className="status-metric-item">
                      <span>Đường dây nóng Cấp cứu (ICU)</span>
                      <strong className="text-danger">{CLINIC_INFO.emergencyPhone}</strong>
                    </div>
                  </div>

                  <div className="admin-quick-actions-grid">
                    <button
                      type="button"
                      className="btn-admin-primary"
                      onClick={() => {
                        setActiveTab('appointments');
                        setApptModalOpen(true);
                      }}
                    >
                      <Plus size={16} /> Tiếp nhận tại quầy
                    </button>
                    <button
                      type="button"
                      className="btn-admin-outline"
                      onClick={() => {
                        setActiveTab('articles');
                        openAddArticle();
                      }}
                    >
                      <Newspaper size={16} /> Đăng thông báo mới
                    </button>
                  </div>
                </div>
              </div>

              {/* Recent Appointments Table */}
              <div className="admin-panel">
                <div className="admin-panel-head">
                  <div>
                    <h3>Lịch Hẹn Đăng Ký Gần Nhất</h3>
                    <p>Cập nhật trực tiếp từ Cổng Đặt Lịch Bệnh Viện Quân Y 7A</p>
                  </div>
                  <button
                    type="button"
                    className="btn-admin-link"
                    onClick={() => setActiveTab('appointments')}
                  >
                    Xem tất cả ({appointments.length}) →
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã Phiếu</th>
                        <th>Bệnh Nhân</th>
                        <th>Chuyên Khoa & Bác Sĩ</th>
                        <th>Thời Gian Khám</th>
                        <th>Trạng Thái</th>
                        <th style={{ textAlign: 'right' }}>Thao Tác Nhanh</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.slice(0, 5).map((appt) => (
                        <tr key={appt.bookingCode}>
                          <td>
                            <code className="admin-code-pill">{appt.bookingCode}</code>
                          </td>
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
                            <span className={getStatusBadgeClass(appt.status)}>{appt.status}</span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="admin-row-actions">
                              {appt.status === 'Chờ duyệt' && (
                                <button
                                  type="button"
                                  className="btn-icon-action action-approve"
                                  title="Duyệt & Xác nhận lịch"
                                  onClick={() => updateApptStatus(appt.bookingCode, 'Đã xác nhận')}
                                >
                                  <CheckCircle2 size={15} />
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn-icon-action"
                                title="Xem chi tiết"
                                onClick={() => setDetailAppt(appt)}
                              >
                                <Eye size={15} />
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

          {/* ===============================================================
              TAB 2: APPOINTMENTS MANAGEMENT
              =============================================================== */}
          {activeTab === 'appointments' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder="Tìm mã phiếu QY7A, họ tên, số điện thoại, bác sĩ..."
                      value={apptSearch}
                      onChange={(e) => setApptSearch(e.target.value)}
                    />
                  </div>

                  <div className="admin-toolbar-controls">
                    <select
                      className="admin-select"
                      value={apptStatusFilter}
                      onChange={(e) => setApptStatusFilter(e.target.value)}
                      aria-label="Lọc theo trạng thái"
                    >
                      <option value="all">Tất cả trạng thái</option>
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>

                    <select
                      className="admin-select"
                      value={apptSpecFilter}
                      onChange={(e) => setApptSpecFilter(e.target.value)}
                      aria-label="Lọc theo chuyên khoa"
                    >
                      <option value="all">Tất cả chuyên khoa</option>
                      {specialties.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>

                    <button type="button" className="btn-admin-outline" onClick={handleExportCSV}>
                      <Download size={15} />
                      <span>Xuất CSV</span>
                    </button>

                    <button
                      type="button"
                      className="btn-admin-primary"
                      onClick={() => setApptModalOpen(true)}
                    >
                      <Plus size={15} />
                      <span>Tiếp nhận mới</span>
                    </button>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Mã Phiếu</th>
                        <th>Thông Tin Bệnh Nhân</th>
                        <th>Chuyên Khoa / Bác Sĩ</th>
                        <th>Lịch Hẹn</th>
                        <th>BHYT</th>
                        <th>Trạng Thái</th>
                        <th style={{ textAlign: 'right' }}>Điều Phối</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAppointments.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="admin-empty-cell">
                            Không có phiếu khám nào khớp với bộ lọc hiện tại.
                          </td>
                        </tr>
                      ) : (
                        filteredAppointments.map((appt) => (
                          <tr key={appt.bookingCode}>
                            <td>
                              <code className="admin-code-pill">{appt.bookingCode}</code>
                            </td>
                            <td>
                              <div className="td-primary">{appt.fullName}</div>
                              <div className="td-secondary">
                                {appt.phone} • {appt.gender} ({appt.birthYear})
                              </div>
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
                              <span
                                className={`admin-bhyt-tag ${
                                  appt.insuranceType === 'bhyt' ? 'is-bhyt' : 'is-service'
                                }`}
                              >
                                {appt.insuranceType === 'bhyt' ? 'BHYT 100%' : 'Dịch vụ'}
                              </span>
                            </td>
                            <td>
                              <select
                                className={`admin-inline-status ${getStatusBadgeClass(appt.status)}`}
                                value={appt.status}
                                onChange={(e) => updateApptStatus(appt.bookingCode, e.target.value)}
                                aria-label={`Đổi trạng thái phiếu ${appt.bookingCode}`}
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div className="admin-row-actions">
                                <button
                                  type="button"
                                  className="btn-icon-action"
                                  title="Xem chi tiết phiếu khám"
                                  onClick={() => setDetailAppt(appt)}
                                >
                                  <Eye size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-icon-action action-danger"
                                  title="Xóa phiếu khám"
                                  onClick={() => deleteAppointment(appt.bookingCode)}
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 3: DOCTORS MANAGEMENT
              =============================================================== */}
          {activeTab === 'doctors' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} />
                    <input
                      type="text"
                      placeholder="Tìm theo tên thầy thuốc, cấp hàm, chuyên khoa..."
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                    />
                  </div>

                  <button type="button" className="btn-admin-primary" onClick={openAddDoctor}>
                    <Plus size={15} />
                    <span>Thêm Bác Sĩ Mới</span>
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Thầy Thuốc Quân Y</th>
                        <th>Chuyên Khoa</th>
                        <th>Lịch Khám Lâm Sàng</th>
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
                          <td>
                            <div className="td-secondary" style={{ color: 'var(--text-dark)' }}>
                              {doc.schedule}
                            </div>
                          </td>
                          <td>
                            <strong>{doc.expYears} năm</strong>
                          </td>
                          <td>
                            <select
                              className="admin-select admin-select-sm"
                              value={doc.dutyStatus || 'Đang trực khám'}
                              onChange={(e) => handleDoctorDutyChange(doc.id, e.target.value)}
                              aria-label={`Trạng thái trực của ${doc.name}`}
                            >
                              {DUTY_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <div className="admin-row-actions">
                              <button
                                type="button"
                                className="btn-icon-action"
                                title="Chỉnh sửa hồ sơ"
                                onClick={() => openEditDoctor(doc)}
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                type="button"
                                className="btn-icon-action action-danger"
                                title="Xóa khỏi danh sách"
                                onClick={() => deleteDoctor(doc)}
                              >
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

          {/* ===============================================================
              TAB 4: SPECIALTIES MANAGEMENT
              =============================================================== */}
          {activeTab === 'specialties' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                      Danh Mục Khoa Phòng & Đơn Vị Kỹ Thuật Cao ({specialties.length})
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                      Thay đổi sẽ tự động đồng bộ lên trang Chuyên Khoa công khai
                    </p>
                  </div>
                  <button type="button" className="btn-admin-primary" onClick={openAddSpecialty}>
                    <Plus size={15} />
                    <span>Thêm Khoa / Đơn Vị</span>
                  </button>
                </div>

                <div className="admin-spec-cards-grid">
                  {specialties.map((spec) => (
                    <div key={spec.id} className="admin-spec-card">
                      <div className="admin-spec-card-head">
                        <span className="admin-spec-tag">{spec.tag}</span>
                        <button
                          type="button"
                          className="btn-icon-action"
                          title="Chỉnh sửa khoa"
                          onClick={() => openEditSpecialty(spec)}
                        >
                          <Edit3 size={15} />
                        </button>
                      </div>
                      <h4>{spec.name}</h4>
                      <p className="admin-spec-lead">Phụ trách: {spec.lead}</p>
                      <p className="admin-spec-desc">{spec.desc}</p>
                      <div className="admin-spec-foot">
                        <span>
                          <Stethoscope size={13} /> {spec.doctorCount} Bác sĩ
                        </span>
                        <span>
                          <Activity size={13} /> {spec.patientsAnnual} lượt/năm
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 5: NEWS & ANNOUNCEMENTS
              =============================================================== */}
          {activeTab === 'articles' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                      Quản Lý Tin Tức, Nghiên Cứu Khoa Học & Thông Báo BHYT
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                      Xuất bản tin mới trực tiếp lên mục Tin Tức & Hoạt Động (/tin-tuc)
                    </p>
                  </div>
                  <button type="button" className="btn-admin-primary" onClick={openAddArticle}>
                    <Plus size={15} />
                    <span>Soạn Bản Tin Mới</span>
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
                          <span>• {art.author}</span>
                        </div>
                        <h4>{art.title}</h4>
                        <p>{art.summary}</p>
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="btn-icon-action"
                          title="Sửa bài viết"
                          onClick={() => openEditArticle(art)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon-action action-danger"
                          title="Xóa bài viết"
                          onClick={() => deleteArticle(art)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ===============================================================
              TAB 6: PATIENT INQUIRIES
              =============================================================== */}
          {activeTab === 'inquiries' && (
            <div className="admin-stack">
              <div className="admin-panel">
                <div className="admin-toolbar">
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.05rem' }}>
                      Yêu Cầu Tư Vấn Y Khoa Từ Người Bệnh ({inquiries.length})
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                      Đồng bộ trực tiếp từ form Đăng Ký Tư Vấn tại trang Liên Hệ
                    </p>
                  </div>

                  <div className="admin-toolbar-controls">
                    <select
                      className="admin-select"
                      value={inqFilter}
                      onChange={(e) => setInqFilter(e.target.value)}
                      aria-label="Lọc trạng thái tư vấn"
                    >
                      <option value="all">Tất cả yêu cầu</option>
                      <option value="Chưa xử lý">Chưa xử lý</option>
                      <option value="Đã tư vấn">Đã tư vấn</option>
                    </select>
                  </div>
                </div>

                <div className="admin-inquiries-list">
                  {filteredInquiries.length === 0 ? (
                    <div className="admin-empty-cell">Chưa có yêu cầu tư vấn nào.</div>
                  ) : (
                    filteredInquiries.map((inq) => (
                      <div key={inq.id} className="admin-inquiry-card">
                        <div className="admin-inquiry-head">
                          <div>
                            <strong>{inq.name}</strong>
                            <a href={`tel:${inq.phone}`} className="admin-inquiry-phone">
                              <Phone size={13} /> {inq.phone}
                            </a>
                          </div>
                          <span
                            className={`admin-badge ${
                              inq.status === 'Đã tư vấn' ? 'badge-completed' : 'badge-pending'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="admin-inquiry-text">{inq.question || '(Khách hàng yêu cầu gọi lại tư vấn)'}</p>
                        <div className="admin-inquiry-foot">
                          <span className="td-secondary">
                            Gửi lúc: {new Date(inq.createdAt).toLocaleString('vi-VN')}
                          </span>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn-admin-outline btn-admin-sm"
                              onClick={() => toggleInquiryStatus(inq.id)}
                            >
                              {inq.status === 'Đã tư vấn' ? (
                                <>
                                  <XCircle size={14} /> Đánh dấu chưa xử lý
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={14} /> Đánh dấu đã tư vấn
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn-icon-action action-danger"
                              title="Xóa yêu cầu"
                              onClick={() => deleteInquiry(inq.id)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================
          MODAL: APPOINTMENT DETAIL
          =================================================================== */}
      {detailAppt && (
        <div className="omni-search-backdrop" onClick={() => setDetailAppt(null)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>
                <FileText size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                Chi Tiết Phiếu Khám {detailAppt.bookingCode}
              </h3>
              <button type="button" className="omni-clear-btn" onClick={() => setDetailAppt(null)} aria-label="Đóng">
                <X size={18} />
              </button>
            </div>
            <div className="doc-modal-content">
              <div className="admin-detail-grid">
                <div><span>Họ và tên:</span><strong>{detailAppt.fullName}</strong></div>
                <div><span>Số điện thoại:</span><strong>{detailAppt.phone}</strong></div>
                <div><span>Giới tính / Năm sinh:</span><strong>{detailAppt.gender} • {detailAppt.birthYear}</strong></div>
                <div><span>Đối tượng:</span><strong>{detailAppt.insuranceType === 'bhyt' ? 'BHYT Thông Tuyến 100%' : 'Khám dịch vụ'}</strong></div>
                <div><span>Chuyên khoa:</span><strong>{detailAppt.specialtyName}</strong></div>
                <div><span>Bác sĩ phụ trách:</span><strong>{detailAppt.doctorName}</strong></div>
                <div><span>Ngày khám:</span><strong>{detailAppt.appointmentDate}</strong></div>
                <div><span>Khung giờ:</span><strong>{detailAppt.timeSlot}</strong></div>
              </div>

              <div className="admin-detail-symptoms">
                <span>Triệu chứng / Ghi chú người bệnh:</span>
                <p>{detailAppt.symptoms || 'Không có ghi chú thêm.'}</p>
              </div>

              <div className="admin-detail-status-bar">
                <span>Trạng thái hiện tại:</span>
                <span className={getStatusBadgeClass(detailAppt.status)}>{detailAppt.status}</span>
              </div>

              <div className="doc-modal-footer">
                {detailAppt.status !== 'Đã xác nhận' && (
                  <button
                    type="button"
                    className="btn-admin-outline"
                    onClick={() => updateApptStatus(detailAppt.bookingCode, 'Đã xác nhận')}
                  >
                    Xác nhận lịch
                  </button>
                )}
                {detailAppt.status !== 'Hoàn thành' && (
                  <button
                    type="button"
                    className="btn-admin-primary"
                    onClick={() => updateApptStatus(detailAppt.bookingCode, 'Hoàn thành')}
                  >
                    Đánh dấu Hoàn thành
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: CREATE APPOINTMENT AT RECEPTION
          =================================================================== */}
      {apptModalOpen && (
        <div className="omni-search-backdrop" onClick={() => setApptModalOpen(false)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>Tiếp Nhận & Tạo Phiếu Khám Mới Tại Quầy</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setApptModalOpen(false)} aria-label="Đóng">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateReceptionAppt} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Họ và tên bệnh nhân *</label>
                  <input
                    type="text"
                    required
                    value={newAppt.fullName}
                    onChange={(e) => setNewAppt({ ...newAppt, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="admin-field">
                  <label>Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={newAppt.phone}
                    onChange={(e) => setNewAppt({ ...newAppt, phone: e.target.value })}
                    placeholder="0901234567"
                  />
                </div>
                <div className="admin-field">
                  <label>Giới tính</label>
                  <select
                    value={newAppt.gender}
                    onChange={(e) => setNewAppt({ ...newAppt, gender: e.target.value })}
                  >
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label>Năm sinh</label>
                  <input
                    type="number"
                    value={newAppt.birthYear}
                    onChange={(e) => setNewAppt({ ...newAppt, birthYear: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Chuyên khoa *</label>
                  <select
                    required
                    value={newAppt.specialtyId}
                    onChange={(e) => setNewAppt({ ...newAppt, specialtyId: e.target.value, doctorId: '' })}
                  >
                    <option value="">-- Chọn chuyên khoa --</option>
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="admin-field">
                  <label>Bác sĩ khám</label>
                  <select
                    value={newAppt.doctorId}
                    onChange={(e) => setNewAppt({ ...newAppt, doctorId: e.target.value })}
                  >
                    <option value="">Phân bổ bác sĩ trực khoa</option>
                    {doctors
                      .filter((d) => !newAppt.specialtyId || d.specialtyId === newAppt.specialtyId)
                      .map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                  </select>
                </div>
                <div className="admin-field">
                  <label>Ngày khám</label>
                  <input
                    type="date"
                    value={newAppt.appointmentDate}
                    onChange={(e) => setNewAppt({ ...newAppt, appointmentDate: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Khung giờ</label>
                  <select
                    value={newAppt.timeSlot}
                    onChange={(e) => setNewAppt({ ...newAppt, timeSlot: e.target.value })}
                  >
                    {ALL_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Đối tượng khám</label>
                <select
                  value={newAppt.insuranceType}
                  onChange={(e) => setNewAppt({ ...newAppt, insuranceType: e.target.value })}
                >
                  <option value="bhyt">BHYT Thông Tuyến Toàn Quốc (100% đúng tuyến)</option>
                  <option value="service">Khám dịch vụ / Yêu cầu</option>
                </select>
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Triệu chứng / Ghi chú tiếp đón</label>
                <textarea
                  rows={3}
                  value={newAppt.symptoms}
                  onChange={(e) => setNewAppt({ ...newAppt, symptoms: e.target.value })}
                  placeholder="Ghi nhận triệu chứng lâm sàng hoặc yêu cầu gói khám..."
                />
              </div>

              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setApptModalOpen(false)}>
                  Hủy
                </button>
                <button type="submit" className="btn-admin-primary">
                  <CheckCircle2 size={15} /> Cấp Mã Phiếu QY7A
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ADD / EDIT DOCTOR
          =================================================================== */}
      {docModal.open && (
        <div
          className="omni-search-backdrop"
          onClick={() => setDocModal({ open: false, editing: null })}
          role="dialog"
          aria-modal="true"
        >
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{docModal.editing ? 'Chỉnh Sửa Hồ Sơ Thầy Thuốc' : 'Thêm Thầy Thuốc Quân Y Mới'}</h3>
              <button
                type="button"
                className="omni-clear-btn"
                onClick={() => setDocModal({ open: false, editing: null })}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveDoctor} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Cấp hàm, Học vị & Họ tên *</label>
                  <input
                    type="text"
                    required
                    value={docForm.name}
                    onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                    placeholder="Thượng tá, BS. CKII. Nguyễn Văn B"
                  />
                </div>
                <div className="admin-field">
                  <label>Chuyên khoa công tác *</label>
                  <select
                    required
                    value={docForm.specialtyId}
                    onChange={(e) => setDocForm({ ...docForm, specialtyId: e.target.value })}
                  >
                    {specialties.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div className="admin-field">
                  <label>Chức vụ</label>
                  <input
                    type="text"
                    value={docForm.title}
                    onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Học hàm / Học vị</label>
                  <input
                    type="text"
                    value={docForm.degree}
                    onChange={(e) => setDocForm({ ...docForm, degree: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Số năm kinh nghiệm</label>
                  <input
                    type="number"
                    value={docForm.expYears}
                    onChange={(e) => setDocForm({ ...docForm, expYears: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Trạng thái trực</label>
                  <select
                    value={docForm.dutyStatus}
                    onChange={(e) => setDocForm({ ...docForm, dutyStatus: e.target.value })}
                  >
                    {DUTY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Lịch khám lâm sàng</label>
                <input
                  type="text"
                  value={docForm.schedule}
                  onChange={(e) => setDocForm({ ...docForm, schedule: e.target.value })}
                />
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Quá trình công tác & Thế mạnh chuyên môn</label>
                <textarea
                  rows={3}
                  value={docForm.workHistory}
                  onChange={(e) => setDocForm({ ...docForm, workHistory: e.target.value })}
                />
              </div>

              <div className="doc-modal-footer">
                <button
                  type="button"
                  className="btn-admin-outline"
                  onClick={() => setDocModal({ open: false, editing: null })}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-admin-primary">
                  Lưu Hồ Sơ Bác Sĩ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ADD / EDIT SPECIALTY
          =================================================================== */}
      {specModal.open && (
        <div
          className="omni-search-backdrop"
          onClick={() => setSpecModal({ open: false, editing: null })}
          role="dialog"
          aria-modal="true"
        >
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{specModal.editing ? 'Cập Nhật Thông Tin Khoa Phòng' : 'Thêm Chuyên Khoa Mới'}</h3>
              <button
                type="button"
                className="omni-clear-btn"
                onClick={() => setSpecModal({ open: false, editing: null })}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveSpecialty} className="doc-modal-content">
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Tên Khoa / Đơn Vị *</label>
                  <input
                    type="text"
                    required
                    value={specForm.name}
                    onChange={(e) => setSpecForm({ ...specForm, name: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Trưởng khoa / Phụ trách</label>
                  <input
                    type="text"
                    value={specForm.lead}
                    onChange={(e) => setSpecForm({ ...specForm, lead: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Nhãn phân loại</label>
                  <input
                    type="text"
                    value={specForm.tag}
                    onChange={(e) => setSpecForm({ ...specForm, tag: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Số lượng Bác sĩ biên chế</label>
                  <input
                    type="number"
                    value={specForm.doctorCount}
                    onChange={(e) => setSpecForm({ ...specForm, doctorCount: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Mô tả chức năng & Nhiệm vụ</label>
                <textarea
                  rows={3}
                  value={specForm.desc}
                  onChange={(e) => setSpecForm({ ...specForm, desc: e.target.value })}
                />
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Danh sách kỹ thuật chuyên sâu (mỗi dòng 1 kỹ thuật)</label>
                <textarea
                  rows={3}
                  value={specForm.proceduresText}
                  onChange={(e) => setSpecForm({ ...specForm, proceduresText: e.target.value })}
                />
              </div>

              <div className="doc-modal-footer">
                <button
                  type="button"
                  className="btn-admin-outline"
                  onClick={() => setSpecModal({ open: false, editing: null })}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-admin-primary">
                  Lưu Thông Tin Khoa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ADD / EDIT ARTICLE
          =================================================================== */}
      {artModal.open && (
        <div
          className="omni-search-backdrop"
          onClick={() => setArtModal({ open: false, editing: null })}
          role="dialog"
          aria-modal="true"
        >
          <div className="doc-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3>{artModal.editing ? 'Chỉnh Sửa Bản Tin' : 'Xuất Bản Bản Tin / Thông Báo Mới'}</h3>
              <button
                type="button"
                className="omni-clear-btn"
                onClick={() => setArtModal({ open: false, editing: null })}
                aria-label="Đóng"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveArticle} className="doc-modal-content">
              <div className="admin-field">
                <label>Tiêu đề bản tin *</label>
                <input
                  type="text"
                  required
                  value={artForm.title}
                  onChange={(e) => setArtForm({ ...artForm, title: e.target.value })}
                  placeholder="Thông báo lịch khám bệnh dịp lễ / Báo cáo kỹ thuật mới..."
                />
              </div>

              <div className="admin-form-grid" style={{ marginTop: '12px' }}>
                <div className="admin-field">
                  <label>Chuyên mục</label>
                  <select
                    value={artForm.category}
                    onChange={(e) => setArtForm({ ...artForm, category: e.target.value })}
                  >
                    <option value="Thành Tựu Y Học Quân Y">Thành Tựu Y Học Quân Y</option>
                    <option value="Hoạt Động Dân Quân Y">Hoạt Động Dân Quân Y</option>
                    <option value="Chính Sách & Chế Độ BHYT">Chính Sách & Chế Độ BHYT</option>
                    <option value="Cẩm Nang Sức Khỏe">Cẩm Nang Sức Khỏe</option>
                  </select>
                </div>
                <div className="admin-field">
                  <label>Đơn vị / Tác giả</label>
                  <input
                    type="text"
                    value={artForm.author}
                    onChange={(e) => setArtForm({ ...artForm, author: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-field" style={{ marginTop: '12px' }}>
                <label>Nội dung tóm tắt *</label>
                <textarea
                  rows={4}
                  required
                  value={artForm.summary}
                  onChange={(e) => setArtForm({ ...artForm, summary: e.target.value })}
                  placeholder="Nội dung chi tiết thông báo hoặc báo cáo khoa học..."
                />
              </div>

              <div className="doc-modal-footer">
                <button
                  type="button"
                  className="btn-admin-outline"
                  onClick={() => setArtModal({ open: false, editing: null })}
                >
                  Hủy
                </button>
                <button type="submit" className="btn-admin-primary">
                  Xuất Bản Lên Cổng Thông Tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
