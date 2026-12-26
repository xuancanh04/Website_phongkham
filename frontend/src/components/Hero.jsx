import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Stethoscope,
  ArrowRight,
  CreditCard,
  Ambulance,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

const HERO_SLIDES = [
  {
    img: 'https://www.bvquany7a.vn/upload/hinhanh/16670110980_1366x500.jpg',
    alt: 'Bệnh viện Quân y 7A - Cục Hậu cần Quân khu 7'
  },
  {
    img: 'https://www.bvquany7a.vn/upload/hinhanh/1646101099_1366x500.jpg',
    alt: 'Hoạt động khám chữa bệnh tại Bệnh viện Quân y 7A'
  },
  {
    img: 'https://www.bvquany7a.vn/upload/hinhanh/16463557460_1366x500.jpg',
    alt: 'Kỹ thuật chuyên sâu tại Bệnh viện Quân y 7A'
  },
  {
    img: 'https://www.bvquany7a.vn/upload/hinhanh/phu-san-an-dong1581578694_1366x500.jpg',
    alt: 'Khoa Phụ sản An Đông - Bệnh viện Quân y 7A'
  },
  {
    img: 'https://www.bvquany7a.vn/upload/hinhanh/15747353660_1366x500.jpg',
    alt: 'Cơ sở vật chất Bệnh viện Quân y 7A'
  }
];

export default function Hero() {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section className="bv7a-hero-slider-wrap" id="about">
      {/* 1. OFFICIAL 1366x500 BANNER SLIDER */}
      <div className="bv7a-slider-stage">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.img}
            src={slide.img}
            alt={slide.alt}
            className={`bv7a-slider-img ${idx === slideIdx ? 'active' : ''}`}
          />
        ))}

        <button
          type="button"
          className="bv7a-slider-arrow left"
          onClick={prevSlide}
          aria-label="Ảnh trước"
        >
          <ChevronLeft size={22} />
        </button>

        <button
          type="button"
          className="bv7a-slider-arrow right"
          onClick={nextSlide}
          aria-label="Ảnh tiếp theo"
        >
          <ChevronRight size={22} />
        </button>

        <div className="bv7a-slider-dots">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              className={`bv7a-slider-dot ${idx === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Chuyển tới ảnh ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* 2. COMPACT HOSPITAL UTILITY STRIP */}
      <div className="container" style={{ marginTop: '20px' }}>
        <div className="hospital-utility-strip">
          <Link to="/dat-lich" className="utility-strip-item">
            <Calendar size={18} className="text-military" />
            <div>
              <strong>Đặt lịch khám BHYT</strong>
              <span>Chọn ngày &amp; khung giờ khám</span>
            </div>
            <ArrowRight size={15} className="utility-arrow" />
          </Link>

          <Link to="/chuyen-khoa" className="utility-strip-item">
            <Stethoscope size={18} className="text-military" />
            <div>
              <strong>Kỹ thuật &amp; Chuyên khoa</strong>
              <span>31 khoa, ban chuyên môn</span>
            </div>
            <ArrowRight size={15} className="utility-arrow" />
          </Link>

          <Link to="/bang-gia" className="utility-strip-item">
            <CreditCard size={18} className="text-military" />
            <div>
              <strong>Dịch vụ &amp; Bảng giá</strong>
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
