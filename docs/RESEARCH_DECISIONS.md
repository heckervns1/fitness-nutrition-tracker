# Sổ quyết định bằng chứng — bản prototype v2

Ngày rà soát: 2026-07-22. Phạm vi: người trưởng thành khỏe mạnh; đây là quy tắc sản phẩm bảo thủ, không phải đơn thuốc hay chương trình điều trị.

## Năng lượng và tốc độ đổi cân

- Dùng Mifflin–St Jeor để ước tính resting energy từ cân nặng, chiều cao, tuổi và giới tính sinh học. Công thức gốc được xây từ 498 người khỏe mạnh 19–78 tuổi: https://pubmed.ncbi.nlm.nih.gov/2305711/
- Từ prototype v3, phép tính tách thành hai công đoạn để không dùng một nhãn hoạt động mơ hồ cho cả ngày. Công đoạn 1 hiển thị RMR và calories nền sinh hoạt `RMR × 1,2`, chưa cộng thể thao. Công đoạn 2 cộng riêng từng hoạt động theo `giờ/tuần × kcal ròng/giờ ÷ 7`. Người dùng có thể sửa calories/giờ hoặc nhập hoạt động tùy ý.
- Preset kcal/giờ được khởi tạo từ `(MET − 1) × cân nặng`, tức phần tiêu hao cao hơn nghỉ để tránh cộng trùng RMR. Giá trị MET lấy từ 2024 Adult Compendium; đây là ước tính nhóm và luôn có thể được người dùng sửa: https://pacompendium.com/adult-compendium/
- Giảm mỡ dùng ba mức thâm hụt khoảng 250/400/500 kcal/ngày. Không cho preset vượt 500 kcal vì meta-analysis cho thấy thiếu hụt năng lượng làm giảm tăng khối nạc và khuyến nghị người muốn giữ khối nạc tránh mức trên 500 kcal/ngày: https://pubmed.ncbi.nlm.nih.gov/34623696/
- Tăng cơ dùng thặng dư khoảng 5/10/15% maintenance. Mức nhanh được cảnh báo dễ tăng thêm mỡ. Review cho người tập tự nhiên đề xuất khoảng 10–20% và tốc độ 0,25–0,5% cân nặng/tuần cho novice/intermediate, bảo thủ hơn ở người nâng cao: https://pubmed.ncbi.nlm.nih.gov/31247944/
- Calories luôn là khoảng ước tính và chỉ hiệu chỉnh sau 2–3 tuần bằng xu hướng trung bình tuần. CDC nhấn mạnh giảm từ từ dễ duy trì hơn giảm nhanh: https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html

## Macro và lưu ý y khoa

- Protein mặc định 1,6 g/kg khi duy trì, 1,8 g/kg khi tăng cơ và 2,0 g/kg khi giảm mỡ. Meta-analysis ghi nhận breakpoint quanh 1,62 g/kg/ngày, còn position stand ISSN cho dải đủ với đa số người tập là 1,4–2,0 g/kg/ngày; review off-season dùng dải thực hành 1,6–2,2 g/kg/ngày: https://pubmed.ncbi.nlm.nih.gov/28698222/ và https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8 và https://pubmed.ncbi.nlm.nih.gov/31247944/
- Fat khởi tạo khoảng 25% calories, carbohydrate nhận phần còn lại. AMDR cho người lớn là fat 20–35%, carbohydrate 45–65%, protein 10–35%; mục tiêu trong app cần được xem lại nếu nhu cầu lâm sàng hoặc sở thích làm phân bố nằm ngoài range: https://www.ncbi.nlm.nih.gov/books/NBK208874/
- Không tự sinh mục tiêu cho người dưới 18 tuổi, đang mang thai/cho con bú, có chế độ ăn điều trị, bệnh thận, tiểu đường/bệnh nền hoặc tiền sử rối loạn ăn uống. NIDDK nói không nên cố giảm cân khi mang thai và bệnh thận cần trao đổi với dietitian: https://www.niddk.nih.gov/health-information/weight-management/healthy-eating-physical-activity-for-life/health-tips-for-pregnant-women và https://www.niddk.nih.gov/health-information/kidney-disease/polycystic-kidney-disease/eating-diet-nutrition

