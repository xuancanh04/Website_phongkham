import fs from 'fs/promises';
import path from 'path';
import { DocumentStatus } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { chunkText, extractTextFromBuffer } from './document-parser.service';
import {
  cosineSimilarity,
  generateEmbedding,
  normalizeVietnameseForSearch
} from './embedding.service';

export const MEDICAL_DISCLAIMER =
  'Thông tin từ Trợ lý AI chỉ mang tính chất tham khảo và hỗ trợ hướng dẫn thủ tục/chuyên khoa tại Bệnh viện Quân y 7A, không thay thế chẩn đoán hay chỉ định trực tiếp của bác sĩ. Trường hợp cấp cứu khẩn cấp, vui lòng gọi (028) 3923 7801 hoặc đến ngay Khoa Hồi sức Cấp cứu 24/7.';

export interface IngestDocumentInput {
  title: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  category?: string;
  rawText: string;
  createdById?: string;
  replaceExistingByFileName?: boolean;
}

export interface RetrievedChunk {
  chunkId: string;
  documentId: string;
  title: string;
  fileName: string;
  category: string;
  chunkIndex: number;
  content: string;
  score: number;
}

export interface SuggestedSpecialty {
  id: string;
  slug: string;
  name: string;
  code: string;
  bookingPath: string;
  reason: string;
}

export interface SuggestedDoctor {
  id: string;
  fullName: string;
  title: string;
  specialtyName: string;
  specialtySlug: string;
}

const SPECIALTY_KEYWORD_RULES: Array<{ slug: string; keywords: string[]; reason: string }> = [
  {
    slug: 'noi-tim-mach',
    keywords: ['tim mach', 'huyet ap', 'dau nguc', 'mach vanh', 'suy tim', 'nhip tim', 'dien tam do'],
    reason: 'Phù hợp khám tầm soát và điều trị bệnh lý tim mạch, huyết áp.'
  },
  {
    slug: 'chan-thuong-chinh-hinh',
    keywords: ['xuong', 'khop', 'chan thuong', 'day chang', 'cot song', 'thoai hoa', 'gay xuong', 'bong gan'],
    reason: 'Chuyên sâu về cơ xương khớp, chấn thương và phục hồi vận động.'
  },
  {
    slug: 'noi-tieu-hoa',
    keywords: ['da day', 'tieu hoa', 'dai trang', 'noi soi', 'gan mat', 'trao nguoc', 'dau bung', 'viem gan'],
    reason: 'Tiếp nhận khám tiêu hóa, nội soi dạ dày – đại tràng và gan mật.'
  },
  {
    slug: 'ngoai-tong-hop',
    keywords: ['phau thuat', 'ngoai khoa', 'tui mat', 'thoat vi', 'ruot thua', 'soi mat', 'tri'],
    reason: 'Khám và phẫu thuật ngoại tổng hợp, nội soi ít xâm lấn.'
  },
  {
    slug: 'tai-mui-hong',
    keywords: ['tai', 'mui', 'hong', 'xoang', 'amidan', 'tien dinh', 'nghet mui', 'u tai'],
    reason: 'Nội soi và điều trị các bệnh lý Tai – Mũi – Họng.'
  },
  {
    slug: 'mat',
    keywords: ['mat', 'thi luc', 'duc thuy tinh the', 'phaco', 'glocom', 'can thi', 'vong mac'],
    reason: 'Khám khúc xạ, đục thủy tinh thể và bệnh lý nhãn khoa.'
  },
  {
    slug: 'da-lieu',
    keywords: ['da lieu', 'viem da', 'vay nen', 'me day', 'di ung', 'nam da', 'mun'],
    reason: 'Khám và điều trị các bệnh lý da liễu, dị ứng.'
  },
  {
    slug: 'nhi-khoa',
    keywords: ['tre em', 'nhi khoa', 'be sot', 'ho tre em', 'so sinh'],
    reason: 'Chăm sóc và điều trị bệnh lý cho trẻ em.'
  },
  {
    slug: 'san-phu-khoa',
    keywords: ['san phu khoa', 'kham thai', 'phu khoa', 'kinh nguyet', 'ba bau'],
    reason: 'Khám thai định kỳ và tầm soát sức khỏe phụ khoa.'
  },
  {
    slug: 'hoi-suc-cap-cuu',
    keywords: ['cap cuu', 'kho tho', 'ngat', 'dot quy', 'tai nan', 'chay mau'],
    reason: 'Tiếp nhận cấp cứu khẩn cấp 24/7 tại (028) 3923 7801.'
  }
];

