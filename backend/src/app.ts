import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { prisma } from './config/prisma';
import authRoutes from './modules/auth/auth.routes';
import specialtyRoutes from './modules/specialties/specialties.routes';
import clinicRoutes from './modules/clinics/clinics.routes';
import doctorRoutes from './modules/doctors/doctors.routes';
import scheduleRoutes from './modules/schedules/schedules.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { sendSuccess } from './utils/response';

const app = express();

// Security & Core Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

// Health Check Endpoint
app.get('/api/v1/health', async (_req, res) => {
  let dbStatus = 'connected';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'disconnected';
  }
  return sendSuccess(res, {
    service: 'Bệnh Viện Quân Y 7A - Core Backend API (Tuần 2)',
    status: 'ok',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Week 2 Core API Routes (T02.01 -> T02.03)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/specialties', specialtyRoutes);
app.use('/api/v1/clinics', clinicRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/schedules', scheduleRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