## Cân nặng và trend

- Không dùng “cân gần nhất” làm tín hiệu tiến độ. Một nghiên cứu dữ liệu cân chuẩn hóa dài hạn quan sát SD biến thiên ngày kế ngày khoảng 0,53%; app vì thế hiển thị từng lần cân nhưng chỉ so sánh trung bình tuần: https://pubmed.ncbi.nlm.nih.gov/37955103/
- Range biểu đồ luôn bị chặn trong khoảng từ ngày hoàn tất onboarding đến hiện tại; lựa chọn 7/30/90 ngày chỉ mở khi tài khoản đã có đủ số ngày đó.

### Hiệu chỉnh calories theo tuần — 2026-07-31

- App tính trung bình từng ngày trước, rồi mới lấy trung bình các ngày trong tuần. Cách này tránh để một ngày cân nhiều lần có trọng số lớn hơn ngày khác.
- Chỉ so sánh hai tuần thứ Hai–Chủ nhật đã kết thúc và liền nhau; mỗi tuần cần ít nhất 4 ngày cân. Tuần mới nhất còn cần ít nhất 5 ngày ghi dinh dưỡng và calories trung bình nằm trong ±15% mục tiêu hiện hành. Đây là guardrail sản phẩm để tránh đổi mục tiêu khi dữ liệu/adherence không đủ, không phải ngưỡng chẩn đoán.
- Dải vận hành tăng cơ theo tốc độ chậm/vừa/nhanh lần lượt là 0,10–0,25%, 0,25–0,40% và 0,40–0,50% cân nặng/tuần. Review off-season đề xuất khoảng 0,25–0,5%/tuần cho novice/intermediate và thận trọng hơn ở người nâng cao; bằng chứng chưa xác định một mức surplus tối ưu duy nhất: https://pubmed.ncbi.nlm.nih.gov/31247944/ và https://pubmed.ncbi.nlm.nih.gov/31482093/
- Dải giảm mỡ chậm/vừa/nhanh lần lượt là −0,25 đến −0,50%, −0,50 đến −0,75% và −0,75 đến −1,00%/tuần. CDC dùng mốc thực hành giảm từ từ khoảng 1–2 lb/tuần và nhấn mạnh thuốc, bệnh lý, hormone, stress cùng nhiều yếu tố khác có thể ảnh hưởng cân nặng: https://www.cdc.gov/healthy-weight-growth/losing-weight/index.html
- Nếu lệch dải, app đổi 100 kcal/ngày; lệch xa biên từ 0,35 điểm phần trăm thì đổi 150 kcal. Chỉ đổi một lần mỗi tuần, tổng hiệu chỉnh bị chặn ±300 kcal. Giảm mỡ không vượt thâm hụt 500 kcal/ngày; tăng cơ không vượt 20% hoặc 500 kcal/ngày. Meta-analysis cho thấy thâm hụt khoảng 500 kcal/ngày có thể ngăn tăng khối nạc trong resistance training: https://pubmed.ncbi.nlm.nih.gov/34623696/
- Nếu trung bình đổi trên 3%/tuần, app giữ nguyên calories và yêu cầu kiểm tra dữ liệu/tình trạng sức khỏe. Ngưỡng 3% là safety heuristic bảo thủ, không phải tiêu chuẩn y khoa.
- NIDDK Body Weight Planner và mô hình theo dõi cân nặng cho thấy dự báo nên cá nhân hóa và dùng chuỗi đo lặp lại; tuy nhiên thuật toán đơn giản của app không được tuyên bố có độ chính xác tương đương mô hình nghiên cứu của NIDDK: https://www.niddk.nih.gov/bwp và https://www.niddk.nih.gov/news/archive/2015/model-counts-calories-tracking-body-weight

