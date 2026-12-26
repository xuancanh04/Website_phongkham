-- ============================================================================
-- BỆNH VIỆN QUÂN Y 7A - FULL POSTGRESQL DATABASE SCHEMA & SAMPLE DATA
-- Copy toàn bộ file này chạy trong pgAdmin / DBeaver / psql là dùng được ngay!
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ENUMS
DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('PATIENT', 'ADMIN');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DutyStatus" AS ENUM ('ON_DUTY', 'CONSULTING', 'SURGERY', 'EMERGENCY_247', 'OFF_DUTY');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "RoomStatus" AS ENUM ('ACTIVE', 'MAINTENANCE', 'CLOSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "InsuranceType" AS ENUM ('BHYT', 'DICH_VU', 'QUAN_DOI');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "NotificationType" AS ENUM ('BOOKING_CONFIRMED', 'REMINDER_24H', 'REMINDER_2H', 'MANUAL_REMINDER', 'STATUS_CHANGED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "DocumentStatus" AS ENUM ('PROCESSING', 'READY', 'FAILED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "ArticleCategory" AS ENUM ('NEWS', 'MEDIA', 'BIDDING');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. TABLES
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role "Role" NOT NULL DEFAULT 'PATIENT',
  gender "Gender" DEFAULT 'MALE',
  birth_date TIMESTAMP,
  cccd TEXT,
  bhyt_code TEXT,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS specialties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT 'CHUYÊN KHOA',
  icon TEXT NOT NULL DEFAULT 'Stethoscope',
  description TEXT NOT NULL,
  lead_doctor_name TEXT,
  procedures TEXT[] DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clinic_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  building TEXT NOT NULL,
  floor TEXT NOT NULL,
  status "RoomStatus" NOT NULL DEFAULT 'ACTIVE',
  specialty_id UUID NOT NULL REFERENCES specialties(id) ON DELETE CASCADE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  title TEXT NOT NULL,
  degree TEXT NOT NULL,
  exp_years INTEGER NOT NULL DEFAULT 10,
  work_history TEXT NOT NULL,
  avatar_url TEXT,
  rating DOUBLE PRECISION NOT NULL DEFAULT 4.9,
  review_count INTEGER NOT NULL DEFAULT 0,
  duty_status "DutyStatus" NOT NULL DEFAULT 'ON_DUTY',
  fee_note TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  specialty_id UUID NOT NULL REFERENCES specialties(id) ON DELETE RESTRICT,
  clinic_room_id UUID REFERENCES clinic_rooms(id) ON DELETE SET NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctor_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL,
  shift_name TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  slot_duration_min INTEGER NOT NULL DEFAULT 30,
  max_patients_slot INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (doctor_id, day_of_week, start_time)
);

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_code TEXT UNIQUE NOT NULL,
  patient_id UUID REFERENCES users(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  patient_phone TEXT NOT NULL,
  patient_email TEXT,
  patient_gender "Gender" NOT NULL DEFAULT 'MALE',
  birth_year TEXT,
  insurance_type "InsuranceType" NOT NULL DEFAULT 'BHYT',
  symptoms TEXT,
  specialty_id UUID NOT NULL REFERENCES specialties(id) ON DELETE RESTRICT,
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT,
  clinic_room_id UUID REFERENCES clinic_rooms(id) ON DELETE SET NULL,
  appointment_date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  status "AppointmentStatus" NOT NULL DEFAULT 'CONFIRMED',
  qr_code_data_url TEXT,
  checked_in_at TIMESTAMP,
  reminded_24h_at TIMESTAMP,
  reminded_2h_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appt_slot ON appointments(doctor_id, appointment_date, time_slot);
CREATE INDEX IF NOT EXISTS idx_appt_phone ON appointments(patient_phone);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  type "NotificationType" NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  category TEXT NOT NULL DEFAULT 'GENERAL',
  status "DocumentStatus" NOT NULL DEFAULT 'READY',
  chunk_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  created_by_id TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES knowledge_documents(id) ON DELETE CASCADE,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  token_count INTEGER NOT NULL DEFAULT 0,
  embedding DOUBLE PRECISION[] NOT NULL DEFAULT '{}',
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (document_id, chunk_index)
);

CREATE TABLE IF NOT EXISTS articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category "ArticleCategory" NOT NULL DEFAULT 'NEWS',
  summary TEXT NOT NULL,
  content TEXT,
  image_url TEXT,
  code TEXT,
  deadline TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  published_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  address TEXT,
  subject TEXT,
  question TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Chưa xử lý',
  answer TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 3. SAMPLE SEED DATA (AN TOÀN KHI CHẠY LẠI NHIỀU LẦN)
INSERT INTO specialties (slug, code, name, tag, description) VALUES
  ('noi-tim-mach', 'A1', 'Khoa Nội Tim - Thận - Khớp (A1)', 'KỸ THUẬT CAO', 'Chẩn đoán và điều trị bệnh lý tim mạch, tăng huyết áp, bệnh thận và khớp.'),
  ('chan-thuong-chinh-hinh', 'B1', 'Khoa Chấn Thương Chỉnh Hình (B1)', 'CHUYÊN KHOA MŨI NHỌN', 'Phẫu thuật nội soi khớp, thay khớp nhân tạo, bơm xi măng sinh học cột sống.'),
  ('ngoai-tong-hop', 'B2', 'Khoa Ngoại Tổng Hợp (B2)', 'PHẪU THUẬT NỘI SOI', 'Phẫu thuật nội soi ổ bụng, tiêu hóa, tiết niệu và gan mật.'),
  ('noi-tieu-hoa', 'A2', 'Khoa Nội Tiêu Hóa - Bệnh Máu (A2)', 'KHỐI NỘI KHOA', 'Nội soi dạ dày – đại tràng không đau, điều trị viêm gan B/C.'),
  ('tai-mui-hong', 'TMH', 'Khoa Tai - Mũi - Họng', 'CHUYÊN KHOA', 'Nội soi Tai Mũi Họng, phẫu thuật xoang và điều trị rối loạn tiền đình.'),
  ('mat', 'MAT', 'Khoa Mắt', 'CHUYÊN KHOA', 'Phẫu thuật Phaco đục thủy tinh thể, đo khúc xạ và điều trị Glocom.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO articles (title, category, summary, image_url) VALUES
  ('Bệnh viện Quân y 7A tuyển dụng', 'NEWS', 'Thông báo tuyển dụng bác sĩ chuyên khoa và điều dưỡng năm 2026.', 'https://www.bvquany7a.vn/upload/news/benh-vien-quan-y-7a-tuyen-dung1790153493_180x120.jpg'),
  ('GIỮ TRỌN Y ĐỨC NGƯỜI THẦY THUỐC CỦA NHÂN DÂN', 'MEDIA', 'Đội ngũ y bác sĩ Bệnh viện Quân y 7A luôn tận tâm phục vụ bộ đội và nhân dân.', 'https://www.bvquany7a.vn/thumb/310x200/1/upload/news/giu-tron-y-duc-nguoi-thay-thuoc-cua-nhan-dan1797910941.png')
ON CONFLICT DO NOTHING;
