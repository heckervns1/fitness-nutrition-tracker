# Kế hoạch sản phẩm Fitness & Nutrition Tracker

## 1. Tầm nhìn

Tạo một ứng dụng giúp người dùng trả lời được ba câu hỏi mỗi ngày:

1. Hôm nay tôi đã ăn bao nhiêu năng lượng và chất dinh dưỡng?
2. Hôm nay tôi nên tập gì và đã tiến bộ ra sao?
3. Tôi có đang tiến gần mục tiêu tăng cơ, giảm mỡ hoặc duy trì sức khỏe không?

Ứng dụng phải dễ nhập liệu, minh bạch về cách tính, bảo vệ dữ liệu cá nhân và không đưa ra chẩn đoán y khoa.

## 2. Nguyên tắc sản phẩm

- Không dùng câu “3 phần tập, 7 phần ăn” như một tỷ lệ khoa học. Đây chỉ là cách nói nhấn mạnh vai trò của dinh dưỡng.
- Mọi khuyến nghị tự động phải có nguồn, phiên bản quy tắc và ngày cập nhật.
- Hiển thị mục tiêu dưới dạng khoảng hợp lý, không tạo cảm giác một con số ước tính là tuyệt đối chính xác.
- Dữ liệu do người dùng nhập phải phân biệt rõ với dữ liệu đã được kiểm chứng hoặc nhập từ nguồn bên ngoài.
- Ưu tiên thao tác nhanh: món ăn gần đây, khẩu phần thường dùng, sao chép bữa ăn và lặp lại buổi tập.
- Khi người dùng có bệnh nền, đang mang thai, dưới 18 tuổi, có tiền sử rối loạn ăn uống hoặc chấn thương, app chỉ cung cấp tracking cơ bản và khuyên hỏi chuyên gia phù hợp.

## 3. Phạm vi MVP

### 3.1 Tài khoản và hồ sơ

- Đăng ký, đăng nhập, đăng xuất, quên/đặt lại mật khẩu.
- Xác minh email; quản lý phiên đăng nhập và thiết bị.
- Hồ sơ: ngày sinh, giới tính dùng cho công thức sinh lý (tùy chọn), chiều cao, cân nặng, mức vận động, kinh nghiệm tập, thiết bị sẵn có.
- Mục tiêu: giảm mỡ, tăng cơ, duy trì; cân nặng mục tiêu và tốc độ thay đổi mong muốn.
- Cho phép tải xuống và xóa dữ liệu cá nhân.

### 3.2 Dinh dưỡng

- Nhật ký theo ngày và theo bữa: sáng, trưa, tối, phụ hoặc bữa tùy chỉnh.
- Theo dõi calories, protein, carbohydrate, fat, fiber; có thể mở rộng sodium, sugar, saturated fat, vitamins và minerals.
- Tìm thực phẩm chuẩn, chọn khẩu phần và số lượng.
- Tạo thực phẩm cá nhân từ nhãn dinh dưỡng; sửa, lưu yêu thích và nhân bản.
- Tạo công thức/món ăn gồm nhiều nguyên liệu, số khẩu phần và dinh dưỡng mỗi khẩu phần.
- Món ăn gần đây, thường dùng, sao chép bữa/ngày.
- Dashboard: đã dùng/còn lại, tiến độ từng macro, trung bình 7 ngày.
- Gắn `source`, `source_id`, đơn vị cơ sở, ngày đồng bộ và mức độ tin cậy cho mỗi thực phẩm.

### 3.3 Tập luyện