## Khôi phục tài khoản — 2026-07-31

- Luồng quên mật khẩu luôn trả cùng một thông báo cho email có và không có tài khoản, giới hạn tần suất theo IP/tài khoản và không tự đăng nhập sau khi đổi mật khẩu. Token được tạo ngẫu nhiên, database chỉ giữ SHA-256, dùng một lần và hết hạn sau 30 phút. Đây là các guardrail theo OWASP Forgot Password Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html
- Đổi mật khẩu thành công thu hồi toàn bộ session đang hoạt động và vô hiệu các token reset còn lại. Mật khẩu đăng ký/reset mới cần ít nhất 15 ký tự theo NIST SP 800-63B hiện hành; đăng nhập vẫn chấp nhận mật khẩu cũ để không khóa người dùng legacy: https://pages.nist.gov/800-63-4/sp800-63b.html
- Local development chỉ trả reset URL khi bật rõ `AUTH_DEV_EXPOSE_TOKENS=true`. Production bắt buộc cấu hình public HTTPS origin và email provider; không được bật cờ lộ token.
- Đăng ký không tạo session trước khi email được xác minh. Verify token ngẫu nhiên chỉ lưu hash, hết hạn sau 24 giờ, token mới vô hiệu token cũ và replay bị từ chối; gửi lại dùng phản hồi chung cho email chưa xác minh, đã xác minh hoặc không tồn tại. OWASP khuyến nghị response xác thực chung để giảm account enumeration và yêu cầu re-authentication sau sự kiện rủi ro: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- Migration không tự đánh dấu tài khoản cũ là đã xác minh. Tài khoản có `email_verified_at = null` phải đi qua cùng luồng gửi lại; không biến việc từng đăng nhập bằng mật khẩu thành bằng chứng sở hữu hộp thư.

## Resistance training

### Thay bài theo thiết bị và mục tiêu

- Hard filter chạy trước scoring: bài thay phải có cùng nhóm cơ chính, cùng session role/movement direction và tất cả thiết bị bắt buộc phải nằm trong checklist của người dùng. Vì vậy kéo dọc không tự đổi sang row chỉ vì đều tập lưng.
- Bài thay giữ số work set của slot cũ nhưng dùng rep range và thời gian nghỉ của chính biến thể mới. Tải, set đã log và PR không được sao chép sang tên bài mới.
- Có năm cách sắp xếp: phù hợp tổng thể, hypertrophy, dễ thực hiện, ít mệt toàn thân và setup nhanh. Điểm hypertrophy là heuristic sản phẩm từ độ ổn định, khả năng tăng tải và đặc điểm làm việc ở biên độ hữu ích; không phải kết luận một bài là tốt nhất và không dùng EMG đơn lẻ.
- Machine và free weight đều có thể đứng đầu vì meta-analysis không phát hiện khác biệt hypertrophy rõ giữa hai phương thức; sức mạnh mang tính đặc hiệu với phương thức đã luyện. Sự đa dạng được áp dụng có hệ thống theo giải phẫu/cơ sinh học, không xoay bài ngẫu nhiên liên tục.
- Đổi trong preview được lưu cục bộ theo signature của phiên bản lịch (profile, split, ngày, thời lượng và chiến lược volume), tồn tại qua reload nhưng không rò sang lịch khác; người dùng có nút khôi phục bài generator. Đổi trong session live chỉ được phép trước set đầu tiên của bài đó; sau khi đã log set, slot bị khóa để bảo toàn lịch sử tải và PR.

### Ưu tiên nhóm cơ

