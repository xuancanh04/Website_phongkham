import {
  Stethoscope,
  Baby,
  HeartHandshake,
  HeartPulse,
  Activity,
  Bone,
  Smile,
  FlaskConical,
  ArrowRight
} from 'lucide-react';
import { SPECIALTIES } from '../data/clinicData';

const ICON_MAP = {
  Stethoscope: Stethoscope,
  Baby: Baby,
  HeartHandshake: HeartHandshake,
  HeartPulse: HeartPulse,
  Activity: Activity,
  Bone: Bone,
  Smile: Smile,
  FlaskConical: FlaskConical
};

export default function Specialties({ onSelectSpecialty }) {
  const featuredSpecialties = SPECIALTIES.slice(0, 6);

  return (
    <section className="portal-section" id="specialties">
      <div className="container">
        <div className="portal-section-head">
          <h2 className="portal-head-h2">
            Hệ thống chuyên khoa mũi nhọn tuyến Quân khu 7
          </h2>
          <p className="portal-head-desc">
            Phát triển đồng bộ từ Chấn thương Chỉnh hình cột sống (B1), Nội Tim - Thận - Khớp (A1), Ngoại tổng hợp (B2) đến Lọc máu Fresenius và Phụ Sản An Đông.
          </p>
        </div>

        <div className="hosp-specialties-grid">
          {featuredSpecialties.map((spec) => {
            const IconComponent = ICON_MAP[spec.icon] || Stethoscope;
            return (
              <div key={spec.id} className="hosp-spec-card">
                <div className="hosp-spec-icon">
                  <IconComponent size={22} />
                </div>
                <h3>{spec.name}</h3>
                <div className="hosp-spec-lead">Phụ trách: {spec.lead}</div>
                <p className="hosp-spec-desc">{spec.desc}</p>

                <div className="hosp-spec-footer">
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    {spec.doctorCount} Bác sĩ biên chế
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectSpecialty(spec)}
                    className="btn-spec-inline-link"
                  >
                    <span>Đăng ký khám</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
