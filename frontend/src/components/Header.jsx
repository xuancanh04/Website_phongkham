import { useState, useEffect, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Phone, Clock, Calendar, Search, Menu, X, Bell, FileText, Type, ShieldCheck, User, CheckCheck } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { apiRequest, getStoredToken, getStoredUser } from '../services/api';

export default function Header({ onOpenLookup, onOpenSearch }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fontScale, setFontScale] = useState('1');
  const [patientUser, setPatientUser] = useState(() => getStoredUser('PATIENT'));
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    const token = getStoredToken('PATIENT');
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    const res = await apiRequest('/notifications', { role: 'PATIENT' });
    if (res.ok && res.data) {
      setNotifications(res.data.items || []);
      setUnreadCount(res.data.unreadCount || 0);
    }
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      setPatientUser(getStoredUser('PATIENT'));
      loadNotifications();
    };
    loadNotifications();
    window.addEventListener('qy7a-auth-change', syncAuth);
    return () => window.removeEventListener('qy7a-auth-change', syncAuth);
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH', role: 'PATIENT' });
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await apiRequest('/notifications/read-all', { method: 'PATCH', role: 'PATIENT' });
    loadNotifications();
  };

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', fontScale);
  }, [fontScale]);

  const handleFontChange = (scale) => {
    setFontScale(scale);
  };

  return (
    <header className="hosp-portal-header">
      {/* 1. TOP INSTITUTIONAL IDENTITY BAR */}
      <div className="portal-topbar">
        <div className="container portal-topbar-inner">
          {/* Official Emblem & Title */}
          <Link to="/" className="portal-brand-wrap">
            <img 
              src="/logo_7a_brand.png" 
              alt="Logo Bệnh Viện Quân Y 7A - 7a Military Hospital" 
              className="portal-official-logo-img"
            />
            <div className="portal-brand-divider"></div>
            <div className="portal-title-block">
              <div className="portal-parent-org">
                CỤC HẬU CẦN QUÂN KHU 7
              </div>
              <h1 className="portal-main-name">
                BỆNH VIỆN QUÂN Y 7A
              </h1>
              <div className="portal-sub-badges">
                <span className="portal-rank-tag">BỆNH VIỆN ĐA KHOA HẠNG I</span>
                <span className="portal-tag-dot">•</span>
                <span className="portal-slogan-official">“Sự an toàn của người bệnh là ưu tiên hàng đầu của chúng tôi”</span>
              </div>
            </div>
          </Link>

          {/* Right Direct Medical Helplines & Accessibility */}
          <div className="portal-right-stack">
            {/* Row 1: Accessibility, Account, Notifications & Admin */}
            <div className="portal-accessibility-widget" role="group" aria-label="Tiện ích cổng thông tin">
              <Type size={14} className="access-icon" />
              <span className="access-label">Chữ:</span>
              <button 
                type="button" 
                className={`btn-access-font ${fontScale === '0.92' ? 'active' : ''}`}
                onClick={() => handleFontChange('0.92')}
                title="Cỡ chữ nhỏ"
                aria-label="Thu nhỏ cỡ chữ"
              >
                A-
              </button>
              <button 
                type="button" 
                className={`btn-access-font ${fontScale === '1' ? 'active' : ''}`}
                onClick={() => handleFontChange('1')}
                title="Cỡ chữ tiêu chuẩn"
                aria-label="Cỡ chữ tiêu chuẩn"
              >
                A
              </button>
              <button 
                type="button" 
                className={`btn-access-font ${fontScale === '1.14' ? 'active' : ''}`}
                onClick={() => handleFontChange('1.14')}
                title="Cỡ chữ phóng to cho người lớn tuổi"
                aria-label="Phóng to cỡ chữ"
              >
                A+
              </button>
              <Link
                to="/tai-khoan"
                className="btn-topbar-patient"
                title="Tài khoản bệnh nhân & Lịch hẹn cá nhân"
              >
                <User size={13} />
                <span>{patientUser ? patientUser.fullName.split(' ').slice(-2).join(' ') : 'Tài khoản'}</span>
              </Link>
              {patientUser && (
                <div className="notif-bell-wrap">
                  <button
                    type="button"
                    className="btn-notif-bell"
                    onClick={() => setNotifOpen(!notifOpen)}
                    aria-label="Thông báo lịch khám"
                  >
                    <Bell size={15} />
                    {unreadCount > 0 && <span className="notif-badge-dot">{unreadCount}</span>}
                  </button>
                  {notifOpen && (
                    <div className="notif-dropdown" onClick={(e) => e.stopPropagation()}>
                      <div className="notif-dropdown-head">
                        <strong>Thông báo ({unreadCount} mới)</strong>
                        {unreadCount > 0 && (
                          <button type="button" onClick={handleMarkAllRead}>
                            <CheckCheck size={13} /> Đọc hết
                          </button>
                        )}
                      </div>
                      <div className="notif-dropdown-body">
                        {notifications.length === 0 ? (
                          <p className="notif-empty">Chưa có thông báo nhắc lịch nào.</p>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`notif-item ${n.isRead ? '' : 'unread'}`}
                              onClick={() => handleMarkRead(n.id)}
                            >
                              <strong>{n.title}</strong>
                              <p>{n.message}</p>
                              <span>{new Date(n.createdAt).toLocaleString('vi-VN')}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <Link
                to="/admin"
                className="btn-topbar-admin"
                title="Đăng nhập Cổng Quản Trị Nội Bộ Bệnh Viện Quân Y 7A"
              >
                <ShieldCheck size={13} />
                <span>Quản trị</span>
              </Link>
            </div>

            {/* Row 2: Direct Medical Helplines */}
            <div className="portal-helplines">
              <div className="helpline-card emergency-helpline">
                <div className="helpline-icon pulse-red">
                  <Phone size={18} />
                </div>
                <div>
                  <span className="helpline-label">TRỰC BAN CẤP CỨU 24/7</span>
                  <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="helpline-num text-danger">
                    {CLINIC_INFO.emergencyPhone}
                  </a>
                </div>
              </div>

              <div className="helpline-divider"></div>

              <div className="helpline-card">
                <div className="helpline-icon bg-navy-soft">
                  <Clock size={18} />
                </div>
                <div>
                  <span className="helpline-label">TỔNG ĐÀI ĐẶT KHÁM & BHYT</span>
                  <a href={`tel:${CLINIC_INFO.hotline}`} className="helpline-num text-navy">
                    {CLINIC_INFO.hotline}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR (DEEP MILITARY NAVY) */}
      <nav className="portal-navbar">
        <div className="container portal-nav-inner">
          <ul className="portal-menu">
            <li className="portal-menu-item">
              <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>
                Trang chủ
              </NavLink>
            </li>
            <li className="portal-menu-item">
              <NavLink to="/chuyen-khoa" className={({ isActive }) => isActive ? 'active' : ''}>
                Chuyên khoa
              </NavLink>
            </li>
            <li className="portal-menu-item">
              <NavLink to="/bac-si" className={({ isActive }) => isActive ? 'active' : ''}>
                Bác sĩ Quân Y
              </NavLink>
            </li>
            <li className="portal-menu-item">
              <NavLink to="/bang-gia" className={({ isActive }) => isActive ? 'active' : ''}>
                Bảng giá & BHYT
              </NavLink>
            </li>
            <li className="portal-menu-item">
              <NavLink to="/tin-tuc" className={({ isActive }) => isActive ? 'active' : ''}>
                Tin tức & Hoạt động
              </NavLink>
            </li>
            <li className="portal-menu-item">
              <NavLink to="/lien-he" className={({ isActive }) => isActive ? 'active' : ''}>
                Liên hệ
              </NavLink>
            </li>
          </ul>

          <div className="portal-nav-actions">
            <button 
              type="button" 
              className="btn-portal-lookup-search"
              onClick={onOpenSearch}
              title="Tìm kiếm nhanh chuyên khoa, bác sĩ, kỹ thuật (Ctrl + K)"
              aria-label="Tìm kiếm nhanh toàn cổng thông tin"
            >
              <Search size={14} />
              <span className="search-text-desk">Tìm nhanh</span>
              <kbd className="nav-kbd">Ctrl K</kbd>
            </button>

            <button 
              type="button" 
              className="btn-portal-lookup"
              onClick={onOpenLookup}
              title="Tra cứu thông tin phiếu khám đã đăng ký"
            >
              <FileText size={14} />
              <span>Tra cứu hồ sơ</span>
            </button>

            <Link 
              to="/dat-lich" 
              className="btn-portal-booking"
            >
              <Calendar size={15} />
              <span>ĐĂNG KÝ KHÁM</span>
            </Link>

            <button 
              type="button"
              className="portal-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="portal-mobile-drawer">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Trang chủ</Link>
            <Link to="/chuyen-khoa" onClick={() => setMobileMenuOpen(false)}>Chuyên khoa</Link>
            <Link to="/bac-si" onClick={() => setMobileMenuOpen(false)}>Bác sĩ Quân Y</Link>
            <Link to="/bang-gia" onClick={() => setMobileMenuOpen(false)}>Bảng giá & BHYT</Link>
            <Link to="/tin-tuc" onClick={() => setMobileMenuOpen(false)}>Tin tức & Hoạt động</Link>
            <Link to="/lien-he" onClick={() => setMobileMenuOpen(false)}>Liên hệ & Bản đồ viện</Link>
            <Link to="/tai-khoan" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--portal-teal)', fontWeight: 800 }}>
              Tài khoản Bệnh nhân & Lịch hẹn
            </Link>
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--portal-navy)', fontWeight: 800 }}>
              Cổng Quản Trị Nội Bộ (Admin)
            </Link>
            <div className="mobile-action-group">
              <button 
                type="button" 
                className="btn-portal-lookup"
                style={{ flex: 1 }}
                onClick={() => { setMobileMenuOpen(false); onOpenSearch(); }}
              >
                <Search size={14} style={{ marginRight: '4px' }} />
                Tìm kiếm
              </button>
              <button 
                type="button" 
                className="btn-portal-lookup"
                style={{ flex: 1 }}
                onClick={() => { setMobileMenuOpen(false); onOpenLookup(); }}
              >
                <FileText size={14} style={{ marginRight: '4px' }} />
                Tra cứu
              </button>
              <Link 
                to="/dat-lich"
                className="btn-portal-booking"
                style={{ flex: 1, textAlign: 'center' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Đăng ký khám
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 3. BREAKING INSTITUTIONAL ANNOUNCEMENT TICKER */}
      <div className="portal-marquee-bar">
        <div className="container portal-marquee-inner">
          <div className="marquee-badge">
            <Bell size={13} />
            <span>THÔNG BÁO BỆNH VIỆN</span>
          </div>
          <div className="marquee-text-wrap">
            <div className="marquee-text-content">
              <span>★ Bệnh Viện Quân Y 7A tiếp nhận khám chữa bệnh <strong>BHYT THÔNG TUYẾN TOÀN QUỐC</strong> cho mọi công dân và cán bộ chiến sĩ — Hưởng 100% quyền lợi đúng tuyến không cần giấy chuyển viện.</span>
              <span className="marquee-sep">|</span>
              <span>★ Khoa Hồi Sức Cấp Cứu trực chiến 24/24 tiếp nhận mọi ca cấp cứu ngoại viện: <strong>(028) 3923 7801</strong>.</span>
              <span className="marquee-sep">|</span>
              <span>★ Địa chỉ: Số 466 Nguyễn Trãi, Phường 8, Quận 5, TP. Hồ Chí Minh.</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