- Hồ sơ có thể chọn 0–2 nhóm cơ ưu tiên. Generator cân bằng tuần cơ sở trước rồi mới chuyên biệt hóa, vì vậy buổi upper không thể nhận bài thân dưới và ngược lại.
- Một nhóm ưu tiên nhận mục tiêu cộng tối đa 4 set trực tiếp/weighted set mỗi tuần; nếu chọn hai nhóm thì cộng tối đa 3 set cho mỗi nhóm. Đây là heuristic sản phẩm thận trọng nằm trong quan hệ liều–đáp ứng của bằng chứng, không phải mức tối ưu sinh học áp dụng cho mọi người.
- Chế độ `redistribute` giữ ngân sách thời gian: chỉ lấy set từ bài không ưu tiên còn ít nhất 2 set và nhóm cơ chính của bài đó vẫn trên ngưỡng volume cơ sở; một bài phụ 2 set cũng có thể được thay bằng bài đúng nhóm cơ trong cùng loại buổi.
- Chế độ `extend` giữ nguyên tuần cơ sở rồi cộng bài/set ưu tiên. UI cộng ước tính khoảng 2 phút cho mỗi set mới và thêm thời gian chuẩn bị nếu xuất hiện bài mới.
- Cả hai chế độ giữ mỗi bài trong 2–4 work set. Tổng tuần hiển thị set trực tiếp là 1,0 và cơ phụ trong compound là 0,5; con số này là cách theo dõi nhất quán, không phải phép đo sinh học tuyệt đối.
- Thay đổi sở thích chỉ tái sinh lịch tương lai. Buổi đang tập và lịch sử đã lưu giữ nguyên snapshot.
- Cần giảm phần volume cộng thêm nếu hiệu suất, đau mỏi, khớp hoặc hồi phục xấu đi; đau không phải tín hiệu để tiếp tục tăng tải.

- Lịch 60 phút khởi tạo 6 bài và khoảng 14–16 work set; 30 phút có 4 bài, 90 phút có 7 bài. Đây là time-budget heuristic được tính từ số set, thời gian thực hiện, nghỉ và chuyển bài, không phải tuyên bố “mỗi giờ bắt buộc 6–7 bài”.
- ACSM 2026: ưu tiên tính đều đặn, tập mọi nhóm cơ ít nhất hai ngày/tuần; strength thường dùng tải nặng hơn với 2–3 set/bài, hypertrophy hướng tới khoảng 10 set/nhóm cơ/tuần: https://acsm.org/resistance-training-guidelines-update-2026/
- “10 set” là mốc khởi đầu hợp lý, không phải con số tối ưu tuyệt đối cho mọi cơ và mọi người. Generator mặc định nhóm cơ lớn ở 8–12 set chất lượng/tuần khi tăng cơ; tay ở 6–10, calves/core ở 4–8. App dùng cách đếm fractional đang được meta-regression mới ủng hộ: set trực tiếp = 1, nhóm cơ phụ trong compound = 0,5; lợi ích tăng thêm có diminishing returns: https://pubmed.ncbi.nlm.nih.gov/41343037/
- Bộ cân volume chạy sau khi dựng toàn bộ tuần, vì lặp máy móc 2–3 set cho từng bài ở từng buổi có thể khiến lưng/vai/tay vượt xa mục tiêu dù mỗi buổi riêng lẻ trông hợp lý. Position stand IUSCA cũng đề xuất phân phối volume sang nhiều buổi nếu cần và tránh nhồi quá nhiều set cùng cơ trong một buổi: https://journal.iusca.org/index.php/Journal/article/download/81/140/463
- Nhiều cấu hình đều tăng cơ; multiset quan trọng hơn việc ép một rep range duy nhất. Network meta-analysis 178 nghiên cứu strength và 119 nghiên cứu hypertrophy: https://pubmed.ncbi.nlm.nih.gov/37414459/
- Mỗi bài có 2–4 work set: đa số 3, bài phụ có thể 2, và 4 chỉ dùng để bù thiếu volume tuần. Không sinh bài 1 set. Meta-analysis cho thấy multiple set có lợi hơn single set, còn systematic review về prescription truyền thống ghi nhận trung bình khoảng 3 ± 1 set: https://pubmed.ncbi.nlm.nih.gov/20300012/ và https://pubmed.ncbi.nlm.nih.gov/33721981/
- Timer mặc định: compound tạ tự do nặng 120 giây, compound/máy 90 giây, isolation/phụ trợ 60 giây, core/nhẹ tối thiểu 45 giây. Meta-analysis 2024 gợi ý lợi ích hypertrophy nhỏ khi nghỉ trên 60 giây và không thấy khác biệt đáng kể khi vượt 90 giây trong dữ liệu gộp; compound nặng vẫn được thêm thời gian để giữ chất lượng set: https://pubmed.ncbi.nlm.nih.gov/39205815/
- Work-set timer chia tổng thời gian cho reps để phản hồi thận trọng: dưới 0,75 giây/rep nhắc kiểm tra ROM/độ nảy; 0,75–4 giây là vùng phổ biến; 4–8 giây là chậm có kiểm soát; trên 8 giây nhắc timer có thể gồm cả dừng/đặt tạ. Đây không phải đánh giá kỹ thuật. Meta-analysis cho thấy duration khoảng 0,5–8 giây/rep cho hypertrophy tương tự, còn >10 giây có thể kém hơn: https://pubmed.ncbi.nlm.nih.gov/25601394/
- Không bắt buộc tập đến failure; UI nhắc dừng khoảng 2–3 RIR. Meta-analysis về proximity-to-failure chỉ cho thấy lợi thế rất nhỏ của failure và không đủ để biến thành luật bắt buộc: https://pubmed.ncbi.nlm.nih.gov/36334240/
- Giảm mỡ không đồng nghĩa “chỉ tập compound”. Resistance training trong giai đoạn giảm năng lượng giúp hạn chế mất khối nạc; cardio được thêm theo sở thích và khả năng hồi phục: https://pubmed.ncbi.nlm.nih.gov/40909191/ và https://pubmed.ncbi.nlm.nih.gov/40405489/

