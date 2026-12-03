import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AppError, sendSuccess } from '../../utils/response';

const router = Router();

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

const createScheduleSchema = z
  .object({
    doctorId: z.string().uuid('doctorId phải là UUID hợp lệ'),
    roomId: z.string().uuid('roomId phải là UUID hợp lệ'),
    dayOfWeek: z.number().int().min(0).max(6, 'dayOfWeek từ 0 (Chủ nhật) đến 6 (Thứ 7)'),
    shiftName: z.enum(['Sáng', 'Chiều', 'Ngoài giờ']).default('Sáng'),
    startTime: z.string().regex(timeRegex, 'startTime phải có định dạng HH:mm (vd: 07:30)'),
    endTime: z.string().regex(timeRegex, 'endTime phải có định dạng HH:mm (vd: 11:30)'),
    slotDurationMinutes: z.number().int().min(10).max(120).default(30),
    maxPatientsPerSlot: z.number().int().min(1).max(20).default(2),
    isActive: z.boolean().optional().default(true)
  })
  .refine((data) => toMinutes(data.endTime) > toMinutes(data.startTime), {
    message: 'Giờ kết thúc (endTime) phải lớn hơn giờ bắt đầu (startTime)',
    path: ['endTime']
  });

const updateScheduleSchema = z.object({
  roomId: z.string().uuid().optional(),
  dayOfWeek: z.number().int().min(0).max(6).optional(),
  shiftName: z.enum(['Sáng', 'Chiều', 'Ngoài giờ']).optional(),
  startTime: z.string().regex(timeRegex).optional(),
  endTime: z.string().regex(timeRegex).optional(),
  slotDurationMinutes: z.number().int().min(10).max(120).optional(),
  maxPatientsPerSlot: z.number().int().min(1).max(20).optional(),
  isActive: z.boolean().optional()
});

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatMinutes(total: number): string {
  const h = Math.floor(total / 60).toString().padStart(2, '0');
  const m = (total % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function generateTimeSlots(startTime: string, endTime: string, durationMinutes: number) {
  const slots: Array<{ start: string; end: string; label: string }> = [];
  let cursor = toMinutes(startTime);
  const limit = toMinutes(endTime);

  while (cursor + durationMinutes <= limit) {
    const start = formatMinutes(cursor);
    const end = formatMinutes(cursor + durationMinutes);
    slots.push({ start, end, label: `${start} - ${end}` });
    cursor += durationMinutes;
  }
  return slots;
}

function isOverlapping(startA: string, endA: string, startB: string, endB: string): boolean {
  return toMinutes(startA) < toMinutes(endB) && toMinutes(endA) > toMinutes(startB);
}

// GET /api/v1/schedules (Public - tra cuu lich lam viec & khung gio du kien)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const doctorId = typeof req.query.doctorId === 'string' ? req.query.doctorId : undefined;
    const roomId = typeof req.query.roomId === 'string' ? req.query.roomId : undefined;
    const dayOfWeek = typeof req.query.dayOfWeek === 'string' ? Number(req.query.dayOfWeek) : undefined;
    const includeInactive = req.query.includeInactive === 'true';

    const schedules = await prisma.doctorSchedule.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(doctorId ? { doctorId } : {}),
        ...(roomId ? { roomId } : {}),
        ...(dayOfWeek !== undefined && !Number.isNaN(dayOfWeek) ? { dayOfWeek } : {})
      },
      include: {
        doctor: {
          select: {
            id: true,
            code: true,
            fullName: true,
            title: true,
            specialty: { select: { id: true, code: true, name: true } }
          }
        },
        room: {
          select: { id: true, roomCode: true, name: true, building: true, floor: true }
        }
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
    });

    const enriched = schedules.map((s) => ({
      ...s,
      generatedSlots: generateTimeSlots(s.startTime, s.endTime, s.slotDurationMinutes)
    }));

    return sendSuccess(res, enriched, 'Lấy danh sách lịch làm việc bác sĩ thành công', 200, {
      total: enriched.length
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/schedules/:id (Public)
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const schedule = await prisma.doctorSchedule.findUnique({
      where: { id },
      include: {
        doctor: { include: { specialty: true } },
        room: true
      }
    });

    if (!schedule) {
      throw new AppError('Không tìm thấy cấu hình lịch làm việc', 404);
    }

    return sendSuccess(
      res,
      {
        ...schedule,
        generatedSlots: generateTimeSlots(schedule.startTime, schedule.endTime, schedule.slotDurationMinutes)
      },
      'Lấy chi tiết lịch làm việc thành công'
    );
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/schedules (ADMIN - co kiem tra trung lich bac si)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createScheduleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { doctorId, roomId, dayOfWeek, startTime, endTime } = req.body;

      const [doctor, room] = await Promise.all([
        prisma.doctor.findUnique({ where: { id: doctorId } }),
        prisma.clinicRoom.findUnique({ where: { id: roomId } })
      ]);

      if (!doctor) throw new AppError('Bác sĩ (doctorId) không tồn tại', 404);
      if (!room) throw new AppError('Phòng khám (roomId) không tồn tại', 404);

      const sameDaySchedules = await prisma.doctorSchedule.findMany({
        where: { doctorId, dayOfWeek, isActive: true }
      });

      const conflict = sameDaySchedules.find((s) =>
        isOverlapping(startTime, endTime, s.startTime, s.endTime)
      );

      if (conflict) {
        throw new AppError(
          `Bác sĩ đã có lịch trực trùng khung giờ (${conflict.startTime} - ${conflict.endTime}) vào ngày này`,
          409
        );
      }

      const created = await prisma.doctorSchedule.create({
        data: req.body,
        include: {
          doctor: { select: { id: true, code: true, fullName: true } },
          room: { select: { id: true, roomCode: true, name: true, floor: true } }
        }
      });

      return sendSuccess(
        res,
        {
          ...created,
          generatedSlots: generateTimeSlots(created.startTime, created.endTime, created.slotDurationMinutes)
        },
        'Tạo lịch làm việc bác sĩ thành công',
        201
      );
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/v1/schedules/:id (ADMIN)
router.put(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateScheduleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const current = await prisma.doctorSchedule.findUnique({ where: { id } });
      if (!current) throw new AppError('Không tìm thấy cấu hình lịch làm việc', 404);

      const nextStart = req.body.startTime ?? current.startTime;
      const nextEnd = req.body.endTime ?? current.endTime;
      if (toMinutes(nextEnd) <= toMinutes(nextStart)) {
        throw new AppError('Giờ kết thúc (endTime) phải lớn hơn giờ bắt đầu (startTime)', 400);
      }

      const updated = await prisma.doctorSchedule.update({
        where: { id },
        data: req.body,
        include: {
          doctor: { select: { id: true, code: true, fullName: true } },
          room: { select: { id: true, roomCode: true, name: true, floor: true } }
        }
      });

      return sendSuccess(
        res,
        {
          ...updated,
          generatedSlots: generateTimeSlots(updated.startTime, updated.endTime, updated.slotDurationMinutes)
        },
        'Cập nhật lịch làm việc thành công'
      );
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/v1/schedules/:id (ADMIN)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await prisma.doctorSchedule.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa cấu hình lịch làm việc thành công');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
