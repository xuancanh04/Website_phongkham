# Backend API - Hệ Thống Hỗ Trợ Bệnh Nhân Bệnh Viện Quân Y 7A

Triển khai **Tuần 2 (30/11 - 06/12/2026) — Backend Cốt lõi (Phần 1)** theo đúng kế hoạch Đồ án Tốt nghiệp:
- **T02.01:** Module xác thực người dùng (Đăng ký, Đăng nhập, Refresh Token, JWT) & phân quyền RBAC (`PATIENT` / `ADMIN`).
- **T02.02:** API CRUD quản lý danh mục **Chuyên khoa** (`Specialties`) và **Phòng khám** (`ClinicRooms` — có thông tin tòa nhà & tầng sẵn sàng cho Bản đồ A* Tuần 9).
- **T02.03:** API CRUD hồ sơ **Bác sĩ** (`Doctors`) và cấu hình **Lịch làm việc theo khung giờ** (`DoctorSchedules` — tự động sinh `generatedSlots` và kiểm tra chống chồng chéo lịch).
- **T02.04:** Dữ liệu mẫu **Seed Data** Bệnh Viện Quân Y 7A & bộ kiểm thử tự động **Postman Collection**.

---

## 1. Công nghệ sử dụng
- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js + Zod (Validation) + Helmet + CORS
- **ORM & Database:** Prisma ORM + PostgreSQL 17
- **Auth:** JWT (`jsonwebtoken`) + `bcryptjs`

---

## 2. Hướng dẫn cài đặt & chạy cục bộ

### Bước 1: Tạo Database PostgreSQL
Mở **pgAdmin 4** hoặc **psql**, tạo database tên `bvqy7a_db`:
```sql
CREATE DATABASE bvqy7a_db;
```

### Bước 2: Cấu hình biến môi trường `.env`
Copy file `.env.example` thành `.env` và điền đúng mật khẩu PostgreSQL của máy bạn:
```powershell
cd D:\webkhambenh\websitephongkham\backend
Copy-Item .env.example .env
```
Mở `.env` và chỉnh dòng `DATABASE_URL`:
```env
DATABASE_URL="postgresql://postgres:MAT_KHAU_CUA_BAN@localhost:5432/bvqy7a_db?schema=public"
```

### Bước 3: Cài thư viện, đẩy Schema lên PostgreSQL và nạp dữ liệu mẫu (Seed)
```powershell
npm install
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

### Bước 4: Khởi chạy server phát triển
```powershell
npm run dev
```
Kiểm tra nhanh tại: `http://localhost:4000/api/v1/health`

---

## 3. Tài khoản mẫu sau khi chạy Seed
| Vai trò | Email | Mật khẩu |
|---|---|---|
| **ADMIN** | `admin7a@bvquany7a.vn` | `7a@2026` |
| **PATIENT** | `benhnhan.demo@gmail.com` | `BenhNhan@2026` |

---

## 4. Danh sách API Tuần 2

### Auth & RBAC (`T02.01`)
- `POST /api/v1/auth/register` — Đăng ký bệnh nhân mới
- `POST /api/v1/auth/login` — Đăng nhập (Email hoặc SĐT) -> trả về JWT
- `POST /api/v1/auth/refresh` — Cấp mới Access Token
- `GET /api/v1/auth/me` — Lấy thông tin tài khoản hiện tại *(JWT)*
- `PUT /api/v1/auth/me` — Cập nhật hồ sơ, BHYT, CCCD *(JWT)*
- `PUT /api/v1/auth/change-password` — Đổi mật khẩu *(JWT)*
- `GET /api/v1/auth/users` — Danh sách tài khoản *(ADMIN only)*

### Chuyên khoa & Phòng khám (`T02.02`)
- `GET /api/v1/specialties` | `GET /api/v1/specialties/:idOrSlug`
- `POST /api/v1/specialties` | `PUT /api/v1/specialties/:id` | `DELETE /api/v1/specialties/:id` *(ADMIN)*
- `GET /api/v1/clinics` | `GET /api/v1/clinics/:id`
- `POST /api/v1/clinics` | `PUT /api/v1/clinics/:id` | `DELETE /api/v1/clinics/:id` *(ADMIN)*

### Bác sĩ & Lịch làm việc (`T02.03`)
- `GET /api/v1/doctors` | `GET /api/v1/doctors/:id`
- `POST /api/v1/doctors` | `PUT /api/v1/doctors/:id` | `DELETE /api/v1/doctors/:id` *(ADMIN)*
- `GET /api/v1/schedules` | `GET /api/v1/schedules/:id` *(kèm `generatedSlots`)*
- `POST /api/v1/schedules` | `PUT /api/v1/schedules/:id` | `DELETE /api/v1/schedules/:id` *(ADMIN, chống trùng khung giờ)*

---

## 5. Chạy bộ kiểm thử Postman (`T02.04`)
1. Mở **Postman** -> bấm **Import** -> chọn file `postman/BVQY7A_Week2_Backend.postman_collection.json`.
2. Bấm **Run collection** để chạy tự động toàn bộ 18 request kèm script kiểm thử (Auth, RBAC 403/200, CRUD Chuyên khoa/Phòng khám/Bác sĩ/Lịch làm việc, test xung đột 409 và tự dọn dữ liệu test).
