import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Building2 } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

export default function Footer() {
  return (
    <footer className="modern-footer">
      <div className="container">
        <div className="modern-footer-grid">
          {/* 1. Brand */}
          <div className="modern-footer-brand">
            <img
              src="/logo_7a_brand.png"
              alt="Logo Bệnh viện Quân y 7A"
              className="modern-footer-logo-img"
            />
            <p className="modern-footer-desc">
              Bệnh viện Đa khoa Hạng I tuyến cuối Quân khu 7. Tiếp nhận khám chữa bệnh BHYT thông tuyến toàn quốc và cấp cứu 24/7.
            </p>
          </div>

          {/* 2. Chuyên khoa */}
          <div>
            <h5 className="modern-footer-heading">CHUYÊN KHOA</h5>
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
            <h5 className="modern-footer-heading">DỊCH VỤ</h5>
            <ul className="modern-footer-links">
              <li><Link to="/dat-lich">Đặt lịch khám trực tuyến</Link></li>
              <li><Link to="/bang-gia">Bảng giá &amp; Quyền lợi BHYT</Link></li>
              <li><Link to="/bac-si">Đội ngũ Bác sĩ Quân y</Link></li>
              <li><Link to="/tin-tuc">Tin tức &amp; Hoạt động</Link></li>
            </ul>
          </div>

          {/* 4. Hỗ trợ */}
          <div>
            <h5 className="modern-footer-heading">THÔNG TIN</h5>
            <ul className="modern-footer-links">
              <li><a href="/#advantages">Giới thiệu bệnh viện</a></li>
              <li><a href="/#faqs">Hỏi đáp thường gặp</a></li>
              <li><Link to="/lien-he">Liên hệ &amp; Bản đồ</Link></li>
              <li><Link to="/admin" className="footer-admin-link">Cổng Quản trị Nội bộ</Link></li>
            </ul>
          </div>

          {/* 5. Liên hệ */}
          <div>
            <h5 className="modern-footer-heading">LIÊN HỆ</h5>
            <div className="modern-footer-contacts">
              <a href={`tel:${CLINIC_INFO.hotline}`} className="footer-contact-item">
                <Phone size={14} />
                <span>Hotline: <strong>{CLINIC_INFO.hotline}</strong></span>
              </a>
              <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="footer-contact-item emergency">
                <Phone size={14} />
                <span>Cấp cứu 24/7: <strong>{CLINIC_INFO.emergencyPhone}</strong></span>
              </a>
              <a href="mailto:toctxh7a@gmail.com" className="footer-contact-item">
                <Mail size={14} />
                <span>toctxh7a@gmail.com</span>
              </a>
              <div className="footer-contact-item">
                <MapPin size={14} />
                <span><strong>Trụ sở:</strong> 466 Nguyễn Trãi, P.8, Q.5, TP.HCM</span>
              </div>
              <div className="footer-contact-item">
                <Building2 size={14} />
                <span><strong>Phụ sản An Đông:</strong> 83 An Dương Vương, P.8, Q.5, TP.HCM</span>
              </div>
            </div>
          </div>
        </div>

        <div className="modern-footer-bottom">
          <span>Copyright © {new Date().getFullYear()} BỆNH VIỆN QUÂN Y 7A — CỤC HẬU CẦN QUÂN KHU 7.</span>
        </div>
      </div>
    </footer>
  );
}
