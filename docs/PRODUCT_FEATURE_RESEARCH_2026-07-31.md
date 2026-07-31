# Nghiên cứu khoảng trống tính năng FitTrack VN — 2026-07-31

## Kết luận

FitTrack VN đã có lợi thế khác biệt hợp lý cho MVP: dinh dưỡng, lịch tập theo thiết bị, live workout và xu hướng cân nặng nằm trong cùng một hành trình. Khoảng trống lớn nhất không phải “thêm AI”, mà là làm vòng lặp sử dụng hằng tuần đủ sâu và đủ nhanh.

Thứ tự đầu tư đề xuất:

1. Check-in hồi phục tuần và cảnh báo an toàn bảo thủ.
2. Log tập sâu hơn: warm-up/work set, RIR/RPE, notes và plate calculator.
3. Log đồ ăn nhanh hơn: recent/favorite, copy bữa/ngày và recipe nhiều khẩu phần.
4. Custom routine/empty workout để người dùng có kinh nghiệm không bị ép dùng lịch sinh sẵn.
5. HealthKit/Health Connect sau khi có privacy model và native build ổn định.

## Phạm vi và cách chấm

- Nguồn được truy cập ngày 2026-07-31. Tài liệu chính thức của sản phẩm dùng để xác nhận **tính năng có tồn tại**, không dùng làm bằng chứng rằng tính năng đó cải thiện sức khỏe.
- Điểm ưu tiên là heuristic nội bộ 0–100, không phải kết quả thử nghiệm người dùng: `30% giá trị người dùng + 25% phù hợp chiến lược + 20% độ phủ tín hiệu đối thủ + 15% khả thi + 10% rủi ro thấp`. Mỗi thành phần chấm 1–5 rồi nhân 20.
- Trạng thái FitTrack được kiểm tra từ code và tài liệu local tại thời điểm nghiên cứu; chưa phải usability test hay analytics production.

## 10 nguồn chính thức