## Thiết bị và sinh bài

- Inventory được hỏi trước khi sinh bài và là hard filter. Danh sách MVP bao phủ tạ tự do/rack/bench, cable, các máy press/pull/row, leg press/extension/curl/calf và ba máy cardio phổ biến. Đối chiếu catalog thương mại Life Fitness cho các nhóm cable, chest/shoulder press, pulldown/row và máy chân: https://www.lifefitness.com.au/wp-content/uploads/2022/06/LifeFitness-Commercial-Brochure-2022.pdf
- Không xếp máy thấp hơn tạ tự do theo mặc định. Generator chọn biến thể đầu tiên thỏa thiết bị, mục tiêu, vai trò movement và time budget; bodyweight fallback không cần thiết bị.
- Media dùng registry khớp chính xác theo tên bài. Không còn fallback ảnh theo nhóm `push/pull/lower` hoặc liên kết thư viện chung: nếu chưa xác minh đúng máy, quỹ đạo và tên bài thì UI ghi “chưa có media”, không mượn nội dung gần giống.
- Ảnh hiện tại là minh họa nhận diện động tác được tạo riêng cho từng bài, không phải chẩn đoán kỹ thuật. Liên kết ngoài chỉ được thêm khi trang đích mô tả đúng bài; registry hiện dùng các trang bài tập cụ thể của ACE cho Bench Press, Seated Row, Seated Lat Pulldown và Machine Shoulder Press: https://www.acefitness.org/resources/everyone/exercise-library/

## Cảnh báo trong buổi tập

- Dừng tập và tìm hỗ trợ phù hợp nếu có đau ngực, khó thở bất thường, chóng mặt/ngất hoặc đau sắc. Người có bệnh nền nên trao đổi với chuyên gia về loại và lượng vận động phù hợp: https://www.cdc.gov/physical-activity-basics/guidelines/chronic-health-conditions-and-disabilities.html

