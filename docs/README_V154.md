# STEEL WILDLANDS V154.0 – Narrow Traffic & Contact Recovery

Nâng cấp từ V153.0. Giữ nguyên bản đồ, bán kính va chạm, tốc độ, đồ họa, điều khiển, cây chắn đạn.

## Sửa lỗi
- Xe AI nhường đường có thể chọn điểm lùi qua khe hẹp đã xác minh bằng bán kính vật lý cộng 0,25; giữ nguyên khoảng đệm ven nước và kiểm tra xe đồng đội. Không tự dịch chuyển xe.
- Khi vận tốc cuối bước bằng 0, xác định mặt va chạm theo hướng di chuyển thay vì so sánh lực va chạm đều bằng 0. Giữ nguyên công thức sát thương va chạm.
- Đồng bộ nhãn phiên bản và cache PWA, query tài nguyên V154.0.
- Kiểm tra lại quy tắc biên trên/dưới: đã đối xứng, không sửa.

## Kiểm thử
- 16 cấu hình mới (8 bản đồ, seed 987431109 + 293179*k + 19031*l). Lưới 12 đơn vị, bán kính xe 9,15: 1.241.779 điểm đủ rộng thuộc thành phần liên thông chính trên từng bản đồ. 79.026 đoạn đường nhựa/làn, 9.522 đoạn đường mòn/mép, 2.901 đoạn cầu không lỗi trong mẫu. Không tính vùng cấm biên.
- 61 cặp vật cản gần nhau, 11 khe đủ điều kiện; 22 lượt lái qua khe hai chiều, 1.956 bước chuyển động qua đường, 79 tiếp xúc cây/đá/nhà, 79 quay tại chỗ và 79 lùi xe: đạt.
- 32 tình huống mô phỏng chọn điểm nhường đường hẹp (4 loại xe, 4 khoảng trống, 2 chiều): V153 không chọn được điểm, V154 chọn được cả 32; không khẳng định mô phỏng toàn bộ hành trình nhường đường. 32 tình huống lựa chọn hướng mặt va chạm tại góc khi vận tốc cuối bằng 0: V153 chọn sai, V154 đúng cả 32.
- 64 điểm bờ nước: 64 dừng chậm, giữ, quay, lùi; 64 lao nhanh vẫn mất xe. 408 kiểm tra tốc độ, 336 bước lái; 2.304 đạn/tên lửa gặp cây, 1.152 vụ nổ, 240 đường bắn trống: đạt.
- Chromium: khởi động và 120 bước mô phỏng ở mỗi kích thước 1366x768, 1280x800, 390x844; không lỗi JS. Node kiểm tra cú pháp toàn bộ JS. Kiểm thử trình duyệt nhúng mã, chưa xác nhận Service Worker qua HTTP, Netlify thực tế hay tay cầm vật lý. Không thể kiểm thử toàn bộ seed ngẫu nhiên.
