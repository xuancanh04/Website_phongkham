import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Calendar,
  Search,
  Menu,
  X,
  FileText,
  Stethoscope,
  User,
  CreditCard
} from 'lucide-react';
import {
  CLINIC_INFO,
  SPECIALTIES,
  DOCTORS,
  PRICING_PACKAGES
} from '../data/clinicData';

export default function Header({ onOpenLookup, onOpenSearch }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { specialties: [], doctors: [], packages: [] };
    return {
      specialties: SPECIALTIES.filter(
        (s) => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)
      ).slice(0, 4),
      doctors: DOCTORS.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q) ||
          (d.title || '').toLowerCase().includes(q)
      ).slice(0, 4),
      packages: PRICING_PACKAGES.filter(
        (p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
      ).slice(0, 3)
    };
  }, [searchQuery]);

  const totalResults =
    searchResults.specialties.length +
    searchResults.doctors.length +
    searchResults.packages.length;

  const handleSelectResult = (path) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(path);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      searchInputRef.current?.focus();
      setSearchOpen(true);
      return;
    }
    if (searchResults.specialties.length > 0) {
      handleSelectResult('/chuyen-khoa');
    } else if (searchResults.doctors.length > 0) {
      handleSelectResult('/bac-si');
    } else if (searchResults.packages.length > 0) {
      handleSelectResult('/bang-gia');
    } else {
      setSearchOpen(true);
    }
  };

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
              <div className="bv7a-search-wrap" ref={searchWrapRef}>
                <form className="bv7a-search-box" onSubmit={handleSearchSubmit}>
                  <Search size={14} className="bv7a-search-icon" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    className="bv7a-search-input"
                    placeholder="Từ khóa tìm kiếm..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    aria-label="Tìm kiếm chuyên khoa, bác sĩ, dịch vụ"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="bv7a-search-clear"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Xóa từ khóa"
                    >
                      <X size={13} />
                    </button>
                  )}
                  <button type="submit" className="bv7a-search-btn">
                    TÌM
                  </button>
                </form>

                {searchOpen && searchQuery.trim().length > 0 && (
                  <div className="bv7a-search-dropdown">
                    {totalResults === 0 ? (
                      <div className="bv7a-search-empty">
                        Không tìm thấy kết quả cho &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      <>
                        {searchResults.specialties.length > 0 && (
                          <div className="bv7a-search-group">
                            <div className="bv7a-search-group-title">
                              <Stethoscope size={13} /> Chuyên khoa
                            </div>
                            {searchResults.specialties.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                className="bv7a-search-item"
                                onClick={() => handleSelectResult('/chuyen-khoa')}
                              >
                                <strong>{item.name}</strong>
                                <span>{item.desc}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {searchResults.doctors.length > 0 && (
                          <div className="bv7a-search-group">
                            <div className="bv7a-search-group-title">
                              <User size={13} /> Đội ngũ Bác sĩ
                            </div>
                            {searchResults.doctors.map((doc) => (
                              <button
                                key={doc.id}
                                type="button"
                                className="bv7a-search-item"
                                onClick={() => handleSelectResult('/bac-si')}
                              >
                                <strong>{doc.name}</strong>
                                <span>{doc.specialty}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {searchResults.packages.length > 0 && (
                          <div className="bv7a-search-group">
                            <div className="bv7a-search-group-title">
                              <CreditCard size={13} /> Gói khám & Dịch vụ
                            </div>
                            {searchResults.packages.map((pkg) => (
                              <button
                                key={pkg.id}
                                type="button"
                                className="bv7a-search-item"
                                onClick={() => handleSelectResult('/bang-gia')}
                              >
                                <strong>{pkg.name}</strong>
                                <span>{pkg.price}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>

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
                <li><Link to="/gioi-thieu?tab=tong-quan">Tổng quan</Link></li>
                <li><Link to="/gioi-thieu?tab=hoat-dong-chuyen-mon">Hoạt động chuyên môn</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/dau-thau" className={({ isActive }) => (isActive ? 'active' : '')}>
                Đấu thầu
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/dau-thau?tab=thu-moi-chao-gia">Thư mời chào giá</Link></li>
                <li><Link to="/dau-thau?tab=thong-tin-mua-sam">Thông tin mua sắm</Link></li>
                <li><Link to="/dau-thau?tab=dau-gia-tai-san">Thông tin đấu giá tài sản</Link></li>
                <li><Link to="/dau-thau?tab=thong-tin-dau-thau">Thông tin đấu thầu</Link></li>
                <li><Link to="/dau-thau?tab=thu-moi-quan-tam">Thư mời quan tâm</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/chuyen-khoa" className={({ isActive }) => (isActive ? 'active' : '')}>
                Kỹ thuật
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/chuyen-khoa?tab=khu-ky-thuat-cao">Khu Chẩn đoán và Điều trị KTC</Link></li>
                <li><Link to="/chuyen-khoa?tab=khoa-cap-cuu">Khoa Cấp cứu</Link></li>
                <li><Link to="/chuyen-khoa?tab=khoa-kham-benh">Khoa Khám bệnh</Link></li>
                <li><Link to="/chuyen-khoa?tab=a1-noi-tim-than-khop">A1 - Khoa Nội Tim - Thận - Khớp</Link></li>
                <li><Link to="/chuyen-khoa?tab=a2-noi-tieu-hoa-benh-mau">A2 - Khoa Nội Tiêu hóa - Bệnh máu</Link></li>
                <li><Link to="/chuyen-khoa?tab=a3-noi-than-kinh">A3 - Khoa Nội Thần kinh</Link></li>
                <li><Link to="/chuyen-khoa?tab=a5-y-hoc-co-truyen">A5 - Khoa Y học cổ truyền</Link></li>
                <li><Link to="/chuyen-khoa?tab=b1-chan-thuong-chinh-hinh">B1 - Khoa Chấn thương - Chỉnh hình</Link></li>
                <li><Link to="/chuyen-khoa?tab=b2-ngoai-chung">B2 - Khoa Ngoại chung</Link></li>
              </ul>
            </li>
            <li className="bv7a-nav-has-dropdown">
              <NavLink to="/bang-gia" className={({ isActive }) => (isActive ? 'active' : '')}>
                Dịch vụ
              </NavLink>
              <ul className="bv7a-nav-dropdown">
                <li><Link to="/bang-gia?tab=kham-theo-yeu-cau">Khám bệnh theo yêu cầu</Link></li>
                <li><Link to="/bang-gia?tab=bang-gia-dich-vu">Bảng giá dịch vụ</Link></li>
                <li><Link to="/bang-gia?tab=phu-san-an-dong">Phụ sản An Đông</Link></li>
                <li><Link to="/bang-gia?tab=chan-thuong-chinh-hinh">Đơn vị Chấn thương chỉnh hình</Link></li>
                <li><Link to="/bang-gia?tab=tao-hinh-tham-my">Đơn vị Tạo hình thẩm mỹ</Link></li>
                <li><Link to="/bang-gia?tab=phong-chup-mri">Phòng chụp MRI</Link></li>
                <li><Link to="/bang-gia?tab=cham-soc-khach-hang">Chăm sóc khách hàng</Link></li>
                <li><Link to="/bang-gia?tab=dao-tao-nckh">Đào tạo - Nghiên cứu khoa học</Link></li>
                <li><Link to="/bang-gia?tab=thong-bao">Thông báo</Link></li>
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
