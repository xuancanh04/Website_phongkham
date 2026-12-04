import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { AppointmentStatus, Gender, InsuranceType, NotificationType, Prisma, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles, optionalAuthenticate } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AppError, sendSuccess } from '../../utils/response';
import { generateTimeSlots } from '../schedules/schedules.routes';
import {
  generateAppointmentQrDataUrl,
  generateBookingCode,
  generateQrToken
} from '../../utils/qrcode';
import { dispatchAppointmentReminder } from '../../services/reminder.service';

const router = Router();

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createAppointmentSchema = z.object({
  patientName: z.string().min(2, 'Vui lòng nhập họ và tên người bệnh').trim(),
  patientPhone: z
    .string()
    .regex(/^(0|\+84)[0-9]{9,10}$/, 'Số điện thoại không đúng định dạng (10-11 số)'),
  patientEmail: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  patientGender: z.nativeEnum(Gender).optional().default(Gender.MALE),
  birthYear: z.number().int().min(1900).max(2030).optional(),
  specialtyId: z.string().uuid('specialtyId phải là UUID hợp lệ'),
  doctorId: z.string().uuid('doctorId phải là UUID hợp lệ'),
  appointmentDate: z.string().regex(dateRegex, 'Ngày khám phải có định dạng YYYY-MM-DD'),
  timeSlot: z.string().min(5, 'Vui lòng chọn khung giờ khám').trim(),
  insuranceType: z.nativeEnum(InsuranceType).optional().default(InsuranceType.BHYT),
  symptoms: z.string().max(1000).optional()
});

const rescheduleSchema = z.object({
  appointmentDate: z.string().regex(dateRegex, 'Ngày khám phải có định dạng YYYY-MM-DD'),
  timeSlot: z.string().min(5, 'Vui lòng chọn khung giờ mới').trim()
});

const cancelSchema = z.object({
  reason: z.string().max(300).optional()
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(AppointmentStatus)
});

const checkInQrSchema = z.object({
  codeOrToken: z.string().min(4, 'Vui lòng cung cấp mã phiếu (QY7A-...) hoặc mã QR token')
});

