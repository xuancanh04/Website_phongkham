import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { CLINIC_FAQS } from '../data/clinicData';
import { addInquiry } from '../utils/hospitalStore';

const EXTRA_FAQS = [
  {
    q: 'Dạ cho em hỏi là ngày thứ 7 bệnh viện mình có khám bảo hiểm y tế không ạ?',
    a: 'Có. Bệnh viện Quân y 7A tiếp nhận khám chữa bệnh BHYT vào sáng Thứ 7 (07:00 – 11:30). Ngoài ra, Khoa Hồi sức Cấp cứu trực chiến 24/7 tất cả các ngày trong tuần kể cả Chủ Nhật và Lễ, Tết.'
  }
];

export default function FaqPage() {
  const [form, setForm] = useState({ question: '', name: '', phone: '', email: '' });
  const [sent, setSent] = useState(false);
  const [openIdx, setOpenIdx] = useState(0);

  const allFaqs = [...EXTRA_FAQS, ...CLINIC_FAQS];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.question.trim() || !form.name.trim() || !form.phone.trim()) return;
    addInquiry({
      name: form.name.trim(),
      phone: form.phone.trim(),
      question: `[Hỏi đáp] ${form.question.trim()} (Email: ${form.email.trim() || '—'})`
    });
    setSent(true);
    setForm({ question: '', name: '', phone: '', email: '' });
    setTimeout(() => setSent(false), 4500);
  };

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Hỏi đáp</span>
        </nav>

        <div className="bv7a-contact-page-head">
          <h1>Hỏi đáp</h1>
        </div>

        {/* 1. Form gửi câu hỏi 2x2 */}
        <form className="bv7a-faq-form" onSubmit={handleSubmit}>
          {sent && (
            <div className="bv7a-contact-success" style={{ marginBottom: '16px' }}>
              <CheckCircle2 size={17} />
              <span>Đã gửi câu hỏi thành công! Bộ phận Tư vấn Y khoa sẽ phản hồi qua điện thoại/email trong thời gian sớm nhất.</span>
            </div>
          )}

          <div className="bv7a-faq-form-grid">
            <label>
              <span>Câu hỏi <em className="req">*</em></span>
              <input
                type="text"
                required
                placeholder="Nhập nội dung câu hỏi của bạn..."
                value={form.question}
                onChange={(e) => setForm({ ...form, question: e.target.value })}
              />
            </label>

            <label>
              <span>Họ tên <em className="req">*</em></span>
              <input
                type="text"
                required
                placeholder="Nhập họ và tên..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              <span>Điện thoại <em className="req">*</em></span>
              <input
                type="tel"
                required
                placeholder="Nhập số điện thoại..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>

            <label>
              <span>Email <em className="req">*</em></span>
              <input
                type="email"
                required
                placeholder="example@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
          </div>

          <div className="bv7a-faq-submit-wrap">
            <button type="submit" className="bv7a-faq-submit-btn">
              Xác nhận
            </button>
          </div>
        </form>

        {/* 2. Danh sách Accordion Hỏi đáp */}
        <div className="bv7a-faq-accordion">
          {allFaqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className={`bv7a-faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="bv7a-faq-question"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                >
                  <span className="bv7a-faq-icon">
                    {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                  </span>
                  <span>{item.q}</span>
                </button>
                {isOpen && (
                  <div className="bv7a-faq-answer">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