## Rà soát 20 báo cáo cho weekly-program generator v3

Rà soát ngày 2026-07-22. Danh sách này ưu tiên position stand, systematic review/meta-analysis và chỉ dùng thử nghiệm đơn lẻ cho những câu hỏi giải phẫu rất cụ thể. “Evidence-informed” không có nghĩa một bài tập là tốt nhất cho mọi người; thiết bị, kỹ thuật, sự thoải mái, ROM có thể kiểm soát và khả năng tăng tiến vẫn là hard constraints.

1. ACSM 2026 umbrella review: tính đều đặn quan trọng; strength ưu tiên tải nặng hơn, hypertrophy ưu tiên volume tuần khoảng 10 set/nhóm cơ — https://acsm.org/resistance-training-guidelines-update-2026/
2. Split so với Full Body meta-analysis: không khác đáng kể khi volume cân bằng; split được chọn để phân phối volume và adherence — https://pubmed.ncbi.nlm.nih.gov/38595233/
3. Network meta-analysis 178 nghiên cứu strength/119 hypertrophy: mọi prescription đều hơn không tập; multiset quan trọng cho hypertrophy và tải nặng có lợi hơn cho strength — https://pubmed.ncbi.nlm.nih.gov/37414459/
4. Dose-response volume meta-analysis: volume tuần cao hơn thường đi cùng tăng hypertrophy cao hơn, nhưng không chứng minh tăng vô hạn — https://pubmed.ncbi.nlm.nih.gov/27433992/
5. Meta-regression 2026: volume và frequency đều có diminishing returns; direct và indirect set phải được phân biệt — https://pubmed.ncbi.nlm.nih.gov/41343037/
6. Frequency meta-analysis 2019: khi volume cân bằng, frequency không ảnh hưởng đáng kể; dùng frequency để chia set chất lượng — https://pubmed.ncbi.nlm.nih.gov/30558493/
7. Exercise-order meta-analysis: bài đặt đầu buổi tăng strength tốt hơn; hypertrophy không khác rõ, nên đặt mục tiêu ưu tiên trước — https://pubmed.ncbi.nlm.nih.gov/32077380/
8. Rest-interval meta-analysis 2024: có lợi ích hypertrophy nhỏ khi nghỉ trên 60 giây, chưa thấy lợi ích rõ khi vượt 90 giây trong dữ liệu gộp; compound vẫn có thể cần 120–150 giây để giữ hiệu suất — https://pubmed.ncbi.nlm.nih.gov/39205815/
9. Proximity-to-failure meta-analysis: failure không phải điều kiện bắt buộc; generator dùng khoảng 2–3 RIR ban đầu — https://pubmed.ncbi.nlm.nih.gov/36334240/
10. Multiple-set meta-analysis: nhiều set tạo hiệu ứng hypertrophy lớn hơn single set; preset thường dùng 2–3 set/bài — https://pubmed.ncbi.nlm.nih.gov/20300012/
11. Machine so với free-weight meta-analysis: hypertrophy tương tự; strength mang tính specificity, vì vậy generator không tự hạ điểm máy — https://pubmed.ncbi.nlm.nih.gov/37582807/
12. Systematic review về exercise variation: biến thể có hệ thống có thể hỗ trợ phát triển vùng cơ, còn đổi bài ngẫu nhiên/quá thường xuyên có thể cản trở tiến bộ — https://pubmed.ncbi.nlm.nih.gov/35438660/
13. Full so với partial ROM meta-analysis: full ROM thường tốt hơn cho strength và hypertrophy thân dưới; đây là default nếu người dùng kiểm soát được — https://pubmed.ncbi.nlm.nih.gov/34170576/
14. Review về long-muscle-length training: một số cơ có xu hướng tăng tốt khi được tải ở chiều dài lớn; bằng chứng không đồng đều giữa mọi cơ — https://pubmed.ncbi.nlm.nih.gov/36662126/
15. Review single-joint và multi-joint: compound tiết kiệm thời gian, isolation được dùng khi cần phủ cơ/vùng còn thiếu; không áp dụng luật “compound luôn tốt hơn” — https://pubmed.ncbi.nlm.nih.gov/27677913/
16. Seated so với prone leg curl trial: seated leg curl tăng toàn hamstrings nhiều hơn trong mẫu nghiên cứu, phù hợp ưu tiên máy seated nếu có — https://pubmed.ncbi.nlm.nih.gov/33009197/
17. Overhead so với neutral triceps extension trial: overhead tạo hypertrophy triceps lớn hơn, đặc biệt long head; dùng làm isolation ưu tiên nếu phù hợp khớp vai — https://pubmed.ncbi.nlm.nih.gov/35819335/
18. Standing so với seated calf raise trial: standing tăng gastrocnemius và toàn triceps surae nhiều hơn; soleus tương tự — https://pubmed.ncbi.nlm.nih.gov/38156065/
19. Hip thrust so với squat trial: glute hypertrophy tương tự trong mẫu chưa tập, squat tăng thigh nhiều hơn; EMG cao không tự chứng minh hypertrophy cao hơn — https://pubmed.ncbi.nlm.nih.gov/37877099/
20. Unilateral so với bilateral meta-analysis: không thấy khác biệt hypertrophy đáng kể; chọn dựa trên mục tiêu, thời gian và sự thoải mái — https://pubmed.ncbi.nlm.nih.gov/39794667/

