# Checklist triển khai

Checklist này là backlog cấp dự án. Mỗi hạng mục chỉ được đánh dấu hoàn tất khi có bằng chứng: code review, test, ảnh/chạy thử hoặc tài liệu tương ứng.

## Phase 0 — Chốt sản phẩm

- [x] Chọn tên làm việc `FitTrack VN` và người dùng mục tiêu đầu tiên; xem `PRODUCT_BRIEF.md`.
- [x] Chốt nền tảng MVP: React Native/Expo cho iOS và Android, Next.js cho web/API.
- [x] Viết 6 user scenarios thực tế, gồm người mới và người đã tập.
- [x] Chốt phạm vi MVP và danh sách không làm.
- [x] Chốt tiếng Việt trước, đơn vị mặc định kg/g/ml và quy ước timezone.
- [ ] Xác định thị trường phát hành và yêu cầu pháp lý áp dụng.
- [ ] Viết disclaimer, privacy policy, terms và quy trình hỗ trợ.
- [x] Tạo evidence register prototype trong `docs/RESEARCH_DECISIONS.md`; cần expert review trước beta.
- [ ] Kiểm tra license của Vietnamese Food Composition Table trước khi import.
- [x] Định nghĩa KPI và analytics events tối thiểu trong Product Brief.

## Phase 1 — UX/UI và đặc tả

- [x] Vẽ information architecture và navigation mobile-first trong `docs/ux/INFORMATION_ARCHITECTURE.md`.
- [ ] Wireframe onboarding, Today, Add food, Diary, Workout, History, Progress, Settings.
- [x] Prototype local hai luồng đầu-cuối: ghi bữa và hoàn thành buổi tập, có persistence trên thiết bị.
- [ ] Test prototype với 5 người dùng phù hợp.
- [ ] Tạo design tokens, component states, empty/loading/error states.
- [ ] Đảm bảo keyboard navigation, contrast và screen-reader labels.
- [ ] Hoàn thành ERD và data dictionary.
- [ ] Hoàn thành OpenAPI contract và error format.
- [ ] Threat model: auth, IDOR, upload, API key, abuse, export/delete.
- [ ] Viết acceptance criteria cho từng story MVP.

## Phase 2 — Nền tảng kỹ thuật

- [x] Khởi tạo pnpm workspace/Turborepo và khóa phiên bản bằng `packageManager` + lockfile.
- [x] Khởi tạo `apps/mobile` bằng React Native/Expo + Expo Router + TypeScript strict.
- [x] Khởi tạo `apps/web` bằng Next.js + React + TypeScript strict.
- [x] Tạo `packages/api`, `database`, `shared`, `config` và `design-tokens` với public exports rõ ràng.
- [x] Cấu hình PostgreSQL, Prisma trong `packages/database` và migration workflow ban đầu.
- [x] Tạo module identity/profile/nutrition/training/insights/content trong `packages/api`.
- [ ] Thiết kế API contract dùng chung; mobile/web không import Prisma types trực tiếp.
- [ ] Cấu hình auth cho secure cookie trên web và secure token storage trên mobile.
- [ ] Cấu hình EAS project/build profiles cho development, preview và production.
- [ ] Tạo dev, test, staging, production tách biệt.
- [ ] Cấu hình secret management và `.env.example` không chứa secret.
- [ ] CI: lint, typecheck, unit, integration, build, dependency/secret scan.
- [ ] Structured logging, error tracking, health endpoint và request ID.
- [ ] Seed dữ liệu test có thể lặp lại.
- [ ] Backup tự động và tài liệu restore/rollback.
- [x] ADR 0001 cho kiến trúc mobile-first TypeScript monorepo.
- [ ] Smoke build iOS simulator, Android emulator và web.

## Phase 3 — Authentication và bảo mật tài khoản

MVP local đã có (2026-07-31):

- [x] Đăng ký, xác minh email, đăng nhập, đăng xuất và khôi phục phiên.
- [x] Password dùng `scrypt` memory-hard theo cấu hình OWASP; login/register/reset/verify có rate limit PostgreSQL dùng chung.
- [x] Opaque session token chỉ lưu SHA-256 hash trong PostgreSQL; web dùng cookie HttpOnly/SameSite, native dùng Expo SecureStore.
- [x] Ownership cho endpoint snapshot dựa trên session user; dữ liệu local cũ được migrate vào namespace tài khoản rồi đồng bộ server.
- [ ] Trước production: CSP/CSRF/security headers toàn diện, MFA/audit admin, review email domain, threat model và security test sâu hơn; rate limit phân tán, verify/reset, test cô lập A/B và xóa/export đã có.

- [x] Đăng ký, xác minh email, đăng nhập và đăng xuất.
- [x] Quên/reset mật khẩu bằng token một lần có expiry.
- [ ] Hash password bằng Argon2id và cấu hình rate limiting.
- [ ] Secure session cookie, CSRF, CSP và security headers.
- [ ] Validation schema cho mọi API input.
- [ ] Authorization service và ownership checks nhất quán.
- [x] Integration test chứng minh user A không đọc/sửa/xóa dữ liệu user B.
- [ ] Admin role riêng, least privilege và MFA.
- [ ] Audit log cho login bất thường và admin actions.
- [x] Export dữ liệu và yêu cầu xóa tài khoản.

