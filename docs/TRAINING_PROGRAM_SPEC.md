# Đặc tả bộ sinh lịch tập

## 1. Quyết định sản phẩm

### Số buổi và ngày tập

UI không hỏi hai câu độc lập “bao nhiêu buổi?” và “những ngày nào?” vì có thể tạo cấu hình mâu thuẫn. Người dùng tick Thứ 2–Chủ nhật và app hiển thị số buổi được suy ra ngay bên dưới.

- MVP cho phép 1–6 ngày/tuần; không sinh lịch 7/7.
- 1 buổi vẫn được hỗ trợ bằng full-body tối giản, đồng thời giải thích đây là phương án duy trì/tối thiểu.
- 5–6 buổi không mặc định dành cho người mới; app ưu tiên phương án ít ngày hơn nếu vẫn đáp ứng mục tiêu.
- Generator xét cả khoảng cách giữa các ngày. Ba ngày Thứ 2/4/6 khác với Thứ 2/3/4 dù cùng là ba buổi.

### Thời lượng buổi

Ba lựa chọn MVP là 30, 60 và 90 phút. Không có lựa chọn 120 phút.

Đây là `time_budget`, không phải “phải tập đủ”. App hiển thị khoảng ước tính, ví dụ 52–61 phút, và khuyến khích kết thúc khi hoàn thành công việc đã lên kế hoạch.

- 30 phút: người bận, người mới, lịch nhiều ngày hoặc buổi phụ; dùng ít bài, compound/time-efficient movements và paired sets hợp lý.
- 60 phút: mặc định cho phần lớn người dùng; đủ warm-up, 4–7 bài tùy nghỉ và số set.
- 90 phút: hợp lý khi chỉ tập 2–3 ngày, full-body có nhiều movement patterns, người trung cấp/nâng cao có nhiều volume, hoặc bài sức mạnh cần nghỉ dài.
- 90 phút không tự động tốt hơn 60 phút. Nếu volume mục tiêu đã đủ, generator không thêm “junk volume”.
- Đau ngực, chóng mặt, khó thở bất thường hoặc đau sắc là lý do dừng buổi và tìm hỗ trợ phù hợp, không phải tín hiệu để app tự điều chỉnh lịch.

Nghiên cứu hiện có tập trung vào volume, load, frequency, exercise order, proximity to failure và rest interval; không thiết lập một ngưỡng thời lượng buổi tập tối ưu chung cho mọi người. Vì vậy giới hạn 90 phút là guardrail UX của sản phẩm, không phải tuyên bố rằng phút 91 gây hại.

## 2. Onboarding tập luyện

### Bước 1 — Mục tiêu và kinh nghiệm

- Mục tiêu chính: tăng cơ, sức mạnh, sức khỏe chung, giảm mỡ nhưng giữ cơ.
- Trình độ: mới, cơ bản, trung cấp, nâng cao; cần mô tả hành vi thay vì chỉ hỏi số năm.
- Nhóm cơ ưu tiên tối đa 2 ở MVP.
- Hạn chế vận động, bài không muốn tập, đau/chấn thương hiện tại; trường hợp y khoa không được generator “chữa”.

### Bước 2 — Chọn ngày

- Weekday checklist; count được tính tự động.
- Cho phép đánh dấu một ngày là `preferred` hoặc `possible` ở bản sau. MVP dùng selected/unselected.
- Preview khoảng nghỉ giữa các buổi và cảnh báo lịch dồn quá mức, nhưng không cấm các ngày liên tiếp nếu các buổi được phân bổ hợp lý.

### Bước 3 — Time budget

- Cards: 30 phút, 60 phút (recommended mặc định), 90 phút.
- Card 90 phút giải thích: phù hợp hơn cho ít ngày tập, nhiều nhóm cơ hoặc nghỉ dài; không cần dùng hết thời gian.

### Bước 4 — Nơi tập