### Quy tắc generator rút ra

- 1–2 ngày: ưu tiên Full Body A/B. 3 ngày: Full Body A/B/C là mặc định; vẫn cung cấp Upper/Lower/Full và PPL với trade-off tần suất. 4 ngày: Upper/Lower ×2 là mặc định. 5 ngày: Upper/Lower + PPL. 6 ngày: PPL ×2 hoặc Upper/Lower ×3.
- Mỗi buổi có focus taxonomy bất biến. `Upper`, `Push`, `Pull` không được chứa quads/hamstrings/glutes/calves; `Lower`, `Legs` không được chứa chest/back/shoulders/arms. Validator ném lỗi nếu vi phạm.
- Mỗi buổi 30/60/90 phút lần lượt xem trước khoảng 4/6/7 bài. Chọn bài deterministic từ equipment hard filter; chỉ variation theo ngày A/B/C, không random mỗi lần render.
- Thứ tự role là movement compound ưu tiên trước, sau đó movement bổ sung và isolation để lấp volume. Meta-analysis cho thấy bài đặt đầu buổi thường tăng strength tốt hơn, nhưng chưa thấy thứ tự compound-trước tạo hypertrophy cao hơn rõ ràng; vì vậy đây là quy tắc ưu tiên hiệu suất và time budget, không phải bảng xếp hạng “bài tối ưu” cho mọi người.
- Trong cùng một role, generator hiện chọn biến thể tương thích thiết bị từ danh sách curated theo rotation cố định. Nó chưa cá nhân hóa theo đòn bẩy cơ thể, tiền sử đau, mức kỹ thuật hoặc dữ liệu đáp ứng; UI phải giải thích vai trò của bài và không được tuyên bố biến thể được chọn là tốt nhất tuyệt đối.
- Mọi bài luôn 2–4 work set nguyên; khởi tạo 2–3 set và chỉ nâng lên 4 nếu volume tuần còn dưới dải mục tiêu.
- Hypertrophy không được triển khai bằng cách nhồi isolation. Buổi bắt đầu bằng movement ưu tiên, sau đó cân bằng horizontal/vertical push-pull, knee-dominant/hip-hinge và accessory cần thiết.