## Phase 4 — Nutrition vertical slice

- [ ] Schema nutrients, foods, food_nutrients và portions.
- [ ] Adapter USDA FoodData Central; API key chỉ ở server.
- [ ] Cache/normalize dữ liệu nguồn và giữ provenance.
- [ ] Search có pagination, debounce, recent và favorites.
- [ ] Tạo/sửa/xóa thực phẩm cá nhân.
- [ ] Kiểm tra calories từ macro nhưng không tự ý ghi đè nhãn nguồn.
- [ ] Recipe, ingredients, servings và snapshot khi log.
- [ ] Diary theo bữa; add/edit/delete/copy entries.
- [ ] Mục tiêu calories/macro có giải thích và version.
- [ ] Dashboard ngày và trung bình 7 ngày.
- [ ] Unit tests cho g/ml/serving và làm tròn.
- [ ] E2E: tạo món cá nhân -> log -> sửa catalog -> lịch sử vẫn giữ nguyên.

## Phase 5 — Training vertical slice

MVP local đã có (2026-07-31):

- [x] 78/78 exercise candidates có file ảnh riêng, alt text và không dùng chung file media giữa hai tên bài.
- [x] Live workout có log set, timer nghỉ, timer set, pace/rep, lịch sử, phần trăm hoàn thành và PR ước tính.
- [x] Link trực tiếp chỉ giữ cho nguồn đã khớp; các bài còn lại mở tìm kiếm video bằng đúng tên bài thay vì mượn link bài khác.
- [ ] Trước production: schema normalized cho exercise/set/media provenance, review toàn bộ media, warm-up/RIR notes và E2E tự động đầy đủ.

- [ ] Schema exercise, muscles, equipment và media provenance.
- [ ] Equipment taxonomy, preset HOME/SMALL_GYM/FULL_GYM và CUSTOM.
- [ ] Checklist thiết bị có ảnh tự sản xuất hoặc license rõ ràng; alt text đầy đủ.
- [ ] Lưu cả tải gốc kg/lb và giá trị kg chuẩn hóa bằng decimal.
- [ ] Cho phép đổi đơn vị theo user và override trên từng set.
- [ ] Seed thư viện bài tập cơ bản có review.
- [ ] CRUD template và thứ tự bài/set scheme.
- [ ] Live workout có autosave và phục hồi khi tải lại.
- [ ] Ghi warm-up/work set, kg/lb, reps và RIR/RPE.
- [ ] Rest timer, notes và xem thành tích lần trước.
- [ ] Kết thúc/hủy buổi tập rõ ràng.
- [ ] History theo ngày và theo bài.
- [ ] PR/e1RM có công thức, version và cảnh báo ước tính.
- [ ] Thống kê set khó/volume theo nhóm cơ không double-count tùy tiện.
- [ ] E2E: template -> session -> sets -> finish -> history/PR.

## Phase 6 — Lịch tập và cá nhân hóa

MVP local đã có (2026-07-31):

- [x] Full Body, Upper/Lower, PPL, hybrid; lịch tuần, duration estimate, volume nhóm cơ và ưu tiên nhóm cơ.
- [x] Substitution hard-filter theo primary muscle, movement role và equipment; sort theo recommended/hypertrophy/difficulty/fatigue/setup.
- [x] Bài thay tương lai được lưu theo plan slot; buổi đang tập chỉ cho đổi bài chưa log set.

- [ ] Onboarding mục tiêu, trình độ, ngày tập, time budget 30/60/90, nơi tập, thiết bị và hạn chế.
- [ ] Số buổi tự suy ra từ weekday checklist; validation không cho cấu hình mâu thuẫn.
- [ ] Hiển thị 2–4 program options với split, lịch ngày, estimated duration, volume, equipment fit và lý do.
- [ ] Rule engine deterministic, có version và test fixtures.
- [ ] Generator full-body, upper/lower, PPL và hybrid theo ngày thực tế, không chỉ theo số buổi.
- [ ] Kiểm tra cân bằng movement patterns và thời lượng buổi.
- [ ] Duration estimator gồm warm-up, set execution, rest, transition và buffer.
- [ ] Mức volume ban đầu theo trình độ, có trần an toàn cấu hình được.
- [ ] Substitution engine có hard filters và scoring theo equipment/pattern/primary muscle/session role/skill/fatigue.
- [ ] Không tự chuyển lịch sử tải/PR giữa hai bài khác nhau.
- [ ] Đổi lịch giữa tuần chỉ supersede scheduled sessions trong tương lai; completed/in-progress bất biến.
- [ ] Nếu tuần không còn đủ slot, không nén volume; trình bày rõ phần chuyển sang tuần sau.
- [ ] Gợi ý progressive overload cần người dùng xác nhận.
- [ ] Deload/giảm tải là gợi ý, không quyết định y khoa tự động.
- [ ] Màn hình giải thích “vì sao app đề xuất lịch này”.
- [ ] Expert review các chương trình mẫu trước beta.

