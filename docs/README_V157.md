# STEEL WILDLANDS V157.0 – Multi-Vehicle Contact & Passage

## Thay đổi
- Khi giải quyết chồng lấn giữa hai xe, mọi bước đẩy thẳng hoặc xiên được giới hạn bởi vùng thân của xe thứ ba; không tạo chồng lấn mới, không làm sâu chồng lấn đã có. Giữ nguyên kiểm tra địa hình, bờ nước, bán kính va chạm và phân bố lực theo khối lượng.
- AI không từ chối một đường đi song song chỉ vì khoảng đệm lập đường 1 đơn vị giao nhau, nếu toàn bộ đoạn quét còn cách vùng thân xe thực tế ít nhất 0,05 đơn vị. Xe thật sự chắn đường vẫn được nhận biết. Đây là điều chỉnh khoảng đệm điều hướng, không phải thu nhỏ thân xe.
- Đồng bộ phiên bản và cache V157.0. Không đổi hình học bản đồ, tốc độ, cây chắn đạn, điều khiển hay đồ họa.

## Kiểm thử thực hiện
- Node: 16 địa hình của 8 bản đồ, seed 2198652713 + k*419431 + l*19031 (k=0..1, l=0..7), lưới 12 đơn vị, bán kính 9,15, kết nối 8 hướng được xác minh bằng world.clear. 1.242.124 điểm an toàn liên thông; 78.064 đoạn nhựa, 10.595 đoạn mòn, 2.955 đoạn cầu (90.614 tổng), 0 lỗi lấy mẫu.
- Chromium đối chứng: 32 cấu hình tách cặp xe cạnh xe thứ ba (4 loại, 4 góc, 2 khoảng trống). V156 tạo chồng lấn mới 32/32; V157 không tạo chồng lấn mới 32/32, giải quyết cặp gốc 32/32. 32 phép thử bước đẩy vào xe đã chồng lấn đều không làm sâu chồng lấn. 32 lối đi song song đủ rộng V156 từ chối, V157 chấp nhận; 32 lối bị chắn thật vẫn bị chặn; 32 lượt kiểm tra lối thoát ngược hướng đạt. Kiểm thử hình học/tách cặp, không phải giao chiến nhiều xe kéo dài.
- 63 cặp vật cản gần được khảo sát, 12 khe hợp lệ, 24 lượt lái qua hai chiều đạt; 77 va chạm cây/đá/nhà, 77 quay tại chỗ, 77 lùi ra, 1.925 bước qua đường đạt.
- 64 vị trí bờ: dừng, giữ, quay, lùi tốc độ thấp đạt; 64 lần lao xuống ở tốc độ cao bị loại theo quy tắc. 408 kiểm tra tốc độ (336 bước lái); 2.304 mô phỏng đạn, 1.152 kiểm tra che chắn vụ nổ, 240 lượt bắn vùng trống đạt.
- Node --check tất cả JS đạt. Chromium headless 1366x768, 1280x800, 390x844, khởi động tập luyện và 120 bước nhập liệu mô phỏng mỗi kích thước, không page error. HTML chèn script tại chỗ; chưa kiểm tra Service Worker, Netlify thực tế hoặc tay cầm vật lý. Không đảm bảo mọi seed và mọi tình huống nhiều xe chen lấn.
