import { Link } from 'react-router-dom';
import { PhoneCall, Calendar } from 'lucide-react';
import Hero from '../components/Hero';
import BookingSection from '../components/BookingSection';
import HealthNews from '../components/HealthNews';
import Testimonials from '../components/Testimonials';
import ContactSection from '../components/ContactSection';

const HOME_SERVICES = [
  {
    title: 'Giới thiệu Bệnh viện Quân y 7A',
    img: 'https://www.bvquany7a.vn/upload/news/gioi-thieu1565745653_240x140.jpg',
    to: '/gioi-thieu'
  },
  {
    title: 'Hội thi sáng kiến cải tiến kỹ thuật',
    img: 'https://www.bvquany7a.vn/upload/news/thong-bao-to-chuc-hoi-thi-sang-kien-cai-tien-ky-thuat-benh-vien-quan-y-7a-mo-rong-lan-iv-nam-20211614323921_240x140.jpeg',
    to: '/tin-tuc'
  },
  {
    title: 'Phòng khám theo yêu cầu',
    img: 'https://www.bvquany7a.vn/upload/news/gioi-thieu-phong-kham-theo-yeu-cau1607495840_240x140.png',
    to: '/bang-gia'
  },
  {
    title: 'Các gói khám sức khỏe',
    img: 'https://www.bvquany7a.vn/upload/news/cac-goi-kham-suc-khoe1590564584_240x140.jpg',
    to: '/bang-gia'
  },
  {
    title: 'Gói vaccine cho trẻ dưới 1 tuổi',
    img: 'https://www.bvquany7a.vn/upload/news/goi-vaccine-cho-tre-duoi-1-tuoi1588556925_240x140.jpg',
    to: '/bang-gia'
  },
  {
    title: 'Thông báo khám Thứ 7',
    img: 'https://www.bvquany7a.vn/upload/news/thong-bao-kham-thu-71566614899_240x140.jpg',
    to: '/hoi-dap'
  },
  {
    title: 'Dịch vụ phục hồi sàn chậu sau sinh',
    img: 'https://www.bvquany7a.vn/upload/news/dich-vu-phuc-hoi-san-chau-sau-sinh1597461866_240x140.jpg',
    to: '/bang-gia'
  },
  {
    title: 'Chuyên khoa & Kỹ thuật cao',
    img: 'https://www.bvquany7a.vn/upload/news/gioi-thieu1565751045_240x140.jpg',
    to: '/chuyen-khoa'
  }
];

const ACTIVITY_GALLERY = [
  {
    title: 'Từ Thiện',
    img: 'https://www.bvquany7a.vn/upload/product/tu-thien1571901180_210x170.jpg'
  },
  {
    title: 'Khám Bệnh Cán bộ Chính sách',
    img: 'https://www.bvquany7a.vn/upload/product/kham-benh-can-bo-chinh-sach1571904568_210x170.jpg'
  },
  {
    title: 'Khám bệnh',
    img: 'https://www.bvquany7a.vn/upload/product/chua-benh1571904720_210x170.jpg'
  },
  {
    title: 'Hoạt Động',
    img: 'https://www.bvquany7a.vn/upload/product/hoat-dong1571905861_210x170.jpg'
  },
  {
    title: 'Bệnh viện Quân y 7A',
    img: 'https://www.bvquany7a.vn/upload/product/benh-vien-quan-y-7a1571905016_210x170.jpg'
  }
];

