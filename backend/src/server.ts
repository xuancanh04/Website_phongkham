import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { startReminderCronJob } from './services/reminder.service';

async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('[Database] Kết nối PostgreSQL thành công.');
    startReminderCronJob();
  } catch (err) {
    console.error('[Database] Chưa kết nối được PostgreSQL. Kiểm tra lại DATABASE_URL trong .env:', err);
  }

  const server = app.listen(env.port, () => {
    console.log(`=========================================================`);
    console.log(`  BỆNH VIỆN QUÂN Y 7A - BACKEND API (TUẦN 2, 3 & 6)`);
    console.log(`  URL: http://localhost:${env.port}/api/v1/health`);
    console.log(`  ENV: ${env.nodeEnv}`);
    console.log(`=========================================================`);
  });

  const shutdown = async () => {
    console.log('\n[Server] Đang tắt máy chủ và ngắt kết nối Database...');
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap();
