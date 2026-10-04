# Hướng dẫn deploy FitTrack VN lên web

Mục tiêu: một đường link `https://<ten-app>.vercel.app` mà bạn bè mở bằng trình duyệt điện thoại hoặc máy tính là dùng được ngay, có đăng ký, xác minh email và đồng bộ dữ liệu.

## Kiến trúc khi chạy online

```text
Trình duyệt ──► Vercel (Next.js, region Singapore)
                 ├── /                 ban web cua app Expo (copy vao public/ luc build)
                 ├── /today, /training… file HTML tinh cua tung man
                 ├── /api/*            API (auth, dong bo, de xuat bai tap, ma vach)
                 └── /admin/…          trang quan tri
                        │
                        ▼
                 Neon PostgreSQL (Singapore)   +   Gmail SMTP (gui email xac minh)
```

App và API chung một tên miền nên cookie đăng nhập hoạt động ổn định, không cần cấu hình CORS. Ảnh đề xuất bài tập được nén WebP và lưu thẳng trong PostgreSQL, nên không cần dịch vụ lưu file riêng.

Chi phí: 0 đồng với các gói miễn phí sau (giới hạn kiểm tra tháng 10/2026):

- Vercel Hobby: dùng cho dự án cá nhân, phi thương mại. Body mỗi request tối đa 4,5 MB.
- Neon Free: 0,5 GB dữ liệu mỗi project, 100 CU-giờ mỗi tháng. Database tự ngủ khi không ai dùng; request đầu tiên sau khi ngủ chậm hơn khoảng 1 giây.
- Gmail SMTP: tối đa 500 người nhận mỗi 24 giờ, đủ cho nhóm bạn bè hoặc lớp học.

## Bước 0: chuẩn bị mã nguồn

1. **Chuyển dự án ra khỏi thư mục Documents đang đồng bộ iCloud**, ví dụ sang `~/Developer/fittrack`. iCloud đang tạo file trùng kiểu `abc 2.ts`, đẩy file lên mây rồi xóa bản trong máy, và làm git đọc lỗi. Sau khi chuyển: xóa `node_modules` cũ rồi chạy `pnpm install`.
2. Commit toàn bộ thay đổi và push lên GitHub (repo `fitness-nutrition-tracker` đã có sẵn):

```bash
git add -A
git commit -m "feat: dong bo an toan, deploy Vercel, sua loi nhap lieu"
git push origin main
```

3. Kiểm tra trước khi đẩy:

```bash
pnpm typecheck && pnpm lint && pnpm test
```

## Bước 1: tạo database trên Neon

1. Đăng ký tại https://neon.tech bằng tài khoản GitHub.
2. Tạo project mới, chọn region **AWS Asia Pacific (Singapore)** để gần Việt Nam và gần Vercel `sin1`.
3. Trong mục **Connect**, lấy hai chuỗi kết nối:
   - Bật **Connection pooling**: chuỗi có `-pooler` trong tên host. Đây là `DATABASE_URL`.
   - Tắt pooling: chuỗi không có `-pooler`. Đây là `DIRECT_URL` (chỉ dùng để chạy migration lúc build).

Cả hai chuỗi phải có `?sslmode=require` ở cuối.

## Bước 2: chuẩn bị gửi email bằng Gmail

Người dùng phải xác minh email mới đăng nhập được, nên đây là bước bắt buộc.

1. Nên tạo một Gmail riêng cho app, ví dụ `fittrackvn.app@gmail.com`.
2. Bật **Xác minh 2 bước** cho tài khoản đó.
3. Vào https://myaccount.google.com/apppasswords, tạo App Password tên "FitTrack". Google trả về 16 ký tự, ví dụ `abcd efgh ijkl mnop`.
4. Ghép thành `SMTP_URL` (bỏ dấu cách trong mật khẩu, thay `@` trong email bằng `%40`):

```text
smtps://fittrackvn.app%40gmail.com:abcdefghijklmnop@smtp.gmail.com:465
```

Khi có tên miền riêng, có thể chuyển sang Resend: đặt `RESEND_API_KEY` và `AUTH_EMAIL_FROM`; code tự ưu tiên Resend nếu có key.

## Bước 3: tạo project trên Vercel

1. Đăng nhập https://vercel.com bằng GitHub, chọn **Add New → Project**, import repo `fitness-nutrition-tracker`.
2. **Root Directory**: chọn `apps/web`. Giữ bật tùy chọn cho phép dùng file ngoài root directory (mặc định với monorepo).
3. Framework tự nhận Next.js. Lệnh build đã khai báo sẵn trong `apps/web/vercel.json`:
   `cd ../.. && pnpm build:deploy` gồm: sinh Prisma client, chạy migration, export app Expo ra web, copy vào `public/`, build Next.js.
