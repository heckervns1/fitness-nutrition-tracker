# Runbook vận hành tối thiểu

## Cấu hình auth/email production

- `PUBLIC_APP_URL` phải là origin HTTPS cố định của production; không dựng reset link từ `Host` header của request.
- Email: cấu hình `RESEND_API_KEY` + `AUTH_EMAIL_FROM` (cần tên miền đã xác minh) hoặc `SMTP_URL` + `AUTH_EMAIL_FROM` (ví dụ Gmail App Password, tối đa 500 người nhận/ngày). Có cả hai thì Resend được ưu tiên. Lưu bằng biến môi trường bí mật của Vercel; không commit secret và không ghi reset token vào log.
- Khi chạy trên Vercel, `PUBLIC_APP_URL` có thể bỏ trống: link trong email dùng `VERCEL_PROJECT_PRODUCTION_URL`. Hướng dẫn đầy đủ: `docs/DEPLOYMENT.md`.
- Không đặt `AUTH_DEV_EXPOSE_TOKENS=true` ngoài local development. Production phải fail delivery rõ trong log nếu email provider chưa được cấu hình.
- Theo dõi các event auth JSON theo `requestId`, nhất là `auth.login.rate_limited`, `auth.password_reset.requested`, lỗi delivery và đột biến 4xx/5xx.
- Đặt scheduled cleanup cho reset token, email-verification token đã hết hạn/đã dùng và rate-limit window cũ; đây là housekeeping, không thay thế expiry check trong transaction.

## Backup PostgreSQL

- Production phải có backup tự động mã hóa hằng ngày, retention đã công bố và cảnh báo khi job thất bại.
- Chạy `pg_dump --format=custom --no-owner --file=<duong-dan-cu-the> "$DATABASE_URL"` từ môi trường bí mật; k ghi URL chứa mật khẩu vào log.
- Ghi checksum, thời điểm, schema migration và người/job tạo backup.

## Restore drill

1. Tạo database staging trống, không restore đè production.
2. Dùng `pg_restore --clean --if-exists --no-owner --dbname=<staging-url> <backup>`.
3. Chạy Prisma validate/migration status, health check, đăng nhập tài khoản fixture và kiểm tra snapshot/revision.
4. Đối chiếu số user, snapshot, session, consent và exercise request; ghi RPO/RTO thực tế.
5. Restore drill mỗi tháng trước beta. Xóa staging theo chính sách sau khi hoàn tất.

## Rollback và sự cố

- Migration production phải có backup vừa kiểm tra trước khi deploy; migration thêm cột/enum hiện tại là forward-compatible.
- Khi tỷ lệ 5xx hoặc 409 tăng bất thường: dừng rollout, giữ log theo request ID, không tự force ghi đè snapshot.
- Thu hồi session khi nghi lộ token; xoay secret/credential và thông báo theo quy trình sự cố được duyệt.
