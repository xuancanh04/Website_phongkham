import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, FileText, Calendar } from 'lucide-react';

const BIDDING_CATEGORIES = [
  {
    id: 'thu-moi-chao-gia',
    label: 'Thư Mời Chào Giá',
    title: 'Thư mời chào giá',
    items: [
      {
        code: 'TMCG-2026-01',
        title: 'Thư mời chào giá vật tư tiêu hao y tế & hóa chất xét nghiệm năm 2026',
        date: '15-12-2026',
        deadline: '30-12-2026',
        note: 'Kính mời các đơn vị cung cấp có đủ năng lực gửi báo giá cạnh tranh về Khoa Dược / Khoa Trang bị — Bệnh viện Quân y 7A.'
      },
      {
        code: 'TMCG-2026-02',
        title: 'Thư mời chào giá bảo trì, hiệu chuẩn hệ thống chẩn đoán hình ảnh MRI 1.5T & CT-Scanner',
        date: '10-12-2026',
        deadline: '28-12-2026',
        note: 'Hồ sơ chào giá gửi trực tiếp tại Ban Kế hoạch Tổng hợp hoặc qua đường bưu điện (466 Nguyễn Trãi, P.8, Q.5, TP.HCM).'
      }
    ]
  },
  {
    id: 'thong-tin-mua-sam',
    label: 'Thông Tin Mua Sắm',
    title: 'Thông tin mua sắm',
    items: [
      {
        code: 'MS-2026-05',
        title: 'Kế hoạch mua sắm bổ sung thuốc điều trị ngoại trú BHYT Quý IV/2026',
        date: '05-12-2026',
        deadline: '25-12-2026',
        note: 'Thực hiện theo quy định đấu thầu qua mạng quốc gia và hướng dẫn của Cục Hậu cần Quân khu 7.'
      }
    ]
  },
  {
    id: 'dau-gia-tai-san',
    label: 'Thông Tin Đấu Giá Tài Sản',
    title: 'Thông tin đấu giá tài sản',
    items: [
      {
        code: 'DGTS-2026-01',
        title: 'Thông báo lựa chọn tổ chức đấu giá tài sản thanh lý thiết bị y tế đã hết khấu hao',
        date: '01-12-2026',
        deadline: '20-12-2026',
        note: 'Liên hệ Ban Tài chính / Khoa Trang bị để xem danh mục tài sản và tiêu chí chấm điểm.'
      }
    ]
  },
  {
    id: 'thong-tin-dau-thau',
    label: 'Thông Tin Đấu Thầu',
    title: 'Thông tin đấu thầu',
    items: [
      {
        code: 'DT-2026-09',
        title: 'Thông báo mời thầu gói cung cấp suất ăn dinh dưỡng bệnh lý cho người bệnh nội trú',
        date: '12-12-2026',
        deadline: '02-01-2027',
        note: 'Yêu cầu nhà thầu đáp ứng đầy đủ chứng nhận An toàn thực phẩm và kinh nghiệm cung ứng tại bệnh viện.'
      }
    ]
  },
  {
    id: 'thu-moi-quan-tam',
    label: 'THƯ MỜI QUAN TÂM',
    title: 'Thư mời quan tâm',
    items: [
      {
        code: 'TMQT-2026-03',
        title: 'Thư mời quan tâm nâng cấp hạ tầng công nghệ thông tin & phần mềm bệnh án điện tử (EMR)',
        date: '18-12-2026',
        deadline: '08-01-2027',
        note: 'Các đơn vị công nghệ quan tâm vui lòng gửi hồ sơ năng lực về Ban Kế hoạch Tổng hợp.'
      }
    ]
  }
];

export default function BiddingPage() {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeId, setActiveId] = useState(
    () => (BIDDING_CATEGORIES.some((c) => c.id === tabParam) ? tabParam : BIDDING_CATEGORIES[0].id)
  );

  useEffect(() => {
    if (tabParam && BIDDING_CATEGORIES.some((c) => c.id === tabParam)) {
      setActiveId(tabParam);
    }
  }, [tabParam]);
  const activeCat =
    BIDDING_CATEGORIES.find((c) => c.id === activeId) || BIDDING_CATEGORIES[0];

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Đấu thầu</span>
          <ChevronRight size={13} />
          <span>{activeCat.title}</span>
        </nav>

        <div className="bv7a-service-layout">
          {/* Left Sidebar */}
          <aside className="bv7a-service-sidebar">
            <ul className="bv7a-service-menu">
              {BIDDING_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    className={`bv7a-service-menu-btn ${activeId === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveId(cat.id)}
                  >
                    <span className="bv7a-service-dot">•</span>
                    <span style={{ flex: 1, textAlign: 'left' }}>{cat.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* Right Content */}
          <div className="bv7a-service-content">
            <div className="bv7a-contact-page-head">
              <h1>{activeCat.title}</h1>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {activeCat.items.map((item) => (
                <div
                  key={item.code}
                  style={{
                    padding: '18px 20px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <FileText size={16} color="#198754" />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#198754' }}>
                      Mã: {item.code}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#1e293b', margin: '0 0 8px 0' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.6, margin: '0 0 10px 0' }}>
                    {item.note}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.8rem', color: '#64748b' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Calendar size={13} /> Ngày đăng: {item.date}
                    </span>
                    <span>
                      Hạn nộp hồ sơ: <strong style={{ color: '#c81e1e' }}>{item.deadline}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
