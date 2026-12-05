import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { validateBody } from '../../middlewares/validate.middleware';
import { extractTextFromBuffer } from '../../services/document-parser.service';
import {
  answerRagQuestion,
  ingestDefaultKnowledgeBase,
  ingestDocument,
  isPgvectorAvailable
} from '../../services/rag.service';
import { sendError, sendSuccess } from '../../utils/response';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

const chatSchema = z.object({
  question: z.string().trim().min(2, 'Câu hỏi tối thiểu 2 ký tự').max(1500, 'Câu hỏi tối đa 1500 ký tự'),
  topK: z.number().int().min(1).max(8).optional()
});

const ingestTextSchema = z.object({
  title: z.string().trim().min(2, 'Tiêu đề tối thiểu 2 ký tự').max(200),
  fileName: z.string().trim().min(2).max(200).optional(),
  category: z.string().trim().max(50).optional(),
  content: z.string().trim().min(20, 'Nội dung tài liệu tối thiểu 20 ký tự')
});

// T07.01 / T07.04 - GET /api/v1/rag/status
router.get('/status', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [docCount, chunkCount, pgvectorReady] = await Promise.all([
      prisma.knowledgeDocument.count(),
      prisma.knowledgeChunk.count(),
      isPgvectorAvailable()
    ]);

    return sendSuccess(res, {
      status: 'ready',
      pgvectorEnabled: pgvectorReady,
      documentCount: docCount,
      chunkCount
    });
  } catch (err) {
    return next(err);
  }
});

// T07.04 - POST /api/v1/rag/chat (Public AI Q&A with citations, medical disclaimer & specialty suggestions)
router.post(
  '/chat',
  validateBody(chatSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { question, topK } = req.body as z.infer<typeof chatSchema>;
      const result = await answerRagQuestion({ question, topK });
      return sendSuccess(res, result);
    } catch (err) {
      return next(err);
    }
  }
);

// T07.03 - GET /api/v1/rag/documents
router.get('/documents', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const documents = await prisma.knowledgeDocument.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        fileName: true,
        mimeType: true,
        fileSize: true,
        category: true,
        status: true,
        chunkCount: true,
        createdAt: true,
        updatedAt: true
      }
    });
    return sendSuccess(res, { items: documents, total: documents.length });
  } catch (err) {
    return next(err);
  }
});

// T07.03 - POST /api/v1/rag/documents/upload (ADMIN: Upload PDF / DOCX / MD / TXT)
router.post(
  '/documents/upload',
  authenticate,
  authorizeRoles(Role.ADMIN),
  upload.single('file'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return sendError(res, 'Vui lòng đính kèm file PDF, DOCX, MD hoặc TXT (field: file)', 400);
      }

      const fileName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
      const rawText = await extractTextFromBuffer(req.file.buffer, req.file.mimetype, fileName);
      const title =
        (typeof req.body?.title === 'string' && req.body.title.trim()) ||
        fileName.replace(/\.[^.]+$/, '');
      const category =
        (typeof req.body?.category === 'string' && req.body.category.trim()) || undefined;

      const result = await ingestDocument({
        title,
        fileName,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        category,
        rawText,
        createdById: req.user?.userId,
        replaceExistingByFileName: true
      });

      return sendSuccess(res, result, 'Đã xử lý và nạp tài liệu vào kho tri thức RAG', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// T07.03 - POST /api/v1/rag/documents/text (ADMIN: Nạp nhanh tài liệu dạng văn bản)
router.post(
  '/documents/text',
  authenticate,
  authorizeRoles(Role.ADMIN),
  validateBody(ingestTextSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, fileName, category, content } = req.body as z.infer<typeof ingestTextSchema>;
      const safeFileName =
        fileName || `${title.toLowerCase().replace(/[^a-z0-9]+/gi, '_')}.md`;

      const result = await ingestDocument({
        title,
        fileName: safeFileName,
        mimeType: 'text/markdown',
        fileSize: Buffer.byteLength(content, 'utf8'),
        category,
        rawText: content,
        createdById: req.user?.userId,
        replaceExistingByFileName: true
      });

      return sendSuccess(res, result, 'Đã nạp tài liệu văn bản vào kho tri thức RAG', 201);
    } catch (err) {
      return next(err);
    }
  }
);

// T07.02 - POST /api/v1/rag/seed-defaults (ADMIN: Nạp bộ 6 tài liệu bệnh viện mẫu)
router.post(
  '/seed-defaults',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const seeded = await ingestDefaultKnowledgeBase(true);
      return sendSuccess(res, { items: seeded, total: seeded.length }, 'Đã nạp bộ tài liệu mẫu vào kho tri thức RAG');
    } catch (err) {
      return next(err);
    }
  }
);

// T07.03 - DELETE /api/v1/rag/documents/:id (ADMIN)
router.delete(
  '/documents/:id',
  authenticate,
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.knowledgeDocument.findUnique({ where: { id } });
      if (!existing) {
        return sendError(res, 'Không tìm thấy tài liệu trong kho tri thức', 404);
      }

      await prisma.knowledgeDocument.delete({ where: { id } });
      return sendSuccess(res, { id }, 'Đã xóa tài liệu và toàn bộ vector chunk liên quan');
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
