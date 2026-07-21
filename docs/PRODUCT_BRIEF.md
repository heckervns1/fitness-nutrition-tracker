# Product Brief — FitTrack VN

## Trạng thái quyết định

- Tên làm việc: **FitTrack VN**. Tên này dùng trong mã nguồn và tài liệu cho đến khi hoàn tất kiểm tra thương hiệu.
- Thị trường MVP: Việt Nam.
- Nền tảng: ứng dụng iOS/Android bằng React Native + Expo; Next.js cho web, admin và HTTP/API.
- Ngôn ngữ sản phẩm ban đầu: tiếng Việt. Kiến trúc nội dung phải cho phép bổ sung tiếng Anh nhưng MVP chưa cần dịch đầy đủ.
- Đơn vị mặc định: `kg`, `g`, `ml`, `cm`, `kcal`; người dùng có thể chọn `lb` cho tải tập.
- Thời gian: lưu UTC, hiển thị theo timezone IANA của người dùng; mặc định `Asia/Ho_Chi_Minh`.

## Người dùng mục tiêu đầu tiên

Người Việt Nam từ 18 tuổi, mới tập hoặc đã tập ở mức cơ bản, có mục tiêu tăng cơ, giảm mỡ hoặc duy trì sức khỏe nhưng đang ghi dinh dưỡng và buổi tập rời rạc, đồng thời chưa biết nên tập gì trong những ngày và với thiết bị mình thực sự có.

MVP không cá nhân hóa chuyên sâu cho người dưới 18 tuổi, người đang mang thai, người có bệnh nền, tiền sử rối loạn ăn uống, chấn thương hoặc vận động viên thành tích cao. Các trường hợp có rủi ro chỉ nhận chức năng tracking cơ bản và chỉ dẫn tìm chuyên gia phù hợp.

## Vấn đề cần giải quyết

Người dùng hiện phải ghép nhiều công cụ, tự quy đổi khẩu phần và tự chọn lịch tập. Việc này tốn thời gian, khó duy trì và khiến họ không biết dữ liệu hoặc đề xuất nào đáng tin. FitTrack VN gom ba việc hằng ngày vào một nơi:

1. Ghi nhanh lượng ăn và dinh dưỡng.
2. Biết buổi tập phù hợp với lịch rảnh, thời gian và thiết bị.
3. Xem tiến độ bằng xu hướng có giải thích thay vì một con số đơn lẻ.

## Sáu scenario đại diện

1. **Người mới tập tại nhà:** chọn ba ngày rảnh, 30 phút và vài dụng cụ; so sánh các lịch phù hợp rồi bắt đầu buổi tập đầu tiên.
2. **Người đi gym sau giờ làm:** chọn các ngày cụ thể, giới hạn 60 phút; xem buổi hôm nay và ghi nhanh kg/reps/RIR giữa các set.
3. **Người giảm mỡ ăn món Việt:** tìm hoặc tự tạo món từ nhãn, chọn khẩu phần, ghi vào bữa và xem calories/macro còn lại.
4. **Người tăng cơ đã tập cơ bản:** lặp lại template, xem thành tích lần trước và nhận gợi ý progressive overload để tự xác nhận.
5. **Người đổi lịch giữa tuần:** bỏ một ngày tập; app chỉ thay các buổi tương lai, giữ nguyên lịch sử và không nén volume bị lỡ.
6. **Người chỉ muốn duy trì:** ghi cân nặng và check-in tuần; xem trend cùng giải thích, có thể giữ kế hoạch cũ thay vì nhận thay đổi tự động.

## Phạm vi MVP đã khóa

MVP gồm:

- Tài khoản, hồ sơ, consent, mục tiêu và export/xóa dữ liệu.
- Nhật ký dinh dưỡng, thực phẩm chuẩn/cá nhân, khẩu phần, công thức, mục tiêu macro và dashboard 7 ngày.
- Thư viện bài tập/thiết bị, template, live workout, lịch sử và PR/e1RM có ghi rõ là ước tính.
- Sinh 2–4 phương án lịch theo ngày rảnh, 30/60/90 phút, thiết bị, mục tiêu và trình độ; mọi đề xuất có lý do và cần người dùng chọn.
- Cân nặng, số đo, trend và check-in tuần với guardrail an toàn.

Không thuộc MVP:

- Barcode/OCR, nhận diện món ăn bằng AI và meal planner tự động.
- Wearable, Apple Health/Health Connect, social/coach/chat.
- Offline-first đầy đủ, widget và native integration nâng cao.
- Chẩn đoán, điều trị, xử lý chấn thương hoặc tự động quyết định thay người dùng.

## Tiêu chí giá trị đầu tiên

Một người dùng mới phải có thể hoàn tất onboarding và ghi ít nhất một bữa **hoặc** hoàn thành một buổi tập trong 24 giờ đầu. Hai luồng này là vertical slice ưu tiên; tính năng mới không được làm chậm đáng kể thao tác ghi bữa hoặc ghi set.

## KPI và sự kiện tối thiểu

- Activation: `onboarding_completed` và ít nhất một trong `meal_entry_created`, `workout_session_completed` trong 24 giờ.
- Engagement: số ngày có log mỗi tuần, `workout_session_started/completed`, `weekly_checkin_completed`.
- Hiệu quả thao tác: thời gian từ mở luồng đến `meal_entry_created`; thời gian giữa hai `exercise_set_completed`.
- Chất lượng catalog: `food_search_performed`, `food_search_result_selected`, `custom_food_created`.
- Tin cậy: crash-free sessions, API error rate và tỷ lệ người dùng giữ/từ chối đề xuất.

Analytics phải dựa trên consent, không gửi nội dung nhật ký, số đo sức khỏe chi tiết, token hoặc dữ liệu nhạy cảm sang dịch vụ bên ngoài ngoài ý muốn.

## Việc còn phải xác minh trước beta

- Tên thương hiệu và domain.
- Yêu cầu pháp lý, privacy policy, terms và disclaimer áp dụng tại Việt Nam và tại các app store phát hành.
- Quyền tái sử dụng Vietnamese Food Composition Table 2017.
- Review chương trình tập và recommendation copy bởi chuyên gia phù hợp.