- Thư viện bài tập: nhóm cơ chính/phụ, thiết bị, độ khó, hướng dẫn, lưu ý an toàn và video tham khảo có quyền sử dụng/liên kết hợp lệ.
- Người dùng tick chính xác các ngày có thể tập trong tuần; số buổi được suy ra từ số ngày đã chọn để không tạo hai đầu vào mâu thuẫn.
- Chọn ngân sách thời gian 30, 60 hoặc 90 phút/buổi. Đây là thời lượng tối đa dự kiến, không phải mục tiêu phải dùng hết.
- Khai báo nơi tập theo preset `HOME`, `SMALL_GYM`, `FULL_GYM` hoặc `CUSTOM`, sau đó xác nhận inventory thiết bị bằng checklist có ảnh.
- Hệ thống đưa ra nhiều phương án lịch có giải thích, thời lượng ước tính và mức tương thích thiết bị; người dùng tự chọn phương án áp dụng.
- Khi đổi lịch giữa tuần, chỉ các buổi chưa bắt đầu trong tương lai bị thay thế; buổi đã hoàn thành hoặc đang tập là snapshot bất biến.
- Tạo template buổi tập và lịch tuần; có thể đổi bài thiếu thiết bị bằng bài tương đương.
- Ghi buổi tập: bài, thứ tự, warm-up/work set, kg hoặc lb, reps, RIR/RPE, thời gian nghỉ và ghi chú.
- Xem lịch sử từng bài, personal record và ước tính 1RM (ghi rõ đây là ước tính).
- Tạo lịch dựa trên mục tiêu, kinh nghiệm, số ngày/tuần, thời lượng, thiết bị và nhóm cơ ưu tiên.
- Cho phép đổi bài bằng bài tương đương theo movement pattern, cơ chính, chức năng trong buổi, thiết bị, độ khó kỹ thuật và fatigue profile.
- Progressive overload ở mức gợi ý: tăng reps hoặc tải khi hoàn thành ngưỡng; người dùng luôn xác nhận.

Đặc tả chi tiết và thuật toán nằm tại `docs/TRAINING_PROGRAM_SPEC.md`.

### 3.4 Tiến độ

- Cân nặng, số đo cơ thể và ghi chú theo ngày.
- Đường xu hướng cân nặng 7 ngày thay vì phản ứng với một lần cân.
- Biểu đồ khối lượng tập, số set khó theo nhóm cơ và e1RM theo thời gian.
- Check-in tuần: tuân thủ dinh dưỡng, hoàn thành buổi tập, ngủ, mệt mỏi và đau bất thường.
- Điều chỉnh mục tiêu calories chỉ sau đủ dữ liệu và có xác nhận của người dùng.

## 4. Ngoài MVP

- Quét barcode/OCR nhãn dinh dưỡng.
- Đồng bộ Apple Health, Health Connect và wearable.
- Theo dõi nước, giấc ngủ, bước chân và cardio chi tiết.
- Coach/client, nhóm, social feed và chat.
- AI nhận diện món ăn từ ảnh; chỉ dùng như gợi ý cần người dùng xác nhận.
- Meal planner tự động, danh sách mua sắm và gợi ý món Việt.
- Offline-first đầy đủ, widget và các native integration nâng cao ngoài phạm vi Expo MVP.

## 5. Luồng người dùng chính

### Onboarding

`Tạo tài khoản -> đồng ý điều khoản -> hồ sơ -> mục tiêu -> tick ngày tập -> chọn 30/60/90 phút -> chọn nơi tập -> xác nhận thiết bị -> so sánh các lịch -> áp dụng -> mục tiêu dinh dưỡng ước tính`

### Ghi bữa ăn

`Chọn bữa -> tìm/gần đây/yêu thích -> chọn khẩu phần -> xem macro -> lưu -> dashboard cập nhật`

### Ghi buổi tập

`Mở lịch hôm nay -> bắt đầu -> xem set lần trước -> ghi kg/reps/RIR -> kết thúc -> xem tổng kết và PR`

### Check-in tuần

`Nhập cân nặng/tuân thủ/phục hồi -> xem xu hướng -> app giải thích đề xuất -> người dùng chấp nhận hoặc giữ kế hoạch`

## 6. Logic khoa học phiên bản đầu

### Năng lượng

