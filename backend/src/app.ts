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
import appointmentRoutes from './modules/appointments/appointments.routes';
import notificationRoutes from './modules/notifications/notifications.routes';
import ragRoutes from './modules/rag/rag.routes';
import articleRoutes from './modules/articles/articles.routes';
import inquiryRoutes from './modules/inquiries/inquiries.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { sendSuccess } from './utils/response';
import { openApiSpec, renderSwaggerHtml } from './docs/swagger';

const app = express();

// Security & Core Middlewares
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

// Interactive Swagger UI & OpenAPI Spec
app.get('/', (_req, res) => res.redirect('/docs'));
app.get('/docs', renderSwaggerHtml);
app.get('/api/v1/openapi.json', (_req, res) => res.json(openApiSpec));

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

// Week 2 & Week 3 & Week 6 Core API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/specialties', specialtyRoutes);
app.use('/api/v1/clinics', clinicRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/schedules', scheduleRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/rag', ragRoutes);
app.use('/api/v1/articles', articleRoutes);
app.use('/api/v1/inquiries', inquiryRoutes);

// 404 & Centralized Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