let cachedPgvectorReady: boolean | null = null;

/**
 * Kiểm tra xem PostgreSQL đã cài extension `vector` và cột `embedding_vec` chưa
 */
export async function isPgvectorAvailable(): Promise<boolean> {
  if (cachedPgvectorReady !== null) return cachedPgvectorReady;
  try {
    const rows = await prisma.$queryRawUnsafe<Array<{ has_col: boolean }>>(
      `SELECT EXISTS (
         SELECT 1
         FROM information_schema.columns
         WHERE table_name = 'knowledge_chunks'
           AND column_name = 'embedding_vec'
       ) AS has_col`
    );
    cachedPgvectorReady = Boolean(rows?.[0]?.has_col);
  } catch {
    cachedPgvectorReady = false;
  }
  return cachedPgvectorReady;
}

function toPgVectorLiteral(vec: number[]): string {
  return `[${vec.map((v) => Number(v).toFixed(6)).join(',')}]`;
}

function inferCategoryFromFileName(fileName: string): string {
  const n = fileName.toLowerCase();
  if (n.includes('bhyt')) return 'BHYT';
  if (n.includes('gia') || n.includes('pricing')) return 'PRICING';
  if (n.includes('xet_nghiem') || n.includes('chuan_bi') || n.includes('lab')) return 'LAB_GUIDE';
  if (n.includes('chuyen_khoa') || n.includes('specialty')) return 'SPECIALTY';
  if (n.includes('dat_lich') || n.includes('qr')) return 'BOOKING';
  if (n.includes('cap_cuu') || n.includes('lien_he')) return 'EMERGENCY';
  return 'GENERAL';
}

/**
 * T07.03: Nạp 1 tài liệu (chunking + embedding + lưu KnowledgeDocument & KnowledgeChunk)
 */
export async function ingestDocument(input: IngestDocumentInput) {
  const chunks = chunkText(input.rawText);
  if (chunks.length === 0) {
    throw new Error('Tài liệu không có nội dung văn bản hợp lệ để lập chỉ mục.');
  }

  const embeddedChunks = await Promise.all(
    chunks.map(async (chunk) => {
      const emb = await generateEmbedding(chunk.content);
      return {
        ...chunk,
        embedding: emb.vector,
        provider: emb.provider
      };
    })
  );

  const doc = await prisma.$transaction(async (tx) => {
    if (input.replaceExistingByFileName) {
      await tx.knowledgeDocument.deleteMany({
        where: { fileName: input.fileName }
      });
    }

    const createdDoc = await tx.knowledgeDocument.create({
      data: {
        title: input.title.trim(),
        fileName: input.fileName,
        mimeType: input.mimeType,
        fileSize: input.fileSize,
        category: input.category || inferCategoryFromFileName(input.fileName),
        status: DocumentStatus.READY,
        chunkCount: embeddedChunks.length,
        createdById: input.createdById || null
      }
    });

    await tx.knowledgeChunk.createMany({
      data: embeddedChunks.map((c) => ({
        documentId: createdDoc.id,
        chunkIndex: c.chunkIndex,
        content: c.content,
        tokenCount: c.tokenCount,
        embedding: c.embedding,
        metadata: {
          title: createdDoc.title,
          fileName: createdDoc.fileName,
          category: createdDoc.category,
          provider: c.provider
        }
      }))
    });

    return createdDoc;
  });

  // Nếu pgvector đã bật, đồng bộ cột embedding_vec
  const pgvectorReady = await isPgvectorAvailable();
  if (pgvectorReady) {
    const savedChunks = await prisma.knowledgeChunk.findMany({
      where: { documentId: doc.id },
      select: { id: true, chunkIndex: true }
    });
    for (const sc of savedChunks) {
      const match = embeddedChunks.find((c) => c.chunkIndex === sc.chunkIndex);
      if (match) {
        const literal = toPgVectorLiteral(match.embedding);
        await prisma.$executeRawUnsafe(
          `UPDATE knowledge_chunks SET embedding_vec = $1::vector WHERE id = $2`,
          literal,
          sc.id
        );
      }
    }
  }

  return {
    document: doc,
    chunksCreated: embeddedChunks.length,
    embeddingProvider: embeddedChunks[0]?.provider || 'local-hash-768',
    pgvectorSynced: pgvectorReady
  };
}