- Ước tính resting energy bằng công thức Mifflin–St Jeor cho người lớn phù hợp, sau đó nhân hệ số hoạt động để tạo TDEE ban đầu.
- Luôn ghi “ước tính”; không bù calories tập luyện một cách máy móc.
- Sau ít nhất 14–21 ngày có đủ log cân nặng và mức tuân thủ, có thể hiệu chỉnh TDEE theo xu hướng thực tế.
- Giới hạn mức điều chỉnh mỗi lần và yêu cầu người dùng xác nhận.

### Protein và macro

- Với người trưởng thành khỏe mạnh có tập luyện, dải protein mặc định có thể bắt đầu quanh 1.4–2.0 g/kg/ngày theo position stand của ISSN; lựa chọn trong dải phụ thuộc mục tiêu và sở thích.
- Fat cần có ngưỡng tối thiểu cấu hình được; carbohydrate nhận phần năng lượng còn lại và có thể được người dùng điều chỉnh.
- Không ép đạt tuyệt đối từng ngày; ưu tiên trung bình và xu hướng nhiều ngày.

### Sinh lịch tập

- Đầu vào: mục tiêu, trình độ, chính xác các ngày rảnh, 30/60/90 phút mỗi buổi, nơi tập, inventory thiết bị, hạn chế vận động và ưu tiên nhóm cơ.
- Không có bằng chứng tốt cho một giới hạn thời lượng buổi tập tuyệt đối áp dụng cho mọi người. App dùng 30/60/90 phút như ba time budget thực dụng và không cung cấp lựa chọn trên 90 phút ở MVP.
- 90 phút phù hợp hơn khi người dùng trung cấp/nâng cao, chỉ tập 2–3 buổi/tuần, cần warm-up cho nhiều movement pattern hoặc nghỉ dài giữa các set nặng. Người mới được khuyến nghị bắt đầu 30–60 phút.
- Bộ sinh lịch tạo 2–4 phương án thay vì tự áp đặt một lịch duy nhất: full-body, upper/lower, push/pull/legs hoặc hybrid tùy số ngày và khoảng cách giữa các ngày.
- Khi weekly volume tương đương, split và full-body có thể đem lại kết quả sức mạnh/phì đại tương tự; do đó ưu tiên lịch người dùng có thể duy trì và phân bố set chất lượng tốt.
- Phân bổ movement patterns: squat/knee dominant, hinge/hip dominant, horizontal push/pull, vertical push/pull, isolation và core/carry khi phù hợp.
- Bài ưu tiên cho mục tiêu hoặc kỹ năng được đặt sớm trong buổi; không áp dụng máy móc quy tắc “compound luôn trước isolation”.
- Máy, tạ tự do và dây kháng lực đều là phương tiện hợp lệ. Bộ thay bài không chấm máy thấp hơn chỉ vì đó là máy; specificity, khả năng tăng tải, sự thoải mái và thiết bị thực có mới quyết định.
- Bắt đầu volume bảo thủ, đặc biệt với người mới; tăng dần từ phản hồi và hiệu suất.
- Không mặc định yêu cầu tập đến failure. Theo dõi RIR/RPE và ưu tiên kỹ thuật, khả năng hồi phục, tính đều đặn.
- Thời lượng ước tính gồm warm-up, thời gian thực hiện set, nghỉ giữa set, đổi máy và buffer; generator phải giảm bài phụ trước khi rút ngắn nghỉ của bài chính.
- Đổi lịch giữa tuần dùng `effective_from`; giữ nguyên completed/in-progress sessions và supersede các scheduled session chưa bắt đầu. Không nén toàn bộ volume bị lỡ vào số ngày ít ỏi còn lại.
- Quy tắc phải có `rule_version`, nguồn tham khảo và test cases để tránh thay đổi âm thầm.

## 7. Nguồn dữ liệu và chính sách nguồn

### Dinh dưỡng

- Nguồn quốc tế chính: USDA FoodData Central qua API. API key chỉ nằm ở server; lưu `fdcId`, loại record và thời điểm đồng bộ.
- Nguồn món Việt: Vietnamese Food Composition Table 2017 của Bộ Y tế Việt Nam, được FAO liệt kê. Cần kiểm tra quyền tái sử dụng/tải dữ liệu trước khi nhập hàng loạt.
- Thực phẩm đóng gói tại Việt Nam: cho phép người dùng tự nhập từ nhãn; về sau đánh giá nguồn barcode phù hợp.
- Dữ liệu cá nhân không tự động trở thành dữ liệu dùng chung. Quy trình duyệt riêng mới có thể promote thành community food.

