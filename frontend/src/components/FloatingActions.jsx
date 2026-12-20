import { Link } from 'react-router-dom';
import { PhoneCall, Calendar } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

export default function FloatingActions() {
  return (
    <div className="hosp-floating-cockpit">
      <a 
        href={`tel:${CLINIC_INFO.emergencyPhone}`} 
        className="hosp-float-btn emergency"
        title={`Cấp cứu 24/7: ${CLINIC_INFO.emergencyPhone}`}
        aria-label={`Gọi cấp cứu ${CLINIC_INFO.emergencyPhone}`}
      >
        <PhoneCall size={20} />
        <span className="float-btn-mobile-label">Cấp cứu: {CLINIC_INFO.emergencyPhone}</span>
      </a>

      <Link 
        to="/dat-lich" 
        className="hosp-float-btn book"
        title="Đặt lịch khám trực tuyến"
        aria-label="Đặt lịch khám trực tuyến"
      >
        <Calendar size={20} />
        <span className="float-btn-mobile-label">Đặt lịch khám</span>
      </Link>
    </div>
  );
}
