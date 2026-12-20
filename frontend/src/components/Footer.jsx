import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="container">
        <div className="modern-footer-grid">
          {/* 1. Brand & Working Hours */}
          <div className="modern-footer-brand">
            <div className="modern-footer-logo-row">
              <div className="modern-footer-logo-wrap">
                <img src="/logo_7a_brand.png" alt="Logo Bệnh viện Quân y 7A" />
              </div>
              <div>
                <strong>Bệnh viện Quân y 7A</strong>
                <span>Cục Hậu cần Quân khu 7</span>
              </div>
            </div>

            <p className="modern-footer-desc">
              Bệnh viện Đa khoa Hạng I tuyến cuối Quân khu 7. Tiếp nhận khám chữa bệnh BHYT thông tuyến toàn quốc và cấp cứu 24/7.
            </p>

            <div className="modern-footer-hours">
              <Clock size={15} />
              <div>
                <strong>Giờ khám bệnh</strong>
                <span>T2 – T6: 07:00 – 16:30 · T7: 07:00 – 11:30</span>
              </div>
            </div>
          </div>

          {/* 2. Chuyên khoa */}
          <div>
            <h5 className="modern-footer-heading">Chuyên khoa</h5>
            <ul className="modern-footer-links">
              <li><Link to="/chuyen-khoa">Chấn thương Chỉnh hình (B1)</Link></li>
              <li><Link to="/chuyen-khoa">Nội Tim – Thận – Khớp (A1)</Link></li>
              <li><Link to="/chuyen-khoa">Ngoại Tổng hợp (B2)</Link></li>
              <li><Link to="/chuyen-khoa">Thận Nhân tạo (Lọc máu)</Link></li>
              <li><Link to="/chuyen-khoa">Hồi sức Cấp cứu (ICU)</Link></li>
            </ul>
          </div>

          {/* 3. Dịch vụ */}
          <div>
            <h5 className="modern-footer-heading">Dịch vụ người bệnh</h5>
            <ul className="modern-footer-links">
              <li><Link to="/dat-lich">Đặt lịch khám trực tuyến</Link></li>
              <li><Link to="/bang-gia">Bảng giá &amp; Quyền lợi BHYT</Link></li>
              <li><Link to="/bac-si">Đội ngũ Bác sĩ Quân y</Link></li>
              <li><Link to="/tin-tuc">Tin tức &amp; Hoạt động</Link></li>
              <li><Link to="/lien-he">Liên hệ &amp; Bản đồ</Link></li>
              <li>
                <Link to="/admin" className="footer-admin-link">
                  <span>Cổng Quản trị Nội bộ</span>
                  <ArrowUpRight size={13} />
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Liên hệ & Cấp cứu */}
          <div>
            <h5 className="modern-footer-heading">Liên hệ &amp; Cấp cứu</h5>
            <div className="modern-footer-contacts">
              <div className="footer-contact-item">
                <MapPin size={15} />
                <span>{CLINIC_INFO.address}</span>
              </div>
              <a href={`tel:${CLINIC_INFO.hotline}`} className="footer-contact-item">
                <Phone size={15} />
                <span>Tổng đài: <strong>{CLINIC_INFO.hotline}</strong></span>
              </a>
              <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="footer-contact-item emergency">
                <Phone size={15} />
                <span>Cấp cứu 24/7: <strong>{CLINIC_INFO.emergencyPhone}</strong></span>
              </a>
              <a href={`mailto:${CLINIC_INFO.email}`} className="footer-contact-item">
                <Mail size={15} />
                <span>{CLINIC_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="modern-footer-bottom">
          <span>© {new Date().getFullYear()} Bệnh viện Quân y 7A — Cục Hậu cần Quân khu 7.</span>
          <div className="modern-footer-bottom-links">
            <Link to="/dat-lich">Đặt lịch khám</Link>
            <Link to="/bang-gia">Thông tuyến BHYT</Link>
            <Link to="/lien-he">Chỉ dẫn đường đi</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
