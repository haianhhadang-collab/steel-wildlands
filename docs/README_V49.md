# STEEL WILDLANDS V49.0 — Reliable Controls & Woodland Detail

- Chặn lặp phím Esc; sau khi ngắt tay cầm đang sử dụng trong trận, tay cầm kết nối lại cần thả nút và đưa cần về trung tâm trước khi điều khiển.
- AI hết cả đạn súng và tên lửa ưu tiên nguồn đạn bắn phù hợp thay vì tìm thêm mìn; ở cự ly gần vẫn có thể thoát bằng chiến thuật mìn hiện có. Không thay đổi sát thương, tầm nhìn hoặc đạn dược.
- Kiểm tra bản lưu không đúng màn, phiên bản cấu trúc không được hỗ trợ và các trường tùy chọn về mục tiêu AI / bộ đếm. Giảm cập nhật văn bản HUD dư thừa.
- Thêm rễ cây, vân gốc và phản sáng sông có kiểm soát trong tài nguyên dựng sẵn. Giữ nguyên world.js, quality22.js và audio38.js từng byte; mật độ cây, luật chơi, ngân sách đồ họa và tài nguyên âm thanh không đổi.
- Đồng bộ V49.0 và cache PWA v49-0, query v=490.

Kiểm thử Chromium: 24 lượt mở tám bản đồ trong ba bộ thử (đồ họa/AI, tay cầm, âm thanh); bốn tình huống tránh vật cản, phối hợp và khai hỏa, 600 bước mô phỏng màn 40 xe với máu thử nghiệm tăng tạm thời; lưu và khôi phục, bảy trường lỗi cũ và bốn trường lỗi mới, từ chối sai màn; 8 hướng analog, D-pad, ba vũ khí, ngắt/kết nối lại, nhả cần/nút trước khi lái lại, Esc giữ lâu; Fullscreen API thực trên 4 viewport, cả menu và trận; 27 mẫu âm thanh và trần 20 hiệu ứng. Không ngoại lệ JS ở các lượt hoàn tất. Kiểm tra riêng AI chỉ còn mìn ưu tiên đạn bắn, duy trì tìm tiếp tế và chuyển sang thoát khi áp sát. Kiểm tra tĩnh tài nguyên PWA và cú pháp JS. Không đo FPS/nhiệt độ thực, chưa thử tay cầm Bluetooth thật, PWA offline hoặc Netlify. Ảnh gameplay được chụp trong trình duyệt kiểm thử không chạy vòng lặp rAF tự động, FPS hiển thị không phải số đo hiệu năng.
