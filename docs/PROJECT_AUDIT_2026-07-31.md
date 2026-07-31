# Audit khắt khe FitTrack VN — 2026-07-31

## Kết luận trước

**67/100 — local MVP đã có vòng đời auth từ xác minh email tới khôi phục tài khoản và test cô lập A/B, vẫn chưa đủ điều kiện beta công khai hay production.**

Điểm mạnh thật: các luồng chính đã nối được từ mobile tới API/PostgreSQL; TypeScript strict; verify/reset token dùng một lần chỉ lưu hash; session chỉ được cấp sau khi xác minh; rate limit auth dùng PostgreSQL; test A/B đã đánh vào route thật; nutrition adaptive có guardrail và test.

Điểm yếu quyết định: chưa có native release smoke test, E2E toàn hành trình, monitoring thực tế, restore drill, security review độc lập và review chuyên gia. Tính năng phân tích kỹ thuật từ video người dùng vẫn chưa tồn tại; không được mô tả timer pace hiện tại như phân tích form.

## Năm bộ tiêu chí dùng để chấm

1. [ISO/IEC 25010:2023](https://www.iso.org/standard/78176.html): mô hình chất lượng sản phẩm gồm các đặc tính dùng cho requirement, test objective, quality control và acceptance.
2. [Android Core app quality](https://developer.android.com/docs/quality-guidelines/core-app-quality): chất lượng cốt lõi, UX, stability, platform behavior và khả năng thích ứng thiết bị.
3. [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/): Safety, Performance, Business, Design và Legal; app nộp duyệt phải hoàn chỉnh, hoạt động được và khai báo privacy chính xác.
4. [OWASP MASVS](https://mas.owasp.org/MASVS/): storage, crypto, auth, network, platform, code, resilience và privacy cho mobile security.
5. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/): tiêu chí accessibility A/AA/AAA cho toàn trang và các biến thể responsive.

Đây là audit code/repository và local verification, không phải penetration test, clinical review, legal opinion hay App Store review thật.

## Bảng điểm

| Nhóm | Điểm | Nhận xét khắt khe |
|---|---:|---|
| Functional quality & reliability | 16/20 | Core journey và auth lifecycle chạy được; revision tách theo miền và 409 ngăn ghi đè im lặng. Vẫn thiếu native smoke, crash recovery có kiểm chứng và E2E toàn hành trình. |
| Security & privacy | 17/20 | Có consent, export/xóa, session/token hash, verify/reset single-use, session revocation, distributed rate limit và test A/B; vẫn thiếu MFA/audit admin, CSRF review và security review độc lập. |
| UX & accessibility | 10/20 | Có Cài đặt, trạng thái sync, khôi phục mật khẩu và copy sức khỏe; chưa audit WCAG AA, semantic chart, keyboard/focus/contrast/touch-target và usability test. |
| Maintainability & testability | 14/20 | Strict TS, migration, shared contract, structured auth log, CI PostgreSQL và 17 test gồm route integration; provider/API vẫn lớn và coverage còn thấp. |
| Release, operations & legal | 10/20 | Có production web build, EAS profiles, privacy/terms draft và runbook; chưa build native thật, staging, monitoring/alert, restore drill, email domain production và go/no-go. |
| **Tổng** | **67/100** | **Đủ mạnh hơn để thử local có kiểm soát, chưa phát hành công khai.** |

## Lỗi/blocker theo ưu tiên

### P0 — chặn phát hành

- Privacy/terms mới là bản nháp kỹ thuật; chưa có pháp nhân, support/DPO, retention/processor cụ thể, legal review và URL công khai cho store.
- Đã có EAS profile và app identifier nhưng chưa có native build/smoke iOS-Android, staging độc lập hay bằng chứng chạy trên thiết bị thật.
- Đã có structured auth log kèm request ID và runbook; chưa có log sink tập trung, monitoring/alert, backup tự động và restore drill.
- Auth đã có verify/reset, rate limit PostgreSQL và test A/B; vẫn thiếu MFA/audit trail cho admin, CSRF/threat-model review và kiểm chứng email domain production.

### P1 — phải xử lý trước beta

- Có 17 test cho adaptive nutrition, contract, auth lifecycle, rate limit đồng thời, reset/session revocation và A/B ownership. Upload, barcode, generator, live workout và các hành trình chính vẫn thiếu integration/E2E/property test.
- Food catalog vẫn là dữ liệu demo nhỏ, chưa có provenance/license hoàn chỉnh và chưa có search production.
- Ảnh bài tập là minh họa riêng theo tên nhưng chưa có quy trình chuyên gia xác minh toàn bộ; phần lớn video hướng dẫn chưa được curate.
- Chưa có video recording + pose/form analysis. Đây là tính năng rủi ro cao về sai nhận định và privacy, cần consent, retention policy, on-device/server threat model, dataset validation và human-safe copy trước khi code.
- Weekly trend đang dùng calendar/device local time; timezone trong database chưa đi xuyên toàn bộ phép nhóm ngày/tuần.
- UI có nhiều JSX một dòng và provider lớn; lỗi sync hiện bị nuốt, người dùng không biết cloud đã lỗi hay local đã thắng.

### P2 — chất lượng sản phẩm

- Web landing/admin còn sơ sài; mobile chưa có design-system states đầy đủ cho loading/error/offline/success.
- Check-in hồi phục tuần đã có vertical slice và guardrail bảo thủ; chưa có analytics/usability evidence để biết người dùng có duy trì hằng tuần hay không.
- Chưa có analytics plan được triển khai, performance budget, low-end-device test hay slow-network test.
- Starter assets còn nhiều; license/provenance inventory chưa hoàn tất.

## Refactor/sửa trong lượt audit này

- Thêm adaptive nutrition theo hai tuần hoàn tất: daily-average weighting, yêu cầu 4 ngày cân/tuần, 5 ngày log ăn, adherence ±15%, một lần/tuần, bước 100–150 kcal, tổng ±300 kcal và safety hold khi >3%/tuần.
- Mục tiêu protein/macro dùng cân nặng trung bình tuần đáng tin cậy gần nhất; Today, Nutrition và Progress dùng cùng một nguồn tính.
- Lưu trạng thái/lịch sử hiệu chỉnh vào local + cloud snapshot, hiển thị before/after/reason và nút bật/tắt.
- Thêm 8 unit test cho nhánh quan trọng và đưa `pnpm test` vào CI.
- Siết schema snapshot user-data thay vì chấp nhận `unknown`; đặt giới hạn record/array và validate trường lồng nhau.
- Thêm security headers cơ bản cho Next.js.
- Thêm consent theo version ngay khi đăng ký, màn Cài đặt, xuất JSON và xóa tài khoản/cascade ảnh ngay trong app.
- Thêm revision độc lập cho onboarding/fitness, atomic compare-and-update và 409 conflict; UI hiện trạng thái synced/syncing/offline/conflict thay vì nuốt lỗi.
- Thêm request ID, EAS build profiles, iOS bundle identifier/Android package, privacy/medical draft và operations runbook.
- Thêm forgot/reset password: response chống dò email, token ngẫu nhiên chỉ lưu hash, hết hạn 30 phút, dùng một lần, thu hồi mọi session và không tự đăng nhập.
- Chuyển rate limit đăng nhập/reset sang PostgreSQL với cập nhật atomic để nhiều API instance dùng chung; thêm structured auth log theo request ID.
- CI khởi tạo PostgreSQL 17 và deploy migration trước test; test tích hợp xác minh giới hạn đồng thời, đổi mật khẩu, session revocation và chống replay token.
- Thêm email verification end-to-end: đăng ký không cấp session, token 24 giờ chỉ lưu hash, resend response chung, token mới vô hiệu token cũ và verify thành công mới tạo session.
- Thêm route integration test cố truyền `userId` của B qua URL/body với token của A; GET/PUT/DELETE vẫn chỉ tác động A và giữ B nguyên vẹn.
- Dependency audit ban đầu có 17 lỗ hổng (9 high). Đã nâng Next.js 16.2.11, Sharp 0.35.0 và override PostCSS 8.5.20/find-my-way 9.7.0; audit còn 3 lỗ hổng (1 high).
- High còn lại là `brace-expansion` trong Expo CLI toolchain. Advisory yêu cầu ≥5.0.8 nhưng npm registry tại thời điểm audit chỉ có tối đa 5.0.7; không ép bản không tồn tại hoặc nhảy major mù. Theo dõi [GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg) và cập nhật Expo ngay khi upstream phát hành fix tương thích.
- Đồng bộ lại README, repository status, checklist và comment logic phức tạp bằng tiếng Việt không dấu/teencode vừa phải; giữ nguyên comment directive/generated bắt buộc cho toolchain.
- Bổ sung check-in hồi phục tuần, cơ chế gán duy nhất một admin đã xác minh và email báo hàng chờ đề xuất; xem `PRODUCT_FEATURE_RESEARCH_2026-07-31.md` cho benchmark 10 nguồn.
- Sửa lệch hostname loopback giữa web mobile và API để cookie phiên local không bị mất khi app mở bằng `localhost` nhưng API cấu hình `127.0.0.1` (hoặc ngược lại).

## Điều kiện tối thiểu để nâng lên beta kín

1. Hoàn tất P0 về privacy/legal, staging, monitoring, email delivery production và backup/restore.
2. Có integration test auth/IDOR/upload/sync và E2E cho onboarding → nutrition → workout → progress trên iOS, Android và web.
3. Review chuyên gia dinh dưỡng/training cho rules/copy/media; ghi rõ version và provenance.
4. Audit WCAG 2.2 AA cho luồng chính và test usability với ít nhất 5 người dùng mục tiêu.
5. Chạy threat model + OWASP MASVS review, dependency/secret scan và xử lý toàn bộ critical/high trước go/no-go.

## Kết quả kiểm tra máy tự động

- `pnpm lint`: pass.
- `pnpm typecheck`: pass toàn monorepo.
- `pnpm test`: 17/17 pass; gồm adaptive nutrition, contract, auth verification lifecycle, PostgreSQL rate limit, reset/session revocation và ownership A/B.
- `prisma validate`: pass.
- Expo web export: pass, 18 static routes, gồm `/settings`, `/forgot-password` và `/verify-email`.
- Browser smoke: màn xác minh render đúng, resend email lạ trả message chung và token giả hiện lỗi used/expired/invalid; màn quên mật khẩu và Cài đặt đã smoke ở lượt trước.
- API integration local pass: register 201, forgot 202, reset 200, session cũ 401, password cũ 401, replay token 400, password mới login 200, email lạ nhận cùng message và fixture tự xóa 204.
- Next production build bằng webpack: pass, gồm `/api/auth/resend-verification` và `/api/auth/verify-email`. Turbopack NFT tracing của upload local vẫn cần được xác minh riêng trước production.
- `pnpm audit --prod --audit-level high`: còn 2 moderate + 1 high upstream như ghi trên; vì vậy tiêu chí “không còn high” chưa đạt.