## Phase 7 — Progress và insights

MVP local đã có (2026-07-31):

- [x] Trung bình tuần tính từ trung bình từng ngày, nên một ngày cân nhiều lần không làm lệch trọng số.
- [x] Hiệu chỉnh calories tự động chỉ chạy với hai tuần liền đã kết thúc, mỗi tuần ≥4 ngày cân, tuần mới nhất ≥5 ngày ghi ăn và adherence ±15%.
- [x] Mỗi tuần chỉ đổi một lần 100–150 kcal, tổng ±300 kcal; giữ nguyên nếu biến động >3%/tuần hoặc chạm sàn/trần theo mục tiêu.
- [x] UI hiển thị trạng thái, dải tốc độ, before/after/reason, lịch sử gần nhất và cho bật/tắt hiệu chỉnh.

- [ ] Log cân nặng, số đo và timezone chính xác.
- [ ] Trend 7 ngày và biểu đồ có range hợp lý.
- [x] Check-in tuần: adherence, sleep, fatigue, soreness/pain; một snapshot/tuần, có safety hold và không tự sửa lịch.
- [x] Adaptive nutrition chỉ chạy khi đủ dữ liệu hợp lệ; chưa tuyên bố đây là phép ước tính TDEE lâm sàng.
- [x] Guardrail cho dữ liệu thiếu, adherence, outlier và thay đổi quá nhanh.
- [x] Mọi thay đổi target hiển thị before/after/reason và có nút tắt để quay về baseline.
- [ ] Insights không dùng ngôn ngữ chẩn đoán hoặc gây shame.
- [x] Có nút tắt hiệu chỉnh tự động; lịch sử quyết định vẫn được giữ.

## Phase 8 — Quality, security và beta

- [ ] Unit tests cho công thức, unit conversion và rule engine.
- [ ] Integration tests cho database, auth, USDA adapter và jobs.
- [ ] E2E trên viewport điện thoại và desktop.
- [ ] E2E: chọn ngày + thiết bị -> so sánh lịch -> áp dụng -> đổi lịch giữa tuần -> lịch sử không đổi.
- [ ] E2E: bỏ tick một máy -> bài tương đương thay thế -> time budget vẫn đạt.
- [ ] Property tests cho conversion `lb <-> kg` và duration estimation.
- [ ] Accessibility audit theo WCAG 2.2 AA ở luồng chính.
- [ ] Performance budgets; kiểm tra mạng chậm và thiết bị yếu.
- [ ] OWASP ASVS-inspired security review và dependency audit.
- [ ] Upload validation nếu có ảnh; private storage và signed URL.
- [ ] Pen-test tối thiểu auth, IDOR, injection, XSS, CSRF, rate limit.
- [ ] Restore backup trên môi trường tách biệt.
- [ ] Beta 20–50 người dùng; thu thập lỗi và friction theo consent.
- [ ] Review toàn bộ recommendation copy với chuyên gia phù hợp.

## Phase 9 — Release và vận hành

- [ ] Production domain, HTTPS, DNS và email delivery.
- [ ] Database migration/rollback plan đã diễn tập.
- [ ] Monitoring latency, error rate, job failure, auth abuse và uptime.
- [ ] Alert có owner, mức ưu tiên và runbook.
- [ ] Privacy/terms/disclaimer/support được hiển thị trong app.
- [ ] Analytics tôn trọng consent và không gửi dữ liệu nhạy cảm ngoài ý muốn.
- [ ] Support inbox, bug report và status communication.
- [ ] Release checklist, smoke test và go/no-go sign-off.
- [ ] Post-release review sau 24 giờ, 7 ngày và 30 ngày.

## Definition of Done cho mỗi feature

- [ ] Acceptance criteria đạt.
- [ ] UI có loading, empty, validation, error và success states.
- [ ] Authorization/ownership được kiểm tra.
- [ ] Unit/integration/E2E tương xứng với rủi ro.
- [ ] Accessibility và responsive đã kiểm tra.
- [ ] Logging không làm lộ dữ liệu nhạy cảm.
- [ ] Migration có rollback hoặc forward-fix plan.
- [ ] Docs/API/evidence source được cập nhật.
- [ ] Code review hoàn tất và CI xanh.
- [ ] Chạy thử trên staging bằng dữ liệu test.

## Thứ tự sprint gợi ý

- Sprint 1: PRD chi tiết, wireframe, ERD, threat model, repo/CI.
- Sprint 2: auth, profile, goal, design system cơ bản.
- Sprint 3: food catalog, custom food, portions và diary.
- Sprint 4: nutrition dashboard, recipes, recent/favorites.
- Sprint 5: exercise catalog, templates và live workout.
- Sprint 6: history, PR, progress charts.
- Sprint 7: plan generator, explanations và check-in.
- Sprint 8: hardening, beta, privacy/export/delete và release.
