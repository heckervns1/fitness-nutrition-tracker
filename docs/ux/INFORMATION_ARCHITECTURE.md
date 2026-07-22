# Information Architecture — Mobile MVP

## Nguyên tắc điều hướng

Mobile là sản phẩm chính. Điều hướng cấp cao giữ tối đa bốn tab để thao tác bằng một tay; Settings đi từ avatar/menu trên màn hình Hôm nay thay vì chiếm một tab thường trực.

```text
Onboarding
├── Mục tiêu
├── Ngày có thể tập
├── Thời lượng và nơi tập
└── So sánh phương án lịch

Authenticated app
├── Hôm nay
│   ├── Tóm tắt dinh dưỡng
│   ├── Buổi tập hôm nay
│   ├── Quick add meal
│   └── Bắt đầu workout
├── Dinh dưỡng
│   ├── Diary theo ngày/bữa
│   ├── Add food
│   ├── Search/recent/favorites
│   └── Recipe/custom food
├── Tập luyện
│   ├── Lịch tuần
│   ├── Live workout
│   ├── Templates
│   └── History/PR
├── Tiến độ
│   ├── Cân nặng và số đo
│   ├── Trend 7 ngày
│   └── Weekly check-in
└── Settings
    ├── Profile và goals
    ├── Equipment và units
    ├── Privacy/export/delete
    └── Support
```

## Route map prototype

| Route | Vai trò | Trạng thái lát cắt đầu tiên |
| --- | --- | --- |
| `/` | Onboarding bốn bước | Tương tác được |
| `/today` | Điểm vào hằng ngày | Tương tác được |
| `/nutrition` | Diary và add food | App-shell placeholder |
| `/training` | Lịch và live workout | App-shell placeholder |
| `/progress` | Trend và check-in | App-shell placeholder |

## Luồng onboarding

1. Chọn đúng một mục tiêu: giảm mỡ, tăng cơ hoặc duy trì.
2. Chọn 1–6 ngày có thể tập; số buổi được suy ra, không hỏi lại.
3. Chọn time budget 30/60/90 phút và nơi tập.
4. Xem hai phương án lịch có giải thích; người dùng tự chọn rồi áp dụng.
5. Mở Hôm nay với tóm tắt lựa chọn vừa hoàn thành.

## Quy tắc trạng thái

- Nút tiếp tục bị vô hiệu khi bước hiện tại chưa hợp lệ.
- Không cho chọn 7/7 ngày trong MVP.
- Không tự áp dụng lịch; phải có lựa chọn rõ ràng của người dùng.
- Back giữ nguyên dữ liệu đã nhập trong phiên.
- Dữ liệu prototype chỉ nằm trong memory; persistence được thêm sau khi có identity/profile service.

## Acceptance criteria lát cắt

- Người dùng hoàn thành onboarding mà không nhập hai dữ liệu mâu thuẫn về số buổi.
- Chọn ngày thứ bảy khi đã có sáu ngày không làm thay đổi dữ liệu và có phản hồi dễ hiểu.
- Mỗi phương án lịch hiển thị split, số buổi, thời lượng, equipment fit và lý do.
- Sau khi áp dụng, màn hình Hôm nay phản ánh mục tiêu, ngày, thời lượng, nơi tập và phương án đã chọn.
- Bốn tab chính vẫn truy cập được trên viewport điện thoại.

