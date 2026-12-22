# STEEL WILDLANDS V156.0 – Narrow Exit & Safe Braking

## Sửa lỗi
- Khi tìm điểm thoát khỏi đường cụt, mỗi ứng viên được đánh giá bằng bán kính lập đường riêng; không kế thừa khoảng đệm của tuyến cũ đã bị chặn. Bán kính va chạm thật và khoảng đệm bờ nước giữ nguyên.
- Khi đánh lái trong lúc phanh, AI kiểm tra bước di chuyển cong trước. Nếu quỹ đạo cong gặp vật cản hoặc đồng đội, xe phanh thẳng trong bước đó. Đường trống vẫn cho phép đánh lái bình thường.
- Đồng bộ nhãn phiên bản và cache V156.0. Không thay đổi seed, hình học bản đồ, điều khiển người chơi, tốc độ, hỏa lực, giao diện hoặc tài sản đồ họa/âm thanh.

## Kiểm thử trong môi trường hiện tại
- Node: 16 địa hình của 8 bản đồ; seed 2073541839 + k*419431 + l*19031, k=0..1, l=0..7. Lưới 12 đơn vị, bán kính 9.15, liên kết 8 hướng được kiểm tra bằng world.clear. 1.242.964 điểm an toàn, tất cả thuộc thành phần liên thông lớn nhất của từng địa hình. 78.998 đoạn đường nhựa, 9.287 đoạn đường mòn, 2.856 đoạn cầu; 0 lỗi trong các đoạn lấy mẫu (không tính vùng biên nguy hiểm).
- Chromium, đối chứng V155/V156: 32 cấu hình hành lang cụt (4 loại xe, 4 khoảng rộng, 2 hướng), mô phỏng tối đa 480 bước; V155 0/32 rời vị trí hơn 12 đơn vị về phía sau, V156 32/32, không xuyên vật cản. Đây là thử khả năng rời vị trí, không phải thử hành trình hoàn chỉnh đến mục tiêu.
- 32 tình huống phanh sát tường: V155 0/32 phanh thẳng, V156 32/32; cả hai không xuyên tường. 32 lượt đánh lái khi phanh trên đất trống vẫn hoạt động.
- 79 tiếp xúc cây/đá/nhà, 79 quay tại chỗ, 79 lùi ra; 1.953 bước qua đường; 50 cặp vật cản gần, 9 khe đủ điều kiện, 18 lượt lái hai chiều: không lỗi.
- 64 vị trí bờ nước: dừng, giữ, quay và lùi an toàn ở tốc độ thấp; lao tốc độ cao bị loại đúng quy tắc. 32 tình huống chọn xe chắn gần nhất và 32 lượt lùi nhường đường đạt.
- 408 kiểm tra tốc độ, gồm 336 bước lái; 2.304 mô phỏng đạn, 1.152 kiểm tra che chắn vụ nổ, 240 lượt bắn vùng trống: không lỗi.
- Chromium headless: 1366x768, 1280x800, 390x844; khởi động tập luyện và 120 bước nhập liệu mô phỏng/môi trường, không page error. JS node --check đạt. Kiểm thử bằng HTML chèn script tại chỗ, chưa kiểm chứng triển khai Netlify/Service Worker hoặc tay cầm vật lý.

## Triển khai
Giải nén và đưa thư mục chứa index.html lên Netlify, hoặc tải ZIP theo quy trình triển khai thủ công. Nếu thiết bị còn giữ bản cũ, tải lại trang. Các bản đồ ngẫu nhiên không được kiểm chứng toàn bộ; xe vẫn có thể bị chắn hợp lệ bởi vật thể, nước sâu và xe khác.
