# STEEL WILDLANDS V151.0 – Combat Mobility & Consistency

Nâng cấp từ V150.0. Giữ nguyên hình ảnh, âm thanh, bản đồ, va chạm tĩnh, tốc độ, một mẫu xe người chơi/ba màu, điều khiển analog và giao diện không có bảng tổng kết.

## Thay đổi
- Xe AI khi giao chiến hoặc né nguy hiểm kiểm tra quãng đường phanh thực tế (v²/2a, thêm một bước mô phỏng và khoảng đệm) và xe đồng đội chắn hành lang. Khi đổi chiều phải kiểm tra cả hướng đang trôi trước khi kiểm tra hướng định đi.
- Đồng bộ tầm nhìn khi chọn vị trí đánh vòng và nhận biết tên lửa với vùng che chắn cây V146; không dùng chỉ vùng thân cây để đánh giá đường bắn.
- Tiếp tế và chờ tiếp tế chỉ khi có đường nối không bị vật cản hoặc nước sâu chắn ngang; trên cầu vẫn có thể nhận.
- Đồng bộ nhãn V151.0 và cache PWA.

## Kiểm thử thực hiện
- Quét lưới 12 đơn vị trên 16 cấu hình mới (8 bản đồ, 2 seed: 975233179 + 183143*k + 10501*l). 1.243.768 điểm đất đủ khoảng trống đều liên thông trên từng bản đồ. 78.382 đoạn đường nhựa/làn, 8.493 đoạn đường mòn và 2.907 đoạn cầu; không phát hiện đoạn bị chắn trong mẫu. Các điểm vào biên địa hình được loại theo quy tắc game.
- Chromium: 1.933 bước qua đường, 80 tiếp xúc vật cản (32 cây/32 đá/16 nhà), 80 đánh lái, 80 lùi; 64 vị trí mép nước, dừng/giữ/quay/lùi an toàn ở tốc độ thấp và vẫn bị mất xe ở tốc độ cao.
- 960 bài kiểm tra an toàn AI: mỗi nhóm 192 (đường trống, xe đồng đội trước, xe đồng đội sau, quãng đường phanh, đổi chiều khi phía trước bị chắn). Kiểm tra quãng phanh với ngưỡng mô phỏng vật cản có kiểm soát, không phải trận AI hoàn chỉnh. 128 đường ngắm qua cây; 24 bài kiểm tra tiếp tế trên hình học mô phỏng (đất khô, nước, vật cản).
- 408 kiểm tra tốc độ gồm 336 bước di chuyển; 2.304 lượt mô phỏng đạn súng/tên lửa, 1.152 vụ nổ, 240 đường đạn trống, 7.180 đường ngắm qua cây; không lỗi.
- Node kiểm tra cú pháp toàn bộ JS. Chromium khởi động và cập nhật 120 bước ở từng kích thước 1366x768, 1280x800, 390x844; không lỗi JavaScript. Kiểm thử với script nhúng, chưa xác minh Netlify thực tế, Service Worker hay thiết bị/tay cầm vật lý.

Giới hạn: kiểm thử hữu hạn; không bảo đảm mọi seed, mọi tình huống nhiều xe chen lấn hoặc mọi trận giao chiến. Không thay đổi hình học đường hay tăng độ rộng va chạm; lượt kiểm tra này chưa phát hiện lỗi ở các mẫu địa hình.
