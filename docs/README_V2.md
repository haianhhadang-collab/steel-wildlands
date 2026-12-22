# IRON DOMINION V2.0 — Scenic & AI refinement

## Thay đổi từ V1
- Đồ họa Canvas 2D giả lập chiều sâu: bộ sprite xe vẽ ở độ phân giải 3× và tái sử dụng, thân xe vát cạnh, kính, lốp, đèn, xe hỏng; cây nhiều lớp tán sáng/tối, cây thông, chi tiết mái nhà và đá; mặt đất thêm vân cỏ, cát, tuyết; giao lộ và vạch qua đường; hồ có gợn nước chuyển động. Các chi tiết mặt đất tĩnh được cache theo ô. Không thêm tài nguyên mạng.
- AI: giảm thời gian chờ quyết định cho mọi xe công bằng hơn, giới hạn hai quyết định mỗi bước vật lý; lùi và đánh lái để thoát kẹt; xe phục kích phanh khi đứng yên; AI chỉ thả mìn phản ứng khi đã phát hiện người chơi và đường nhìn không bị chắn.
- Va chạm: dùng vận tốc tương đối theo hướng, thêm khoảng chống tính sát thương lặp; kiểm tra vật cản trước khi đạn gây sát thương. Trạng thái thua được ghi nhận trước vụ nổ dây chuyền; dừng các lượt xử lý AI/đạn/mìn tiếp theo sau khi thua. Radar dùng ngưỡng tầm nhìn theo thời tiết như AI. Chất lượng Auto xét ngân sách khung hình theo FPS cấu hình.
- Giữ nguyên kích thước 4320×3600, 8 màn, 12–40 đối thủ, các loại xe, vũ khí, tài nguyên hữu hạn, cờ trắng, song ngữ và chế độ chơi đơn. Dữ liệu lưu V1 tương thích vì không thay đổi cấu trúc tạo bản đồ; cache PWA đổi sang V2.

## Kiểm tra V2
- Node kiểm tra cú pháp 5 tệp JS; kiểm tra 64 seed (8 mỗi bản đồ), vị trí xuất phát và đường đi mẫu.
- Chromium: 8 màn đúng số địch, vẽ cảnh mới; mô phỏng 1200 bước ở màn 40 địch (HP người chơi tăng trong test); 3 vũ khí, giảm đạn, lưu và tải đúng seed, luồng thắng/thua, chuyển tiếng Anh, bố cục 844×390. Không phát hiện lỗi JS trong các lượt này.
- Chromium dùng HTML/CSS/JS nội tuyến và localStorage giả lập vì localhost không truy cập được trong môi trường test. Chưa kiểm thử deploy Netlify, service worker, tay cầm thật, âm thanh thực tế, hiệu năng 60 phút, thiết bị thật hoặc tất cả seed. Không có kết luận benchmark FPS.
- V2 vẫn chưa đạt chất lượng hình ảnh Velocity Warfare V119; đường vẫn dạng lưới, chưa có địa hình núi/vực/thác/đường hầm đầy đủ, chưa có nhạc riêng từng bản đồ. Không phải Three.js/PBR. Các giới hạn khác của V1 được ghi trong README.md.

## Cài đặt
Giải nén ZIP, kéo thư mục chứa index.html lên Netlify. Không cần build, npm hoặc tải tài nguyên ngoài. Nên xoay ngang điện thoại khi chơi.
