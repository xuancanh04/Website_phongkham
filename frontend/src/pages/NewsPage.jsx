import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Calendar } from 'lucide-react';
import { HEALTH_ARTICLES } from '../data/clinicData';

const NEWS_POSTS = [
  {
    id: 'n1',
    title: 'Bệnh viện Quân y 7A tuyển dụng',
    date: '15:51 23-09-2026',
    img: 'https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-tuyen-dung1790153493_180x120.jpg',
    summary:
      'Thông báo tuyển dụng bác sĩ chuyên khoa Chẩn đoán hình ảnh, Phụ sản, Nội thận lọc máu, Gây mê hồi sức, Nội tim mạch và điều dưỡng làm việc tại Bệnh viện Quân y 7A.'
  },
  {
    id: 'n2',
    title: 'THÔNG BÁO NGHỈ LỄ QUỐC KHÁNH 2/9 NĂM 2026',
    date: '10:04 18-08-2026',
    img: 'https://www.bvquany7a.vn/upload/hinhanh/lich-nghi-le-291787217948_1366x500.png',
    summary:
      'Thông báo lịch nghỉ lễ Quốc khánh 2/9 và lịch bố trí kíp trực cấp cứu 24/7 đảm bảo công tác thu dung, điều trị liên tục cho bộ đội và nhân dân.'
  },
  {
    id: 'n3',
    title: 'CỨU SỐNG BỆNH NHÂN NHIỄM TOAN LACTIC NẶNG LIÊN QUAN METFORMIN',
    date: '15:49 04-08-2026',
    img: 'https://www.bvquany7a.vn/upload/news/cuu-song-benh-nhan-nhiem-toan-lactic-nang-lien-quan-metformin1785833346_180x120.jpg',
    summary:
      'Khoa Hồi sức Cấp cứu phối hợp Khoa Thận Nhân tạo cấp cứu thành công ca bệnh nhiễm toan chuyển hóa nặng bằng kỹ thuật lọc máu liên tục.'
  },
  ...HEALTH_ARTICLES.slice(0, 3).map((a) => ({
    id: `ha-${a.id}`,
    title: a.title,
    date: a.date,
    img: a.img,
    summary: a.excerpt
  }))
];

export default function NewsPage() {
  const location = useLocation();
  const [selectedPost, setSelectedPost] = useState(() => location.state?.post || null);

  useEffect(() => {
    if (location.state?.post) {
      setSelectedPost(location.state.post);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.state]);

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          {selectedPost ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                style={{ background: 'none', border: 'none', padding: 0, color: '#198754', cursor: 'pointer', font: 'inherit' }}
              >
                Tin tức
              </button>
              <ChevronRight size={13} />
              <span>{selectedPost.title}</span>
            </>
          ) : (
            <span>Tin tức</span>
          )}
        </nav>

        <div className="bv7a-contact-page-head">
          <h1>{selectedPost ? selectedPost.title : 'Tin tức'}</h1>
        </div>

        <div className="bv7a-media-layout">
          {/* Left: Detail View or News List */}
          {selectedPost ? (
            <article className="bv7a-article-detail">
              <div className="bv7a-media-date" style={{ marginBottom: '16px' }}>
                <Calendar size={14} /> Ngày đăng: {selectedPost.date}
              </div>

              <img
                src={selectedPost.img}
                alt={selectedPost.title}
                style={{
                  width: '100%',
                  maxHeight: '420px',
                  objectFit: 'cover',
                  borderRadius: '10px',
                  marginBottom: '18px'
                }}
              />

              <p style={{ fontSize: '1rem', lineHeight: 1.75, color: '#1e293b', marginBottom: '16px' }}>
                {selectedPost.summary}
              </p>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.75, color: '#475569' }}>
                Mọi thông tin chi tiết và nhu cầu tư vấn khám chữa bệnh tại Bệnh viện Quân y 7A, Quý bệnh nhân và thân nhân vui lòng liên hệ trực tiếp tại địa chỉ 466 Nguyễn Trãi, Phường 8, Quận 5, TP.HCM hoặc gọi tổng đài 028 38366789 để được hỗ trợ kịp thời.
              </p>

              <div className="bv7a-other-news">
                <h3>Tin tức</h3>
                <ul>
                  {NEWS_POSTS.filter((item) => item.id !== selectedPost.id).map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPost(item);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        {item.title}
                      </button>
                      <span> ({item.date.split(' ')[1] || item.date})</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ) : (
            <div className="bv7a-media-list">
              {NEWS_POSTS.map((post) => (
                <article
                  key={post.id}
                  className="bv7a-media-row"
                  onClick={() => {
                    setSelectedPost(post);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <div className="bv7a-media-thumb">
                    <img src={post.img} alt={post.title} />
                  </div>
                  <div className="bv7a-media-info">
                    <h3>{post.title}</h3>
                    <span className="bv7a-media-date">
                      <Calendar size={13} /> Ngày đăng: {post.date}
                    </span>
                    <p>{post.summary}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Right Sidebar */}
          <aside className="bv7a-media-sidebar">
            <div className="bv7a-side-box">
              <div className="bv7a-side-head">THÀNH VIÊN</div>
              <div className="bv7a-side-body" style={{ textAlign: 'center' }}>
                <Link to="/tai-khoan?mode=register" className="bv7a-side-auth-link">
                  ĐĂNG KÝ
                </Link>
                <span className="bv7a-lookup-sep"> / </span>
                <Link to="/tai-khoan?mode=login" className="bv7a-side-auth-link">
                  ĐĂNG NHẬP
                </Link>
              </div>
            </div>

            <div className="bv7a-side-box">
              <div className="bv7a-side-head">TIN TỨC</div>
              <div className="bv7a-side-body bv7a-side-news-list">
                {NEWS_POSTS.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="bv7a-side-news-item"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedPost(item);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <img src={item.img} alt={item.title} />
                    <span>{item.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
