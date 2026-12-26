import { CLINIC_ADVANTAGES } from '../data/clinicData';

export default function Advantages() {
  return (
    <section className="portal-section bg-surface" id="advantages">
      <div className="container">
        <div className="portal-section-head">
          <h2 className="portal-head-h2">
            Năng lực điều trị tuyến cuối Bệnh viện Đa khoa Hạng I
          </h2>
          <p className="portal-head-desc">
            Trực thuộc Cục Hậu Cần Quân Khu 7, kết hợp kỷ luật quân đội, y đức mẫu mực và công nghệ phẫu thuật y khoa hiện đại.
          </p>
        </div>

        <div className="hospital-facility-showcase">
          <figure className="hospital-photo-card primary">
            <img
              src="https://www.bvquany7a.vn/upload/hinhanh/1646101099_1366x500.jpg"
              alt="Khu vực tiếp đón và hướng dẫn người bệnh tại Bệnh viện Quân y 7A"
            />
            <figcaption>
              <strong>Khu Tiếp đón & Khám bệnh BHYT</strong>
              <span>Tiếp nhận thông tuyến toàn quốc, quy trình hướng dẫn tận tình</span>
            </figcaption>
          </figure>
          <figure className="hospital-photo-card">
            <img
              src="https://www.bvquany7a.vn/upload/hinhanh/16463557460_1366x500.jpg"
              alt="Hệ thống chẩn đoán hình ảnh MRI hiện đại tại Bệnh viện Quân y 7A"
            />
            <figcaption>
              <strong>Trung tâm Chẩn đoán Hình ảnh</strong>
              <span>MRI 1.5 Tesla, CT-Scanner đa lát cắt & xét nghiệm đồng bộ</span>
            </figcaption>
          </figure>
        </div>

        <div className="hospital-facts-list">
          {CLINIC_ADVANTAGES.map((item, idx) => (
            <div key={item.id} className="hospital-fact-row">
              <div className="hospital-fact-num">0{idx + 1}</div>
              <div>
                <h3 className="hospital-fact-title">{item.title}</h3>
                <p className="hospital-fact-desc">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
