import crypto from 'crypto';
import QRCode from 'qrcode';

export function generateBookingCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `QY7A-${num}`;
}

export function generateQrToken(): string {
  return `BV7A-${crypto.randomUUID()}`;
}

export async function generateAppointmentQrDataUrl(payload: {
  bookingCode: string;
  qrToken: string;
  appointmentDate: string;
  timeSlot: string;
}): Promise<string> {
  const qrPayload = JSON.stringify({
    hospital: 'BVQY7A',
    bookingCode: payload.bookingCode,
    qrToken: payload.qrToken,
    date: payload.appointmentDate,
    slot: payload.timeSlot
  });

  return QRCode.toDataURL(qrPayload, {
    width: 240,
    margin: 2,
    color: {
      dark: '#0a2342',
      light: '#ffffff'
    }
  });
}
