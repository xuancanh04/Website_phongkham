import { Clock, Calendar } from 'lucide-react';
import { DOCTORS } from '../data/clinicData';

export default function Doctors({ onSelectDoctor }) {
  const featuredDoctors = DOCTORS.slice(0, 6);

  return (
    <section className="portal-section bg-surface" id="doctors">
      <div className="container">
        <div className="portal-section-head">
          <h2 className="portal-head-h2">Ban Giám Đốc & Đội ngũ thầy thuốc đầu ngành</h2>
          <p className="portal-head-desc">
            Các Đại tá, Thượng tá, Phó Giáo sư, Tiến sĩ, Bác sĩ Chuyên khoa cấp II trực tiếp thăm khám, hội chẩn và phẫu thuật kỹ thuật cao.
          </p>
        </div>

        <div className="hosp-doctors-grid">
          {featuredDoctors.map((doctor) => (
            <div key={doctor.id} className="hosp-doc-card">
              <div className="hosp-doc-photo">
                <img src={doctor.avatar} alt={doctor.name} loading="lazy" />
                <span className="hosp-doc-exp">{doctor.expYears} năm kinh nghiệm</span>
              </div>

              <div className="hosp-doc-body">
                <span className="hosp-doc-spec-name">{doctor.specialtyName}</span>
                <h3 className="hosp-doc-name">{doctor.name}</h3>
                <p className="hosp-doc-deg">{doctor.degree}</p>
                <p className="hosp-doc-history">{doctor.workHistory}</p>

                <div className="hosp-doc-sched">
                  <div>
                    <Clock size={14} color="var(--portal-navy)" style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                    <span>{doctor.schedule}</span>
                  </div>
                  <div>
                    <strong>{doctor.fee}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-hosp btn-hosp-md btn-hosp-primary"
                  style={{ width: '100%', marginTop: 'auto' }}
                  onClick={() => onSelectDoctor(doctor)}
                >
                  <Calendar size={16} />
                  <span>Đặt khám cùng Bác sĩ</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
