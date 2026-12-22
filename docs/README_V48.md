# STEEL WILDLANDS V48.0 — Fullscreen Control

- Nút toàn màn hình luôn hiện trên laptop, tablet và điện thoại: góc phải menu chính, nút cuối của cụm HUD trong trận.
- Fullscreen API áp dụng cho toàn bộ document, giữ HUD, điều khiển và menu. Nhấn lại để thoát; biểu tượng và nhãn Việt/Anh cập nhật cả khi thoát từ trình duyệt. Nếu API bị từ chối, hiện thông báo, không giả lập toàn màn hình.
- Giải phóng cảm ứng đang giữ khi chuyển chế độ, đồng bộ kích thước canvas; giữ seed, máu, zoom và cấu hình đồ họa. Không sửa luật chơi, AI, âm thanh hay tài nguyên cảnh quan.
- Cập nhật cache PWA v48-0 và query tài nguyên v=480.

Kiểm thử Chromium: nạp mã trực tiếp, dùng Fullscreen API thật với thao tác click ở 4 viewport (1280×720 desktop; 1200×800 tablet; 800×360 phone; 360×740 portrait). Vào/thoát ở menu, vào trận và thoát từ API ngoài, thông báo từ chối, giải phóng cảm ứng, kiểm tra kích thước canvas. Hồi quy 8 bản đồ, analog 8 hướng, D-pad, 3 vũ khí, tùy chỉnh tay cầm, kết nối/ngắt, tạm dừng, nhả nút, đổi kích thước. Không phát hiện ngoại lệ JS trong lượt thử hoàn tất. Chưa kiểm tra trực tiếp thiết bị thật, Netlify hoặc PWA offline; trình duyệt kiểm thử chặn truy cập origin thử nghiệm.
