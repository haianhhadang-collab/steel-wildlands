# STEEL WILDLANDS V51.0 — Deep Cover & Woodland Access

- Thêm lượt bố trí cây trưởng thành bán kính 40–66 đơn vị trước khi sinh cây non, ưu tiên vùng thiếu vật che chắn, bảo toàn cây lớn và công trình V50. Cây có va chạm thật, cản đường bắn và tầm nhìn. Một số cây non được phân bố lại hoặc nhường chỗ. Các cụm cây gần nhau phải đi vòng, không cam kết mọi khe đều đủ rộng.
- Route version 11 dành cho trận mới; trận lưu version 1–10 giữ địa hình cũ. Vị trí xuất phát ưu tiên cây lớn gần có đường tiếp cận an toàn; giữ khoảng cách tối thiểu 1200 với xe địch và hướng thoát 120 đơn vị. Dấu viền xanh nhỏ chỉ dành cho xe người chơi có khả năng khuất sau vật thể.
- Giữ nguyên cấu hình đồ họa, âm thanh, tốc độ, số đối phương, luật chiến đấu và AI V50; dùng lại atlas cây có sẵn. Đồng bộ V51.0 / query 510 / cache v51-0.

## Kiểm thử
- 64 bản đồ đối chiếu cùng seed: 8.389 → 13.260 cây lớn (r≥40), thêm 4.871; tổng cây 30.816 → 35.540. 95.910 ô di chuyển chung: gần cây lớn (cách mép ≤120) 46.603 → 69.017 (48,6% → 72,0%). Số ô liên thông giảm 111.018 → 98.298 (11,5%); cả 64 trận tạo đủ đội hình, giữ khoảng cách xuất phát, 64 bản đồ version 10 khớp V50. 4.871 cây mới kiểm tra đường, nước, biên và tầm nhìn. 32/32 vị trí bắt đầu có cây lớn tiếp cận được và hướng thoát, 128 đường đi mẫu, 144 điểm cầu.
- Chromium: ba lượt 8 màn (gameplay, gamepad, audio), 4 tình huống tránh vật cản, phối hợp, 600 bước mô phỏng 40 xe với máu người chơi tăng tạm thời, kiểm tra lưu/khôi phục, 11 trường dữ liệu lưu lỗi, tay cầm 8 hướng và 3 vũ khí, 4 viewport fullscreen, 27 âm thanh và giới hạn 20 luồng. Zoom 40% trên 3 cấu hình, không ngoại lệ JS trong các lượt hoàn tất. 34 file JS kiểm tra cú pháp; tài nguyên PWA có đủ.
- Ảnh so sánh dựng cùng vị trí trong engine V51 với địa hình version 10/11, bỏ đối thủ và tiếp tế để quan sát cây. HUD FPS trong ảnh không phải phép đo. Chưa kiểm thử thiết bị thật, PWA offline hoặc Netlify thực tế. Mật độ cao hơn có thể tăng tải dựng hình ban đầu.

**Bắt đầu trận mới để thấy số cây tăng lên; không cần xóa bản lưu hoặc dữ liệu trình duyệt.**
