# FitTrack VN

Ứng dụng mobile-first để theo dõi dinh dưỡng, buổi tập và xu hướng cân nặng. Mobile dùng Expo/React Native; Next.js cung cấp API và trang admin; PostgreSQL/Prisma lưu tài khoản, snapshot người dùng, cache sản phẩm và đề xuất bài tập.

## Trạng thái hiện tại

Local MVP đã dùng được cho các luồng: đăng ký và xác minh email, đăng nhập có consent, quên/đặt lại mật khẩu bằng liên kết dùng một lần, onboarding, tính mục tiêu calories/macro, ghi bữa và quét mã vạch, sinh/đổi lịch tập, live workout, lịch sử, cân nặng, hiệu chỉnh dinh dưỡng theo trung bình tuần, gửi đề xuất bài tập, đồng bộ có conflict protection, xuất dữ liệu và xóa tài khoản.

Đây **chưa phải bản production**. Các blocker phát hành được ghi thẳng trong [báo cáo audit 2026-07-31](docs/PROJECT_AUDIT_2026-07-31.md), [đánh giá 2026-10-04](docs/PROJECT_REVIEW_2026-10-04.md) và [checklist triển khai](docs/IMPLEMENTATION_CHECKLIST.md).

Bản web có thể deploy miễn phí (Vercel + Neon + Gmail SMTP) để người khác dùng thử: xem [hướng dẫn deploy](docs/DEPLOYMENT.md).

> Không đặt thư mục dự án trong Documents/Desktop đang đồng bộ iCloud: iCloud tạo file trùng kiểu `abc 2.ts` (từng biến thành một tab thừa trong app) và đẩy file lên mây làm git, tar, Metro đọc lỗi.

## Chạy local

Yêu cầu Node.js 22.13+, pnpm 11.9.0 và PostgreSQL.

```bash
pnpm install
cp packages/database/.env.example packages/database/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env
pnpm db:generate
pnpm --filter @fittrack/database db:migrate
pnpm dev
```

- Mobile web/Expo: `http://127.0.0.1:8081`
- Web/API: `http://127.0.0.1:3000`
- API health: `http://127.0.0.1:3000/api/health`

Nếu kiểm tra trên MacBook, dùng mobile web ở `:8081`. Kiểm tra iOS thật cần Xcode/iOS Simulator hoặc Expo development build; web pass không thay thế native smoke test.

## Kiểm tra chất lượng

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm --filter @fittrack/database db:validate
pnpm build
```

## Tài liệu chính

- [Kế hoạch sản phẩm](docs/PRODUCT_PLAN.md)
- [Quyết định dựa trên bằng chứng](docs/RESEARCH_DECISIONS.md)
- [Đặc tả lịch tập](docs/TRAINING_PROGRAM_SPEC.md)
- [Cấu trúc repository](docs/REPOSITORY_STRUCTURE.md)
- [Audit dự án](docs/PROJECT_AUDIT_2026-07-31.md)
- [Privacy draft](docs/PRIVACY_POLICY_DRAFT.md)
- [Medical/terms draft](docs/TERMS_AND_MEDICAL_DISCLAIMER_DRAFT.md)
- [Operations runbook](docs/OPERATIONS_RUNBOOK.md)
- [Hướng dẫn deploy](docs/DEPLOYMENT.md)
- [Đánh giá và sửa lỗi 2026-10-04](docs/PROJECT_REVIEW_2026-10-04.md)
