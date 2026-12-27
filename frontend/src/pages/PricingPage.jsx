import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Plus, Minus, Calendar } from 'lucide-react';
import Pricing from '../components/Pricing';

const SERVICE_CATEGORIES = [
  {
    id: 'kham-theo-yeu-cau',
    label: 'Khám Bệnh Theo Yêu Cầu',
    title: 'Khám Bệnh Theo Yêu Cầu — Bệnh viện Quân y 7A',
    content:
      'Phòng khám Theo yêu cầu phục vụ người bệnh có nhu cầu lựa chọn bác sĩ chuyên khoa II, Tiến sĩ, Thạc sĩ trực tiếp thăm khám, rút ngắn thời gian chờ đợi với quy trình khép kín, cận lâm sàng ưu tiên.',
    highlights: [
      'Khám chuyên khoa Nội, Ngoại, Chấn thương Chỉnh hình, Tim mạch, Tiêu hóa.',
      'Chủ động đặt lịch trước trực tuyến qua cổng thông tin để nhận mã QR Check-in.',
      'Hỗ trợ kết hợp BHYT đối với các danh mục kỹ thuật được bảo hiểm chi trả.'
    ]
  },
  {
    id: 'bang-gia-dich-vu',
    label: 'Bảng Giá Dịch Vụ',
    title: 'Bảng Giá Dịch Vụ & Gói Khám Sức Khỏe',
    isPricing: true
  },
  {
    id: 'phu-san-an-dong',
    label: 'Phụ Sản An Đông',
    title: 'Khoa Phụ Sản An Đông (Cơ sở 83 An Dương Vương)',
    content:
      'Chăm sóc sức khỏe thai kỳ toàn diện, siêu âm 4D/5D tầm soát dị tật thai nhi, theo dõi chuyển dạ an toàn, khám phụ khoa định kỳ và dịch vụ phục hồi sàn chậu sau sinh.',
    highlights: [
      'Địa chỉ: 83 An Dương Vương, Phường 8, Quận 5, TP.HCM.',
      'Điện thoại liên hệ trực tiếp: (028) 3833 7183 – (028) 3833 5501.'
    ]
  },
  {
    id: 'chan-thuong-chinh-hinh',
    label: 'Đơn Vị Chấn Thương Chỉnh Hình',
    title: 'Đơn Vị Chấn Thương Chỉnh Hình (Khoa B1)',
    content:
      'Là chuyên khoa mũi nhọn tuyến cuối Quân khu 7: phẫu thuật thay khớp háng, khớp gối nhân tạo, nội soi tái tạo dây chằng chéo, bơm xi măng sinh học cột sống và điều trị chấn thương thể thao.',
    highlights: [
      'Ứng dụng hệ thống C-Arm tăng sáng truyền hình trong phẫu thuật cột sống.',
      'Phục hồi chức năng sớm sau phẫu thuật cùng đội ngũ kỹ thuật viên chuyên biệt.'
    ]
  },
  {
    id: 'tao-hinh-tham-my',
    label: 'Đơn Vị Tạo Hình Thẩm Mỹ',
    title: 'Đơn Vị Tạo Hình Thẩm Mỹ (Khu Kỹ Thuật Cao)',
    content:
      'Thực hiện các kỹ thuật tạo hình thẩm mỹ an toàn theo chuẩn bệnh viện Đa khoa Hạng I, xử lý sẹo xấu, tạo hình sau chấn thương và chăm sóc da y khoa.',
    highlights: [
      'Đội ngũ bác sĩ chuyên khoa phẫu thuật tạo hình trực tiếp tư vấn và thực hiện.',
      'Phòng mổ vô khuẩn một chiều đạt chuẩn Bộ Y tế.'
    ]
  },
  {
    id: 'phong-chup-mri',
    label: 'Phòng Chụp MRI',
    title: 'Trung Tâm Chẩn Đoán Hình Ảnh — MRI 1.5 Tesla & CT-Scanner',
    content:
      'Trang bị hệ thống chụp Cộng hưởng từ MRI 1.5 Tesla, CT-Scanner đa lát cắt, X-quang kỹ thuật số và siêu âm Doppler màu giúp chẩn đoán chính xác bệnh lý sọ não, cột sống, cơ xương khớp và tim mạch.',
    highlights: [
      'Trả kết quả nhanh chóng, hỗ trợ hội chẩn chuyên khoa ngay trong ngày.',
      'Áp dụng thanh toán BHYT đúng tuyến theo quy định hiện hành.'
    ]
  },
  {
    id: 'cham-soc-khach-hang',
    label: 'Chăm Sóc Khách Hàng',
    title: 'Bộ Phận Chăm Sóc Khách Hàng & Tiếp Đón',
    content:
      'Hỗ trợ hướng dẫn thủ tục BHYT thông tuyến, đặt lịch khám trực tuyến, tra cứu hồ sơ bệnh án và tiếp nhận góp ý của người bệnh.',
    highlights: [
      'Tổng đài tư vấn & đặt khám: (028) 3836 6789.',
      'Email hỗ trợ: toctxh7a@gmail.com.'
    ]
  },
  {
    id: 'dao-tao-nckh',
    label: 'Đào Tạo - Nghiên Cứu Khoa Học',
    title: 'Đào Tạo & Nghiên Cứu Khoa Học',
    content:
      'Bệnh viện Quân y 7A là cơ sở thực hành lâm sàng uy tín phối hợp cùng các trường đại học y khoa lớn (ĐH Nguyễn Tất Thành, Học viện Quân y...) và thường xuyên tổ chức hội nghị khoa học kỹ thuật.',
    highlights: [
      'Cập nhật liên tục các kỹ thuật điều trị ít xâm lấn và phác đồ mới.'
    ]
  },
  {
    id: 'thong-bao',
    label: 'Thông Báo',
    title: 'Thông Báo Từ Bệnh Viện Quân y 7A',
    subItems: [
      '(Khoa Khám bệnh) Khám Thứ 7: Tiếp nhận khám BHYT & dịch vụ sáng Thứ 7 (07:00 – 11:30).',
      'Tiếp nhận đăng ký khám chữa bệnh BHYT thông tuyến toàn quốc không cần giấy chuyển viện.',
      'Khoa Hồi sức Cấp cứu trực chiến 24/7: (028) 3923 7801.'
    ]
  }
];