### Nội dung tập luyện

- Nền tảng: position stand/guideline, systematic review và meta-analysis từ ACSM, PubMed/PMC và tạp chí chuyên ngành.
- Jeremy Ethier/Built With Science là nguồn diễn giải và ý tưởng UX/nội dung, không phải nguồn khoa học cuối cùng. Mỗi claim quan trọng phải lần về nghiên cứu gốc.
- Không sao chép video, hình, giáo án trả phí hoặc nội dung có bản quyền. Chỉ nhúng/liên kết khi điều khoản cho phép hoặc tự sản xuất nội dung.

### Sổ đăng ký bằng chứng

Mỗi quy tắc trong app cần lưu: `claim`, `population`, `recommendation`, `source_url`, `source_type`, `published_at`, `reviewed_at`, `reviewer`, `rule_version`, `limitations`.

## 8. Kiến trúc đề xuất

### Giai đoạn MVP

- Ngôn ngữ chính: TypeScript ở mobile, web, API và các package chia sẻ. SQL dùng cho PostgreSQL; Python chỉ bổ sung sau nếu có tác vụ dữ liệu/AI phù hợp.
- Mobile chính: React Native + Expo cho một codebase iOS/Android; Expo Router cho navigation và deep link.
- Web: Next.js + React + TypeScript cho phiên bản trình duyệt, trang quản trị và lớp HTTP/API.
- Backend: route handlers/server runtime của Next.js gọi `packages/api`; nghiệp vụ không nằm trong component hoặc route để sau này có thể tách deployment mà không viết lại domain.
- Shared packages: contracts/validation/domain types dùng chung cho mobile và web; không chia sẻ mù quáng component UI vì hành vi native và web khác nhau.
- Database: PostgreSQL + Prisma ORM trong `packages/database`; migration có version.
- Authentication: provider/session strategy hỗ trợ cả secure cookie trên web và token lưu bằng secure storage trên mobile; Argon2id nếu tự lưu mật khẩu.
- Queue/cache: chưa cần ở ngày đầu; thêm Redis/queue khi có đồng bộ nền hoặc tải thực sự.
- File: object storage cho ảnh tiến độ; private bucket và signed URL.
- Deploy: managed PostgreSQL + nền tảng chạy Node cho web/API; EAS Build/Submit cho iOS và Android; dev/staging/production tách biệt.
- Observability: structured logs, error tracking, uptime/health check và audit events bảo mật.

### Cấu trúc monorepo

- `apps/mobile`: ứng dụng Expo phát hành lên App Store và Google Play.
- `apps/web`: Next.js web, admin và HTTP/API entrypoints.
- `packages/api`: application services, authorization và module orchestration.
- `packages/database`: Prisma schema, migrations, repositories và seed.
- `packages/shared`: domain types, API contracts, validation và unit conversion dùng chung.
- `packages/config`: cấu hình TypeScript/lint dùng chung.
- `packages/design-tokens`: màu, spacing, typography primitives; mỗi platform tự có UI component phù hợp.

Chi tiết quyết định: `docs/adr/0001-mobile-first-typescript-monorepo.md`.

### Ranh giới module

- `identity`: tài khoản, session, quyền, consent.
- `profile`: hồ sơ, mục tiêu, measurement.
- `nutrition`: food catalog, portion, recipe, diary, nutrient target.
- `training`: exercise catalog, template, program, session, set, progression.
- `insights`: trend, weekly check-in, recommendation explanations.
- `content`: nguồn khoa học, hướng dẫn và phiên bản quy tắc.

Các module nghiệp vụ nằm trong `packages/api/src/modules`; mobile và web chỉ gọi public contract/use case, không import trực tiếp Prisma hoặc repository nội bộ.