1. [MyFitnessPal — Features](https://www.myfitnesspal.com/?macro-selector=true): barcode, Meal Scan, Voice Log, macro/micro, nước, cân nặng, vận động, fasting và cơ sở dữ liệu thực phẩm lớn.
2. [Cronometer Gold](https://cronometer.com/gold/): mục tiêu macro/micro, custom food/meal/recipe, barcode, reports/charts và dữ liệu dinh dưỡng đã kiểm tra.
3. [MacroFactor — How it works](https://macrofactor.com/macrofactor/): ước tính expenditure thích nghi, điều chỉnh macro theo tuần và nhập bằng giọng nói.
4. [Hevy — Features](https://www.hevyapp.com/features/): previous values, rest timer, RPE, set types, warm-up/plate calculator, PR, weekly muscle sets, charts và social/coach.
5. [Fitbod — Algorithm](https://fitbod.me/blog/fitbod-algorithm/): cá nhân hóa theo mục tiêu, kinh nghiệm, thiết bị, lịch sử và recovery; thay bài và dynamic 1RM.
6. [JEFIT — Workout logging](https://www.jefit.com/use-case/workout-logging-app): previous values, timers, notes, supersets/drop sets, history, export và heat map.
7. [Strong — Apple Watch guide](https://help.strongapp.io/article/222-strong-for-apple-watch): log reps/load, warm-up sets, timer và handoff giữa điện thoại với đồng hồ.
8. [Nike Training Club](https://www.nike.com/help/a/ntc-info): video hướng dẫn theo thời gian thực, whiteboard workout, chương trình nhiều tuần và nội dung wellness.
9. [Apple HealthKit](https://developer.apple.com/documentation/healthkit): kho dữ liệu sức khỏe/tập luyện tập trung với quyền truy cập do người dùng kiểm soát.
10. [Android Health Connect](https://support.google.com/android/answer/13770320?hl=en): chia sẻ dữ liệu sức khỏe giữa các app theo quyền người dùng, gồm ví dụ dùng bước chân trong ngữ cảnh calorie.

## Ma trận tính năng

| Năng lực | Tín hiệu đối thủ/OS | FitTrack hiện tại | Kết luận |
|---|---|---|---|
| Nutrition diary + macro | MyFitnessPal, Cronometer, MacroFactor | Có calories/P/C/F, barcode, custom meal | Giữ; tăng tốc thao tác và mở rộng chất lượng catalog |
| Recipe, recent, favorite, copy | MyFitnessPal, Cronometer | Chưa đủ | P1 vì giảm ma sát hằng ngày |
| Adaptive weekly targets | MacroFactor | Có adaptive calorie với guardrail | Có lợi thế; cần thêm xác nhận người dùng và giải thích tốt hơn |
| Recovery/check-in | Fitbod, MacroFactor | Vừa bổ sung check-in tuần bảo thủ | P1; cần đo completion và retention |
| Deep strength logging | Hevy, JEFIT, Strong | Có kg/reps/timer/PR; thiếu RIR/RPE, notes, set type, plate calculator | P1 |
| Custom routine/empty workout | Hevy, JEFIT | Sinh lịch và thay bài tốt; thiếu luồng tự thiết kế hoàn chỉnh | P1/P2 |
| Guided programs/video | Nike Training Club | Media còn thiếu review/curation | P2; chi phí nội dung và quyền sử dụng cao |
| Health/wearable sync | Apple HealthKit, Health Connect, Strong | Chưa có | P2 sau native/privacy hardening |
| Photo/voice meal entry | MyFitnessPal, MacroFactor | Chưa có | P2/P3; luôn cần người dùng xác nhận kết quả |
| Social/coach | Hevy, JEFIT | Chưa có | P3; chưa chứng minh phù hợp người dùng đầu tiên |

## Xếp hạng cơ hội

| Cơ hội | Giá trị | Phù hợp | Độ phủ nguồn | Khả thi | Rủi ro thấp | Điểm |
|---|---:|---:|---:|---:|---:|---:|
| Check-in hồi phục tuần | 5 | 5 | 5 | 4 | 4 | 95 |
| Log tập sâu hơn | 5 | 5 | 5 | 4 | 4 | 95 |
| Recent/favorite/copy/recipe | 5 | 5 | 5 | 3 | 4 | 92 |
| Custom routine/empty workout | 4 | 4 | 4 | 4 | 5 | 82 |
| HealthKit/Health Connect | 4 | 4 | 4 | 2 | 3 | 72 |
| Photo/voice meal entry | 4 | 3 | 3 | 2 | 2 | 61 |
| Guided program/video | 3 | 3 | 3 | 2 | 3 | 57 |
| Social/coach | 3 | 2 | 3 | 2 | 2 | 50 |

Hai cơ hội đầu cùng điểm. Check-in được làm trước vì đã nằm trong scope MVP, tái sử dụng cloud snapshot hiện có và tạo đầu vào an toàn cho quyết định giảm tải. Log tập sâu hơn là lát cắt tiếp theo.

## Đã phát triển trong lượt này

- Check-in tuần gồm sleep quality, fatigue, soreness, đau bất thường, mức bám dinh dưỡng và ghi chú.
- Mỗi tuần chỉ giữ một snapshot mới nhất; tối đa 104 tuần trong contract local/cloud.
- Kết quả gồm `ready`, `manage_fatigue`, `safety_hold`; không chẩn đoán và không tự sửa lịch sử hay lịch đang tập.
- Có unit test cho đau bất thường, hồi phục kém, trạng thái sẵn sàng và mốc tuần thứ hai.
- Có lệnh gán đúng một admin theo email đã xác minh; mọi admin khác bị hạ về user trong cùng transaction.
- Khi đề xuất bài tập mới được lưu, hệ thống gửi thông báo tới admin đã xác minh nếu email provider đã cấu hình; lỗi gửi mail không làm mất đề xuất.
- Web mobile tự đồng bộ `localhost`/`127.0.0.1` cho API loopback để cookie SameSite không mất sau khi reload trong môi trường local.

## Đo lường trước khi làm thêm

- `weekly_checkin_completed / weekly_active_users`.
- Retention tuần kế tiếp theo nhóm hoàn tất/không hoàn tất check-in; chỉ mô tả liên hệ, không suy diễn nhân quả.
- Thời gian log một set, tỷ lệ dùng previous values và tỷ lệ bỏ dở buổi tập.
- Thời gian log một bữa, số thao tác/bữa và tỷ lệ dùng recent/copy/recipe sau khi triển khai.

## Giới hạn

- Chưa có phỏng vấn, usability test hoặc dữ liệu production nên điểm ưu tiên chỉ để quyết định sprint, không chứng minh nhu cầu.
- Feature page của đối thủ có thiên lệch marketing và có thể khác theo gói/nền tảng/quốc gia.
- Health integration, AI camera/voice và form analysis cần threat model, consent, retention, validation trên thiết bị thật và review chuyên gia trước khi beta.
