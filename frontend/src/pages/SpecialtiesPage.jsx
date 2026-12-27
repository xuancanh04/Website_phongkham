import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Calendar } from 'lucide-react';
import { SPECIALTIES } from '../data/clinicData';

const DEPARTMENTS = [
  {
    id: 'khu-ky-thuat-cao',
    label: 'KHU CHẨN ĐOÁN VÀ ĐIỀU TRỊ KỸ THUẬT CAO',
    desc: 'Thực hiện các kỹ thuật chẩn đoán hình ảnh, nội soi can thiệp, phẫu thuật kỹ thuật cao và khám theo yêu cầu chất lượng cao.',
    procedures: ['Chẩn đoán hình ảnh MRI 1.5T & CT đa dãy', 'Đơn vị Tạo hình Thẩm mỹ', 'Khám & điều trị chuyên sâu theo yêu cầu']
  },
  {
    id: 'khoa-cap-cuu',
    label: 'KHOA CẤP CỨU',
    desc: 'Tiếp nhận, phân loại và xử trí cấp cứu ban đầu 24/7 cho mọi trường hợp cấp cứu nội khoa, ngoại khoa, chấn thương.',
    procedures: ['Trực cấp cứu 24/7: (028) 3923 7801', 'Cấp cứu ngoại viện & vận chuyển người bệnh an toàn']
  },
  {
    id: 'khoa-kham-benh',
    label: 'KHOA KHÁM BỆNH',
    desc: 'Tổ chức tiếp đón, khám ngoại trú BHYT thông tuyến toàn quốc và khám dịch vụ cho bộ đội và nhân dân.',
    procedures: ['Khám bệnh BHYT từ Thứ 2 đến sáng Thứ 7', 'Tiếp đón số hóa bằng mã QR Check-in']
  },
  {
    id: 'a1-noi-tim-than-khop',
    label: 'A1 - KHOA NỘI TIM - THẬN - KHỚP',
    desc: 'Chẩn đoán và điều trị chuyên sâu các bệnh lý tim mạch, tăng huyết áp, bệnh mạch vành, suy tim, bệnh lý thận và cơ xương khớp.',
    procedures: ['Siêu âm tim Doppler màu & Điện tâm đồ gắng sức', 'Quản lý tăng huyết áp, suy tim mạn tính', 'Điều trị bệnh lý khớp tự miễn & thoái hóa khớp']
  },
  {
    id: 'a2-noi-tieu-hoa-benh-mau',
    label: 'A2 - KHOA NỘI TIÊU HÓA - BỆNH MÁU',
    desc: 'Khám, nội soi và điều trị các bệnh lý đường tiêu hóa, gan mật tụy và các bệnh lý huyết học.',
    procedures: ['Nội soi dạ dày – đại tràng không đau', 'Điều trị viêm loét dạ dày HP, trào ngược, viêm gan B/C', 'Chẩn đoán & điều trị các bệnh lý huyết học']
  },
  {
    id: 'a3-noi-than-kinh',
    label: 'A3 - KHOA NỘI THẦN KINH',
    desc: 'Chẩn đoán và điều trị các bệnh lý thần kinh trung ương và ngoại biên: đột quỵ não, đau đầu mạn tính, rối loạn tiền đình, động kinh.',
    procedures: ['Điều trị dự phòng và phục hồi sau đột quỵ', 'Điện cơ, điện não đồ kỹ thuật số', 'Quản lý đau thần kinh tọa & thoát vị đĩa đệm']
  },
  {
    id: 'a4-truyen-nhiem-da-lieu',
    label: 'A4 - KHOA NỘI TRUYỀN NHIỄM - DA LIỄU',
    desc: 'Tiếp nhận điều trị các bệnh lý truyền nhiễm, sốt xuất huyết, viêm gan siêu vi và các bệnh lý da liễu, dị ứng miễn dịch.',
    procedures: ['Điều trị bệnh lý truyền nhiễm & sốt xuất huyết', 'Điều trị viêm da cơ địa, vảy nến, nấm da']
  },
  {
    id: 'a5-y-hoc-co-truyen',
    label: 'A5 - KHOA Y HỌC CỔ TRUYỀN',
    desc: 'Kết hợp Y học cổ truyền với Y học hiện đại trong điều trị bệnh lý cơ xương khớp, di chứng tai biến mạch máu não.',
    procedures: ['Châm cứu, điện châm, thủy châm', 'Xoa bóp bấm huyệt & giác hơi điều trị']
  },
  {
    id: 'a14-loc-mau',
    label: 'A14 - LỌC MÁU',
    desc: 'Đơn vị Thận nhân tạo trang bị hệ thống máy lọc máu hiện đại, thực hiện chạy thận nhân tạo chu kỳ và lọc máu liên tục cấp cứu.',
    procedures: ['Chạy thận nhân tạo chu kỳ (HD)', 'Lọc máu hấp phụ & HDF Online']
  },
  {
    id: 'b1-chan-thuong-chinh-hinh',
    label: 'B1 - KHOA CHẤN THƯƠNG - CHỈNH HÌNH',
    desc: 'Chuyên khoa mũi nhọn tuyến cuối Quân khu 7 về phẫu thuật kết hợp xương, thay khớp nhân tạo, nội soi khớp và chỉnh hình cột sống.',
    procedures: ['Phẫu thuật thay khớp háng & khớp gối nhân tạo', 'Nội soi tái tạo dây chằng chéo khớp gối', 'Bơm xi măng sinh học tạo hình thân đốt sống']
  },
  {
    id: 'b2-ngoai-chung',
    label: 'B2 - KHOA NGOẠI CHUNG',
    desc: 'Thực hiện phẫu thuật ngoại tổng hợp, phẫu thuật nội soi ổ bụng ít xâm lấn, điều trị bệnh lý tiêu hóa, gan mật và hậu môn trực tràng.',
    procedures: ['Phẫu thuật nội soi cắt túi mật, ruột thừa', 'Phẫu thuật thoát vị bẹn, sỏi đường mật']
  },
  {
    id: 'khoa-mat',
    label: 'KHOA MẮT',
    desc: 'Khám và điều trị toàn diện các bệnh lý nhãn khoa, phẫu thuật đục thủy tinh thể Phaco và tầm soát bệnh lý đáy mắt.',
    procedures: ['Phẫu thuật Phaco đặt kính nội nhãn', 'Đo khúc xạ & điều trị Glocom']
  },
  {
    id: 'khoa-tai-mui-hong',
    label: 'KHOA TAI - MŨI - HỌNG',
    desc: 'Nội soi Tai Mũi Họng ống mềm độ phân giải cao, điều trị viêm xoang mạn tính, viêm amidan và phẫu thuật nội soi mũi xoang.',
    procedures: ['Nội soi Tai – Mũi – Họng chẩn đoán sớm', 'Phẫu thuật nội soi chức năng mũi xoang (FESS)']
  },
  {
    id: 'khoa-rang-ham-mat',
    label: 'KHOA RĂNG - HÀM - MẶT',
    desc: 'Khám, điều trị nha khoa tổng quát, phẫu thuật răng khôn mọc lệch, điều trị chấn thương hàm mặt và phục hình răng.',
    procedures: ['Nhổ răng khôn không đau', 'Phẫu thuật chấn thương vùng hàm mặt']
  },
  {
    id: 'khoa-can-bo',
    label: 'KHOA CÁN BỘ',
    desc: 'Chăm sóc sức khỏe định kỳ, khám và điều trị nội trú dành cho cán bộ trung cao cấp trong Quân đội và đối tượng chính sách.',
    procedures: ['Khám sức khỏe định kỳ & tầm soát chuyên sâu', 'Quản lý bệnh lý tim mạch, chuyển hóa mạn tính']
  },
  {
    id: 'khoa-vltl-phcn',
    label: 'KHOA VẬT LÝ TRỊ LIỆU - PHỤC HỒI CHỨC NĂNG',
    desc: 'Phục hồi chức năng vận động sau chấn thương, phẫu thuật chỉnh hình, đột quỵ và điều trị đau cơ xương khớp.',
    procedures: ['Kéo giãn cột sống cổ – thắt lưng', 'Siêu âm trị liệu, sóng ngắn, điện xung']
  },
  {
    id: 'khoa-chan-doan-hinh-anh',
    label: 'KHOA CHẨN ĐOÁN HÌNH ẢNH',
    desc: 'Trung tâm chẩn đoán hình ảnh hiện đại với MRI 1.5 Tesla, CT-Scanner đa lát cắt, X-quang kỹ thuật số và siêu âm Doppler màu.',
    procedures: ['Chụp cộng hưởng từ MRI 1.5 Tesla', 'Chụp cắt lớp vi tính CT-Scanner đa dãy']
  },
  {
    id: 'khoa-phau-thuat-gmhs',
    label: 'KHOA PHẪU THUẬT - GMHS',
    desc: 'Đảm bảo công tác gây mê hồi sức an toàn cho toàn bộ các ca phẫu thuật chấn thương chỉnh hình, ngoại tổng hợp và cấp cứu.',
    procedures: ['Gây mê nội khí quản & gây tê vùng dưới siêu âm', 'Hồi sức sau mổ tích cực']
  },
  {
    id: 'khoa-hoi-suc-cap-cuu',
    label: 'KHOA HỒI SỨC CẤP CỨU',
    desc: 'Điều trị tích cực các ca bệnh nặng, suy đa tạng, sốc nhiễm khuẩn, thở máy xâm lấn và lọc máu liên tục.',
    procedures: ['Hồi sức tích cực (ICU) 24/7', 'Thở máy & lọc máu liên tục (CRRT)']
  },
  {
    id: 'khoa-xet-nghiem-gpbl',
    label: 'KHOA XÉT NGHIỆM - GPBL',
    desc: 'Thực hiện xét nghiệm sinh hóa, huyết học, miễn dịch, vi sinh và giải phẫu bệnh lý đạt chuẩn an toàn sinh học.',
    procedures: ['Xét nghiệm sinh hóa – miễn dịch tự động', 'Giải phẫu bệnh lý & tế bào học']
  },
  {
    id: 'khoa-duoc',
    label: 'KHOA DƯỢC',
    desc: 'Cung ứng thuốc, hóa chất, vật tư y tế đảm bảo chất lượng và thực hiện dược lâm sàng an toàn, hợp lý.',
    procedures: ['Cấp phát thuốc BHYT & nhà thuốc bệnh viện', 'Tư vấn sử dụng thuốc an toàn']
  },
  {
    id: 'khoa-kiem-soat-nhiem-khuan',
    label: 'KHOA KIỂM SOÁT NHIỄM KHUẨN',
    desc: 'Giám sát, phòng ngừa nhiễm khuẩn bệnh viện và tiệt khuẩn tập trung dụng cụ phẫu thuật theo quy chuẩn Bộ Y tế.',
    procedures: ['Tiệt khuẩn dụng cụ y tế trung tâm', 'Giám sát vệ sinh môi trường bệnh viện']
  },
  {
    id: 'khoa-trang-bi',
    label: 'KHOA TRANG BỊ',
    desc: 'Quản lý, bảo trì, hiệu chuẩn toàn bộ hệ thống trang thiết bị y tế hiện đại phục vụ chẩn đoán và điều trị.',
    procedures: ['Bảo trì & kiểm định thiết bị y tế định kỳ']
  },
  {
    id: 'ban-dieu-duong',
    label: 'Ban Điều Dưỡng',
    desc: 'Tổ chức, chỉ đạo công tác chăm sóc người bệnh toàn diện, đào tạo kỹ năng giao tiếp và nâng cao chất lượng điều dưỡng – hộ sinh.',
    procedures: ['Hội thi Điều dưỡng – Hộ sinh giỏi Bệnh viện Quân y 7A', 'Sinh hoạt Câu lạc bộ Điều dưỡng định kỳ', 'Chuẩn hóa kỹ năng giao tiếp & chăm sóc người bệnh']
  },
  {
    id: 'ban-hau-can',
    label: 'Ban Hậu Cần',
    desc: 'Đảm bảo cơ sở vật chất, doanh trại, điện nước, phương tiện vận chuyển và hậu cần phục vụ công tác khám chữa bệnh.',
    procedures: ['Bảo đảm hạ tầng & phương tiện cấp cứu']
  },
  {
    id: 'to-dinh-duong',
    label: 'TỔ DINH DƯỠNG',
    desc: 'Tư vấn chế độ dinh dưỡng lâm sàng và cung cấp suất ăn bệnh lý phù hợp cho người bệnh điều trị nội trú.',
    procedures: ['Tư vấn dinh dưỡng bệnh lý mạn tính', 'Suất ăn bệnh lý đảm bảo an toàn thực phẩm']
  },
  {
    id: 'ban-tai-chinh',
    label: 'Ban Tài Chính',
    desc: 'Quản lý thu chi viện phí, thanh quyết toán Bảo hiểm y tế công khai, minh bạch theo quy định.',
    procedures: ['Thanh toán viện phí & BHYT thông tuyến']
  },
  {
    id: 'ban-ke-hoach-tong-hop',
    label: 'Ban Kế Hoạch Tổng Hợp',
    desc: 'Tham mưu, điều phối kế hoạch chuyên môn, hồ sơ bệnh án điện tử và chỉ đạo tuyến trong toàn bệnh viện.',
    procedures: ['Quản lý hồ sơ bệnh án & chỉ đạo tuyến']
  },
  {
    id: 'ban-hanh-chinh',
    label: 'Ban Hành Chính',
    desc: 'Thực hiện công tác văn thư, lưu trữ, tiếp nhận công văn và hỗ trợ thủ tục hành chính bệnh viện.',
    procedures: ['Tiếp nhận hồ sơ hành chính & văn thư']
  },
  {
    id: 'ban-chinh-tri',
    label: 'Ban Chính Trị',
    desc: 'Công tác Đảng, công tác chính trị, tuyên truyền thi đua và chăm lo đời sống tinh thần cán bộ chiến sĩ, nhân viên.',
    procedures: ['Công tác chính sách & dân quân y kết hợp']
  },
  {
    id: 'ban-giam-doc',
    label: 'Ban Giám Đốc',
    desc: 'Lãnh đạo, chỉ đạo toàn diện công tác chuyên môn, nghiên cứu khoa học và phát triển Bệnh viện Quân y 7A.',
    procedures: ['Điều hành chiến lược Bệnh viện Đa khoa Hạng I']
  }
];