- `HOME`: bodyweight, thảm, ghế, pull-up bar, dây loop/tube, adjustable dumbbell và các món nhỏ.
- `SMALL_GYM`: preset cơ bản gồm bench, dumbbell, barbell/rack nếu có, cable station và một số selectorized machines.
- `FULL_GYM`: preset rộng nhưng vẫn yêu cầu người dùng xác nhận; không giả định mọi phòng lớn có mọi máy.
- `CUSTOM`: bắt đầu từ inventory rỗng hoặc copy preset rồi chỉnh.

Preset chỉ giúp giảm thao tác. Nguồn sự thật là danh sách thiết bị người dùng đã tick.

### Bước 5 — Xác nhận thiết bị bằng ảnh

Thiết bị được nhóm để dễ tìm:

1. Tạ tự do: dumbbell, barbell, EZ bar, kettlebell, plates.
2. Rack/bench: squat rack, Smith machine, flat/adjustable bench.
3. Cable: single/dual cable, lat pulldown, seated cable row.
4. Lower body machines: leg press, leg extension, leg curl, hack squat, calf raise, hip abduction/adduction.
5. Upper body machines: chest press, pec deck/reverse fly, shoulder press, assisted pull-up/dip, row.
6. Home equipment: resistance band, pull-up bar, suspension trainer, mat, stability ball.

Mỗi tile có `name_vi`, tên thường gọi khác, ảnh, alt text và mô tả nhận biết ngắn. Ảnh phải tự sản xuất, mua license hoặc lấy từ nguồn cho phép; không chụp lại ảnh/video của Jeremy Ethier.

### Bước 6 — So sánh và chọn lịch

Hệ thống trả 2–4 phương án khác nhau thực sự, không chỉ đổi tên:

- Tên dễ hiểu: “Ít buổi, buổi dài”, “Cân bằng”, “Buổi ngắn hơn”.
- Split và các ngày cụ thể.
- Mục tiêu chính và ai phù hợp.
- Estimated duration mỗi buổi.
- Số set/tuần theo nhóm cơ ở dạng khoảng.
- Equipment compatibility; danh sách thiết bị sẽ dùng.
- Điểm khác biệt và trade-off.
- Vì sao app đề xuất.

Người dùng xem chi tiết từng buổi, đổi một bài nếu muốn, rồi nhấn Apply.

## 3. Mapping số ngày sang candidate split

Đây là candidate generation, không phải bảng luật tuyệt đối.

| Số ngày | Candidate ưu tiên | Candidate bổ sung |
| --- | --- | --- |
| 1 | Full-body tối giản | Full-body theo ưu tiên |
| 2 | Full-body A/B | Upper/Lower nếu mục tiêu hẹp, nhưng phải giải thích tần suất |
| 3 | Full-body A/B/C | Upper/Lower/Full; PPL chỉ là phương án phụ |
| 4 | Upper/Lower x2 | Full-body biến thể; Torso/Limbs |
| 5 | Upper/Lower/PPL hybrid | Full-body tần suất cao nếu người dùng nâng cao |
| 6 | PPL x2 | Upper/Lower x3 hoặc specialization, chủ yếu cho người có kinh nghiệm |

Split/full-body không được xếp hạng bằng tên gọi. Meta-analysis 2024 cho thấy kết quả sức mạnh và hypertrophy tương tự khi weekly volume được cân bằng. Hệ thống ưu tiên adherence, phân bố volume, chất lượng set, thời gian và ngày người dùng thực sự rảnh.

## 4. Pipeline sinh lịch

1. Validate tuổi/phạm vi sử dụng, ngày tập, time budget và constraints.
2. Load inventory thiết bị đã xác nhận.
3. Tạo candidate splits phù hợp số ngày và khoảng cách ngày.
4. Tính weekly target ranges theo goal, experience và recovery inputs.
5. Phân bổ muscle/movement slots vào từng ngày.
6. Chọn exercise candidates đáp ứng hard constraints.
7. Chọn bài bằng scoring; đặt bài ưu tiên sớm trong session.
8. Gán set, rep range, RIR target và rest range.
9. Ước tính thời lượng; cắt bài ưu tiên thấp hoặc chuyển volume sang ngày khác nếu vượt budget.
10. Chạy validators: movement balance, muscle coverage, recovery spacing, equipment, time và duplicate strain.
11. Tạo 2–4 options, explanations và `generator_version`.
12. Người dùng chọn; hệ thống tạo immutable `program_version` và scheduled instances.

