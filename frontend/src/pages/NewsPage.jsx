import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Calendar, PlayCircle, X } from 'lucide-react';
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
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Tin tức</span>
        </nav>

        <div className="bv7a-contact-page-head">
          <h1>Tin tức</h1>
        </div>

        <div className="bv7a-media-layout">
          {/* Left: News List */}
          <div className="bv7a-media-list">
            {NEWS_POSTS.map((post) => (
              <article
                key={post.id}
                className="bv7a-media-row"
                onClick={() => setSelectedPost(post)}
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

          {/* Right Sidebar */}
          <aside className="bv7a-media-sidebar">
            <div className="bv7a-side-box">
              <div className="bv7a-side-head">THÀNH VIÊN</div>
              <div className="bv7a-side-body" style={{ textAlign: 'center' }}>
                <Link to="/tai-khoan" className="bv7a-side-auth-link">
                  ĐĂNG KÝ / ĐĂNG NHẬP
                </Link>
              </div>
            </div>

            <div className="bv7a-side-box">
              <div className="bv7a-side-head">VIDEO CLIP</div>
              <div className="bv7a-side-body">
                <a
                  href="https://www.bvquany7a.vn/"
                  target="_blank"
                  rel="noreferrer"
                  className="bv7a-video-placeholder"
                >
                  <PlayCircle size={34} />
                  <span>Hoạt động Bệnh viện Quân y 7A</span>
                </a>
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
                    onClick={() => setSelectedPost(item)}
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

      {/* Article Detail Modal */}
      {selectedPost && (
        <div className="omni-search-backdrop" onClick={() => setSelectedPost(null)} role="dialog" aria-modal="true">
          <div className="doc-modal-container" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
            <div className="doc-modal-header">
              <h3 style={{ fontSize: '1rem', margin: 0 }}>{selectedPost.title}</h3>
              <button type="button" className="omni-clear-btn" onClick={() => setSelectedPost(null)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: '20px' }}>
              <img
                src={selectedPost.img}
                alt={selectedPost.title}
                style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', borderRadius: '10px', marginBottom: '14px' }}
              />
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '10px' }}>
                Ngày đăng: {selectedPost.date}
              </p>
              <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: '#1e293b' }}>
                {selectedPost.summary}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