export default function SpecialtiesPage({ onSelectSpecialty }) {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeId, setActiveId] = useState(
    () => (DEPARTMENTS.some((d) => d.id === tabParam) ? tabParam : DEPARTMENTS[0].id)
  );

  useEffect(() => {
    if (tabParam && DEPARTMENTS.some((d) => d.id === tabParam)) {
      setActiveId(tabParam);
    }
  }, [tabParam]);
  const activeDept = DEPARTMENTS.find((d) => d.id === activeId) || DEPARTMENTS[0];

  return (
    <div className="portal-subpage">
      <div className="container" style={{ paddingTop: '28px', paddingBottom: '56px' }}>
        <nav className="portal-breadcrumb" style={{ marginBottom: '8px' }}>
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={13} />
          <span>Kỹ thuật</span>
          <ChevronRight size={13} />
          <span>{activeDept.label}</span>
        </nav>

        <div className="bv7a-service-layout">
          {/* Left Sidebar Department Tree (31 Khoa / Ban) */}
          <aside className="bv7a-service-sidebar" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
            <ul className="bv7a-service-menu">
              {DEPARTMENTS.map((dept) => (
                <li key={dept.id}>
                  <button
                    type="button"
                    className={`bv7a-service-menu-btn ${activeId === dept.id ? 'active' : ''}`}
                    onClick={() => setActiveId(dept.id)}
                  >
                    <span className="bv7a-service-dot">•</span>
                    <span style={{ flex: 1, textAlign: 'left' }}>{dept.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* Right Content Detail */}
          <div className="bv7a-service-content">
            <div className="bv7a-contact-page-head">
              <h1>{activeDept.label}</h1>
            </div>

            <div className="bv7a-service-detail-body">
              <p>{activeDept.desc}</p>

              <h4 style={{ marginTop: '18px', marginBottom: '8px', color: '#146c43', fontWeight: 800 }}>
                Chức năng &amp; Kỹ thuật nổi bật:
              </h4>
              <ul className="bv7a-service-highlights">
                {activeDept.procedures.map((proc, idx) => (
                  <li key={idx}>{proc}</li>
                ))}
              </ul>

              <div style={{ marginTop: '24px' }}>
                <Link
                  to="/dat-lich"
                  className="bv7a-faq-submit-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                  onClick={() => {
                    if (onSelectSpecialty && SPECIALTIES[0]) {
                      onSelectSpecialty(SPECIALTIES[0]);
                    }
                  }}
                >
                  <Calendar size={16} />
                  <span>Đặt lịch khám khoa này</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
