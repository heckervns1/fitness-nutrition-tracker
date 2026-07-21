# FitTrack VN Web/API

Next.js cung cấp API auth/user-data/barcode/exercise-request và trang admin duyệt đề xuất bài tập.

```bash
cp .env.example .env.local
pnpm --filter @fittrack/web dev
```

Biến bắt buộc là `DATABASE_URL`. Production cần cấu hình `ALLOWED_ORIGINS`, private upload storage, HTTPS và secret management riêng.

```bash
pnpm --filter @fittrack/web lint
pnpm --filter @fittrack/web typecheck
pnpm --filter @fittrack/web build
```