Generator phải deterministic với cùng input + ruleset để test và giải thích được. Randomness, nếu dùng để tạo variety, phải có seed được lưu.

## 5. Quy tắc chọn bài

### Hard filters

Một bài bị loại nếu:

- Cần thiết bị người dùng không có.
- Vi phạm limitation/avoid list đã khai báo.
- Không phù hợp nơi tập hoặc không có không gian cần thiết.
- Vượt skill ceiling do program rule quy định.
- Media/hướng dẫn chưa được duyệt cho catalog production.

### Exercise metadata

Mỗi bài cần có:

- primary/secondary muscles và fractional set contribution có review.
- movement pattern, plane, joint actions, compound/isolation.
- equipment required và optional.
- stability demand, skill level, setup time, changeover time.
- loadability/progression method.
- fatigue cost tương đối: local và systemic.
- unilateral/bilateral; range-of-motion variants.
- contraindication tags chỉ như content safety, không thay thế đánh giá y khoa.

### Scoring gợi ý

Sau hard filters, chấm điểm theo:

`score = goal_specificity + primary_muscle_fit + movement_fit + session_role_fit + progression_fit + preference + time_efficiency - setup_cost - fatigue_conflict - recent_dislike`

Không dùng EMG đơn lẻ để xếp hạng “bài tốt nhất”. Không mặc định free weight tốt hơn machine. Meta-analysis cho thấy khác biệt hypertrophy không rõ ràng; tăng sức mạnh mang tính specificity, tức là người tập thường tiến bộ tốt hơn ở phương thức họ thực hành.

### Thứ tự bài

- Bài quan trọng nhất cho mục tiêu/sức mạnh/kỹ năng được đặt sớm.
- Compound thường là ứng viên đầu buổi vì time efficiency và kỹ thuật, nhưng không phải luật tuyệt đối.
- Isolation cho nhóm cơ ưu tiên có thể đặt sớm nếu đó là mục tiêu chính và fatigue không làm hỏng bài quan trọng sau đó.
- Meta-analysis về exercise order cho thấy tăng sức mạnh lớn hơn ở bài được thực hiện đầu buổi, còn hypertrophy không khác biệt rõ theo thứ tự.

## 6. Thay bài tương đương

### Thời điểm kích hoạt

- Trong onboarding khi thiếu thiết bị.
- Người dùng bỏ tick thiết bị sau khi đã có lịch.
- Người dùng nhấn “Đổi bài”.
- Thiết bị đang bận chỉ là temporary swap cho session hiện tại.

### Luật thay

1. Giữ primary muscle và session role.
2. Ưu tiên cùng movement pattern và joint action.
3. Giữ compound/isolation trừ khi không còn candidate phù hợp.
4. Giữ rep intent và fatigue budget; set/rep có thể được rule điều chỉnh.
5. Kiểm tra thiết bị, setup time, skill và preference.
6. Hiển thị lý do thay và 3 lựa chọn tốt nhất nếu có.

Ví dụ:

- Barbell bench press -> dumbbell bench press -> machine chest press -> banded/bodyweight push-up variant.
- Lat pulldown -> assisted pull-up -> band pulldown; không tự coi dumbbell row là tương đương hoàn toàn vì movement direction khác.
- Barbell back squat -> hack squat/leg press/goblet squat tùy vai trò, skill và equipment; không hứa tải tương đương.

Mỗi exercise có lịch sử và PR riêng. Khi thay bài, app mang theo mục tiêu rep/RIR hợp lý nhưng không copy kg/lb cũ sang bài mới.

