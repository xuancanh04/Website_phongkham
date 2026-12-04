import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env';

export interface ReminderEmailPayload {
  toEmail: string;
  patientName: string;
  bookingCode: string;
  specialtyName: string;
  doctorName: string;
  roomLabel: string;
  appointmentDate: string;
  timeSlot: string;
  reasonTitle: string;
}

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.smtpUser || !env.smtpPass) {
    return null;
  }
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass
      }
    });
  }
  return cachedTransporter;
}

export async function sendAppointmentReminderEmail(
  payload: ReminderEmailPayload
): Promise<{ sent: boolean; mode: 'smtp' | 'preview' }> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #cbd9ea; border-radius: 8px; overflow: hidden;">
      <div style="background: #0a2342; color: #ffffff; padding: 16px 20px;">
        <h2 style="margin: 0; font-size: 18px;">BỆNH VIỆN QUÂN Y 7A - CỤC HẬU CẦN QUÂN KHU 7</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; color: #cbd5e1;">${payload.reasonTitle}</p>
      </div>
      <div style="padding: 20px; color: #0f172a; line-height: 1.6;">
        <p>Kính gửi <strong>${payload.patientName}</strong>,</p>
        <p>Bệnh viện Quân y 7A trân trọng nhắc lịch khám bệnh của Quý khách với thông tin chi tiết như sau:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 14px 0; background: #f8fafc;">
          <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>Mã phiếu khám:</strong></td><td style="padding: 8px 12px; border: 1px solid #e2e8f0; color: #c51624; font-weight: bold;">${payload.bookingCode}</td></tr>
          <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>Chuyên khoa:</strong></td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${payload.specialtyName}</td></tr>
          <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>Bác sĩ phụ trách:</strong></td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${payload.doctorName}</td></tr>
          <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>Phòng khám:</strong></td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${payload.roomLabel}</td></tr>
          <tr><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>Thời gian khám:</strong></td><td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><strong>${payload.appointmentDate}</strong> lúc <strong>${payload.timeSlot}</strong></td></tr>
        </table>
        <p style="font-size: 13px; background: #f0fdf4; border-left: 4px solid #16a34a; padding: 10px 12px;">
          <strong>Lưu ý chuẩn bị:</strong> Vui lòng mang theo CCCD, thẻ BHYT (hưởng 100% đúng tuyến thông tuyến toàn quốc) và có mặt trước giờ hẹn 15 phút để quét mã QR Check-in tại quầy tiếp đón.
        </p>
        <p style="font-size: 12px; color: #64748b; margin-top: 16px;">
          Địa chỉ: Số 466 Nguyễn Trãi, Phường 8, Quận 5, TP. Hồ Chí Minh • Tổng đài: 028 38366789
        </p>
      </div>
    </div>
  `;

  const transporter = getTransporter();
  if (!transporter) {
    console.log(
      `[Email Preview] To=${payload.toEmail} | Code=${payload.bookingCode} | ${payload.reasonTitle} (${payload.appointmentDate} ${payload.timeSlot})`
    );
    return { sent: true, mode: 'preview' };
  }

  try {
    await transporter.sendMail({
      from: env.smtpFrom,
      to: payload.toEmail,
      subject: `[BV Quân Y 7A] ${payload.reasonTitle} - Mã ${payload.bookingCode}`,
      html
    });
    return { sent: true, mode: 'smtp' };
  } catch (err) {
    console.error('[Email Error]', err);
    return { sent: false, mode: 'smtp' };
  }
}