export default function HomePage({ bookingDraft }) {
  return (
    <div className="portal-homepage">
      {/* 1. Banner Slider & Quick Utility Strip */}
      <Hero />

      {/* 2. DỊCH VỤ CỦA CHÚNG TÔI (2-CỘT: LƯỚI 3x3 + POSTER ĐẶT LỊCH & HOTLINE) */}
      <section className="portal-section bg-surface">
        <div className="container">
          <div className="bv7a-home-services-split">
            <div>
              <div className="portal-section-head" style={{ marginBottom: '20px' }}>
                <h2 className="portal-head-h2">DỊCH VỤ CỦA CHÚNG TÔI</h2>
                <p className="portal-head-desc">Chúng tôi luôn có những dịch vụ tốt nhất cho bệnh nhân</p>
              </div>

              <div className="bv7a-home-services-grid-3x3">
                {HOME_SERVICES.map((item) => (
                  <Link key={item.title} to={item.to} className="bv7a-home-service-card">
                    <h4>{item.title}</h4>
                    <div className="bv7a-home-service-thumb">
                      <img src={item.img} alt={item.title} loading="lazy" />
                    </div>
                    <span className="bv7a-service-more">Xem thêm &gt;&gt;</span>
                  </Link>
                ))}
              </div>
            </div>

            <aside className="bv7a-home-services-aside">
              <Link to="/dat-lich" className="bv7a-aside-booking-card">
                <img src="/logo_7a_brand.png" alt="Logo Bệnh viện Quân y 7A" className="bv7a-aside-logo" />
                <span className="bv7a-aside-sub">TRIỂN KHAI HỆ THỐNG</span>
                <h3>ĐĂNG KÝ KHÁM BỆNH TRỰC TUYẾN</h3>
                <span className="bv7a-aside-pill">BỆNH VIỆN QUÂN Y 7A</span>
                <p>Đặt lịch mọi lúc, mọi nơi · Tiết kiệm thời gian · An toàn &amp; Bảo mật thông tin</p>
                <span className="bv7a-aside-cta">
                  <Calendar size={15} /> Đặt lịch ngay
                </span>
              </Link>

              <a href="tel:02838366789" className="bv7a-aside-hotline-card">
                <PhoneCall size={22} />
                <div>
                  <span>HOTLINE TƯ VẤN DỊCH VỤ</span>
                  <strong>028 38366789</strong>
                </div>
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* 3. KHỐI 3 CỘT: TIN TỨC | LỜI GIỚI THIỆU | THƯ GÓP Ý */}
      <section className="portal-section">
        <div className="container">
          <div className="bv7a-three-col-grid">
            {/* Cột 1: TIN TỨC */}
            <div className="bv7a-col-box">
              <div className="bv7a-green-tab-head">
                <span>TIN TỨC</span>
              </div>
              <div className="bv7a-col-news-list">
                <Link to="/tin-tuc" className="bv7a-col-news-item">
                  <img src="https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-tuyen-dung1790153493_180x120.jpg" alt="Tuyển dụng" />
                  <div>
                    <strong>Bệnh viện Quân y 7A tuyển dụng</strong>
                    <span>15:51 23-09-2026</span>
                  </div>
                </Link>
                <Link to="/tin-tuc" className="bv7a-col-news-item">
                  <img src="https://www.bvquany7a.vn/upload/news/cuu-song-benh-nhan-nhiem-toan-lactic-nang-lien-quan-metformin1785833346_180x120.jpg" alt="Cứu sống bệnh nhân" />
                  <div>
                    <strong>CỨU SỐNG BỆNH NHÂN NHIỄM TOAN LACTIC NẶNG LIÊN QUAN METFORMIN</strong>
                    <span>15:49 04-08-2026</span>
                  </div>
                </Link>
                <Link to="/tin-tuc" className="bv7a-col-news-item">
                  <img src="https://www.bvquany7a.vn/upload/news/mam-song-no-hoa-giua-muon-trung-kho-khan1783070196_180x120.jpg" alt="Mầm sống nở hoa" />
                  <div>
                    <strong>MẦM SỐNG NỞ HOA GIỮA MUÔN TRÙNG KHÓ KHĂN</strong>
                    <span>16:16 03-07-2026</span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Cột 2: LỜI GIỚI THIỆU */}
            <div className="bv7a-col-box">
              <div className="bv7a-green-tab-head">
                <span>LỜI GIỚI THIỆU</span>
              </div>
              <div className="bv7a-intro-card">
                <div className="bv7a-intro-card-head">
                  <img src="/logo_7a_brand.png" alt="Logo 7A" />
                  <strong>GIỚI THIỆU CHUNG</strong>
                </div>
                <p>
                  Thực hiện chủ trương của Trung ương Cục, ngay sau ngày giải phóng, cùng với các đơn vị của Bộ Quốc phòng, lực lượng vũ trang Quân khu 7 đã tiếp quản toàn bộ các căn cứ quân sự trên địa bàn miền Đông Nam Bộ. Ngày 20/5/1976, theo quyết định của Quân khu, Bệnh viện C2 và Bệnh viện K21 chính thức sáp nhập thành Viện Quân y 7A, đồng chí Lê Văn Đức được bổ nhiệm làm Viện trưởng và đồng chí Trương Hữu Dũng làm Chính ủy.
                </p>
                <Link to="/gioi-thieu" className="bv7a-intro-more">Xem chi tiết &gt;&gt;</Link>
              </div>
            </div>

            {/* Cột 3: THƯ GÓP Ý */}
            <div className="bv7a-col-box">
              <div className="bv7a-green-tab-head">
                <span>THƯ GÓP Ý</span>
              </div>
              <div className="bv7a-feedback-stack">
                <div className="bv7a-feedback-bubble">
                  <img src="https://www.bvquany7a.vn/upload/news/gop-y1492673631_90x90.png" alt="Người bệnh" />
                  <p>“Tôi nằm viện ở đây thấy cũng thoải mái, sạch sẽ. Y tá lịch sự, không gian bệnh viện sạch sẽ, thời gian chờ khám nhanh. Tôi hài lòng...”</p>
                </div>
                <div className="bv7a-feedback-bubble">
                  <p>“Tôi điều trị ở đây mấy tháng cũng thấy khá tốt và cảm thấy vui vẻ. Không gian sạch sẽ, thời gian chờ khám nhanh. Thái độ phục vụ tốt...”</p>
                  <img src="https://www.bvquany7a.vn/upload/news/gop-y1492673684_90x90.png" alt="Người bệnh" />
                </div>
                <div className="bv7a-feedback-bubble">
                  <img src="https://www.bvquany7a.vn/upload/news/gop-y1492673723_90x90.png" alt="Người bệnh" />
                  <p>“Tôi thấy bệnh viện sạch sẽ, chờ khám nhanh. Tôi khám cũng đơn giản, chỉ chụp phim thôi nhưng được hướng dẫn rất chu đáo...”</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THÔNG TIN TRUYỀN THÔNG & PHÓNG SỰ */}
      <HealthNews />

      {/* 4. Hình ảnh Hoạt động (5 ảnh từ bvquany7a.vn) */}
      <section className="portal-section bg-surface">
        <div className="container">
          <div className="portal-section-head">
            <h2 className="portal-head-h2">Hình Ảnh Hoạt Động</h2>
          </div>

          <div className="bv7a-gallery-grid">
            {ACTIVITY_GALLERY.map((item) => (
              <div key={item.title} className="bv7a-gallery-card">
                <div className="bv7a-gallery-thumb">
                  <img src={item.img} alt={item.title} loading="lazy" />
                </div>
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Đặt lịch khám trực tuyến */}
      <div id="booking-section-home">
        <BookingSection bookingDraft={bookingDraft} onBookingSuccess={() => {}} />
      </div>

      {/* 6. Góp ý & Thư cảm ơn */}
      <Testimonials />

      {/* 7. Liên hệ */}
      <ContactSection />
    </div>
  );
}
