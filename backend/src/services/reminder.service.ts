import cron from 'node-cron';
import { AppointmentStatus, NotificationType } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { sendAppointmentReminderEmail } from './email.service';

function parseAppointmentStartDateTime(dateStr: string, timeSlot: string): Date | null {
  const match = timeSlot.match(/(\d{2}:\d{2})/);
  if (!match) return null;
  const isoLocal = `${dateStr}T${match[1]}:00`;
  const parsed = new Date(isoLocal);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function dispatchAppointmentReminder(
  appointmentId: string,
  type: 'REMINDER_24H' | 'REMINDER_2H' | 'MANUAL_REMINDER'
) {
  const appt = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      specialty: true,
      doctor: true,
      room: true
    }
  });

  if (!appt || appt.status === AppointmentStatus.CANCELLED || appt.status === AppointmentStatus.COMPLETED) {
    return null;
  }

  const labelMap: Record<typeof type, string> = {
    REMINDER_24H: 'Nhắc lịch khám trước 24 giờ',
    REMINDER_2H: 'Nhắc lịch khám trước 2 giờ',
    MANUAL_REMINDER: 'Thông báo nhắc lịch khám từ Bệnh Viện Quân Y 7A'
  };

  const roomLabel = appt.room
    ? `${appt.room.roomCode} - ${appt.room.name} (Tầng ${appt.room.floor})`
    : 'Quầy tiếp đón số hóa - Khu Khám Bệnh A';

  let emailSent = false;
  let emailMode: 'smtp' | 'preview' | 'none' = 'none';

  if (appt.patientEmail) {
    const res = await sendAppointmentReminderEmail({
      toEmail: appt.patientEmail,
      patientName: appt.patientName,
      bookingCode: appt.bookingCode,
      specialtyName: appt.specialty.name,
      doctorName: appt.doctor.fullName,
      roomLabel,
      appointmentDate: appt.appointmentDate,
      timeSlot: appt.timeSlot,
      reasonTitle: labelMap[type]
    });
    emailSent = res.sent;
    emailMode = res.mode;
  }

  let notification = null;
  if (appt.patientId) {
    notification = await prisma.notification.create({
      data: {
        userId: appt.patientId,
        appointmentId: appt.id,
        type: NotificationType[type],
        title: labelMap[type],
        message: `Phiếu ${appt.bookingCode}: Khám ${appt.specialty.name} với ${appt.doctor.fullName} vào ngày ${appt.appointmentDate} lúc ${appt.timeSlot} tại ${roomLabel}.`,
        emailSent
      }
    });
  }

  await prisma.appointment.update({
    where: { id: appt.id },
    data: {
      ...(type === 'REMINDER_24H' ? { reminded24hAt: new Date() } : {}),
      ...(type === 'REMINDER_2H' ? { reminded2hAt: new Date() } : {})
    }
  });

  return {
    bookingCode: appt.bookingCode,
    emailSent,
    emailMode,
    notificationId: notification?.id || null
  };
}

export async function runReminderSweep() {
  const now = new Date();
  const candidates = await prisma.appointment.findMany({
    where: {
      status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] }
    },
    select: {
      id: true,
      appointmentDate: true,
      timeSlot: true,
      reminded24hAt: true,
      reminded2hAt: true
    }
  });

  let sent24h = 0;
  let sent2h = 0;

  for (const appt of candidates) {
    const startDt = parseAppointmentStartDateTime(appt.appointmentDate, appt.timeSlot);
    if (!startDt) continue;

    const diffHours = (startDt.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (diffHours <= 0) continue;

    if (diffHours <= 2.25 && !appt.reminded2hAt) {
      await dispatchAppointmentReminder(appt.id, 'REMINDER_2H');
      sent2h++;
    } else if (diffHours <= 24.5 && diffHours > 2.25 && !appt.reminded24hAt) {
      await dispatchAppointmentReminder(appt.id, 'REMINDER_24H');
      sent24h++;
    }
  }

  if (sent24h > 0 || sent2h > 0) {
    console.log(`[Cron Reminder] Đã gửi ${sent24h} nhắc lịch 24h và ${sent2h} nhắc lịch 2h.`);
  }
}

export function startReminderCronJob() {
  if (!env.enableCron) {
    console.log('[Cron Reminder] Đã tắt qua ENABLE_CRON=false.');
    return;
  }

  // Chạy mỗi 5 phút kiểm tra mốc nhắc lịch trước 24h và 2h
  cron.schedule('*/5 * * * *', () => {
    runReminderSweep().catch((err) => console.error('[Cron Reminder Error]', err));
  });

  console.log('[Cron Reminder] Đã kích hoạt tác vụ nhắc lịch định kỳ (mỗi 5 phút).');
}