## 7. Ước tính thời lượng

Ước tính theo session, không dùng hằng số “mỗi bài 10 phút”:

`duration = general_warmup + sum(exercise_setup + warmup_sets + work_set_execution + inter_set_rest) + transitions + buffer`

Giá trị đầu tiên để test:

- General warm-up: 3–8 phút tùy session.
- Work set execution: 30–60 giây, cấu hình theo rep range.
- Rest: rule theo goal/exercise; không rút dưới ngưỡng chỉ để fit UI.
- Transition/setup: equipment-specific.
- Buffer: 10–15% cho phòng đông và ghi log.

Nếu quá time budget, lần lượt:

1. Bỏ bài phụ ưu tiên thấp.
2. Giảm set phụ trong range cho phép.
3. Dùng paired sets cho hai nhóm cơ không cạnh tranh nếu phù hợp.
4. Chọn bài setup nhanh hơn nhưng tương đương.
5. Chuyển volume sang một ngày khác.

Không cắt warm-up cần thiết hoặc ép nghỉ quá ngắn ở compound nặng.

## 8. Áp dụng và đổi lịch giữa tuần

### Trạng thái scheduled workout

`SCHEDULED -> IN_PROGRESS -> COMPLETED`

Nhánh khác: `SCHEDULED -> SKIPPED` hoặc `SCHEDULED -> SUPERSEDED`.

### Apply lần đầu

- Tạo `training_program` và `program_version` bất biến.
- Materialize `scheduled_workouts` cho horizon 4–8 tuần.
- Lưu timezone và local date; không suy ngày tập chỉ bằng UTC timestamp.

### Đổi lịch

- Người dùng chọn option mới và `effective_from` mặc định là hôm nay nếu chưa bắt đầu buổi hôm nay, nếu không là ngày mai.
- Giữ nguyên mọi `COMPLETED` và `IN_PROGRESS`.
- Đánh dấu scheduled future của version cũ là `SUPERSEDED`, không hard delete.
- Tạo version mới cho các ngày được chọn còn lại và những tuần sau.
- Không cố “trả nợ” toàn bộ volume của các ngày đã qua.
- Nếu không còn đủ slot trong tuần, app thông báo phần còn lại bắt đầu tuần sau thay vì nhồi một buổi quá dài.

### Missed workout

MVP đưa ba lựa chọn rõ ràng:

1. Bỏ qua và tiếp tục lịch.
2. Dời sang ngày trống kế tiếp nếu không tạo conflict.
3. Regenerate phần còn lại của tuần.

Không tự động dồn lịch mà không hỏi.

## 9. Đơn vị tải kg/lb

- User có `preferred_weight_unit`, nhưng từng set có thể override.
- Input chấp nhận decimal hợp lệ và hiển thị increment phù hợp dụng cụ.
- Lưu `load_value`, `load_unit` và `load_kg_normalized` dưới dạng decimal; không dùng floating point nhị phân cho so sánh PR.
- Conversion chuẩn: `1 lb = 0.45359237 kg`.
- UI luôn hiển thị đơn vị cạnh input, không suy ngầm.
- History có thể hiển thị theo unit hiện tại nhưng cho xem original entry.
- PR so sánh trên normalized value với tolerance rõ ràng; không tạo PR giả do làm tròn.
- Cần thêm `load_type`: external weight, bodyweight, assisted, band level, machine level, duration hoặc distance; không ép mọi bài vào kg/lb.

## 10. Mô hình dữ liệu bổ sung

### Preferences và inventory

- `training_preferences(user_id, goal, experience, session_minutes, preferred_weight_unit, timezone, version)`
- `training_weekdays(preference_id, iso_weekday)`
- `training_locations(id, owner_user_id, type, name)`
- `equipment(id, category, name_vi, name_en, image_asset_id)`
- `location_equipment(location_id, equipment_id, availability, notes)`
- `exercise_equipment(exercise_id, equipment_id, requirement_type)`

### Program versioning

