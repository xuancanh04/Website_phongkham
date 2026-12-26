import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Lock,
  Phone,
  Mail,
  Calendar,
  QrCode,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Edit3
} from 'lucide-react';
import {
  apiRequest,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  STATUS_LABELS
} from '../services/api';
import { TIME_SLOTS } from '../data/clinicData';

const ALL_SLOTS = [...TIME_SLOTS.morning, ...TIME_SLOTS.afternoon];

export default function AccountPage() {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [user, setUser] = useState(() => getStoredUser('PATIENT'));
  const [authMode, setAuthMode] = useState(modeParam); // 'login' | 'register'
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'profile'

  useEffect(() => {
    setAuthMode(modeParam);
  }, [modeParam]);

  // Login / Register forms
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    gender: 'MALE',
    address: '',
    bhytNumber: ''
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    address: '',
    cccdNumber: '',
    bhytNumber: ''
  });
  const [profileMsg, setProfileMsg] = useState('');

  // Appointments
  const [appointments, setAppointments] = useState([]);
  const [apptLoading, setApptLoading] = useState(false);
  const [qrModalAppt, setQrModalAppt] = useState(null);
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ appointmentDate: '', timeSlot: '' });

  const loadMyData = useCallback(async () => {
    const token = getStoredToken('PATIENT');
    if (!token) return;

    setApptLoading(true);
    const [meRes, apptRes] = await Promise.all([
      apiRequest('/auth/me', { role: 'PATIENT' }),
      apiRequest('/appointments/my', { role: 'PATIENT' })
    ]);

    if (meRes.ok && meRes.data) {
      setUser(meRes.data);
      setStoredAuth('PATIENT', token, meRes.data);
      setProfileForm({
        fullName: meRes.data.fullName || '',
        address: meRes.data.address || '',
        cccdNumber: meRes.data.cccdNumber || '',
        bhytNumber: meRes.data.bhytNumber || ''
      });
    }

    if (apptRes.ok && Array.isArray(apptRes.data)) {
      setAppointments(apptRes.data);
    }
    setApptLoading(false);
  }, []);

  useEffect(() => {
    if (user?.id) {
      loadMyData();
    }
  }, [user?.id, loadMyData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: loginForm,
      token: ''
    });
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError(res.message || 'Đăng nhập thất bại');
      return;
    }

    setStoredAuth('PATIENT', res.data.accessToken, res.data.user);
    setUser(res.data.user);
  };

  const handleDemoPatientLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { identifier: 'benhnhan.demo@gmail.com', password: 'BenhNhan@2026' },
      token: ''
    });
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError(res.message || 'Không thể kết nối Backend API (hãy chạy npm run dev trong backend/)');
      return;
    }

    setStoredAuth('PATIENT', res.data.accessToken, res.data.user);
    setUser(res.data.user);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: regForm,
      token: ''
    });
    setAuthLoading(false);

    if (!res.ok) {
      setAuthError(res.errors?.[0]?.message || res.message || 'Đăng ký thất bại');
      return;
    }

    setStoredAuth('PATIENT', res.data.accessToken, res.data.user);
    setUser(res.data.user);
  };

  const handleLogout = () => {
    setStoredAuth('PATIENT', null, null);
    setUser(null);
    setAppointments([]);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    const res = await apiRequest('/auth/me', {
      method: 'PUT',
      body: {
        fullName: profileForm.fullName,
        address: profileForm.address || null,
        cccdNumber: profileForm.cccdNumber || null,
        bhytNumber: profileForm.bhytNumber || null
      },
      role: 'PATIENT'
    });
    if (res.ok) {
      setUser(res.data);
      setStoredAuth('PATIENT', getStoredToken('PATIENT'), res.data);
      setProfileMsg('Đã cập nhật hồ sơ cá nhân thành công!');
    } else {
      setProfileMsg(res.message || 'Không thể cập nhật hồ sơ');
    }
  };

  const handleCancelAppt = async (appt) => {
    if (!window.confirm(`Bạn chắc chắn muốn hủy phiếu khám ${appt.bookingCode}?`)) return;
    const res = await apiRequest(`/appointments/${appt.id}/cancel`, {
      method: 'PATCH',
      body: { reason: 'Bệnh nhân tự hủy trên cổng thông tin' },
      role: 'PATIENT'
    });
    if (res.ok) {
      loadMyData();
    } else {
      alert(res.message);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (!rescheduleAppt) return;
    const res = await apiRequest(`/appointments/${rescheduleAppt.id}/reschedule`, {
      method: 'PATCH',
      body: rescheduleForm,
      role: 'PATIENT'
    });
    if (res.ok) {
      setRescheduleAppt(null);
      loadMyData();
    } else {
      alert(res.message || 'Không thể đổi lịch');
    }
  };

  return (
    <div className="portal-subpage">
      <div className="portal-page-header">
        <div className="container">
          <nav className="portal-breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Tài khoản & Lịch hẹn của tôi</span>
          </nav>
          <h1 className="page-header-title">
            Hồ Sơ Bệnh Nhân & Quản Lý Phiếu Khám Điện Tử
          </h1>
          <p className="page-header-desc">
            Đăng nhập để quản lý lịch hẹn khám bệnh tại Bệnh Viện Quân Y 7A, xem mã QR Check-in,
            nhận thông báo nhắc lịch tự động và lưu sẵn thông tin thẻ BHYT.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '36px 20px 80px 20px' }}>
        {!user ? (
          <div className="patient-auth-shell">
            <aside className="patient-auth-aside">
              <span className="patient-auth-badge">CỔNG BỆNH NHÂN ĐIỆN TỬ</span>
              <h2>Chăm sóc sức khỏe chủ động tại BV Quân y 7A</h2>
              <p className="patient-auth-lead">
                Quản lý trọn vẹn hồ sơ khám chữa bệnh và tiết kiệm thời gian chờ đợi tại quầy tiếp đón.
              </p>
              <ul className="patient-auth-perks">
                <li>
                  <QrCode size={18} />
                  <div>
                    <strong>Check-in QR 1 chạm</strong>
                    <span>Quét mã trực tiếp tại sảnh khám không cần lấy số giấy</span>
                  </div>
                </li>
                <li>
                  <Calendar size={18} />
                  <div>
                    <strong>Theo dõi & đổi lịch linh hoạt</strong>
                    <span>Chủ động xem giờ khám, bác sĩ phụ trách và phòng khám</span>
                  </div>
                </li>
                <li>
                  <ShieldCheck size={18} />
                  <div>
                    <strong>Lưu sẵn thông tin BHYT</strong>
                    <span>Tự động điền thông tin cho các lần đặt lịch tiếp theo</span>
                  </div>
                </li>
              </ul>
            </aside>

            <div className="patient-auth-card">
            <div className="patient-auth-tabs">
              <button
                type="button"
                className={authMode === 'login' ? 'active' : ''}
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                className={authMode === 'register' ? 'active' : ''}
                onClick={() => { setAuthMode('register'); setAuthError(''); }}
              >
                Đăng Ký Tài Khoản Mới
              </button>
            </div>

            {authError && (
              <div className="admin-login-error" style={{ marginBottom: '16px' }}>
                <XCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="admin-login-form">
                <div className="admin-field">
                  <label>Email hoặc Số điện thoại</label>
                  <div className="admin-input-icon">
                    <Mail size={16} />
                    <input
                      type="text"
                      required
                      placeholder="benhnhan.demo@gmail.com hoặc 0903456789"
                      value={loginForm.identifier}
                      onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Mật khẩu</label>
                  <div className="admin-input-icon">
                    <Lock size={16} />
                    <input
                      type="password"
                      required
                      placeholder="Nhập mật khẩu"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-admin-primary btn-full" disabled={authLoading}>
                  <User size={16} />
                  <span>{authLoading ? 'Đang xác thực...' : 'Đăng Nhập Tài Khoản'}</span>
                </button>
                <button
                  type="button"
                  className="btn-admin-outline btn-full"
                  onClick={handleDemoPatientLogin}
                  disabled={authLoading}
                >
                  <span>Đăng nhập nhanh (Tài khoản Bệnh nhân mẫu)</span>
                </button>
                <div className="admin-demo-credentials">
                  <div><strong>Tài khoản mẫu (Seed DB):</strong></div>
                  <div><code>benhnhan.demo@gmail.com</code> / <code>BenhNhan@2026</code></div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="admin-login-form">
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Họ và tên *</label>
                    <input
                      type="text"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      placeholder="Nguyễn Văn An"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Số điện thoại *</label>
                    <input
                      type="tel"
                      required
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      placeholder="0901234567"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Email *</label>
                    <input
                      type="email"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      placeholder="email@gmail.com"
                    />
                  </div>
                  <div className="admin-field">
                    <label>Mật khẩu (tối thiểu 6 ký tự) *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-field">
                  <label>Số thẻ BHYT (nếu có)</label>
                  <input
                    type="text"
                    value={regForm.bhytNumber}
                    onChange={(e) => setRegForm({ ...regForm, bhytNumber: e.target.value })}
                    placeholder="VD: DN4790123456789"
                  />
                </div>
                <button type="submit" className="btn-admin-primary btn-full" disabled={authLoading}>
                  <ShieldCheck size={16} />
                  <span>{authLoading ? 'Đang tạo tài khoản...' : 'Đăng Ký Tài Khoản'}</span>
                </button>
              </form>
            )}
            </div>
          </div>
        ) : (
          <div className="patient-dashboard-wrap">
            {/* User Header Strip */}
            <div className="patient-profile-banner">
              <div className="patient-banner-left">
                <div className="patient-avatar-circle">
                  <User size={26} />
                </div>
                <div>
                  <h2>{user.fullName}</h2>
                  <p>
                    <Phone size={13} /> {user.phone} &nbsp;•&nbsp;
                    <Mail size={13} /> {user.email}
                    {user.bhytNumber && <> &nbsp;•&nbsp; <strong>BHYT:</strong> {user.bhytNumber}</>}
                  </p>
                </div>
              </div>
              <div className="patient-banner-actions">
                <Link to="/dat-lich" className="btn-portal-booking">
                  <Calendar size={15} />
                  <span>Đặt lịch mới</span>
                </Link>
                <button type="button" className="btn-admin-outline" onClick={handleLogout}>
                  <LogOut size={15} />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="page-filter-bar" style={{ marginTop: '20px' }}>
              <button
                type="button"
                className={`portal-filter-btn ${activeTab === 'appointments' ? 'active' : ''}`}
                onClick={() => setActiveTab('appointments')}
              >
                Lịch hẹn của tôi ({appointments.length})
              </button>
              <button
                type="button"
                className={`portal-filter-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                Cập nhật hồ sơ & BHYT
              </button>
              <button
                type="button"
                className="btn-admin-ghost"
                style={{ marginLeft: 'auto' }}
                onClick={loadMyData}
              >
                <RefreshCw size={14} /> Làm mới
              </button>
            </div>

            {activeTab === 'appointments' ? (
              apptLoading ? (
                <div className="portal-no-results-box">Đang tải danh sách lịch hẹn...</div>
              ) : appointments.length === 0 ? (
                <div className="portal-no-results-box">
                  <Calendar size={36} className="text-muted" />
                  <h3>Bạn chưa có lịch hẹn khám nào</h3>
                  <p>Đặt lịch khám trực tuyến ngay để nhận mã QR Check-in ưu tiên tại Bệnh Viện Quân Y 7A.</p>
                  <Link to="/dat-lich" className="btn-portal-booking" style={{ display: 'inline-flex' }}>
                    Đặt lịch khám ngay
                  </Link>
                </div>
              ) : (
                <div className="patient-appts-grid">
                  {appointments.map((appt) => (
                    <div key={appt.id} className="patient-appt-card">
                      <div className="patient-appt-head">
                        <code className="admin-code-pill">{appt.bookingCode}</code>
                        <span className={`admin-badge badge-${appt.status === 'COMPLETED' ? 'completed' : appt.status === 'CANCELLED' ? 'cancelled' : appt.status === 'CHECKED_IN' ? 'active' : 'confirmed'}`}>
                          {STATUS_LABELS[appt.status] || appt.status}
                        </span>
                      </div>
                      <h4>{appt.specialty?.name}</h4>
                      <p className="patient-appt-doc">{appt.doctor?.fullName}</p>
                      <div className="patient-appt-meta">
                        <div><Clock size={14} /> <strong>{appt.appointmentDate}</strong> • {appt.timeSlot}</div>
                        {appt.room && (
                          <div><strong>Phòng:</strong> {appt.room.roomCode} - {appt.room.name} (Tầng {appt.room.floor})</div>
                        )}
                      </div>
                      <div className="patient-appt-actions">
                        <button
                          type="button"
                          className="btn-admin-primary btn-admin-sm"
                          onClick={() => setQrModalAppt(appt)}
                        >
                          <QrCode size={14} /> Xem mã QR
                        </button>
                        {appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED' && (
                          <>
                            <button
                              type="button"
                              className="btn-admin-outline btn-admin-sm"
                              onClick={() => {
                                setRescheduleAppt(appt);
                                setRescheduleForm({
                                  appointmentDate: appt.appointmentDate,
                                  timeSlot: appt.timeSlot
                                });
                              }}
                            >
                              <Edit3 size={14} /> Đổi lịch
                            </button>
                            <button
                              type="button"
                              className="btn-icon-action action-danger"
                              title="Hủy lịch hẹn"
                              onClick={() => handleCancelAppt(appt)}
                            >
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <form onSubmit={handleUpdateProfile} className="admin-panel" style={{ maxWidth: '640px' }}>
                <h3 style={{ marginBottom: '16px' }}>Cập Nhật Thông Tin Cá Nhân & Thẻ BHYT</h3>
                {profileMsg && (
                  <div style={{ padding: '10px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', borderRadius: '8px', marginBottom: '14px', fontSize: '0.84rem' }}>
                    <CheckCircle2 size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                    {profileMsg}
                  </div>
                )}
                <div className="admin-form-grid">
                  <div className="admin-field">
                    <label>Họ và tên</label>
                    <input
                      type="text"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Số CCCD</label>
                    <input
                      type="text"
                      value={profileForm.cccdNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, cccdNumber: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Số thẻ BHYT</label>
                    <input
                      type="text"
                      value={profileForm.bhytNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, bhytNumber: e.target.value })}
                    />
                  </div>
                  <div className="admin-field">
                    <label>Địa chỉ</label>
                    <input
                      type="text"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-admin-primary" style={{ marginTop: '16px' }}>
                  Lưu Thay Đổi
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* QR Pass Modal */}
      {qrModalAppt && (
        <div className="omni-search-backdrop" onClick={() => setQrModalAppt(null)}>
          <div className="doc-modal-container" style={{ maxWidth: '420px', textAlign: 'center', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '6px' }}>PHIẾU KHÁM ĐIỆN TỬ QUÂN Y 7A</h3>
            <code className="admin-code-pill" style={{ fontSize: '1rem' }}>{qrModalAppt.bookingCode}</code>
            {qrModalAppt.qrCodeDataUrl ? (
              <img
                src={qrModalAppt.qrCodeDataUrl}
                alt={`QR ${qrModalAppt.bookingCode}`}
                style={{ width: '210px', height: '210px', margin: '16px auto', display: 'block', border: '1px solid #cbd9ea', borderRadius: '8px' }}
              />
            ) : (
              <div style={{ padding: '30px', color: 'var(--text-muted)' }}>
                <QrCode size={80} />
                <p>Mã Check-in: {qrModalAppt.qrToken}</p>
              </div>
            )}
            <p style={{ fontSize: '0.84rem', color: 'var(--text-body)', marginBottom: '12px' }}>
              <strong>{qrModalAppt.specialty?.name}</strong><br />
              {qrModalAppt.doctor?.fullName}<br />
              Ngày <strong>{qrModalAppt.appointmentDate}</strong> lúc <strong>{qrModalAppt.timeSlot}</strong>
            </p>
            <button type="button" className="btn-admin-primary btn-full" onClick={() => setQrModalAppt(null)}>
              Đóng phiếu
            </button>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleAppt && (
        <div className="omni-search-backdrop" onClick={() => setRescheduleAppt(null)}>
          <div className="doc-modal-container" style={{ maxWidth: '460px', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '14px' }}>Đổi Lịch Hẹn {rescheduleAppt.bookingCode}</h3>
            <form onSubmit={handleRescheduleSubmit} className="admin-login-form">
              <div className="admin-field">
                <label>Ngày khám mới</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={rescheduleForm.appointmentDate}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, appointmentDate: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label>Khung giờ mới</label>
                <select
                  value={rescheduleForm.timeSlot}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })}
                >
                  {ALL_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div className="doc-modal-footer">
                <button type="button" className="btn-admin-outline" onClick={() => setRescheduleAppt(null)}>Hủy</button>
                <button type="submit" className="btn-admin-primary">Xác nhận đổi lịch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
