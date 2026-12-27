import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const ABOUT_TABS = [
  {
    id: 'tong-quan',
    label: 'Tổng Quan',
    title: 'Tổng Quan',
    paragraphs: [
      'Bệnh viện Quân y 7A trực thuộc Cục Hậu cần Quân khu 7 là Bệnh viện Đa khoa Hạng I tuyến cuối của lực lượng vũ trang Quân khu 7, tọa lạc tại số 466 Nguyễn Trãi, Phường 8, Quận 5, TP. Hồ Chí Minh.',
      'Với phương châm “Sự an toàn của người bệnh là ưu tiên hàng đầu của chúng tôi”, Bệnh viện không ngừng đầu tư đồng bộ trang thiết bị y tế hiện đại (MRI 1.5 Tesla, CT-Scanner đa lát cắt, hệ thống C-Arm, máy lọc máu thế hệ mới) cùng đội ngũ thầy thuốc quân y giàu y đức và trình độ chuyên môn cao.',
      'Hiện nay, Bệnh viện tiếp nhận khám chữa bệnh Bảo hiểm y tế (BHYT) thông tuyến toàn quốc cho mọi công dân và cán bộ chiến sĩ, đồng thời duy trì trực ban Cấp cứu 24/7.'
    ]
  },
  {
    id: 'hoat-dong-chuyen-mon',
    label: 'Hoạt Động Chuyên Môn',
    title: 'Hoạt Động Chuyên Môn',
    subtitle: 'CÁC CHUYÊN KHOA ĐIỀU TRỊ TẠI BỆNH VIỆN',
    bullets: [
      {
        title: 'Ngoại Chấn thương chỉnh hình',
        desc: 'Phẫu thuật (PT) nội soi khớp háng, khớp gối, khớp vai; PT cột sống; PT kết hợp xương; Thay khớp các loại.'
      },
      {
        title: 'Ngoại Tổng quát',
        desc: 'PT bướu cổ nội soi; PT tiết niệu; PT hệ tiêu hóa; Nội soi bệnh lý đường ruột-gan-mật.'
      },
      {
        title: 'Mắt-Tai Mũi Họng-Răng Hàm Mặt',
        desc: 'PT Phaco; PT nội soi tai mũi họng; PT răng hàm mặt; chỉnh nha; tạo hình các loại vùng răng hàm mặt; Cắm ghép Implant.'
      },
      {
        title: 'Nội khoa',
        desc: 'Tim-Thận-Khớp; Tiêu hóa; Thần kinh; Truyền nhiễm; Nội thận và thận nhân tạo.'
      },
      { title: 'Y học cổ truyền', desc: '' },
      { title: 'Vật lý trị liệu-Phục hồi chức năng', desc: '' },
      { title: 'Chẩn đoán hình ảnh', desc: 'X-quang, Siêu âm 4D, Nội soi,...' },
      {
        title: 'Xét nghiệm-Giải phẫu bệnh lý',
        desc: 'Xét nghiệm sinh hóa, huyết học, vi sinh, giải phẫu bệnh; tầm soát ung thư,...'
      },
      {
        title: 'Khu Chẩn đoán và Điều trị KTC',
        desc: 'Sản-Phụ-Nhi khoa; PT tạo hình thẩm mỹ; Nội soi khớp; thay khớp các loại; PT cột sống; CT-Scanner, chụp cộng hưởng từ 1.5T (MRI).'
      }
    ]
  }
];

export default function AboutPage() {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeId, setActiveId] = useState(
    () => (ABOUT_TABS.some((t) => t.id === tabParam) ? tabParam : 'tong-quan')
  );

  useEffect(() => {
    if (tabParam && ABOUT_TABS.some((t) => t.id === tabParam)) {
      setActiveId(tabParam);
    }
  }, [tabParam]);
  const activeTab = ABOUT_TABS.find((t) => t.id === activeId) || ABOUT_TABS[0];

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>{activeTab.label}</span>
        </nav>

        <div className="bv7a-service-layout">
          <aside className="bv7a-service-sidebar">
            <ul className="bv7a-service-menu">
              {ABOUT_TABS.map((tab) => (
                <li key={tab.id}>
                  <button
                    type="button"
                    className={`bv7a-service-menu-btn ${activeId === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveId(tab.id)}
                  >
                    <span className="bv7a-service-dot">•</span>
                    <span style={{ flex: 1, textAlign: 'left' }}>{tab.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="bv7a-service-content">
            <div className="bv7a-contact-page-head">
              <h1>{activeTab.title}</h1>
            </div>

            <div className="bv7a-service-detail-body">
              {activeTab.paragraphs &&
                activeTab.paragraphs.map((p, idx) => (
                  <p key={idx} style={{ marginBottom: '12px' }}>{p}</p>
                ))}

              {activeTab.subtitle && (
                <h3
                  style={{
                    color: '#dc2626',
                    fontSize: '0.96rem',
                    fontWeight: 800,
                    textAlign: 'center',
                    margin: '16px 0 14px 0'
                  }}
                >
                  {activeTab.subtitle}
                </h3>
              )}

              {activeTab.bullets && (
                <ul className="bv7a-service-highlights">
                  {activeTab.bullets.map((b, idx) => (
                    <li key={idx}>
                      <strong>{b.title}</strong>
                      {b.desc ? `: ${b.desc}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
