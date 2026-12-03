# Hệ Thống Hỗ Trợ Bệnh Nhân Bệnh Viện Quân Y 7A

Dự án được tổ chức theo cấu trúc tách biệt rõ ràng giữa **Frontend** và **Backend**:

```
websitephongkham/
├── frontend/     # Web Bệnh nhân + Web Admin (React 19 + Vite + React Router)
├── backend/      # Backend API (Node.js + TypeScript + Express + Prisma + PostgreSQL)
├── .gitignore
└── README.md
```

---

## 1. Chạy Frontend (`frontend/`)

```powershell
cd frontend
npm install
npm run dev
```

- Trang chủ Cổng thông tin: `http://localhost:5173/`
- Trang Quản trị Nội bộ (Admin): `http://localhost:5173/admin`

---

## 2. Chạy Backend (`backend/`)

Xem hướng dẫn chi tiết tại [backend/README.md](./backend/README.md).

```powershell
cd backend
npm install
Copy-Item .env.example .env   # Cập nhật DATABASE_URL PostgreSQL
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
npm run dev
```

- API Health Check: `http://localhost:4000/api/v1/health`
- Bộ test Postman: `backend/postman/BVQY7A_Week2_Backend.postman_collection.json`
