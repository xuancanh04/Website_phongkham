import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { Gender, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { validateBody } from '../../middlewares/validate.middleware';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { AppError, sendSuccess } from '../../utils/response';

const router = Router();

// --- Zod Validation Schemas ---
const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ').trim().toLowerCase(),
  phone: z
    .string()
    .regex(/^(0|\+84)[0-9]{9,10}$/, 'Số điện thoại Việt Nam không hợp lệ (10-11 số)'),
  password: z.string().min(6, 'Mật khẩu phải có tối thiểu 6 ký tự'),
  fullName: z.string().min(2, 'Họ và tên phải có tối thiểu 2 ký tự').trim(),
  gender: z.nativeEnum(Gender).optional().default(Gender.MALE),
  dateOfBirth: z.string().datetime().optional().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
  address: z.string().optional(),
  cccdNumber: z.string().min(9).max(12).optional(),
  bhytNumber: z.string().min(10).max(20).optional()
});

const loginSchema = z.object({
  identifier: z.string().min(3, 'Vui lòng nhập Email hoặc Số điện thoại').trim(),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu')
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token không hợp lệ')
});

const updateProfileSchema = z.object({
  fullName: z.string().min(2).trim().optional(),
  gender: z.nativeEnum(Gender).optional(),
  dateOfBirth: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  cccdNumber: z.string().min(9).max(12).optional().nullable(),
  bhytNumber: z.string().min(10).max(20).optional().nullable()
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: z.string().min(6, 'Mật khẩu mới phải có tối thiểu 6 ký tự')
});

const userSelect = {
  id: true,
  email: true,
  phone: true,
  fullName: true,
  gender: true,
  dateOfBirth: true,
  address: true,
  cccdNumber: true,
  bhytNumber: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true
};

// POST /api/v1/auth/register
router.post('/register', validateBody(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, phone, password, fullName, gender, dateOfBirth, address, cccdNumber, bhytNumber } = req.body;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { phone },
          ...(cccdNumber ? [{ cccdNumber }] : [])
        ]
      }
    });

    if (existing) {
      throw new AppError('Email, Số điện thoại hoặc CCCD đã được đăng ký trên hệ thống', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        passwordHash,
        fullName,
        gender,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        address,
        cccdNumber,
        bhytNumber,
        role: Role.PATIENT
      },
      select: userSelect
    });

    const payload = { userId: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    return sendSuccess(res, { user, accessToken, refreshToken }, 'Đăng ký tài khoản thành công', 201);
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/auth/login
router.post('/login', validateBody(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { identifier, password } = req.body;
    const normalized = identifier.toLowerCase();

    const userRecord = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalized }, { phone: identifier }]
      }
    });

    if (!userRecord || !userRecord.isActive) {
      throw new AppError('Tài khoản không tồn tại hoặc đã bị khóa', 401);
    }

    const isMatch = await bcrypt.compare(password, userRecord.passwordHash);
    if (!isMatch) {
      throw new AppError('Email/SĐT hoặc mật khẩu không chính xác', 401);
    }

    const payload = { userId: userRecord.id, email: userRecord.email, role: userRecord.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    const { passwordHash: _removed, ...user } = userRecord;

    return sendSuccess(res, { user, accessToken, refreshToken }, 'Đăng nhập thành công');
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', validateBody(refreshSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Refresh token không hợp lệ hoặc đã hết hạn', 401);
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user || !user.isActive) {
      throw new AppError('Người dùng không tồn tại hoặc đã bị vô hiệu hóa', 401);
    }

    const payload = { userId: user.id, email: user.email, role: user.role };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    return sendSuccess(
      res,
      { accessToken: newAccessToken, refreshToken: newRefreshToken },
      'Làm mới phiên đăng nhập thành công'
    );
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/auth/me (Authenticated: PATIENT or ADMIN)
router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: userSelect
    });

    if (!user) {
      throw new AppError('Không tìm thấy hồ sơ người dùng', 404);
    }

    return sendSuccess(res, user, 'Lấy thông tin tài khoản thành công');
  } catch (err) {
    return next(err);
  }
});

// PUT /api/v1/auth/me (Authenticated)
router.put('/me', authenticate, validateBody(updateProfileSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, gender, dateOfBirth, address, cccdNumber, bhytNumber } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        ...(fullName !== undefined ? { fullName } : {}),
        ...(gender !== undefined ? { gender } : {}),
        ...(dateOfBirth !== undefined ? { dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null } : {}),
        ...(address !== undefined ? { address } : {}),
        ...(cccdNumber !== undefined ? { cccdNumber } : {}),
        ...(bhytNumber !== undefined ? { bhytNumber } : {})
      },
      select: userSelect
    });

    return sendSuccess(res, updated, 'Cập nhật hồ sơ cá nhân thành công');
  } catch (err) {
    return next(err);
  }
});

// PUT /api/v1/auth/change-password (Authenticated)
router.put(
  '/change-password',
  authenticate,
  validateBody(changePasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
      if (!user) throw new AppError('Không tìm thấy tài khoản', 404);

      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        throw new AppError('Mật khẩu hiện tại không đúng', 400);
      }

      const passwordHash = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash }
      });

      return sendSuccess(res, null, 'Đổi mật khẩu thành công');
    } catch (err) {
      return next(err);
    }
  }
);

// GET /api/v1/auth/users (ADMIN ONLY - kiem thu Middleware phan quyen RBAC)
router.get(
  '/users',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const roleFilter = req.query.role as Role | undefined;
      const users = await prisma.user.findMany({
        where: roleFilter && Object.values(Role).includes(roleFilter) ? { role: roleFilter } : undefined,
        select: userSelect,
        orderBy: { createdAt: 'desc' }
      });

      return sendSuccess(res, users, 'Lấy danh sách tài khoản thành công', 200, { total: users.length });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
