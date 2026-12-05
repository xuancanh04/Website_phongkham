-- T07.01: Cài đặt và cấu hình extension pgvector trên PostgreSQL cho kho tri thức RAG
-- Chạy file này trên PostgreSQL (hoặc thông qua script setup) sau khi đã `npx prisma db push`:

CREATE EXTENSION IF NOT EXISTS vector;

-- Bổ sung cột vector(768) cho bảng knowledge_chunks để truy vấn similarity tốc độ cao
ALTER TABLE knowledge_chunks
  ADD COLUMN IF NOT EXISTS embedding_vec vector(768);

-- Đồng bộ dữ liệu từ mảng double precision[] (embedding) sang cột vector(768) nếu đã có dữ liệu
UPDATE knowledge_chunks
SET embedding_vec = embedding::vector(768)
WHERE embedding_vec IS NULL
  AND array_length(embedding, 1) = 768;

-- Tạo chỉ mục HNSW theo khoảng cách Cosine (<=>)
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_embedding_hnsw
  ON knowledge_chunks
  USING hnsw (embedding_vec vector_cosine_ops);
