import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { AppError, sendSuccess } from '../../utils/response';

const router = Router();

const createSpecialtySchema = z.object({
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang'),
  code: z.string().min(1, 'Vui lòng nhập mã chuyên khoa (vd: B1, A1)').max(20).trim(),
  name: z.string().min(3, 'Tên chuyên khoa phải có tối thiểu 3 ký tự').trim(),
  leadDoctorName: z.string().optional(),
  description: z.string().min(10, 'Mô tả chuyên khoa tối thiểu 10 ký tự'),
  tag: z.string().optional().default('Chuyên khoa lâm sàng'),
  icon: z.string().optional().default('Stethoscope'),
  procedures: z.array(z.string()).optional().default([]),
  isActive: z.boolean().optional().default(true)
});

const updateSpecialtySchema = createSpecialtySchema.partial();

// GET /api/v1/specialties (Public)
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const includeInactive = req.query.includeInactive === 'true';

    const specialties = await prisma.specialty.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } }
              ]
            }
          : {})
      },
      include: {
        _count: {
          select: { doctors: true, rooms: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    return sendSuccess(res, specialties, 'Lấy danh sách chuyên khoa thành công', 200, {
      total: specialties.length
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/specialties/:idOrSlug (Public)
router.get('/:idOrSlug', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idOrSlug = String(req.params.idOrSlug);
    const specialty = await prisma.specialty.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }, { code: idOrSlug }]
      },
      include: {
        rooms: { orderBy: { roomCode: 'asc' } },
        doctors: { where: { isActive: true }, orderBy: { expYears: 'desc' } }
      }
    });

    if (!specialty) {
      throw new AppError('Không tìm thấy chuyên khoa yêu cầu', 404);
    }

    return sendSuccess(res, specialty, 'Lấy chi tiết chuyên khoa thành công');
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/specialties (ADMIN)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(createSpecialtySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const created = await prisma.specialty.create({ data: req.body });
      return sendSuccess(res, created, 'Tạo chuyên khoa mới thành công', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// PUT /api/v1/specialties/:id (ADMIN)
router.put(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateSpecialtySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const updated = await prisma.specialty.update({
        where: { id },
        data: req.body
      });
      return sendSuccess(res, updated, 'Cập nhật chuyên khoa thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/v1/specialties/:id (ADMIN)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      await prisma.specialty.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa chuyên khoa thành công');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
