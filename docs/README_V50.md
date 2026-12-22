# STEEL WILDLANDS V50.0 — Scenic Continuity & Cover Response

- Tối ưu bộ nhớ đệm cảnh nền tạm: giữ các ô đang hiển thị; dành một suất bộ nhớ ô đầy đủ cho mỗi ô chưa hoàn thiện; ưu tiên loại ô ngoài vùng nhìn. Tái sử dụng sprite vật thể lớn trong cảnh tạm. Không hạ mật độ cây, độ phân giải hoặc cấu hình chất lượng.
- Bổ sung đường viền mái, ống thoát nước và bóng nền công trình; mặt hồ có chuyển sắc phản chiếu và gợn nước theo seed, dựng sẵn vào ô địa hình.
- AI đến vị trí ẩn nấp nhưng còn nhìn thấy người chơi sẽ đánh giá lại và phản công thay vì đứng yên; nếu mất tầm nhìn vẫn giữ hành vi ẩn nấp. Dừng xử lý va chạm xe tiếp theo khi trận kết thúc.
- Giữ nguyên world.js, quality22.js, audio38.js và gamepad44.js, kích thước bản đồ, luật chơi, cấu trúc lưu trận V49. Đồng bộ V50.0 / query 500 / cache v50-0.

## Kiểm thử
- Chromium, 8 màn trong mỗi bộ kiểm tra gameplay, gamepad, audio; đúng số xe 12–40, xuất phát ≥1200 đơn vị. 4 tình huống đi vòng vật cản, phối hợp tấn công, tên lửa, 600 bước mô phỏng 40 xe với máu kiểm thử tăng tạm thời; bản lưu hợp lệ và các trường lỗi; 8 hướng analog, D-pad, 3 vũ khí, gán nút, ngắt/nối lại, ẩn cảm ứng; Fullscreen API thật trên 4 viewport; 27 mẫu âm thanh và giới hạn 20 hiệu ứng. Kiểm tra mới: 35 ô cảnh nền, 3 cấu hình, 34 ô tạm ban đầu và 0 lần dựng lại ô tạm trong 10 lượt tiếp theo; dùng canvas giả lập để đo số lần dựng chứ không đo FPS. 2 tình huống AI ẩn nấp bị lộ/được che. Không ngoại lệ JS trong các lượt kiểm thử hoàn tất.
- Chưa kiểm thử trên phần cứng thật, tay cầm Bluetooth thật, PWA offline hoặc Netlify. Ảnh chụp trong Chromium kiểm thử với vòng lặp rAF tắt, số FPS HUD không phải phép đo thực. Chỉ nâng cấp mỹ thuật cục bộ, vẫn là Canvas 2D giả lập chiều sâu.
