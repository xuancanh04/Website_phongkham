import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Search,
  Stethoscope,
  FileText,
  HeartPulse,
  ArrowRight,
  CreditCard,
  Ambulance,
  ShieldCheck
} from 'lucide-react';
import { CLINIC_INFO, SPECIALTIES, DOCTORS } from '../data/clinicData';

export default function Hero({ onQuickSelectBooking }) {
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const navigate = useNavigate();

  const filteredDoctors = selectedSpecialty
    ? DOCTORS.filter((d) => d.specialtyId === selectedSpecialty)
    : DOCTORS;

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (onQuickSelectBooking) {
      onQuickSelectBooking({
        specialtyId: selectedSpecialty,
        doctorId: selectedDoctor,
        date: selectedDate
      });
    }
    navigate('/dat-lich');
  };

  return (
    <section className="editorial-hero-wrap" id="about">
      {/* 1. FULL-BLEED HOSPITAL PHOTO STAGE */}
      <div className="editorial-hero-stage">
        <div className="container">
          <div className="editorial-hero-inner">
            <h1 className="editorial-hero-title">
              Y đức chuẩn mực, kỹ thuật chuyên sâu
            </h1>
            <p className="editorial-hero-lead">
              Bệnh viện Đa khoa Hạng I tuyến cuối Quân khu 7, tiếp nhận khám chữa bệnh BHYT thông tuyến toàn quốc và cấp cứu 24/7.
            </p>
            <div className="editorial-hero-action">
              <Link to="/dat-lich" className="btn-editorial-primary">
                <Calendar size={18} />
                <span>Đăng ký lịch khám trực tuyến</span>
              </Link>
              <Link to="/chuyen-khoa" className="btn-editorial-secondary">
                <span>Xem chuyên khoa</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. INTEGRATED APPOINTMENT SEARCH WORKBENCH */}
      <div className="container">
        <div className="editorial-workbench-float">
          <form className="portal-searchbar-card" onSubmit={handleQuickSubmit}>
            <div className="searchbar-legend">
              <Search size={16} />
              <span>Tra cứu & đặt lịch khám nhanh theo chuyên khoa</span>
            </div>

            <div className="portal-searchbar-grid">
              <div className="searchbar-field">
                <label>Chuyên khoa lâm sàng</label>
                <div className="searchbar-input-box">
                  <Stethoscope size={16} className="text-military" />
                  <select
                    value={selectedSpecialty}
                    onChange={(e) => {
                      setSelectedSpecialty(e.target.value);
                      setSelectedDoctor('');
                    }}
                  >
                    <option value="">Tất cả chuyên khoa Quân Y 7A</option>
                    {SPECIALTIES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="searchbar-field">
                <label>Bác sĩ phụ trách</label>
                <div className="searchbar-input-box">
                  <Users size={16} className="text-military" />
                  <select
                    value={selectedDoctor}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                  >
                    <option value="">Chọn bác sĩ (tùy chọn)</option>
                    {filteredDoctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="searchbar-field">
                <label>Ngày dự kiến khám</label>
                <div className="searchbar-input-box">
                  <Calendar size={16} className="text-military" />
                  <input
                    type="date"
                    value={selectedDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="searchbar-submit-cell">
                <button type="submit" className="btn-portal-search-submit">
                  <Search size={16} />
                  <span>Tiếp tục đặt hẹn</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* 3. CLEAN 6-TILE QUICK ACCESS DIRECTORY */}
        <div className="editorial-quick-grid">
          <Link to="/dat-lich" className="editorial-quick-tile">
            <div className="quick-icon-wrap bg-green-icon">
              <Calendar size={20} />
            </div>
            <div className="quick-info">
              <h4>Đặt lịch khám bệnh</h4>
              <p>Chọn chuyên khoa, bác sĩ và khung giờ trống trực tuyến.</p>
              <span className="quick-link-act">Đăng ký ngay <ArrowRight size={13} /></span>
            </div>
          </Link>

          <Link to="/tai-khoan" className="editorial-quick-tile">
            <div className="quick-icon-wrap bg-teal-icon">
              <FileText size={20} />
            </div>
            <div className="quick-info">
              <h4>Hồ sơ & Phiếu khám QR</h4>
              <p>Quản lý lịch hẹn cá nhân, xem mã QR Check-in điện tử.</p>
              <span className="quick-link-act">Xem hồ sơ <ArrowRight size={13} /></span>
            </div>
          </Link>

          <Link to="/bang-gia" className="editorial-quick-tile">
            <div className="quick-icon-wrap bg-green-icon">
              <ShieldCheck size={20} />
            </div>
            <div className="quick-info">
              <h4>Khám BHYT thông tuyến</h4>
              <p>Thanh toán 100% quyền lợi đúng tuyến cho mọi thẻ toàn quốc.</p>
              <span className="quick-link-act">Tính quyền lợi <ArrowRight size={13} /></span>
            </div>
          </Link>

          <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="editorial-quick-tile highlight-emergency">
            <div className="quick-icon-wrap bg-red-icon">
              <Ambulance size={20} />
            </div>
            <div className="quick-info">
              <h4>Trực ban Cấp cứu 24/7</h4>
              <p>Tiếp nhận đa chấn thương, đột quỵ và xe cấp cứu ngoại viện.</p>
              <span className="quick-link-act text-danger">Gọi ngay: {CLINIC_INFO.emergencyPhone}</span>
            </div>
          </a>

          <Link to="/chuyen-khoa" className="editorial-quick-tile">
            <div className="quick-icon-wrap bg-navy-icon">
              <HeartPulse size={20} />
            </div>
            <div className="quick-info">
              <h4>Chấn thương Chỉnh hình B1</h4>
              <p>Bơm xi măng sinh học cột sống, thay khớp háng và khớp gối.</p>
              <span className="quick-link-act">Xem chuyên khoa <ArrowRight size={13} /></span>
            </div>
          </Link>

          <Link to="/bang-gia" className="editorial-quick-tile">
            <div className="quick-icon-wrap bg-amber-icon">
              <CreditCard size={20} />
            </div>
            <div className="quick-info">
              <h4>Bảng giá viện phí công khai</h4>
              <p>Minh bạch chi phí MRI 1.5T, CT 128 dãy và phẫu thuật nội soi.</p>
              <span className="quick-link-act">Xem bảng giá <ArrowRight size={13} /></span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
