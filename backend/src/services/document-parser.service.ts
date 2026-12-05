import path from 'path';
import mammoth from 'mammoth';
// pdf-parse v1 exports a default function directly in CommonJS
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require('pdf-parse') as (buffer: Buffer) => Promise<{ text: string; numpages?: number }>;

export interface TextChunk {
  chunkIndex: number;
  content: string;
  tokenCount: number;
}

export interface ChunkOptions {
  chunkSize?: number;
  chunkOverlap?: number;
}

/**
 * T07.03: Trích xuất văn bản thuần từ file PDF, Word (.docx), Markdown (.md) hoặc Text (.txt)
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<string> {
  const ext = path.extname(fileName).toLowerCase();
  const normalizedMime = (mimeType || '').toLowerCase();

  if (ext === '.pdf' || normalizedMime === 'application/pdf') {
    const parsed = await pdfParse(buffer);
    return normalizeDocumentText(parsed.text || '');
  }

  if (
    ext === '.docx' ||
    normalizedMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return normalizeDocumentText(result.value || '');
  }

  if (
    ext === '.txt' ||
    ext === '.md' ||
    normalizedMime.startsWith('text/')
  ) {
    return normalizeDocumentText(buffer.toString('utf8'));
  }

  throw new Error(
    `Định dạng file "${ext || mimeType}" chưa được hỗ trợ. Vui lòng dùng PDF (.pdf), Word (.docx), Markdown (.md) hoặc TXT (.txt).`
  );
}

export function normalizeDocumentText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ ]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * T07.03: Tách đoạn (chunking) theo ranh giới đoạn văn / câu kèm phần gối (overlap)
 */
export function chunkText(text: string, options: ChunkOptions = {}): TextChunk[] {
  const chunkSize = options.chunkSize ?? 650;
  const chunkOverlap = options.chunkOverlap ?? 120;

  const clean = normalizeDocumentText(text);
  if (!clean) return [];

  const paragraphs = clean
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const rawSegments: string[] = [];
  for (const para of paragraphs) {
    if (para.length <= chunkSize) {
      rawSegments.push(para);
      continue;
    }

    // Đoạn quá dài -> tách theo câu
    const sentences = para.split(/(?<=[.!?])\s+/);
    let current = '';
    for (const sentence of sentences) {
      if ((current + ' ' + sentence).trim().length <= chunkSize) {
        current = (current + ' ' + sentence).trim();
      } else {
        if (current) rawSegments.push(current);
        if (sentence.length <= chunkSize) {
          current = sentence;
        } else {
          // Fallback cắt cứng nếu câu quá dài
          for (let i = 0; i < sentence.length; i += chunkSize - chunkOverlap) {
            rawSegments.push(sentence.slice(i, i + chunkSize).trim());
          }
          current = '';
        }
      }
    }
    if (current) rawSegments.push(current);
  }

  const mergedChunks: string[] = [];
  let buffer = '';

  for (const seg of rawSegments) {
    if (!buffer) {
      buffer = seg;
      continue;
    }

    if ((buffer + '\n\n' + seg).length <= chunkSize) {
      buffer = `${buffer}\n\n${seg}`;
    } else {
      mergedChunks.push(buffer);
      const overlapTail = buffer.slice(Math.max(0, buffer.length - chunkOverlap)).trim();
      buffer = overlapTail && overlapTail.length + seg.length + 2 <= chunkSize + chunkOverlap
        ? `${overlapTail}\n${seg}`
        : seg;
    }
  }
  if (buffer) mergedChunks.push(buffer);

  return mergedChunks.map((content, idx) => ({
    chunkIndex: idx,
    content,
    tokenCount: estimateTokenCount(content)
  }));
}

export function estimateTokenCount(text: string): number {
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3));
}
