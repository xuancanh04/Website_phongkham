import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middlewares/auth.middleware';
import { sendSuccess } from '../../utils/response';

const router = Router();

// GET /api/v1/notifications (Authenticated)
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const [items, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 30
      }),
      prisma.notification.count({
        where: { userId, isRead: false }
      })
    ]);

    return sendSuccess(res, { items, unreadCount }, 'Lấy danh sách thông báo thành công');
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/notifications/read-all (Authenticated)
router.patch('/read-all', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, isRead: false },
      data: { isRead: true }
    });
    return sendSuccess(res, null, 'Đã đánh dấu tất cả thông báo là đã đọc');
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/notifications/:id/read (Authenticated)
router.patch('/:id/read', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    await prisma.notification.updateMany({
      where: { id, userId: req.user!.userId },
      data: { isRead: true }
    });
    return sendSuccess(res, { id }, 'Đã đánh dấu đã đọc');
  } catch (err) {
    return next(err);
  }
});

export default router;