## 9. Mô hình dữ liệu lõi

### Identity và hồ sơ

- `users`, `accounts`, `sessions`, `email_verification_tokens`, `password_reset_tokens`
- `user_profiles`, `user_goals`, `body_measurements`, `consents`

### Dinh dưỡng

- `nutrients`, `foods`, `food_nutrients`, `food_portions`
- `recipes`, `recipe_items`
- `diary_days`, `meals`, `food_log_entries`
- `nutrition_targets`, `favorite_foods`

`foods.owner_user_id` để trống với catalog chung và có giá trị với thực phẩm cá nhân. Giá trị dinh dưỡng chuẩn hóa theo 100 g/100 ml khi có thể; khẩu phần chỉ là lớp quy đổi. Mỗi log phải snapshot tên, khẩu phần và nutrient values để lịch sử không đổi khi catalog được sửa.

### Tập luyện

- `muscle_groups`, `equipment`, `exercises`, `exercise_muscles`, `exercise_media`
- `training_locations`, `location_equipment`, `user_equipment`, `exercise_equipment`
- `workout_templates`, `template_exercises`, `template_set_schemes`
- `training_preferences`, `training_programs`, `program_versions`, `program_weeks`, `program_days`, `scheduled_workouts`
- `workout_sessions`, `session_exercises`, `exercise_sets`
- `exercise_substitutions`, `personal_records`, `training_constraints`

Mỗi set lưu ít nhất: loại set, reps, `load_value`, `load_unit` (`kg`/`lb`), `load_kg_normalized`, RIR/RPE, completion status và thứ tự. Giữ cả giá trị người dùng nhập lẫn giá trị chuẩn hóa; không đổi tải của bài cũ sang bài thay thế. Session thực tế là snapshot độc lập với template.

### Bằng chứng và vận hành

- `evidence_sources`, `recommendation_rules`, `rule_source_links`
- `audit_logs`, `outbox_events`, `data_export_jobs`, `deletion_requests`

## 10. Bảo mật và riêng tư

- HTTPS mọi môi trường ngoài local; secure, httpOnly, sameSite cookies.
- Password hash Argon2id, chống credential stuffing bằng rate limit và lockout mềm.
- Email/reset token một lần, thời hạn ngắn và chỉ lưu hash của token.
- MFA/passkey ở giai đoạn sau; bắt buộc MFA cho admin.
- Authorization ở service layer; mọi bản ghi sở hữu người dùng phải lọc bằng `user_id` và có test chống IDOR.
- CSRF protection cho cookie auth; validate input bằng schema; encode output; CSP và security headers.
- Không ghi password, token, dữ liệu sức khỏe chi tiết hoặc request body nhạy cảm vào log.
- Mã hóa at rest qua nhà cung cấp; secrets trong secret manager, không commit `.env`.
- Backup tự động, diễn tập restore; retention và quy trình xóa dữ liệu rõ ràng.
- Audit admin actions; nguyên tắc least privilege cho DB và hạ tầng.
- Dependency scanning, SAST, secret scanning và cập nhật định kỳ.
- Privacy policy, terms, consent, data export/delete; đánh giá quy định áp dụng trước khi phát hành theo thị trường.

## 11. API tối thiểu

- `/auth/*`, `/me`, `/me/profile`, `/me/goals`, `/me/measurements`
- `/foods/search`, `/foods/:id`, `/foods/custom`, `/recipes`
- `/diary/:date`, `/diary/:date/entries`, `/nutrition/targets`
- `/exercises`, `/workout-templates`, `/programs/generate`
- `/training/preferences`, `/equipment`, `/me/equipment`, `/program-options`, `/programs/:id/apply`
- `/workout-sessions`, `/workout-sessions/:id/sets`
- `/insights/weekly`, `/exports`, `/account/deletion`

Quy ước: OpenAPI, pagination cursor, idempotency cho mutation nhạy cảm, UTC trong database và timezone người dùng khi hiển thị.

## 12. Chỉ số thành công

