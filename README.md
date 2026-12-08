# Hệ Thống Hỗ Trợ Bệnh Nhân & Đặt Lịch Khám — Bệnh Viện Quân Y 7A

[![CI](https://github.com/xuancanh04/Website_phongkham/actions/workflows/ci.yml/badge.svg)](https://github.com/xuancanh04/Website_phongkham/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-165b3b.svg)](LICENSE)
![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%208-1d7049)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%20%7C%20Prisma%20%7C%20PostgreSQL-13422b)

Cổng thông tin y tế điện tử và hệ thống quản lý lịch khám bệnh trực tuyến dành cho **Bệnh Viện Quân Y 7A** (Cục Hậu Cần Quân Khu 7). Hệ thống phục vụ hai phân hệ chính: **Cổng Bệnh nhân** (tra cứu, đặt lịch khám, QR Check-in, hỏi đáp AI RAG) và **Cổng Quản trị Nội bộ** (điều phối ca khám, quản lý chuyên khoa/bác sĩ, quét QR, gửi nhắc lịch).

---

## Kiến trúc & Cấu trúc thư mục

```text
websitephongkham/
├── .github/
│   ├── workflows/ci.yml              # GitHub Actions CI (Lint, Typecheck, Build)
│   ├── ISSUE_TEMPLATE/               # Mẫu báo lỗi & đề xuất tính năng
│   └── PULL_REQUEST_TEMPLATE.md      # Mẫu Pull Request chuẩn
├── frontend/                         # Web Bệnh nhân + Web Admin (React 19 + Vite)
│   ├── public/images/                # Ảnh cơ sở vật chất & nhận diện bệnh viện
│   └── src/
│       ├── components/               # Hero, Booking, Doctors, Specialties, Header...
│       ├── pages/                    # HomePage, BookingPage, AccountPage, AdminPage...
│       └── services/                 # API client giao tiếp Backend
├── backend/                          # REST API (Express + TypeScript + Prisma)
│   ├── prisma/
│   │   ├── schema.prisma             # 9 bảng dữ liệu PostgreSQL + RAG
│   │   ├── seed.ts                   # Dữ liệu mẫu chuyên khoa, bác sĩ, lịch làm việc
│   │   └── sql/0007_pgvector_setup.sql
│   ├── knowledge_docs/               # 6 tài liệu chuẩn bệnh viện phục vụ RAG
│   ├── postman/                      # Bộ kiểm thử Postman (Week 2, 3-6, 7)
│   └── src/
│       ├── modules/                  # auth, specialties, clinics, doctors, schedules, appointments, notifications, rag
│       ├── services/                 # email, reminder cron, document-parser, embedding, rag
│       └── utils/                    # jwt, qrcode, response
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
└── README.md
```

---

## Tính năng chính

### 1. Cổng thông tin & Web Bệnh nhân (`frontend/`)
- **Giao diện bệnh viện hiện đại & tối ưu Mobile**: Thiết kế chuẩn mực nhận diện Bệnh viện Quân y 7A, hỗ trợ thanh thao tác nhanh dưới ngón tay (thumb-zone) trên thiết bị di động.
- **Đặt lịch khám trực tuyến & Tra cứu khung giờ trống**: Chọn chuyên khoa, bác sĩ, ngày khám và khung giờ thực tế; sinh ngay mã phiếu khám (`QY7A-...`) kèm **mã QR định danh**.
- **Tài khoản bệnh nhân & Hồ sơ cá nhân**: Xem chi tiết lịch hẹn, đổi lịch, hủy lịch, nhận thông báo nhắc lịch trực tiếp trên web.

### 2. Web Quản trị Nội bộ (`/admin`)
- Phân quyền truy cập theo vai trò `ADMIN` (JWT Access & Refresh Token).
- Quản lý danh mục Chuyên khoa, Phòng khám, Bác sĩ và cấu hình lịch làm việc.
- Điều phối trạng thái ca khám (`CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`), quét QR Check-in và gửi nhắc lịch thủ công.

### 3. Backend API, Nhắc lịch & Chatbot RAG (`backend/`)
- **Chống trùng lịch (Concurrency Handling)**: Sử dụng `Serializable` transaction & PostgreSQL Advisory Lock đảm bảo 2 người đặt cùng slot chỉ 1 người thành công.
- **Nhắc lịch tự động (Cron Job)**: Tự động quét mỗi 5 phút để gửi thông báo In-app và Email nhắc lịch trước **24 giờ** và **2 giờ**.
- **Chatbot AI (RAG + `pgvector`)**:
  - Hỗ trợ đọc `.pdf` (`pdf-parse`), `.docx` (`mammoth`), `.md`, `.txt`, tách đoạn (`chunkText`) và tạo vector embedding 768 chiều (Gemini / OpenAI / `local-hash-768`).
  - Truy vấn vector similarity qua PostgreSQL `pgvector` (hoặc cosine fallback trên `Float[]`), trả lời kèm **trích dẫn nguồn**, **cảnh báo miễn trừ y khoa** và **JSON gợi ý chuyên khoa / bác sĩ**.

---

## Hướng dẫn cài đặt & Chạy local

### Yêu cầu môi trường
- **Node.js** >= 20
- **PostgreSQL** >= 15 (khuyến nghị cài thêm extension `pgvector` cho truy vấn RAG)

### Bước 1: Cài đặt & chạy Backend (`backend/`)
```powershell
cd backend
npm install
Copy-Item .env.example .env   # Cập nhật DATABASE_URL, JWT_SECRET, SMTP / GEMINI_API_KEY (tùy chọn)
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run rag:ingest            # Nạp 6 tài liệu mẫu vào kho tri thức RAG
npm run dev
```
> Nếu PostgreSQL đã cài `pgvector`, chạy thêm file `backend/prisma/sql/0007_pgvector_setup.sql` để kích hoạt chỉ mục HNSW.

### Bước 2: Cài đặt & chạy Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
- Cổng thông tin Bệnh nhân: `http://localhost:5173/`
- Cổng Quản trị Nội bộ: `http://localhost:5173/admin`
- API Health Check: `http://localhost:4000/api/v1/health`

---

## Nhóm API chính (`/api/v1`)

| Nhóm API | Endpoint gốc | Mô tả |
| :--- | :--- | :--- |
| Health | `GET /api/v1/health` | Kiểm tra trạng thái server & kết nối PostgreSQL |
| Auth | `/api/v1/auth` | Đăng ký, đăng nhập (`PATIENT` / `ADMIN`), refresh token |
| Danh mục | `/api/v1/specialties`, `/clinics`, `/doctors`, `/schedules` | CRUD chuyên khoa, phòng khám, bác sĩ, lịch trực |
| Đặt lịch | `/api/v1/appointments` | Tra cứu slot trống, đặt lịch chống trùng, QR check-in, đổi/hủy lịch |
| Thông báo | `/api/v1/notifications` | Thông báo In-app & đánh dấu đã đọc |
| AI RAG | `/api/v1/rag` | Hỏi đáp RAG (`/chat`), upload tài liệu PDF/DOCX, quản lý kho tri thức |

Bộ Postman kiểm thử đầy đủ nằm trong `backend/postman/`:
- `BVQY7A_Week2_Backend.postman_collection.json`
- `BVQY7A_Week3_6_Appointments_Notifications.postman_collection.json`
- `BVQY7A_Week7_RAG_Chatbot.postman_collection.json`

---

## Kiểm tra chất lượng mã nguồn

```powershell
# Frontend
cd frontend
npm run lint
npm run build

# Backend
cd backend
npm run typecheck
npm run build
```

---

## Giấy phép

Phát hành theo giấy phép [MIT License](LICENSE).
