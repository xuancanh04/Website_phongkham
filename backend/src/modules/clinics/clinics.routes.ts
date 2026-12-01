import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role, RoomStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AppError, sendSuccess } from '../../utils/response';

const router = Router();

const createClinicSchema = z.object({
  roomCode: z.string().min(2, 'Mã phòng khám tối thiểu 2 ký tự (vd: P101)').max(20).trim(),
  name: z.string().min(3, 'Tên phòng khám tối thiểu 3 ký tự').trim(),
  building: z.string().optional().default('Khu Khám Bệnh Chính'),
  floor: z.number().int().min(1).max(20).default(1),
  specialtyId: z.string().uuid('specialtyId phải là UUID hợp lệ'),
  status: z.nativeEnum(RoomStatus).optional().default(RoomStatus.ACTIVE),
  description: z.string().optional()
});

const updateClinicSchema = createClinicSchema.partial();

// GET /api/v1/clinics (Public)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const specialtyId = typeof req.query.specialtyId === 'string' ? req.query.specialtyId : undefined;
    const floor = typeof req.query.floor === 'string' ? Number(req.query.floor) : undefined;
    const status = typeof req.query.status === 'string' ? (req.query.status as RoomStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const rooms = await prisma.clinicRoom.findMany({
      where: {
        ...(specialtyId ? { specialtyId } : {}),
        ...(floor && !Number.isNaN(floor) ? { floor } : {}),
        ...(status && Object.values(RoomStatus).includes(status) ? { status } : {}),
        ...(search
          ? {
              OR: [
                { roomCode: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } },
                { building: { contains: search, mode: 'insensitive' } }
              ]
            }
          : {})
      },
      include: {
        specialty: {
          select: { id: true, code: true, slug: true, name: true }
        },
        _count: { select: { schedules: true } }
      },
      orderBy: [{ floor: 'asc' }, { roomCode: 'asc' }]
    });

    return sendSuccess(res, rooms, 'Lấy danh sách phòng khám thành công', 200, {
      total: rooms.length
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/clinics/:id (Public)
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const room = await prisma.clinicRoom.findFirst({
      where: { OR: [{ id }, { roomCode: id }] },
      include: {
        specialty: true,
        schedules: {
          where: { isActive: true },
          include: {
            doctor: { select: { id: true, code: true, fullName: true, title: true } }
          },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
        }
      }
    });

    if (!room) {
      throw new AppError('Không tìm thấy phòng khám yêu cầu', 404);
    }

    return sendSuccess(res, room, 'Lấy chi tiết phòng khám thành công');
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/clinics (ADMIN)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createClinicSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const specialty = await prisma.specialty.findUnique({ where: { id: req.body.specialtyId } });
      if (!specialty) {
        throw new AppError('Chuyên khoa (specialtyId) không tồn tại', 404);
      }

      const created = await prisma.clinicRoom.create({
        data: req.body,
        include: { specialty: { select: { id: true, code: true, name: true } } }
      });

      return sendSuccess(res, created, 'Tạo phòng khám mới thành công', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/v1/clinics/:id (ADMIN)
router.put(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateClinicSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      if (req.body.specialtyId) {
        const specialty = await prisma.specialty.findUnique({ where: { id: req.body.specialtyId } });
        if (!specialty) throw new AppError('Chuyên khoa (specialtyId) không tồn tại', 404);
      }

      const updated = await prisma.clinicRoom.update({
        where: { id },
        data: req.body,
        include: { specialty: { select: { id: true, code: true, name: true } } }
      });

      return sendSuccess(res, updated, 'Cập nhật phòng khám thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/v1/clinics/:id (ADMIN)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await prisma.clinicRoom.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa phòng khám thành công');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
