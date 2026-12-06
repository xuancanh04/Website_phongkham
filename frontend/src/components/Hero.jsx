import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Search,
  Stethoscope,
  ArrowRight,
  CreditCard,
  Ambulance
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

        {/* 3. COMPACT HOSPITAL UTILITY STRIP */}
        <div className="hospital-utility-strip">
          <Link to="/dat-lich" className="utility-strip-item">
            <Calendar size={18} className="text-military" />
            <div>
              <strong>Đặt lịch khám BHYT</strong>
              <span>Chọn ngày & khung giờ khám</span>
            </div>
            <ArrowRight size={15} className="utility-arrow" />
          </Link>

          <Link to="/chuyen-khoa" className="utility-strip-item">
            <Stethoscope size={18} className="text-military" />
            <div>
              <strong>Danh mục chuyên khoa</strong>
              <span>Nội, Ngoại, Chấn thương, Cấp cứu</span>
            </div>
            <ArrowRight size={15} className="utility-arrow" />
          </Link>

          <Link to="/bang-gia" className="utility-strip-item">
            <CreditCard size={18} className="text-military" />
            <div>
              <strong>Bảng giá & BHYT</strong>
              <span>Thông tuyến 100% đúng quy định</span>
            </div>
            <ArrowRight size={15} className="utility-arrow" />
          </Link>

          <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="utility-strip-item emergency">
            <Ambulance size={18} className="text-danger" />
            <div>
              <strong>Cấp cứu 24/7: {CLINIC_INFO.emergencyPhone}</strong>
              <span>466 Nguyễn Trãi, P.8, Q.5, TP.HCM</span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
