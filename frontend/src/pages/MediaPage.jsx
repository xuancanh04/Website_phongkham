import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Calendar, PlayCircle, X } from 'lucide-react';
import { HEALTH_ARTICLES } from '../data/clinicData';

const MEDIA_POSTS = [
  {
    id: 'm1',
    title: 'GIỮ TRỌN Y ĐỨC NGƯỜI THẦY THUỐC CỦA NHÂN DÂN',
    date: '10:42 22-12-2026',
    img: 'https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png',
    summary:
      'Đội ngũ y bác sĩ Bệnh viện Quân y 7A luôn nêu cao tinh thần trách nhiệm, tận tâm chăm sóc thương bệnh binh, cán bộ chiến sĩ và nhân dân trên địa bàn Quân khu 7.'
  },
  {
    id: 'm2',
    title: 'RỘN RÀNG “ĐÊM HỘI TRĂNG RẰM” DÀNH CHO CON EM CÁN BỘ, NHÂN VIÊN BỆNH VIỆN QUÂN Y 7A',
    date: '08:05 29-09-2026',
    img: 'https://www.bvquany7a.vn/upload/news/ron-rang-dem-hoi-trang-ram-danh-cho-con-em-can-bo-nhan-vien-benh-vien-quan-y-7a1790643919_180x120.jpg',
    summary:
      'Chương trình văn nghệ, rước đèn và trao quà khuyến học ý nghĩa dành cho các cháu thiếu nhi là con em cán bộ, nhân viên đang công tác tại Bệnh viện.'
  },
  {
    id: 'm3',
    title: 'BỆNH VIỆN QUÂN Y 7A VÀ TRƯỜNG ĐẠI HỌC NGUYỄN TẤT THÀNH TIẾP TỤC PHỐI HỢP TỔ CHỨC THỰC TẬP LÂM SÀNG',
    date: '07:14 24-09-2026',
    img: 'https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-va-truong-dai-hoc-nguyen-tat-thanh-tiep-tuc-phoi-hop-to-chuc-thuc-tap-lam-sang-cho-sinh-vien1790208877_180x120.jpg',
    summary:
      'Hoạt động hợp tác đào tạo thực hành y khoa, giúp sinh viên khối ngành sức khỏe tiếp cận môi trường lâm sàng chuẩn mực tại Bệnh viện Đa khoa Hạng I.'
  },
  {
    id: 'm4',
    title: 'KẾT QUẢ XÉT ĐỀ NGHỊ DANH HIỆU "THẦY THUỐC ƯU TÚ"',
    date: '08:27 28-08-2026',
    img: '/logo_7a_brand.png',
    summary:
      'Công bố kết quả xét chọn và đề nghị phong tặng danh hiệu Thầy thuốc Ưu tú cho các bác sĩ, cán bộ quân y có nhiều đóng góp xuất sắc trong điều trị và nghiên cứu khoa học.'
  }
];

const SIDEBAR_NEWS = [
  {
    id: 'sn1',
    title: 'Bệnh viện Quân y 7A tuyển dụng',
    img: 'https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-tuyen-dung1790153493_180x120.jpg'
  },
  {
    id: 'sn2',
    title: 'CỨU SỐNG BỆNH NHÂN NHIỄM TOAN LACTIC NẶNG LIÊN QUAN METFORMIN',
    img: 'https://www.bvquany7a.vn/upload/news/cuu-song-benh-nhan-nhiem-toan-lactic-nang-lien-quan-metformin1785833346_180x120.jpg'
  },
  {
    id: 'sn3',
    title: 'MẦM SỐNG NỞ HOA GIỮA MUÔN TRÙNG KHÓ KHĂN',
    img: 'https://www.bvquany7a.vn/upload/news/mam-song-no-hoa-giua-muon-trung-kho-khan1783070196_180x120.jpg'
  }
];

export default function MediaPage() {
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Thông tin truyền thông</span>
        </nav>

        <div className="bv7a-contact-page-head">
          <h1>Thông tin truyền thông</h1>
        </div>

        <div className="bv7a-media-layout">
          {/* Left: Main Media Articles List */}
          <div className="bv7a-media-list">
            {MEDIA_POSTS.map((post) => (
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
                {SIDEBAR_NEWS.map((item) => (
                  <Link key={item.id} to="/tin-tuc" className="bv7a-side-news-item">
                    <img src={item.img} alt={item.title} />
                    <span>{item.title}</span>
                  </Link>
                ))}
                {HEALTH_ARTICLES.slice(0, 1).map((item) => (
                  <Link key={item.id} to="/tin-tuc" className="bv7a-side-news-item">
                    <img src={item.img} alt={item.title} />
                    <span>{item.title}</span>
                  </Link>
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
