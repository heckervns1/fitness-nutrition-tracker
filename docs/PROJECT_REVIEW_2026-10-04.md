# Đánh giá và sửa lỗi FitTrack VN, 2026-10-04

Phạm vi: đọc toàn bộ tài liệu trong `docs/`, đọc code ba app/package chính, chạy lại toàn bộ kiểm tra tự động, chạy thử app trên trình duyệt (390×844) qua đủ luồng đăng ký → xác minh → onboarding → ghi bữa → tập → cân nặng → cài đặt, rồi sửa và kiểm tra lại. Đây không phải kiểm thử trên iPhone/Android thật.

## Kết luận nhanh

Nền tảng kỹ thuật tốt hơn mức thường thấy ở một đồ án: TypeScript strict, auth làm cẩn thận (scrypt, token chỉ lưu hash, xác minh/đặt lại mật khẩu dùng một lần, rate limit bằng PostgreSQL, test cô lập dữ liệu giữa hai tài khoản), logic dinh dưỡng thích ứng có giới hạn an toàn và test, bộ sinh lịch tập tính volume theo nhóm cơ khá công phu.

Điểm yếu lớn nhất trước lượt sửa này nằm ở chỗ người dùng thật sẽ gặp ngay:

1. Đồng bộ có thể **làm mất dữ liệu** (bữa ăn, set tập ghi lúc mạng chập chờn bị bản trên máy chủ ghi đè khi mở lại app).
2. Nhập số kiểu Việt Nam (`68,5`) không được, có ô còn lặng lẽ ghi sai thành 100 g.
3. Vài lỗi giao diện nhìn thấy ngay: tab thứ sáu "progre…", ô nhập bị tràn che mất chữ "kg", "%", nút "Tạo bữa".
4. Chưa thể deploy cho người khác dùng: ảnh lưu `/tmp`, email chỉ có Resend (phải có tên miền), web và API khác origin, ảnh bài tập nặng 41 MB.

Tài liệu thì nhiều hơn mức sản phẩm hiện có (11 file, nhiều checklist chưa đánh dấu); nên ưu tiên làm cho luồng chính chạy chắc trước khi viết thêm.

## Lỗi tìm thấy và đã sửa

### Mất dữ liệu khi đồng bộ (nghiêm trọng)

Trước đây mỗi lần mở app, bản trên máy chủ thay thế toàn bộ dữ liệu trong máy. Ghi gì đó khi mất mạng, lần gửi thất bại không được thử lại, mở app lần sau là mất. Ngoài ra mỗi lần mở app đều gửi lại cả khối dữ liệu, nên mở trên hai thiết bị là sinh xung đột 409; khi đã xung đột thì kẹt luôn đến khi đăng xuất, và đăng nhập lại cũng làm mất bản trong máy.

Đã sửa:

- `apps/mobile/src/features/sync/use-snapshot-sync.ts`: đồng bộ kiểu ưu tiên dữ liệu trên máy. Thay đổi được đánh dấu "chưa gửi" và lưu cùng revision vào bộ nhớ máy; mở app thấy máy chủ có bản mới trong khi máy còn thay đổi chưa gửi thì **gộp** rồi gửi lại; gặp 409 thì tải bản mới, gộp và thử lại tối đa 3 lần; mất mạng thì giữ nguyên và tự thử lại mỗi 30 giây hoặc khi app quay lại.
- `packages/shared/src/domain/fitness-sync.ts`: hàm gộp hai bản dữ liệu theo id, có danh sách id đã xóa để bản ghi đã xóa không "sống lại", đảm bảo chỉ có một buổi tập đang mở. Hồ sơ onboarding: bản sửa sau cùng thắng (thêm trường `updatedAt`).
- Kiểm chứng bằng trình duyệt: máy A mất mạng ghi "Chuối", máy B ghi "Trứng", A mở lại thì cả hai món đều còn; A xóa món trong lúc B thêm món khác thì món đã xóa không quay lại.
- Mở app khi mất mạng không còn bị đăng xuất (trước đây mọi lỗi mạng đều xóa phiên đăng nhập).

### Nhập liệu

- Thêm `parseDecimalInput` dùng chung, chấp nhận cả dấu phẩy và dấu chấm, áp dụng cho cân nặng, chiều cao, khối lượng món, macro tự nhập, tải tập, quét mã vạch.
- Ô trống ở màn quét mã vạch không còn bị hiểu là 0.
- Onboarding kiểm tra tuổi từ 18 đến 80, chiều cao từ 130 đến 230 cm và hiện lý do; trước đây giá trị ngoài khoảng vẫn qua được, sau đó máy chủ từ chối nên hồ sơ không bao giờ lên cloud. Người dưới 18 tuổi nhận thông báo nên hỏi chuyên gia, đúng với Product Brief.

### Buổi tập

- Số reps được nhập **sau** khi tập xong (trước đây phải đoán trước và bị khóa khi bấm bắt đầu set).
- Thêm nút hủy buổi tập (có xác nhận) và nút xóa set cuối khi nhập nhầm.
- Đồng hồ nghỉ tính theo mốc thời gian nên vẫn đúng khi app chạy nền.
- Sửa lỗi bộ sinh lịch lặp cùng một bài hai lần trong một buổi (ví dụ buổi Lower 90 phút chỉ có bodyweight có hai lần Tempo Bodyweight Squat). Thêm test duyệt hơn 1.000 tổ hợp ngày, chương trình, thiết bị, thời lượng, mục tiêu và nhóm cơ ưu tiên.
- Tên nhóm cơ hiển thị tiếng Việt; mặc định mở buổi của đúng thứ hôm nay; thẻ "Yêu cầu thêm bài tập" chuyển xuống cuối.