/**
 * T07.02: Nạp toàn bộ tài liệu mẫu từ backend/knowledge_docs/
 */
export async function ingestDefaultKnowledgeBase(forceReplace = true) {
  const docsDir = path.resolve(process.cwd(), 'knowledge_docs');
  const entries = await fs.readdir(docsDir, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && /\.(md|txt|pdf|docx)$/i.test(e.name))
    .map((e) => e.name)
    .sort();

  const results = [];
  for (const fileName of files) {
    const fullPath = path.join(docsDir, fileName);
    const buffer = await fs.readFile(fullPath);
    const mimeType = fileName.endsWith('.pdf')
      ? 'application/pdf'
      : fileName.endsWith('.docx')
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        : 'text/markdown';

    const rawText = await extractTextFromBuffer(buffer, mimeType, fileName);
    const firstHeading = rawText.split('\n').find((l) => l.startsWith('#'))?.replace(/^#+\s*/, '').trim();
    const title = firstHeading || fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');

    const ingested = await ingestDocument({
      title,
      fileName,
      mimeType,
      fileSize: buffer.length,
      category: inferCategoryFromFileName(fileName),
      rawText,
      replaceExistingByFileName: forceReplace
    });
    results.push({
      id: ingested.document.id,
      fileName,
      title: ingested.document.title,
      category: ingested.document.category,
      chunksCreated: ingested.chunksCreated
    });
  }

  return results;
}

/**
 * T07.04: Truy xuất Top-K đoạn văn bản liên quan nhất (ưu tiên pgvector `<=>`, fallback cosine trên Float[])
 */
export async function retrieveRelevantChunks(
  question: string,
  topK = 5
): Promise<{ chunks: RetrievedChunk[]; retrievalBackend: 'pgvector' | 'postgres-array-cosine' }> {
  const queryEmb = await generateEmbedding(question);
  const pgvectorReady = await isPgvectorAvailable();

  if (pgvectorReady) {
    const literal = toPgVectorLiteral(queryEmb.vector);
    const rows = await prisma.$queryRawUnsafe<
      Array<{
        chunk_id: string;
        document_id: string;
        title: string;
        file_name: string;
        category: string;
        chunk_index: number;
        content: string;
        score: number;
      }>
    >(
      `SELECT
         kc.id AS chunk_id,
         kc.document_id,
         kd.title,
         kd.file_name,
         kd.category,
         kc.chunk_index,
         kc.content,
         (1 - (kc.embedding_vec <=> $1::vector))::float AS score
       FROM knowledge_chunks kc
       INNER JOIN knowledge_documents kd ON kd.id = kc.document_id
       WHERE kd.status = 'READY'
         AND kc.embedding_vec IS NOT NULL
       ORDER BY kc.embedding_vec <=> $1::vector ASC
       LIMIT $2`,
      literal,
      topK
    );

    return {
      retrievalBackend: 'pgvector',
      chunks: rows.map((r) => ({
        chunkId: r.chunk_id,
        documentId: r.document_id,
        title: r.title,
        fileName: r.file_name,
        category: r.category,
        chunkIndex: r.chunk_index,
        content: r.content,
        score: Number(Number(r.score || 0).toFixed(4))
      }))
    };
  }

  const allChunks = await prisma.knowledgeChunk.findMany({
    where: {
      document: { status: DocumentStatus.READY }
    },
    include: {
      document: {
        select: { id: true, title: true, fileName: true, category: true }
      }
    }
  });

  const qNormTokens = new Set(
    normalizeVietnameseForSearch(question)
      .split(' ')
      .filter((t) => t.length >= 2)
  );

  const scored = allChunks
    .map((chunk) => {
      const vecScore = cosineSimilarity(queryEmb.vector, chunk.embedding);
      const cNorm = normalizeVietnameseForSearch(chunk.content);
      let overlapHits = 0;
      qNormTokens.forEach((tok) => {
        if (cNorm.includes(tok)) overlapHits++;
      });
      const keywordBoost = qNormTokens.size > 0 ? (overlapHits / qNormTokens.size) * 0.2 : 0;
      const combinedScore = Math.min(1, vecScore + keywordBoost);

      return {
        chunkId: chunk.id,
        documentId: chunk.document.id,
        title: chunk.document.title,
        fileName: chunk.document.fileName,
        category: chunk.document.category,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        score: Number(combinedScore.toFixed(4))
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return {
    retrievalBackend: 'postgres-array-cosine',
    chunks: scored
  };
}

/**
 * T07.04: Gợi ý Chuyên khoa & Bác sĩ dưới dạng JSON chuẩn cho Actionable UI
 */
async function matchSpecialtiesAndDoctors(
  question: string,
  chunks: RetrievedChunk[]
): Promise<{ suggestedSpecialties: SuggestedSpecialty[]; suggestedDoctors: SuggestedDoctor[] }> {
  const combinedNorm = normalizeVietnameseForSearch(
    `${question} ${chunks.slice(0, 2).map((c) => c.content).join(' ')}`
  );

  const matchedRules = SPECIALTY_KEYWORD_RULES.filter((rule) =>
    rule.keywords.some((kw) => combinedNorm.includes(kw))
  ).slice(0, 3);

  const dbSpecialties = await prisma.specialty.findMany({
    where: { isActive: true },
    select: { id: true, slug: true, name: true, code: true }
  });

  const suggestedSpecialties: SuggestedSpecialty[] = [];
  for (const rule of matchedRules) {
    const spec = dbSpecialties.find((s) => s.slug === rule.slug);
    if (spec) {
      suggestedSpecialties.push({
        id: spec.id,
        slug: spec.slug,
        name: spec.name,
        code: spec.code,
        bookingPath: `/dat-lich?specialty=${spec.slug}`,
        reason: rule.reason
      });
    }
  }

  let suggestedDoctors: SuggestedDoctor[] = [];
  if (suggestedSpecialties.length > 0) {
    const doctors = await prisma.doctor.findMany({
      where: {
        isActive: true,
        specialtyId: { in: suggestedSpecialties.map((s) => s.id) }
      },
      include: {
        specialty: { select: { name: true, slug: true } }
      },
      take: 3
    });
    suggestedDoctors = doctors.map((d) => ({
      id: d.id,
      fullName: d.fullName,
      title: d.title,
      specialtyName: d.specialty.name,
      specialtySlug: d.specialty.slug
    }));
  }

  return { suggestedSpecialties, suggestedDoctors };
}

async function generateGroundedLlmAnswer(
  question: string,
  chunks: RetrievedChunk[]
): Promise<{ text: string; mode: 'gemini' | 'openai' } | null> {
  const contextBlock = chunks
    .map((c, idx) => `[${idx + 1}] (${c.title} - ${c.fileName})\n${c.content}`)
    .join('\n\n');

  const systemPrompt = [
    'Bạn là Trợ lý AI hướng dẫn bệnh nhân của Bệnh viện Quân y 7A.',
    'QUY TẮC BẮT BUỘC:',
    '1. Chỉ trả lời dựa trên TÀI LIỆU NGUỒN được cung cấp bên dưới. Không bịa đặt giá tiền, số điện thoại, thuốc hay quy trình không có trong tài liệu.',
    '2. Trích dẫn nguồn bằng ký hiệu [1], [2]... tương ứng với đoạn tài liệu đã dùng.',
    '3. Nếu tài liệu không đủ thông tin, hãy nói rõ chưa có thông tin trong kho tri thức và hướng dẫn liên hệ Tổng đài (028) 3836 6789.',
    '4. Trả lời bằng tiếng Việt rõ ràng, ngắn gọn, lịch sự.'
  ].join('\n');

  const userPrompt = `TÀI LIỆU NGUỒN:\n${contextBlock}\n\nCÂU HỎI CỦA BỆNH NHÂN:\n${question}`;

  if (env.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiChatModel}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.2, maxOutputTokens: 700 }
        })
      });
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, mode: 'gemini' };
      }
    } catch {
      // Fallback sang OpenAI hoặc extractive local
    }
  }

  if (env.openaiApiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.openaiApiKey}`
        },
        body: JSON.stringify({
          model: env.openaiChatModel,
          temperature: 0.2,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return { text, mode: 'openai' };
      }
    } catch {
      // Fallback sang extractive local
    }
  }

  return null;
}

function buildExtractiveAnswer(chunks: RetrievedChunk[]): string {
  const top = chunks.slice(0, 3);
  const lines = top.map((c, idx) => {
    const cleanSnippet = c.content.replace(/^#+\s*/gm, '').trim();
    return `**[${idx + 1}] ${c.title}**:\n${cleanSnippet}`;
  });
  return `Dựa trên tài liệu chính thức của Bệnh viện Quân y 7A, bạn có thể tham khảo thông tin sau:\n\n${lines.join('\n\n')}`;
}

/**
 * T07.04: API hỏi đáp RAG hoàn chỉnh
 */
export async function answerRagQuestion(params: { question: string; topK?: number }) {
  const topK = Math.min(Math.max(params.topK ?? 4, 1), 8);
  const { chunks, retrievalBackend } = await retrieveRelevantChunks(params.question, topK);
  const relevantChunks = chunks.filter((c) => c.score >= 0.12);

  const { suggestedSpecialties, suggestedDoctors } = await matchSpecialtiesAndDoctors(
    params.question,
    relevantChunks
  );

  if (relevantChunks.length === 0) {
    return {
      answer:
        'Hiện tại kho tri thức của Bệnh viện Quân y 7A chưa có tài liệu khớp chính xác với câu hỏi này. Bạn vui lòng liên hệ Tổng đài đặt khám & tư vấn BHYT **(028) 3836 6789** hoặc Trực ban Cấp cứu 24/7 **(028) 3923 7801** để được nhân viên y tế hỗ trợ trực tiếp.',
      citations: [],
      disclaimer: MEDICAL_DISCLAIMER,
      suggestedSpecialties,
      suggestedDoctors,
      retrievalBackend,
      mode: 'no-match' as const
    };
  }

  const llm = await generateGroundedLlmAnswer(params.question, relevantChunks);
  const answer = llm ? llm.text : buildExtractiveAnswer(relevantChunks);

  const citations = relevantChunks.map((c, idx) => ({
    index: idx + 1,
    documentId: c.documentId,
    title: c.title,
    fileName: c.fileName,
    category: c.category,
    score: c.score,
    snippet: c.content.slice(0, 260) + (c.content.length > 260 ? '...' : '')
  }));

  return {
    answer,
    citations,
    disclaimer: MEDICAL_DISCLAIMER,
    suggestedSpecialties,
    suggestedDoctors,
    retrievalBackend,
    mode: llm ? llm.mode : ('extractive-local' as const)
  };
}
