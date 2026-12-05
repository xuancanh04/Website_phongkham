import { prisma } from '../config/prisma';
import { ingestDefaultKnowledgeBase, isPgvectorAvailable } from '../services/rag.service';

async function main() {
  console.log('--- Bắt đầu nạp bộ tài liệu bệnh viện mẫu (T07.02 & T07.03) ---');
  const pgvectorReady = await isPgvectorAvailable();
  console.log(`PostgreSQL pgvector column ready: ${pgvectorReady}`);

  const results = await ingestDefaultKnowledgeBase(true);
  console.table(results);
  console.log(`Hoàn tất nạp ${results.length} tài liệu vào PostgreSQL.`);
}

main()
  .catch((err) => {
    console.error('Lỗi khi nạp tài liệu RAG:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
