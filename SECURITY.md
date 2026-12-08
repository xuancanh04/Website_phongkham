# Security Policy

## Reporting a Vulnerability

Nếu bạn phát hiện lỗ hổng bảo mật trong hệ thống (lộ thông tin bệnh nhân, bypass phân quyền Admin, lỗi cấu hình JWT/Database), vui lòng **không** mở Issue công khai.

Hãy liên hệ trực tiếp với nhóm phát triển qua GitHub Security Advisory hoặc email quản trị của repository kèm mô tả chi tiết các bước tái hiện để chúng tôi xử lý kịp thời.

## Security Practices

- Không lưu khóa bí mật (`DATABASE_URL`, `JWT_SECRET`, `SMTP_PASS`, `GEMINI_API_KEY`) vào mã nguồn; sử dụng biến môi trường qua `.env`.
- Xác thực đầu vào API bằng `zod` và bảo vệ route quản trị bằng JWT + Role-based Access Control (`ADMIN`).
