# Hướng dẫn Đóng góp (Contributing Guidelines)

Cảm ơn bạn đã quan tâm và đóng góp cho dự án **Hệ Thống Hỗ Trợ Bệnh Nhân — Bệnh Viện Quân Y 7A**.

## Quy trình làm việc với Git

1. Tạo nhánh mới từ `main` hoặc nhánh phân hệ (`Frontend`, `Backend`) theo quy ước:
   - `feat/<ten-tinh-nang>`
   - `fix/<ten-loi>`
   - `style/<mo-ta-giao-dien>`
2. Sử dụng thông điệp commit rõ ràng theo chuẩn Conventional Commits:
   - `feat(rag): ...`
   - `fix(ui): ...`
   - `docs: ...`
3. Không commit các file nhạy cảm (`.env`, API key, mật khẩu DB) hoặc thư mục build (`dist/`, `node_modules/`).

## Kiểm tra bắt buộc trước khi tạo Pull Request

### Frontend (`frontend/`)
```powershell
npm run lint
npm run build
```

### Backend (`backend/`)
```powershell
npm run prisma:generate
npm run typecheck
npm run build
```
