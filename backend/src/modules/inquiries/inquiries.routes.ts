import { Router, Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { sendError, sendSuccess } from '../../utils/response';

const router = Router();

const createInquirySchema = z.object({
  name: z.string().trim().min(2, 'Vui lòng nhập họ tên'),
  phone: z.string().trim().min(8, 'Số điện thoại không hợp lệ'),
  email: z.string().trim().email('Email không hợp lệ').optional().or(z.literal('')),
  address: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  question: z.string().trim().min(5, 'Nội dung câu hỏi tối thiểu 5 ký tự')
});

const updateInquirySchema = z.object({
  status: z.enum(['Chưa xử lý', 'Đã tư vấn']).optional(),
  answer: z.string().trim().optional()
});

// POST /api/v1/inquiries (Public: gửi từ trang Liên hệ / Hỏi đáp)
router.post(
  '/',
  validateBody(createInquirySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const created = await prisma.inquiry.create({
        data: {
          ...req.body,
          email: req.body.email || null
        }
      });
      return sendSuccess(res, created, 'Đã ghi nhận yêu cầu tư vấn', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/inquiries (ADMIN)
router.get(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const items = await prisma.inquiry.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return sendSuccess(res, { items, total: items.length });
    } catch (err) {
      return next(err);
    }
  }
);

// PATCH /api/v1/inquiries/:id (ADMIN)
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(updateInquirySchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.inquiry.findUnique({ where: { id } });
      if (!existing) return sendError(res, 'Không tìm thấy yêu cầu tư vấn', 404);
      const updated = await prisma.inquiry.update({ where: { id }, data: req.body });
      return sendSuccess(res, updated, 'Đã cập nhật trạng thái tư vấn');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