export default function PricingPage({ onSelectPackage }) {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeId, setActiveId] = useState(
    () => (SERVICE_CATEGORIES.some((c) => c.id === tabParam) ? tabParam : 'bang-gia-dich-vu')
  );

  useEffect(() => {
    if (tabParam && SERVICE_CATEGORIES.some((c) => c.id === tabParam)) {
      setActiveId(tabParam);
    }
  }, [tabParam]);
  const [noticeOpen, setNoticeOpen] = useState(true);

  const activeItem =
    SERVICE_CATEGORIES.find((c) => c.id === activeId) || SERVICE_CATEGORIES[1];

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Dịch vụ</span>
          <ChevronRight size={13} />
          <span>{activeItem.label}</span>
        </nav>

        <div className="bv7a-service-layout">
          {/* Left Sidebar Category Tree */}
          <aside className="bv7a-service-sidebar">
            <ul className="bv7a-service-menu">
              {SERVICE_CATEGORIES.map((cat) => {
                const isSelected = activeId === cat.id;
                const isNotice = cat.id === 'thong-bao';
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      className={`bv7a-service-menu-btn ${isSelected ? 'active' : ''}`}
                      onClick={() => {
                        setActiveId(cat.id);
                        if (isNotice) setNoticeOpen((v) => !v);
                      }}
                    >
                      <span className="bv7a-service-dot">•</span>
                      <span style={{ flex: 1, textAlign: 'left' }}>{cat.label}</span>
                      {isNotice && (
                        <span className="bv7a-service-plus">
                          {noticeOpen ? <Minus size={14} /> : <Plus size={14} />}
                        </span>
                      )}
                    </button>

                    {isNotice && noticeOpen && cat.subItems && (
                      <ul className="bv7a-service-sublist">
                        {cat.subItems.map((sub, idx) => (
                          <li key={idx} onClick={() => setActiveId('thong-bao')}>
                            • {sub}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Right Content Pane */}
          <div className="bv7a-service-content">
            <div className="bv7a-contact-page-head">
              <h1>{activeItem.title}</h1>
            </div>

            {activeItem.isPricing ? (
              <Pricing onSelectPackage={onSelectPackage} />
            ) : (
              <div className="bv7a-service-detail-body">
                {activeItem.content && <p>{activeItem.content}</p>}

                {activeItem.highlights && (
                  <ul className="bv7a-service-highlights">
                    {activeItem.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}

                {activeItem.subItems && (
                  <ul className="bv7a-service-highlights">
                    {activeItem.subItems.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                )}

                <div style={{ marginTop: '24px' }}>
                  <Link to="/dat-lich" className="bv7a-faq-submit-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={16} />
                    <span>Đặt lịch khám dịch vụ này</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
