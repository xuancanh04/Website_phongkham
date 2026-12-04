import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  User, 
  ChevronRight, 
  ArrowRight
} from 'lucide-react';
import { getArticles } from '../utils/hospitalStore';
import Pagination from '../components/Pagination';

const PAGE_SIZE = 3;

export default function NewsPage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const articles = getArticles();

  const filtered = useMemo(() => {
    return activeCategory === 'all'
      ? articles
      : articles.filter(a => a.category === activeCategory);
  }, [articles, activeCategory]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setCurrentPage(1);
  };

  const featured = articles[0];

  return (
    <div className="portal-subpage">
      {/* 1. BREADCRUMB & PAGE HEADER */}
      <div className="portal-page-header">
        <div className="container">
          <nav className="portal-breadcrumb">
            <Link to="/">Trang chủ</Link>
            <ChevronRight size={13} />
            <span>Tin tức & Hoạt động</span>
          </nav>

          <h1 className="page-header-title">
            Tin Tức Hoạt Động & Nghiên Cứu Khoa Học Bệnh Viện Quân Y 7A
          </h1>
          <p className="page-header-desc">
            Cập nhật liên tục các báo cáo lâm sàng, kỹ thuật y khoa mới, công tác dân quân y kết hợp, 
            khám bệnh tình nghĩa và các chính sách khám chữa bệnh BHYT phục vụ bộ đội và nhân dân.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 20px 80px 20px' }}>
        {/* 2. CATEGORY TABS */}
        <div className="page-filter-bar">
          <button 
            type="button" 
            className={`portal-filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('all')}
          >
            Tất cả tin tức ({articles.length})
          </button>
          <button 
            type="button" 
            className={`portal-filter-btn ${activeCategory === 'Thành Tựu Y Học Quân Y' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('Thành Tựu Y Học Quân Y')}
          >
            Thành tựu kỹ thuật cao
          </button>
          <button 
            type="button" 
            className={`portal-filter-btn ${activeCategory === 'Hoạt Động Dân Quân Y' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('Hoạt Động Dân Quân Y')}
          >
            Hoạt động dân quân y
          </button>
          <button 
            type="button" 
            className={`portal-filter-btn ${activeCategory === 'Chính Sách & Chế Độ BHYT' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('Chính Sách & Chế Độ BHYT')}
          >
            Chính sách BHYT
          </button>
          <button 
            type="button" 
            className={`portal-filter-btn ${activeCategory === 'Cẩm Nang Sức Khỏe' ? 'active' : ''}`}
            onClick={() => handleCategoryChange('Cẩm Nang Sức Khỏe')}
          >
            Cẩm nang y khoa
          </button>
        </div>

        {/* 3. FEATURED BANNER ARTICLE */}
        {featured && activeCategory === 'all' && currentPage === 1 && (
          <div className="portal-news-hero-banner" style={{ marginBottom: '40px' }}>
            <div className="news-hero-img-box">
              <img src={featured.img} alt={featured.title} />
              <span className="featured-cat-tag">{featured.category}</span>
            </div>
            <div className="news-hero-content-box">
              <div className="article-meta-row">
                <span className="article-date">
                  <Calendar size={13} />
                  {featured.publishDate || '25/11/2026'}
                </span>
                <span className="article-author">
                  <User size={13} />
                  {featured.author}
                </span>
              </div>
              <h2>{featured.title}</h2>
              <p>{featured.summary}</p>
              <Link to="/dat-lich" className="btn-portal-search-submit" style={{ display: 'inline-flex', alignSelf: 'flex-start' }}>
                <span>Đặt lịch khám tư vấn kỹ thuật này</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}

        {/* 4. ARTICLES GRID */}
        <div className="portal-news-grid-page">
          {paginated.map((art) => (
            <article key={art.id} className="portal-news-card-page">
              <div className="news-card-thumb">
                <img src={art.img} alt={art.title} />
                <span className="side-badge-pill">{art.category}</span>
              </div>
              <div className="news-card-body">
                <div className="article-meta-row" style={{ marginBottom: '6px' }}>
                  <span className="article-date">
                    <Calendar size={12} />
                    {art.publishDate || '15/11/2026'}
                  </span>
                  <span className="article-author">
                    <User size={12} />
                    {art.author}
                  </span>
                </div>
                <h3>{art.title}</h3>
                <p>{art.summary}</p>
                <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-light)' }}>
                  <span className="btn-article-read">
                    <span>Xem chi tiết thông báo</span>
                    <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 240, behavior: 'smooth' });
          }}
          itemLabel="bản tin"
        />
      </div>
    </div>
  );
}
