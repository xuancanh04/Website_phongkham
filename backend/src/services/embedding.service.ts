import { env } from '../config/env';

export const EMBEDDING_DIMENSION = 768;

export type EmbeddingProvider = 'gemini' | 'openai' | 'local-hash-768';

export interface EmbeddingResult {
  vector: number[];
  provider: EmbeddingProvider;
}

/**
 * Chuẩn hóa chuỗi tiếng Việt để tách từ & n-gram phục vụ local embedding
 */
export function normalizeVietnameseForSearch(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fnv1aHash(str: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function normalizeVector(vec: number[]): number[] {
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq);
  if (norm === 0) return vec;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

/**
 * Local deterministic 768-dim embedding (unigram + bigram + char-3gram feature hashing)
 * Đảm bảo pipeline RAG & pgvector chạy thông suốt cả khi chưa cấu hình API key ngoài.
 */
export function buildLocalEmbedding(text: string): number[] {
  const vec = new Array<number>(EMBEDDING_DIMENSION).fill(0);
  const normalized = normalizeVietnameseForSearch(text);
  if (!normalized) return vec;

  const tokens = normalized.split(' ').filter(Boolean);

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    // Unigram (trọng số 2.0)
    const idx1 = fnv1aHash(`u:${tok}`, 131) % EMBEDDING_DIMENSION;
    const sign1 = fnv1aHash(`s1:${tok}`, 7) % 2 === 0 ? 1 : -1;
    vec[idx1] += 2.0 * sign1;

    // Bigram (trọng số 2.5 cho cụm từ chuyên ngành như "bao hiem", "xet nghiem", "tim mach")
    if (i + 1 < tokens.length) {
      const bigram = `${tok}_${tokens[i + 1]}`;
      const idx2 = fnv1aHash(`b:${bigram}`, 257) % EMBEDDING_DIMENSION;
      const sign2 = fnv1aHash(`s2:${bigram}`, 17) % 2 === 0 ? 1 : -1;
      vec[idx2] += 2.5 * sign2;
    }

    // Character 3-grams (trọng số 0.6 giúp chịu lỗi chính tả nhẹ)
    if (tok.length >= 3) {
      for (let c = 0; c <= tok.length - 3; c++) {
        const tri = tok.slice(c, c + 3);
        const idx3 = fnv1aHash(`c:${tri}`, 521) % EMBEDDING_DIMENSION;
        const sign3 = fnv1aHash(`s3:${tri}`, 31) % 2 === 0 ? 1 : -1;
        vec[idx3] += 0.6 * sign3;
      }
    }
  }

  return normalizeVector(vec);
}

/**
 * T07.03: Tạo vector embedding 768 chiều (ưu tiên Gemini -> OpenAI -> Local Hash 768)
 */
export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  const clean = text.trim();
  if (!clean) {
    return { vector: new Array<number>(EMBEDDING_DIMENSION).fill(0), provider: 'local-hash-768' };
  }

  if (env.geminiApiKey) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiEmbedModel}:embedContent?key=${encodeURIComponent(env.geminiApiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: { parts: [{ text: clean }] },
          outputDimensionality: EMBEDDING_DIMENSION
        })
      });
      if (res.ok) {
        const data = (await res.json()) as { embedding?: { values?: number[] } };
        const values = data.embedding?.values;
        if (Array.isArray(values) && values.length === EMBEDDING_DIMENSION) {
          return { vector: normalizeVector(values), provider: 'gemini' };
        }
      }
    } catch {
      // Fallback sang local embedding nếu mạng/API gặp sự cố
    }
  }

  if (env.openaiApiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.openaiApiKey}`
        },
        body: JSON.stringify({
          model: env.openaiEmbedModel,
          input: clean,
          dimensions: EMBEDDING_DIMENSION
        })
      });
      if (res.ok) {
        const data = (await res.json()) as { data?: Array<{ embedding?: number[] }> };
        const values = data.data?.[0]?.embedding;
        if (Array.isArray(values) && values.length === EMBEDDING_DIMENSION) {
          return { vector: normalizeVector(values), provider: 'openai' };
        }
      }
    } catch {
      // Fallback sang local embedding
    }
  }

  return {
    vector: buildLocalEmbedding(clean),
    provider: 'local-hash-768'
  };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
