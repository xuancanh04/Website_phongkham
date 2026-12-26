import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Calendar,
  Search,
  Menu,
  X,
  FileText
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

export default function Header({ onOpenLookup, onOpenSearch }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bv7a-header">
      {/* 1. TOP INSTITUTIONAL WHITE BANNER */}
      <div className="bv7a-topbar">
        <div className="container bv7a-topbar-inner">
          {/* Left: Official Header Banner Image */}
          <Link to="/" className="bv7a-brand bv7a-brand-banner-link" aria-label="Trang chủ Bệnh viện Quân y 7A">
            <img
              src="/header_banner_7a.jpg"
              alt="Cục Hậu Cần Quân Khu 7 - Bệnh viện Quân y 7A"
              className="bv7a-brand-banner-img"
            />
          </Link>

          {/* Right: Search + Address & Hotline */}
          <div className="bv7a-topbar-right">
            <div className="bv7a-top-actions">
              <button
                type="button"
                className="bv7a-search-box"
                onClick={onOpenSearch}
                title="Tìm kiếm nhanh (Ctrl + K)"
              >
                <Search size={14} />
                <span>Từ khóa tìm kiếm</span>
                <span className="bv7a-search-btn">TÌM</span>
              </button>

              <div className="bv7a-auth-links">
                <Link to="/tai-khoan?mode=register" className="bv7a-lookup-link">
                  ĐĂNG KÝ
                </Link>
                <span className="bv7a-lookup-sep">/</span>
                <Link to="/tai-khoan?mode=login" className="bv7a-lookup-link">
                  ĐĂNG NHẬP
                </Link>
              </div>
            </div>

            <div className="bv7a-contact-row">
              <div className="bv7a-contact-item">
                <MapPin size={15} className="bv7a-icon-red" />
                <div>
                  <span className="bv7a-contact-label">Địa chỉ Bệnh viện Quân y 7A</span>
                  <strong>466 Nguyễn Trãi, P.8, Q.5, TP.HCM</strong>
                </div>
              </div>

              <div className="bv7a-contact-item">
                <Phone size={15} className="bv7a-icon-red" />
                <div>
                  <span className="bv7a-contact-label">Hotline tư vấn</span>
                  <a href={`tel:${CLINIC_INFO.hotline}`} className="bv7a-hotline-num">
                    {CLINIC_INFO.hotline}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. STICKY GREEN NAVIGATION BAR (#258859) */}
      <nav className="bv7a-navbar">
        <div className="container bv7a-navbar-inner">
          <ul className="bv7a-nav-menu">
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                Trang chủ
              </NavLink>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/gioi-thieu" className={({ isActive }) => (isActive ? 'active' : '')}>
                Giới thiệu
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/gioi-thieu">Tổng quan</Link></li>
                <li><Link to="/chuyen-khoa">Hoạt động chuyên môn</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/dau-thau" className={({ isActive }) => (isActive ? 'active' : '')}>
                Đấu thầu
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/dau-thau">Thư mời chào giá</Link></li>
                <li><Link to="/dau-thau">Thông tin mua sắm</Link></li>
                <li><Link to="/dau-thau">Thông tin đấu giá tài sản</Link></li>
                <li><Link to="/dau-thau">Thông tin đấu thầu</Link></li>
                <li><Link to="/dau-thau">Thư mời quan tâm</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/chuyen-khoa" className={({ isActive }) => (isActive ? 'active' : '')}>
                Kỹ thuật
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/chuyen-khoa">Khu Chẩn đoán và Điều trị Kỹ thuật cao</Link></li>
                <li><Link to="/chuyen-khoa">Khoa Cấp cứu</Link></li>
                <li><Link to="/chuyen-khoa">Khoa Khám bệnh</Link></li>
                <li><Link to="/chuyen-khoa">A1 - Khoa Nội Tim - Thận - Khớp</Link></li>
                <li><Link to="/chuyen-khoa">A2 - Khoa Nội Tiêu hóa - Bệnh máu</Link></li>
                <li><Link to="/chuyen-khoa">A3 - Khoa Nội Thần kinh</Link></li>
                <li><Link to="/chuyen-khoa">A4 - Khoa Nội Truyền nhiễm - Da liễu</Link></li>
                <li><Link to="/chuyen-khoa">A5 - Khoa Y học cổ truyền</Link></li>
                <li><Link to="/chuyen-khoa">A14 - Lọc máu</Link></li>
                <li><Link to="/chuyen-khoa">B1 - Khoa Chấn thương - Chỉnh hình</Link></li>
                <li><Link to="/chuyen-khoa">B2 - Khoa Ngoại chung</Link></li>
                <li><Link to="/chuyen-khoa">Khoa Mắt</Link></li>
                <li><Link to="/chuyen-khoa">Khoa Tai - Mũi - Họng</Link></li>
                <li><Link to="/chuyen-khoa">Khoa Răng - Hàm - Mặt</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/bang-gia" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dịch vụ
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/dat-lich">Khám bệnh theo yêu cầu</Link></li>
                <li><Link to="/bang-gia">Bảng giá dịch vụ</Link></li>
                <li><Link to="/chuyen-khoa">Phụ sản An Đông</Link></li>
                <li><Link to="/chuyen-khoa">Đơn vị Chấn thương chỉnh hình</Link></li>
                <li><Link to="/chuyen-khoa">Đơn vị Tạo hình thẩm mỹ</Link></li>
                <li><Link to="/chuyen-khoa">Phòng chụp MRI</Link></li>
                <li><Link to="/lien-he">Chăm sóc khách hàng</Link></li>
                <li><Link to="/tin-tuc">Đào tạo - Nghiên cứu khoa học</Link></li>
                <li><Link to="/tin-tuc">Thông báo</Link></li>
                <li><Link to="/truyen-thong">Thư viện</Link></li>
                <li><Link to="/dau-thau">Đấu thầu</Link></li>
              </ul>
            </li>
            <li>
              <NavLink to="/tin-tuc" className={({ isActive }) => (isActive ? 'active' : '')}>
                Tin tức
              </NavLink>
            </li>
            <li>
              <NavLink to="/truyen-thong" className={({ isActive }) => (isActive ? 'active' : '')}>
                Truyền thông
              </NavLink>
            </li>
            <li>
              <NavLink to="/hoi-dap" className={({ isActive }) => (isActive ? 'active' : '')}>
                Hỏi đáp
              </NavLink>
            </li>
            <li>
              <NavLink to="/lien-he" className={({ isActive }) => (isActive ? 'active' : '')}>
                Liên hệ
              </NavLink>
            </li>
          </ul>

          <div className="bv7a-nav-right">
            <Link to="/dat-lich" className="bv7a-booking-cta">
              <Calendar size={15} />
              <span>Đặt lịch khám</span>
            </Link>

            <button
              type="button"
              className="portal-mobile-toggle"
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
            <Link to="/gioi-thieu" onClick={() => setMobileMenuOpen(false)}>Giới thiệu</Link>
            <Link to="/dau-thau" onClick={() => setMobileMenuOpen(false)}>Đấu thầu</Link>
            <Link to="/chuyen-khoa" onClick={() => setMobileMenuOpen(false)}>Kỹ thuật</Link>
            <Link to="/bang-gia" onClick={() => setMobileMenuOpen(false)}>Dịch vụ</Link>
            <Link to="/tin-tuc" onClick={() => setMobileMenuOpen(false)}>Tin tức</Link>
            <Link to="/truyen-thong" onClick={() => setMobileMenuOpen(false)}>Truyền thông</Link>
            <Link to="/hoi-dap" onClick={() => setMobileMenuOpen(false)}>Hỏi đáp</Link>
            <Link to="/lien-he" onClick={() => setMobileMenuOpen(false)}>Liên hệ</Link>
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
