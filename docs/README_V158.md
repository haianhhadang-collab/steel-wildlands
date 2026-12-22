# STEEL WILDLANDS V158.0 – Spawn Locator & Corner Passage

- Khi bắt đầu trận, xe người chơi sáng nhấp nháy nhẹ (chu kỳ 1,15 giây), vòng tròn nổi rõ trên cả tán cây và hiệu ứng thời tiết, tự tắt sau 4,8 giây thời gian chơi, có đoạn mờ dần cuối. Màu xanh bạc hà cho vùng xanh/thành phố, xanh ngọc cho sa mạc/hẻm núi, hổ phách cho tuyết, vàng ấm ban đêm; viền tối. Tôn trọng prefers-reduced-motion: vòng tĩnh, không nhấp nháy. Không đổi sát thương, vùng va chạm hay điều khiển.
- AI nhận biết xe chắn đường theo giao cắt quỹ đạo thân xe; góc vật cản che đường nối tâm không còn làm bỏ sót xe chắn lối. Tuyến đường vẫn kiểm tra địa hình độc lập. Cho phép bỏ qua điểm trung gian nếu đường tắt qua khe hẹp đã được kiểm tra bằng routeLegClearV140, thay vì chỉ dùng khoảng đệm lớn. Không đổi bán kính vật lý.
- Đồng bộ phiên bản và cache V158.0. Giữ tốc độ ngoài đường, cây chắn đạn và hình học bản đồ.

## Kiểm thử thực hiện
- Node, 16 cấu hình của 8 bản đồ, seed 2761823271 + k*419431 + l*19031 (k=0..1, l=0..7), lưới 12 đơn vị, bán kính 9,15, kết nối 8 hướng được xác minh bằng world.clear: 1.248.345 điểm an toàn liên thông; 78.679 đoạn nhựa, 9.713 đoạn mòn, 2.868 đoạn cầu (91.260 tổng), 0 lỗi lấy mẫu.
- Chromium: 66 cặp vật cản gần được khảo sát, 15 khe hợp lệ, 30 lượt đi qua hai chiều; 77 va chạm cây/đá/nhà, 77 quay tại chỗ, 77 lùi ra, 1.941 bước qua đường đạt. 64 vị trí bờ: dừng, giữ, quay, lùi tốc độ thấp đạt; 64 lượt lao tốc độ cao bị loại đúng quy tắc.
- Đối chứng hình học tổng hợp: 32 xe chắn đường bị che đường nối tâm, V157 bỏ sót 32/32, V158 nhận biết 32/32. 32 lối song song đủ rộng và 32 lượt thoát ngược hướng vẫn đạt. 32 đường tắt qua khe đủ rộng theo mô hình khoảng đệm: V157 không chọn, V158 chọn. Không phải kiểm thử trận đông xe kéo dài.
- 408 kiểm tra tốc độ, 2.304 mô phỏng đạn, 1.152 kiểm tra che chắn nổ, 240 lượt bắn vùng trống đạt. Hiệu ứng định vị: màu đủ 8 bản đồ và ban đêm, nhịp, fade, tự tắt, pause, chết, chế độ giảm chuyển động và pixel vẽ vòng được xác minh; 1.111 pixel vòng trên canvas thử.
- Node --check toàn bộ JS; Chromium 1366x768, 1280x800, 390x844, khởi động tập luyện và 120 bước nhập liệu mô phỏng mỗi kích thước, không page error. HTML chèn script tại chỗ, chưa xác minh Service Worker qua HTTP, Netlify thực tế hay tay cầm vật lý. Không bảo đảm mọi seed hoặc mọi tình huống chen lấn.