function getDayOfWeekFromDate(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

const appointmentInclude = {
  specialty: { select: { id: true, code: true, slug: true, name: true } },
  doctor: { select: { id: true, code: true, fullName: true, title: true, degree: true } },
  room: { select: { id: true, roomCode: true, name: true, building: true, floor: true } }
};

// ============================================================================
// T03.01 - GET /api/v1/appointments/available-slots?doctorId=...&date=YYYY-MM-DD
// ============================================================================
router.get('/available-slots', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doctorId = typeof req.query.doctorId === 'string' ? req.query.doctorId : '';
    const date = typeof req.query.date === 'string' ? req.query.date : '';

    if (!doctorId || !dateRegex.test(date)) {
      throw new AppError('Vui lòng truyền doctorId (UUID) và date (YYYY-MM-DD)', 400);
    }

    const dayOfWeek = getDayOfWeekFromDate(date);

    const [schedules, existingBookings] = await Promise.all([
      prisma.doctorSchedule.findMany({
        where: { doctorId, dayOfWeek, isActive: true },
        include: {
          room: { select: { id: true, roomCode: true, name: true, building: true, floor: true } }
        },
        orderBy: { startTime: 'asc' }
      }),
      prisma.appointment.groupBy({
        by: ['timeSlot'],
        where: {
          doctorId,
          appointmentDate: date,
          status: { not: AppointmentStatus.CANCELLED }
        },
        _count: { _all: true }
      })
    ]);

    const countMap = new Map<string, number>();
    for (const item of existingBookings) {
      countMap.set(item.timeSlot, item._count._all);
    }

    const slots = schedules.flatMap((sch) => {
      const generated = generateTimeSlots(sch.startTime, sch.endTime, sch.slotDurationMinutes);
      return generated.map((g) => {
        const bookedCount = countMap.get(g.label) || 0;
        const remaining = Math.max(0, sch.maxPatientsPerSlot - bookedCount);
        return {
          scheduleId: sch.id,
          shiftName: sch.shiftName,
          timeSlot: g.label,
          startTime: g.start,
          endTime: g.end,
          room: sch.room,
          maxPatients: sch.maxPatientsPerSlot,
          bookedCount,
          remaining,
          isAvailable: remaining > 0
        };
      });
    });

    return sendSuccess(
      res,
      { doctorId, date, dayOfWeek, slots },
      'Tra cứu khung giờ khám trống thành công'
    );
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// GET /api/v1/appointments/lookup?query=QY7A-123456 | 0903456789 (Public Lookup)
// ============================================================================
router.get('/lookup', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = typeof req.query.query === 'string' ? req.query.query.trim() : '';
    if (!query) {
      throw new AppError('Vui lòng nhập Mã phiếu khám (QY7A-...) hoặc Số điện thoại', 400);
    }

    const cleanPhone = query.replace(/\s+/g, '');
    const items = await prisma.appointment.findMany({
      where: {
        OR: [
          { bookingCode: { equals: query, mode: 'insensitive' } },
          { patientPhone: { contains: cleanPhone } }
        ]
      },
      include: appointmentInclude,
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    return sendSuccess(res, items, 'Tra cứu phiếu khám thành công', 200, { total: items.length });
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// T03.01 + T03.02 + T03.04 - POST /api/v1/appointments (Concurrency Lock + QR)
// ============================================================================
router.post(
  '/',
  optionalAuthenticate,
  validateBody(createAppointmentSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body;
      const dayOfWeek = getDayOfWeekFromDate(body.appointmentDate);

      const [specialty, doctor] = await Promise.all([
        prisma.specialty.findUnique({ where: { id: body.specialtyId } }),
        prisma.doctor.findUnique({ where: { id: body.doctorId } })
      ]);

      if (!specialty) throw new AppError('Chuyên khoa không tồn tại', 404);
      if (!doctor) throw new AppError('Bác sĩ không tồn tại', 404);

      const daySchedules = await prisma.doctorSchedule.findMany({
        where: { doctorId: body.doctorId, dayOfWeek, isActive: true }
      });

      // Tìm cấu hình lịch khớp với slot (nếu có); nếu đặt ngoài lịch cấu hình vẫn kiểm tra tối đa 2 ca/slot
      let matchedRoomId: string | null = null;
      let maxAllowed = 2;

      for (const sch of daySchedules) {
        const slots = generateTimeSlots(sch.startTime, sch.endTime, sch.slotDurationMinutes);
        if (slots.some((s) => s.label === body.timeSlot)) {
          matchedRoomId = sch.roomId;
          maxAllowed = sch.maxPatientsPerSlot;
          break;
        }
      }

      if (!matchedRoomId) {
        const defaultRoom = await prisma.clinicRoom.findFirst({
          where: { specialtyId: body.specialtyId }
        });
        matchedRoomId = defaultRoom?.id || null;
      }

      const bookingCode = generateBookingCode();
      const qrToken = generateQrToken();
      const qrCodeDataUrl = await generateAppointmentQrDataUrl({
        bookingCode,
        qrToken,
        appointmentDate: body.appointmentDate,
        timeSlot: body.timeSlot
      });

      // T03.02: Concurrency Handling bằng PostgreSQL Advisory Lock + Serializable Transaction
      const lockKey = `${body.doctorId}:${body.appointmentDate}:${body.timeSlot}`;

      const created = await prisma.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

          // Kiểm tra cùng 1 SĐT không đặt trùng 2 phiếu cùng bác sĩ/ngày/khung giờ
          const duplicateSamePatient = await tx.appointment.findFirst({
            where: {
              doctorId: body.doctorId,
              appointmentDate: body.appointmentDate,
              timeSlot: body.timeSlot,
              patientPhone: body.patientPhone,
              status: { not: AppointmentStatus.CANCELLED }
            }
          });

          if (duplicateSamePatient) {
            throw new AppError(
              'Số điện thoại này đã có phiếu khám trùng bác sĩ và khung giờ trong ngày',
              409
            );
          }

          const activeInSlot = await tx.appointment.count({
            where: {
              doctorId: body.doctorId,
              appointmentDate: body.appointmentDate,
              timeSlot: body.timeSlot,
              status: { not: AppointmentStatus.CANCELLED }
            }
          });

          if (activeInSlot >= maxAllowed) {
            throw new AppError(
              `Khung giờ ${body.timeSlot} ngày ${body.appointmentDate} đã đầy (${activeInSlot}/${maxAllowed}). Vui lòng chọn khung giờ khác.`,
              409
            );
          }

          const appt = await tx.appointment.create({
            data: {
              bookingCode,
              patientId: req.user?.userId || null,
              patientName: body.patientName,
              patientPhone: body.patientPhone,
              patientEmail: body.patientEmail || null,
              patientGender: body.patientGender,
              birthYear: body.birthYear || null,
              specialtyId: body.specialtyId,
              doctorId: body.doctorId,
              roomId: matchedRoomId,
              appointmentDate: body.appointmentDate,
              timeSlot: body.timeSlot,
              insuranceType: body.insuranceType,
              symptoms: body.symptoms || null,
              status: AppointmentStatus.CONFIRMED,
              qrToken,
              qrCodeDataUrl
            },
            include: appointmentInclude
          });

          if (req.user?.userId) {
            await tx.notification.create({
              data: {
                userId: req.user.userId,
                appointmentId: appt.id,
                type: NotificationType.BOOKING_CREATED,
                title: `Đặt lịch khám thành công (${bookingCode})`,
                message: `Bạn đã đặt lịch khám ${specialty.name} với ${doctor.fullName} vào ngày ${body.appointmentDate} lúc ${body.timeSlot}.`
              }
            });
          }

          return appt;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );

      return sendSuccess(res, created, 'Đặt lịch khám & cấp mã QR thành công', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T03.03 - GET /api/v1/appointments/my (Authenticated Patient)
// ============================================================================
router.get('/my', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
    const items = await prisma.appointment.findMany({
      where: {
        OR: [
          { patientId: req.user!.userId },
          ...(user?.phone ? [{ patientPhone: user.phone }] : [])
        ]
      },
      include: appointmentInclude,
      orderBy: [{ appointmentDate: 'desc' }, { createdAt: 'desc' }]
    });

    return sendSuccess(res, items, 'Lấy danh sách lịch hẹn cá nhân thành công', 200, {
      total: items.length
    });
  } catch (err) {
    return next(err);
  }
});

// ============================================================================
// T03.03 - GET /api/v1/appointments (ADMIN: filter by status, date, doctor, specialty)
// ============================================================================
router.get(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const status = typeof req.query.status === 'string' ? (req.query.status as AppointmentStatus) : undefined;
      const date = typeof req.query.date === 'string' ? req.query.date : undefined;
      const doctorId = typeof req.query.doctorId === 'string' ? req.query.doctorId : undefined;
      const specialtyId = typeof req.query.specialtyId === 'string' ? req.query.specialtyId : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

      const items = await prisma.appointment.findMany({
        where: {
          ...(status && Object.values(AppointmentStatus).includes(status) ? { status } : {}),
          ...(date ? { appointmentDate: date } : {}),
          ...(doctorId ? { doctorId } : {}),
          ...(specialtyId ? { specialtyId } : {}),
          ...(search
            ? {
                OR: [
                  { bookingCode: { contains: search, mode: 'insensitive' } },
                  { patientName: { contains: search, mode: 'insensitive' } },
                  { patientPhone: { contains: search, mode: 'insensitive' } }
                ]
              }
            : {})
        },
        include: appointmentInclude,
        orderBy: [{ createdAt: 'desc' }]
      });

      return sendSuccess(res, items, 'Lấy danh sách lịch hẹn toàn viện thành công', 200, {
        total: items.length
      });
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T03.04 - POST /api/v1/appointments/check-in-qr (ADMIN QR Check-in)
// ============================================================================
router.post(
  '/check-in-qr',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(checkInQrSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      let raw = req.body.codeOrToken.trim();
      // Nếu quét cả chuỗi JSON từ QR code
      if (raw.startsWith('{')) {
        try {
          const parsed = JSON.parse(raw);
          raw = parsed.qrToken || parsed.bookingCode || raw;
        } catch {
          // Keep raw string
        }
      }

      const appt = await prisma.appointment.findFirst({
        where: {
          OR: [
            { qrToken: raw },
            { bookingCode: { equals: raw, mode: 'insensitive' } }
          ]
        },
        include: appointmentInclude
      });

      if (!appt) {
        throw new AppError('Không tìm thấy phiếu khám khớp với mã QR / Mã phiếu này', 404);
      }

      if (appt.status === AppointmentStatus.CANCELLED) {
        throw new AppError(`Phiếu khám ${appt.bookingCode} đã bị hủy, không thể check-in`, 400);
      }

      const updated = await prisma.appointment.update({
        where: { id: appt.id },
        data: {
          status: AppointmentStatus.CHECKED_IN,
          checkedInAt: new Date()
        },
        include: appointmentInclude
      });

      if (appt.patientId) {
        await prisma.notification.create({
          data: {
            userId: appt.patientId,
            appointmentId: appt.id,
            type: NotificationType.CHECK_IN,
            title: `Đã Check-in thành công (${appt.bookingCode})`,
            message: `Quý khách đã hoàn tất Check-in tại Quầy tiếp đón Quân Y 7A. Vui lòng di chuyển tới ${
              appt.room ? `${appt.room.roomCode} (${appt.room.name})` : 'phòng khám chuyên khoa'
            }.`
          }
        });
      }

      return sendSuccess(res, updated, `Check-in QR thành công cho phiếu ${updated.bookingCode}`);
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T03.03 - PATCH /api/v1/appointments/:id/cancel (Owner / Admin / Lookup)
// ============================================================================
router.patch(
  '/:id/cancel',
  optionalAuthenticate,
  validateBody(cancelSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const appt = await prisma.appointment.findFirst({
        where: { OR: [{ id }, { bookingCode: id }] }
      });

      if (!appt) throw new AppError('Không tìm thấy phiếu khám', 404);

      if (req.user && req.user.role !== Role.ADMIN && appt.patientId && appt.patientId !== req.user.userId) {
        throw new AppError('Bạn không có quyền hủy phiếu khám của người khác', 403);
      }

      if (appt.status === AppointmentStatus.COMPLETED) {
        throw new AppError('Không thể hủy phiếu khám đã hoàn thành', 400);
      }

      const updated = await prisma.appointment.update({
        where: { id: appt.id },
        data: {
          status: AppointmentStatus.CANCELLED,
          cancelReason: req.body.reason || 'Hủy theo yêu cầu'
        },
        include: appointmentInclude
      });

      return sendSuccess(res, updated, `Đã hủy phiếu khám ${updated.bookingCode}`);
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T03.03 - PATCH /api/v1/appointments/:id/reschedule (Đổi lịch + Concurrency Lock)
// ============================================================================
router.patch(
  '/:id/reschedule',
  authenticate,
  validateBody(rescheduleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const { appointmentDate, timeSlot } = req.body;

      const appt = await prisma.appointment.findUnique({ where: { id } });
      if (!appt) throw new AppError('Không tìm thấy phiếu khám', 404);

      if (req.user!.role !== Role.ADMIN && appt.patientId !== req.user!.userId) {
        throw new AppError('Bạn không có quyền đổi lịch phiếu khám này', 403);
      }

      const lockKey = `${appt.doctorId}:${appointmentDate}:${timeSlot}`;
      const qrCodeDataUrl = await generateAppointmentQrDataUrl({
        bookingCode: appt.bookingCode,
        qrToken: appt.qrToken,
        appointmentDate,
        timeSlot
      });

      const updated = await prisma.$transaction(
        async (tx) => {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

          const activeCount = await tx.appointment.count({
            where: {
              id: { not: appt.id },
              doctorId: appt.doctorId,
              appointmentDate,
              timeSlot,
              status: { not: AppointmentStatus.CANCELLED }
            }
          });

          if (activeCount >= 3) {
            throw new AppError(`Khung giờ ${timeSlot} ngày ${appointmentDate} đã đầy`, 409);
          }

          return tx.appointment.update({
            where: { id: appt.id },
            data: {
              appointmentDate,
              timeSlot,
              qrCodeDataUrl,
              status: AppointmentStatus.CONFIRMED,
              reminded24hAt: null,
              reminded2hAt: null
            },
            include: appointmentInclude
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );

      return sendSuccess(res, updated, 'Đổi lịch khám thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T03.03 - PATCH /api/v1/appointments/:id/status (ADMIN)
// ============================================================================
router.patch(
  '/:id/status',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const updated = await prisma.appointment.update({
        where: { id },
        data: {
          status: req.body.status,
          ...(req.body.status === AppointmentStatus.CHECKED_IN ? { checkedInAt: new Date() } : {})
        },
        include: appointmentInclude
      });

      if (updated.patientId) {
        await prisma.notification.create({
          data: {
            userId: updated.patientId,
            appointmentId: updated.id,
            type: NotificationType.STATUS_CHANGED,
            title: `Cập nhật trạng thái phiếu ${updated.bookingCode}`,
            message: `Phiếu khám ${updated.bookingCode} đã chuyển sang trạng thái: ${updated.status}.`
          }
        });
      }

      return sendSuccess(res, updated, 'Cập nhật trạng thái ca khám thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// ============================================================================
// T06.04 - POST /api/v1/appointments/:id/remind (ADMIN Manual Reminder)
// ============================================================================
router.post(
  '/:id/remind',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const result = await dispatchAppointmentReminder(id, 'MANUAL_REMINDER');
      if (!result) {
        throw new AppError('Không tìm thấy phiếu khám hợp lệ để gửi nhắc lịch', 404);
      }

      return sendSuccess(res, result, `Đã gửi nhắc lịch thành công cho phiếu ${result.bookingCode}`);
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
