import { Router, Request, Response, NextFunction } from 'express';
import { ArticleCategory, Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { sendError, sendSuccess } from '../../utils/response';

const router = Router();

const articleSchema = z.object({
  title: z.string().trim().min(3, 'Tiêu đề tối thiểu 3 ký tự'),
  category: z.nativeEnum(ArticleCategory).default(ArticleCategory.NEWS),
  summary: z.string().trim().min(5, 'Tóm tắt tối thiểu 5 ký tự'),
  content: z.string().trim().optional(),
  imageUrl: z.string().trim().optional(),
  code: z.string().trim().optional(),
  deadline: z.string().trim().optional(),
  isPublished: z.boolean().optional()
});

// GET /api/v1/articles?category=NEWS|MEDIA|BIDDING
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const cat = typeof req.query.category === 'string' ? req.query.category.toUpperCase() : undefined;
    const items = await prisma.article.findMany({
      where: {
        isPublished: true,
        ...(cat && Object.values(ArticleCategory).includes(cat as ArticleCategory)
          ? { category: cat as ArticleCategory }
          : {})
      },
      orderBy: { publishedAt: 'desc' }
    });
    return sendSuccess(res, { items, total: items.length });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/articles (ADMIN)
router.post(
  '/',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(articleSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const created = await prisma.article.create({ data: req.body });
      return sendSuccess(res, created, 'Đã tạo bài viết mới', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// PATCH /api/v1/articles/:id (ADMIN)
router.patch(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(articleSchema.partial()),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const updated = await prisma.article.update({ where: { id }, data: req.body });
      return sendSuccess(res, updated, 'Đã cập nhật bài viết');
    } catch (err) {
      return next(err);
    }
  }
);

// DELETE /api/v1/articles/:id (ADMIN)
router.delete(
  '/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.article.findUnique({ where: { id } });
      if (!existing) return sendError(res, 'Không tìm thấy bài viết', 404);
      await prisma.article.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa bài viết');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