### Giao diện và nội dung

- Xóa các file trùng do iCloud tạo, trong đó `progress 2.tsx` đang hiện thành tab thứ sáu.
- Sửa ô nhập bị tràn trên web (`minWidth: 0`), huy hiệu chuỗi ngày bị cắt chữ.
- Biểu đồ cân nặng vẽ trung bình từng ngày và cuộn ngang, không còn tràn màn hình khi dùng lâu.
- Chuỗi ngày liên tiếp không về 0 vào buổi sáng khi chưa kịp ghi gì.
- "Thiết lập lại hồ sơ" (xóa sạch hồ sơ chỉ với một lần bấm) đổi thành "Chỉnh sửa hồ sơ, lịch & thiết bị": điền sẵn dữ liệu cũ, có nút hủy, giữ ngày bắt đầu nên lịch sử cân nặng không bị ẩn.
- Màn Hôm nay cho biết hôm nay tập buổi nào hoặc là ngày nghỉ.
- Danh mục thực phẩm từ 6 lên 36 món phổ biến với giá trị tham khảo USDA, tìm kiếm không cần gõ dấu.

### Bảo mật

- Đăng nhập thêm giới hạn theo tài khoản (50 lần/giờ) bên cạnh giới hạn theo IP + email, để đổi IP liên tục không dò được mật khẩu.
- Email không tồn tại vẫn chạy scrypt với hash giả nên thời gian phản hồi không làm lộ tài khoản.
- Lấy IP từ `x-real-ip` trước, gom về một hàm `clientIp`.
- Thêm `Strict-Transport-Security` khi chạy production; cho phép camera cùng origin để quét mã vạch trên web.

### Sẵn sàng deploy

- Ảnh đề xuất bài tập lưu trong bảng mới `exercise_request_photos` (migration `20261004090000_exercise_request_photo_storage`), không cần ổ đĩa.
- Email hỗ trợ thêm SMTP qua `nodemailer` (Gmail App Password là đủ, không cần tên miền).
- Next.js phục vụ luôn bản web của app Expo trên cùng tên miền (`scripts/copy-mobile-web.mjs`, rewrite trong `next.config.ts`); app tự gọi API cùng origin.
- `prisma.config.ts` dùng `DIRECT_URL` cho migration (Neon); lệnh `pnpm build:deploy`; `apps/web/vercel.json` chọn region Singapore.
- 79 ảnh minh họa bài tập chuyển từ PNG sang JPEG: 41 MB còn 3 MB, bản web export từ 42 MB còn 5,3 MB.
- Giới hạn ảnh upload 4 MB và dữ liệu đồng bộ 4 MB cho khớp giới hạn 4,5 MB của Vercel.
- Hướng dẫn từng bước: `docs/DEPLOYMENT.md`.

## Kết quả kiểm tra sau khi sửa

- `pnpm typecheck`, `pnpm lint`: pass toàn monorepo.
- `pnpm test`: 31 test pass (22 shared, 7 web có PostgreSQL thật, 2 mobile cho bộ sinh lịch).
- `next build` (production) và `expo export --platform web`: pass.
- Chạy bản production trên máy (`next start` + PostgreSQL + SMTP giả lập): đăng ký, nhận email, xác minh, onboarding, ghi bữa với `150,5` g, tập và xóa set, hủy buổi, ghi cân `68,2`, đồng bộ hai trình duyệt: đều đạt.

## Việc còn lại, theo thứ tự nên làm

1. **Chuyển repo ra khỏi iCloud** và commit. Git hiện chỉ có 2 commit; gần như toàn bộ code chưa được commit, rất dễ mất.
2. Kiểm thử trên điện thoại thật (Expo Go hoặc development build), nhất là camera quét mã và bàn phím số.
3. Dữ liệu người dùng vẫn là một khối JSON duy nhất; người ghi nhiều sẽ chạm giới hạn 4 MB sau khoảng 2 năm, và mỗi lần sửa phải gửi lại cả khối. Hướng tiếp theo: tách bảng `food_entries`, `workout_sessions`, `weight_entries` và đồng bộ theo thay đổi.
4. Màn ghi bữa chỉ xem được hôm nay; cần xem/sửa ngày trước, sửa khối lượng món đã ghi, món gần đây.
5. Mã giao diện viết JSX trên một dòng rất dài (`training.tsx` 35 KB trong 190 dòng): nên tách component và format bằng Prettier để dễ chấm, dễ sửa nhóm.
6. `packages/api` gần như trống, logic API nằm trong route Next.js; nếu không định tách thì đơn giản hóa tài liệu kiến trúc cho khớp thực tế.
7. Ba route `api/admin/exercise-requests/[id]`, `api/admin/exercise-request-photos/[id]`, `api/products/barcode/[code]` từng chỉ nằm trên iCloud; nội dung đã được khôi phục từ bản chụp git cũ (khớp kích thước file) và đưa vào lịch sử. Lượt sửa này không đổi logic của chúng; route xem ảnh dùng `readExercisePhoto(storageKey)` nên tương thích với cách lưu ảnh mới trong PostgreSQL. iCloud vẫn có thể đẩy file lên mây lần nữa, nên chuyển repo ra khỏi Documents.
