import { useState, useEffect, useCallback } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Calendar,
  Search,
  Menu,
  X,
  Bell,
  FileText,
  ShieldCheck,
  User,
  CheckCheck
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { apiRequest, getStoredToken, getStoredUser } from '../services/api';

export default function Header({ onOpenLookup, onOpenSearch }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  return (
    <header className="modern-site-header">
      {/* 1. SLIM UTILITY BAR */}
      <div className="modern-utility-bar">
        <div className="container modern-utility-inner">
          <div className="modern-utility-left">
            <span className="utility-location">
              <MapPin size={13} />
              <span>466 Nguyễn Trãi, P.8, Q.5, TP.HCM</span>
            </span>
            <span className="utility-sep">•</span>
            <span className="utility-org">Bệnh viện Đa khoa Hạng I Quân khu 7 · BHYT thông tuyến toàn quốc</span>
          </div>

          <div className="modern-utility-right">
            <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="utility-phone emergency">
              <Phone size={12} />
              <span>Cấp cứu 24/7: <strong>{CLINIC_INFO.emergencyPhone}</strong></span>
            </a>
            <a href={`tel:${CLINIC_INFO.hotline}`} className="utility-phone">
              <span>Tổng đài: <strong>{CLINIC_INFO.hotline}</strong></span>
            </a>

            <div className="utility-auth-group">
              <Link to="/tai-khoan" className="utility-auth-link">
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
                    <Bell size={14} />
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

              <Link to="/admin" className="utility-auth-link admin">
                <ShieldCheck size={13} />
                <span>Quản trị</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MODERN CLEAN WHITE NAVBAR */}
      <nav className="modern-navbar">
        <div className="container modern-navbar-inner">
          <Link to="/" className="modern-brand">
            <img
              src="/logo_7a_brand.png"
              alt="Logo Bệnh viện Quân y 7A"
              className="modern-brand-logo"
            />
            <div className="modern-brand-text">
              <strong>Bệnh viện Quân y 7A</strong>
              <span>Cục Hậu cần Quân khu 7</span>
            </div>
          </Link>

          <ul className="modern-nav-menu">
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                Trang chủ
              </NavLink>
            </li>
            <li>
              <NavLink to="/chuyen-khoa" className={({ isActive }) => (isActive ? 'active' : '')}>
                Chuyên khoa
              </NavLink>
            </li>
            <li>
              <NavLink to="/bac-si" className={({ isActive }) => (isActive ? 'active' : '')}>
                Bác sĩ
              </NavLink>
            </li>
            <li>
              <NavLink to="/bang-gia" className={({ isActive }) => (isActive ? 'active' : '')}>
                Bảng giá &amp; BHYT
              </NavLink>
            </li>
            <li>
              <NavLink to="/tin-tuc" className={({ isActive }) => (isActive ? 'active' : '')}>
                Tin tức
              </NavLink>
            </li>
            <li>
              <NavLink to="/lien-he" className={({ isActive }) => (isActive ? 'active' : '')}>
                Liên hệ
              </NavLink>
            </li>
          </ul>

          <div className="modern-nav-actions">
            <button
              type="button"
              className="modern-icon-btn"
              onClick={onOpenSearch}
              title="Tìm kiếm nhanh (Ctrl + K)"
              aria-label="Tìm kiếm nhanh"
            >
              <Search size={16} />
              <span className="modern-btn-label">Tìm kiếm</span>
            </button>

            <button
              type="button"
              className="modern-icon-btn"
              onClick={onOpenLookup}
              title="Tra cứu phiếu khám"
            >
              <FileText size={16} />
              <span className="modern-btn-label">Tra cứu</span>
            </button>

            <Link to="/dat-lich" className="modern-cta-btn">
              <Calendar size={15} />
              <span>Đặt lịch khám</span>
            </Link>

            <button
              type="button"
              className="portal-mobile-toggle modern-mobile-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="portal-mobile-drawer">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Trang chủ</Link>
            <Link to="/chuyen-khoa" onClick={() => setMobileMenuOpen(false)}>Chuyên khoa</Link>
            <Link to="/bac-si" onClick={() => setMobileMenuOpen(false)}>Đội ngũ Bác sĩ</Link>
            <Link to="/bang-gia" onClick={() => setMobileMenuOpen(false)}>Bảng giá &amp; BHYT</Link>
            <Link to="/tin-tuc" onClick={() => setMobileMenuOpen(false)}>Tin tức &amp; Hoạt động</Link>
            <Link to="/lien-he" onClick={() => setMobileMenuOpen(false)}>Liên hệ &amp; Bản đồ</Link>
            <Link to="/tai-khoan" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--portal-navy)', fontWeight: 700 }}>
              Tài khoản Bệnh nhân
            </Link>
            <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--portal-navy-deep)', fontWeight: 700 }}>
              Cổng Quản trị (Admin)
            </Link>
            <div className="mobile-action-group">
              <button
                type="button"
                className="modern-icon-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setMobileMenuOpen(false); onOpenSearch(); }}
              >
                <Search size={15} />
                <span>Tìm kiếm</span>
              </button>
              <button
                type="button"
                className="modern-icon-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => { setMobileMenuOpen(false); onOpenLookup(); }}
              >
                <FileText size={15} />
                <span>Tra cứu</span>
              </button>
              <Link
                to="/dat-lich"
                className="modern-cta-btn"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Đặt lịch</span>
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