4. **Environment Variables** (áp dụng cho Production và Preview):

| Biến | Giá trị |
|---|---|
| `DATABASE_URL` | chuỗi Neon có `-pooler` |
| `DIRECT_URL` | chuỗi Neon không có `-pooler` |
| `SMTP_URL` | chuỗi ở bước 2 |
| `AUTH_EMAIL_FROM` | `FitTrack VN <fittrackvn.app@gmail.com>` |
| `ENABLE_EXPERIMENTAL_COREPACK` | `1` (để Vercel dùng đúng pnpm 11.9.0 trong `package.json`) |

Không đặt `AUTH_DEV_EXPOSE_TOKENS` trên Vercel. `PUBLIC_APP_URL` có thể bỏ trống: code tự dùng tên miền production của Vercel cho link trong email. Nếu gắn tên miền riêng thì đặt `PUBLIC_APP_URL=https://ten-mien-cua-ban`.

5. Bấm **Deploy**. Lần đầu mất khoảng 3 đến 5 phút (phần export Expo chiếm nhiều nhất).

## Bước 4: kiểm tra sau khi deploy

1. Mở `https://<ten-app>.vercel.app/api/health`: phải thấy `{"status":"ok",...}`.
2. Mở trang chủ, đăng ký bằng email thật, kiểm tra hộp thư (cả mục Spam), bấm link xác minh.
3. Làm onboarding, ghi một bữa ăn, mở **Cài đặt**: trạng thái phải là "Đã đồng bộ".
4. Đăng nhập cùng tài khoản trên một trình duyệt khác: dữ liệu phải giống nhau.

## Bước 5: gán quyền quản trị (duyệt đề xuất bài tập)

Chạy trên máy của bạn, trỏ vào database production:

```bash
DATABASE_URL="<chuoi DIRECT_URL>" pnpm --filter @fittrack/database admin:set email-cua-ban@gmail.com
```

Tài khoản phải xác minh email trước. Trang quản trị: `https://<ten-app>.vercel.app/admin/exercise-requests`.

## Dùng như app trên điện thoại

- iPhone: mở link bằng Safari → nút Chia sẻ → **Thêm vào Màn hình chính**.
- Android: Chrome → menu ⋮ → **Thêm vào màn hình chính**.

Bản native (App Store, Google Play) cần build bằng EAS và đặt `EXPO_PUBLIC_API_URL=https://<ten-app>.vercel.app`; ngoài phạm vi hướng dẫn này.

## Cập nhật phiên bản mới

Push lên nhánh `main` là Vercel tự build và deploy. Migration mới trong `packages/database/prisma/migrations` được chạy tự động trong bước build. Mỗi Pull Request có link Preview riêng; lưu ý Preview dùng chung database nếu bạn đặt biến môi trường giống Production (có thể tạo branch database trên Neon cho Preview).

## Lỗi thường gặp

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Build lỗi ở `prisma migrate deploy` | Thiếu hoặc sai `DIRECT_URL` | Kiểm tra chuỗi không có `-pooler` và có `sslmode=require` |
| Đăng ký xong không nhận email | Sai App Password hoặc chưa bật xác minh 2 bước | Xem Vercel → Logs, tìm `auth_registration_email_failed` |
| Link trong email trỏ về `127.0.0.1` | Đang chạy ngoài Vercel mà chưa đặt `PUBLIC_APP_URL` | Đặt `PUBLIC_APP_URL` |
| Upload ảnh máy tập báo 413 | Ảnh lớn hơn 4 MB | App đã tự giảm chất lượng ảnh khi chọn; nếu vẫn lớn thì chụp lại hoặc chọn ảnh khác |
| Trang trắng ở `/today` sau deploy | Bước copy Expo web bị bỏ qua | Xem log build có dòng "Da copy Expo web export" |

## Chạy thử bản production trên máy

```bash
pnpm --filter @fittrack/database db:generate
EXPO_PUBLIC_API_URL=same-origin pnpm --filter @fittrack/mobile build
node apps/web/scripts/copy-mobile-web.mjs
pnpm --filter @fittrack/web build
cd apps/web && NODE_ENV=production pnpm start
```

Mở http://localhost:3000. Muốn quay lại chế độ phát triển (Expo ở cổng 8081), xóa các file đã copy: `apps/web/public/_expo`, `apps/web/public/assets`, `apps/web/public/(app)` và `apps/web/public/*.html`.