- `training_programs(id, user_id, status)`
- `program_versions(id, program_id, generator_version, effective_from, inputs_snapshot, explanation_snapshot)`
- `program_days(id, program_version_id, iso_weekday, sequence, estimated_minutes)`
- `scheduled_workouts(id, user_id, program_day_id, local_date, status, superseded_by_id)`

### Exercise và substitution

- `exercises`, `exercise_muscles`, `exercise_patterns`, `exercise_equipment`
- `exercise_media(asset_id, license, attribution, source_url, reviewed_at)`
- `exercise_substitution_rules`, `exercise_avoidances`, `user_exercise_preferences`

## 11. API/commands

- `PUT /training/preferences`
- `PUT /training/availability`
- `GET /equipment?locationPreset=HOME`
- `PUT /me/training-locations/:id/equipment`
- `POST /program-options/generate`
- `GET /program-options/:id`
- `POST /program-options/:id/apply`
- `POST /programs/:id/change`
- `POST /scheduled-workouts/:id/move`
- `POST /scheduled-workouts/:id/skip`
- `GET /exercises/:id/substitutions?scheduledWorkoutId=...`
- `POST /session-exercises/:id/substitute`

Apply/change/move/skip cần idempotency key và transaction để tránh tạo lịch trùng khi người dùng chạm hai lần.

## 12. Acceptance criteria quan trọng

- Chọn Thứ 2/4/6 luôn hiển thị 3 buổi và generator không tạo buổi ngoài các ngày đó.
- Mỗi option fit time budget sau khi cộng buffer hoặc được gắn nhãn vượt thời lượng, không âm thầm sai.
- Bỏ tick lat pulldown làm mọi bài yêu cầu độc quyền thiết bị đó được thay hoặc option bị đánh dấu invalid.
- Chuyển từ kg sang lb không làm thay đổi normalized load hoặc tạo PR mới.
- Đổi lịch sau khi hoàn thành buổi Thứ 2 không làm thay đổi nội dung/history buổi Thứ 2.
- Buổi `IN_PROGRESS` không bị supersede.
- Hai request Apply trùng idempotency key chỉ tạo một program version.
- Substitution không copy tải cũ sang exercise mới.
- Program option giải thích split, time, equipment và trade-off bằng ngôn ngữ người dùng hiểu được.

## 13. Cơ sở bằng chứng và cách dùng Jeremy Ethier

Nguồn chính dùng để xây rule:

- ACSM 2026 resistance training position stand: https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/
- Split versus full-body systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/38595233/
- Exercise-order systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/32077380/
- Machines versus free weights systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/37582807/
- Elastic versus conventional resistance systematic review/meta-analysis: https://pubmed.ncbi.nlm.nih.gov/30815258/
- Inter-set rest systematic review/Bayesian meta-analysis: https://pubmed.ncbi.nlm.nih.gov/39205815/
- Resistance-training prescription network meta-analysis: https://pubmed.ncbi.nlm.nih.gov/37414459/

Nguồn Jeremy Ethier/Built With Science dùng như secondary source và UX inspiration:

- Plan personalization inputs: https://builtwithscience-support.zendesk.com/hc/en-us/articles/43512910979099-How-are-workout-plans-generated-based-on-my-inputs
- Full-body 3-day example and exercise-selection reasoning: https://builtwithscience.com/workouts/full-body-workout-routine/
- Comparison of workout splits and time efficiency: https://builtwithscience.com/fitness-tips/best-workout-split-2025/
- Upper/lower split discussion: https://builtwithscience.com/workouts/best-workout-split/
- Compound exercise time-efficiency discussion: https://builtwithscience.com/fitness-tips/compound-exercises-for-upper-body/

Không nhập nguyên giáo án, ảnh, transcript hoặc nội dung trả phí của Built With Science. Với mỗi claim sản phẩm, evidence register phải ưu tiên guideline/review/nghiên cứu gốc; nội dung creator chỉ hỗ trợ cách giải thích và tìm hướng nghiên cứu.
