import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, MapPin, Phone, Mail, Send, RotateCcw, CheckCircle2 } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { addInquiry } from '../utils/hospitalStore';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    subject: '',
    content: ''
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    addInquiry({
      name: form.name.trim(),
      phone: form.phone.trim(),
      question: `[${form.subject || 'Liên hệ'}] ${form.content.trim()} (Email: ${form.email || '—'}, Đ/c: ${form.address || '—'})`
    });
    setSent(true);
    setTimeout(() => setSent(false), 4500);
  };

  const handleReset = () => {
    setForm({ name: '', address: '', phone: '', email: '', subject: '', content: '' });
    setSent(false);
  };

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '48px' }}>
        {/* Breadcrumb & Green Underline Title */}
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Liên hệ</span>
        </nav>

        <div className="bv7a-contact-page-head">
          <h1>Liên hệ</h1>
        </div>

        {/* 2-Column Institutional Contact Layout */}
        <div className="bv7a-contact-split">
          {/* Left: 2 Facilities */}
          <div className="bv7a-contact-units">
            <div className="bv7a-unit-card">
              <h3>BỆNH VIỆN QUÂN Y 7A</h3>
              <p><MapPin size={15} /> <strong>Địa chỉ:</strong> 466 Nguyễn Trãi, Phường 8, Quận 5, TPHCM</p>
              <p><Phone size={15} /> <strong>Điện thoại:</strong> <a href={`tel:${CLINIC_INFO.hotline}`}>028 38366789</a></p>
              <p><Phone size={15} /> <strong>Cấp cứu 24/7:</strong> <a href={`tel:${CLINIC_INFO.emergencyPhone}`} className="text-danger">{CLINIC_INFO.emergencyPhone}</a></p>
              <p><Mail size={15} /> <strong>Email:</strong> <a href="mailto:toctxh7a@gmail.com">toctxh7a@gmail.com</a></p>
            </div>

            <div className="bv7a-unit-card">
              <h3>PHỤ SẢN AN ĐÔNG</h3>
              <p><MapPin size={15} /> <strong>Địa chỉ:</strong> {CLINIC_INFO.phuSanAnDong.address}</p>
              <p><Phone size={15} /> <strong>Điện thoại:</strong> {CLINIC_INFO.phuSanAnDong.phones.join(' * ')}</p>
              <p><Mail size={15} /> <strong>Email:</strong> <a href={`mailto:${CLINIC_INFO.phuSanAnDong.email}`}>{CLINIC_INFO.phuSanAnDong.email}</a></p>
            </div>
          </div>

          {/* Right: Contact Form */}
          <form className="bv7a-contact-form" onSubmit={handleSubmit}>
            {sent && (
              <div className="bv7a-contact-success">
                <CheckCircle2 size={17} />
                <span>Đã gửi thông tin liên hệ thành công! Bộ phận tiếp đón sẽ phản hồi trong thời gian sớm nhất.</span>
              </div>
            )}

            <div className="bv7a-form-row">
              <label>Họ và tên <span>(*)</span></label>
              <input
                type="text"
                required
                placeholder="Nhập họ và tên..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row">
              <label>Địa chỉ <span>(*)</span></label>
              <input
                type="text"
                required
                placeholder="Nhập địa chỉ..."
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row">
              <label>Điện thoại <span>(*)</span></label>
              <input
                type="tel"
                required
                placeholder="Nhập số điện thoại..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row">
              <label>Email <span>(*)</span></label>
              <input
                type="email"
                required
                placeholder="example@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row">
              <label>Chủ đề <span>(*)</span></label>
              <input
                type="text"
                required
                placeholder="Tư vấn khám bệnh / BHYT / Dịch vụ..."
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row align-top">
              <label>Nội dung <span>(*)</span></label>
              <textarea
                rows={5}
                required
                placeholder="Nhập nội dung cần hỗ trợ..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>

            <div className="bv7a-form-row">
              <span />
              <div className="bv7a-form-actions">
                <button type="submit" className="bv7a-btn-send">
                  <Send size={15} />
                  <span>Gửi</span>
                </button>
                <button type="button" className="bv7a-btn-reset" onClick={handleReset}>
                  <RotateCcw size={15} />
                  <span>Nhập lại</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Google Maps Embed */}
        <div style={{ marginTop: '36px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
          <iframe
            title="Bản đồ Bệnh viện Quân y 7A - 466 Nguyễn Trãi, Quận 5, TP.HCM"
            src="https://www.google.com/maps?q=B%E1%BB%87nh%20vi%E1%BB%87n%20Qu%C3%A2n%20y%207A%20466%20Nguy%E1%BB%85n%20Tr%C3%A3i%20Qu%E1%BA%ADn%205&output=embed"
            width="100%"
            height="380"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
