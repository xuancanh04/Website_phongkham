import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { DutyStatus, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AppError, sendSuccess } from '../../utils/response';

const router = Router();

const createDoctorSchema = z.object({
  code: z.string().min(3, 'Mã bác sĩ tối thiểu 3 ký tự (vd: BS-QY7A-009)').max(30).trim(),
  fullName: z.string().min(3, 'Họ tên bác sĩ tối thiểu 3 ký tự').trim(),
  militaryRank: z.string().optional(),
  title: z.string().min(2, 'Vui lòng nhập chức vụ'),
  degree: z.string().min(2, 'Vui lòng nhập học vị'),
  specialtyId: z.string().uuid('specialtyId phải là UUID hợp lệ'),
  expYears: z.number().int().min(1).max(60).default(10),
  workHistory: z.string().min(10, 'Mô tả quá trình công tác tối thiểu 10 ký tự'),
  avatarUrl: z.string().url('avatarUrl không hợp lệ').optional(),
  consultationFee: z.number().int().min(0).default(150000),
  feeNote: z.string().optional().default('Theo quy định BHYT / Dịch vụ'),
  dutyStatus: z.nativeEnum(DutyStatus).optional().default(DutyStatus.ON_DUTY),
  isActive: z.boolean().optional().default(true)
});

const updateDoctorSchema = createDoctorSchema.partial();

// GET /api/v1/doctors (Public)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const specialtyId = typeof req.query.specialtyId === 'string' ? req.query.specialtyId : undefined;
    const dutyStatus = typeof req.query.dutyStatus === 'string' ? (req.query.dutyStatus as DutyStatus) : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const includeInactive = req.query.includeInactive === 'true';

    const doctors = await prisma.doctor.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(specialtyId ? { specialtyId } : {}),
        ...(dutyStatus && Object.values(DutyStatus).includes(dutyStatus) ? { dutyStatus } : {}),
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } },
                { title: { contains: search, mode: 'insensitive' } },
                { degree: { contains: search, mode: 'insensitive' } },
                { militaryRank: { contains: search, mode: 'insensitive' } }
              ]
            }
          : {})
      },
      include: {
        specialty: {
          select: { id: true, code: true, slug: true, name: true }
        },
        schedules: {
          where: { isActive: true },
          include: {
            room: { select: { id: true, roomCode: true, name: true, floor: true } }
          },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
        }
      },
      orderBy: [{ expYears: 'desc' }, { fullName: 'asc' }]
    });

    return sendSuccess(res, doctors, 'Lấy danh sách bác sĩ Quân Y thành công', 200, {
      total: doctors.length
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/doctors/:id (Public)
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const doctor = await prisma.doctor.findFirst({
      where: { OR: [{ id }, { code: id }] },
      include: {
        specialty: true,
        schedules: {
          include: { room: true },
          orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
        }
      }
    });

    if (!doctor) {
      throw new AppError('Không tìm thấy hồ sơ bác sĩ', 404);
    }

    return sendSuccess(res, doctor, 'Lấy chi tiết hồ sơ bác sĩ thành công');
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/doctors (ADMIN)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createDoctorSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const specialty = await prisma.specialty.findUnique({ where: { id: req.body.specialtyId } });
      if (!specialty) {
        throw new AppError('Chuyên khoa (specialtyId) không tồn tại', 404);
      }

      const created = await prisma.doctor.create({
        data: req.body,
        include: {
          specialty: { select: { id: true, code: true, name: true } }
        }
      });

      return sendSuccess(res, created, 'Thêm hồ sơ bác sĩ thành công', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/v1/doctors/:id (ADMIN)
router.put(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateDoctorSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      if (req.body.specialtyId) {
        const specialty = await prisma.specialty.findUnique({ where: { id: req.body.specialtyId } });
        if (!specialty) throw new AppError('Chuyên khoa (specialtyId) không tồn tại', 404);
      }

      const updated = await prisma.doctor.update({
        where: { id },
        data: req.body,
        include: {
          specialty: { select: { id: true, code: true, name: true } }
        }
      });

      return sendSuccess(res, updated, 'Cập nhật hồ sơ bác sĩ thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/v1/doctors/:id (ADMIN)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await prisma.doctor.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa hồ sơ bác sĩ thành công');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
