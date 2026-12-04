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
