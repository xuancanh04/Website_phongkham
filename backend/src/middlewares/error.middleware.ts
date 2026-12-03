import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AppError, sendError } from '../utils/response';

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, `Không tìm thấy đường dẫn API: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.details);
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'trường dữ liệu';
      return sendError(res, `Dữ liệu bị trùng lặp (${target})`, 409);
    }
    if (err.code === 'P2025') {
      return sendError(res, 'Không tìm thấy bản ghi yêu cầu', 404);
    }
    if (err.code === 'P2003') {
      return sendError(res, 'Không thể thực hiện do ràng buộc khóa ngoại với dữ liệu liên quan', 400);
    }
  }

  console.error('[Server Error]', err);
  return sendError(res, 'Lỗi máy chủ nội bộ', 500);
}