- Activation: hoàn tất onboarding và ghi ít nhất một bữa hoặc một buổi tập trong 24 giờ.
- D7/D30 retention.
- Số ngày có log/tuần và tỷ lệ buổi tập hoàn thành.
- Thời gian trung vị để ghi một bữa và một set.
- Tỷ lệ tìm thấy thực phẩm ở lần tìm đầu; tỷ lệ phải tạo món thủ công.
- Tỷ lệ lỗi đồng bộ và crash-free sessions.
- Không dùng cân nặng giảm/tăng làm KPI sản phẩm chính vì có thể khuyến khích hành vi không lành mạnh.

## 13. Rủi ro chính

- Sai số khẩu phần và dữ liệu thực phẩm: hiển thị nguồn, đơn vị và cảnh báo; ưu tiên barcode/nhãn đã xác minh sau MVP.
- Calories/TDEE tạo cảm giác chính xác giả: dùng khoảng, trend và cơ chế hiệu chỉnh.
- Lịch tập quá tải/chấn thương: onboarding hạn chế, volume bảo thủ, cảnh báo đau, không tự xử lý chấn thương.
- Scope creep: khóa MVP ở tracking + template + generator cơ bản.
- Copyright từ video/chương trình: chỉ dùng claim và nguồn được phép; tự tạo media.
- Dữ liệu sức khỏe nhạy cảm: tối thiểu hóa thu thập, kiểm soát truy cập và xóa/export rõ ràng.

## 14. Các mốc bàn giao

1. Product foundation: PRD, wireframe, threat model, ERD, API contract.
2. Platform foundation: repo, CI, environments, auth, database, observability.
3. Nutrition vertical slice: catalog -> diary -> dashboard hoàn chỉnh.
4. Training vertical slice: exercise -> template -> live session -> history.
5. Planning and insights: onboarding -> targets -> generated plan -> weekly check-in.
6. Hardening: accessibility, security, performance, backup/restore, beta feedback.
7. Release: production, privacy/terms, support, monitoring và rollback plan.

## 15. Tiêu chí “hoàn chỉnh” cho bản 1.0

- Người dùng mới có thể tạo tài khoản, nhận mục tiêu giải thích được và ghi bữa/buổi tập trên điện thoại.
- Lịch sử không thay đổi khi thực phẩm/template nguồn được chỉnh sửa.
- Người dùng chỉ truy cập được dữ liệu của chính mình.
- Mọi công thức và quy tắc gợi ý quan trọng có nguồn và phiên bản.
- Luồng export/delete hoạt động; backup đã restore thử thành công.
- Test unit, integration và E2E cho các luồng tiền tuyến đều đạt.
- Không còn lỗ hổng critical/high đã biết; có logging, alert và rollback.

## 16. Nguồn tham khảo khởi đầu

- USDA FoodData Central API Guide: https://fdc.nal.usda.gov/api-guide/
- FAO listing — Vietnamese Food Composition Table 2017: https://www.fao.org/food-composition/tables-and-databases/detail/%28viet-nam--2017%29-vietnamese-food-composition-table/en
- Mifflin et al. — predictive equation for resting energy expenditure: https://pubmed.ncbi.nlm.nih.gov/2305711/
- ISSN position stand — protein and exercise: https://doi.org/10.1186/s12970-017-0177-8
- ACSM 2026 resistance training position stand: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/
- Systematic review/network meta-analysis of resistance training prescriptions: https://pubmed.ncbi.nlm.nih.gov/37414459/
- Built With Science explanation of plan inputs (secondary source): https://builtwithscience-support.zendesk.com/hc/en-us/articles/43512910979099-How-are-workout-plans-generated-based-on-my-inputs
- Split versus full-body systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/38595233/
- Exercise-order systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/32077380/
- Machines versus free weights systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/37582807/
- Elastic versus conventional resistance systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/30815258/
- Inter-set rest systematic review/Bayesian meta-analysis: https://pubmed.ncbi.nlm.nih.gov/39205815/
