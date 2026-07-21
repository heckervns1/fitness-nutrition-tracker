# Checklist triển khai

Checklist này là backlog cấp dự án. Mỗi hạng mục chỉ được đánh dấu hoàn tất khi có bằng chứng: code review, test, ảnh/chạy thử hoặc tài liệu tương ứng.

## Phase 0 — Chốt sản phẩm

- [ ] Chọn tên sản phẩm và người dùng mục tiêu đầu tiên.
- [x] Chốt nền tảng MVP: React Native/Expo cho iOS và Android, Next.js cho web/API.
- [ ] Viết 5–8 user personas/scenarios thực tế, gồm người mới và người đã tập.
- [ ] Chốt phạm vi MVP và danh sách không làm.
- [ ] Chốt ngôn ngữ/đơn vị: Việt/Anh, kg/lb, g/ml, timezone.
- [ ] Xác định thị trường phát hành và yêu cầu pháp lý áp dụng.
- [ ] Viết disclaimer, privacy policy, terms và quy trình hỗ trợ.
- [ ] Tạo evidence register; review nguồn dinh dưỡng và tập luyện.
- [ ] Kiểm tra license của Vietnamese Food Composition Table trước khi import.
- [ ] Định nghĩa KPI và analytics events tối thiểu.

## Phase 1 — UX/UI và đặc tả

- [ ] Vẽ information architecture và navigation mobile-first.
- [ ] Wireframe onboarding, Today, Add food, Diary, Workout, History, Progress, Settings.
- [ ] Prototype hai luồng đầu-cuối: ghi bữa và hoàn thành buổi tập.
- [ ] Test prototype với 5 người dùng phù hợp.
- [ ] Tạo design tokens, component states, empty/loading/error states.
- [ ] Đảm bảo keyboard navigation, contrast và screen-reader labels.
- [ ] Hoàn thành ERD và data dictionary.
- [ ] Hoàn thành OpenAPI contract và error format.
- [ ] Threat model: auth, IDOR, upload, API key, abuse, export/delete.
- [ ] Viết acceptance criteria cho từng story MVP.

## Phase 2 — Nền tảng kỹ thuật

- [ ] Khởi tạo workspace/monorepo với package manager và task runner được khóa phiên bản.
- [ ] Khởi tạo `apps/mobile` bằng React Native/Expo + Expo Router + TypeScript strict.
- [ ] Khởi tạo `apps/web` bằng Next.js + React + TypeScript strict.
- [ ] Tạo `packages/api`, `database`, `shared`, `config` và `design-tokens` với public exports rõ ràng.
- [ ] Cấu hình PostgreSQL, Prisma trong `packages/database` và migration workflow.
- [ ] Tạo module identity/profile/nutrition/training/insights/content trong `packages/api`.
- [ ] Thiết kế API contract dùng chung; mobile/web không import Prisma types trực tiếp.
- [ ] Cấu hình auth cho secure cookie trên web và secure token storage trên mobile.
- [ ] Cấu hình EAS project/build profiles cho development, preview và production.
- [ ] Tạo dev, test, staging, production tách biệt.
- [ ] Cấu hình secret management và `.env.example` không chứa secret.
- [ ] CI: lint, typecheck, unit, integration, build, dependency/secret scan.
- [ ] Structured logging, error tracking, health endpoint và request ID.
- [ ] Seed dữ liệu test có thể lặp lại.
- [ ] Backup tự động và tài liệu restore/rollback.
- [ ] ADR cho các quyết định kiến trúc quan trọng.
- [ ] Smoke build iOS simulator, Android emulator và web.

## Phase 3 — Authentication và bảo mật tài khoản

- [ ] Đăng ký, xác minh email, đăng nhập và đăng xuất.
- [ ] Quên/reset mật khẩu bằng token một lần có expiry.
- [ ] Hash password bằng Argon2id và cấu hình rate limiting.
- [ ] Secure session cookie, CSRF, CSP và security headers.
- [ ] Validation schema cho mọi API input.
- [ ] Authorization service và ownership checks nhất quán.
- [ ] Integration test chứng minh user A không đọc/sửa/xóa dữ liệu user B.
- [ ] Admin role riêng, least privilege và MFA.
- [ ] Audit log cho login bất thường và admin actions.
- [ ] Export dữ liệu và yêu cầu xóa tài khoản.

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

- [ ] Log cân nặng, số đo và timezone chính xác.
- [ ] Trend 7 ngày và biểu đồ có range hợp lý.
- [ ] Check-in tuần: adherence, sleep, fatigue, soreness/pain.
- [ ] Adaptive TDEE chỉ chạy khi đủ dữ liệu hợp lệ.
- [ ] Guardrail cho dữ liệu thiếu, outlier và thay đổi quá nhanh.
- [ ] Mọi thay đổi target hiển thị before/after/reason và cần confirm.
- [ ] Insights không dùng ngôn ngữ chẩn đoán hoặc gây shame.
- [ ] Có nút giữ kế hoạch cũ và tắt đề xuất.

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
