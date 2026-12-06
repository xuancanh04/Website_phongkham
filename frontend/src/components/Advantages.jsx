import { Award, Users, Cpu, ShieldCheck } from 'lucide-react';
import { CLINIC_ADVANTAGES } from '../data/clinicData';

const ICON_MAP = {
  Award: Award,
  Users: Users,
  Cpu: Cpu,
  ShieldCheck: ShieldCheck
};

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
              src="/images/hospital-reception-care.jpg"
              alt="Khu vực tiếp đón và hướng dẫn người bệnh tại Bệnh viện Quân y 7A"
            />
            <figcaption>
              <strong>Khu Tiếp đón & Khám bệnh BHYT</strong>
              <span>Tiếp nhận thông tuyến toàn quốc, quy trình hướng dẫn tận tình</span>
            </figcaption>
          </figure>
          <figure className="hospital-photo-card">
            <img
              src="/images/hospital-mri-lab.jpg"
              alt="Hệ thống chẩn đoán hình ảnh MRI hiện đại tại Bệnh viện Quân y 7A"
            />
            <figcaption>
              <strong>Trung tâm Chẩn đoán Hình ảnh</strong>
              <span>MRI 1.5 Tesla, CT-Scanner đa lát cắt & xét nghiệm đồng bộ</span>
            </figcaption>
          </figure>
        </div>

        <div className="portal-adv-grid">
          {CLINIC_ADVANTAGES.map((item) => {
            const Icon = ICON_MAP[item.icon] || Award;
            return (
              <div key={item.id} className="portal-adv-card">
                <div className="adv-icon-box" style={{ marginBottom: '14px' }}>
                  <Icon size={22} />
                </div>
                <h3 className="adv-card-title">{item.title}</h3>
                <p className="adv-card-desc">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
