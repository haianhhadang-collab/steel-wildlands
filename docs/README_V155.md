# STEEL WILDLANDS V155.0 – Traffic Priority & Passage Recovery

Nâng cấp trực tiếp từ V154.0. Giữ nguyên hình học bản đồ, bán kính va chạm, tốc độ, đồ họa, âm thanh, cây chắn đạn, analog và cấu hình xe người chơi.

## Sửa lỗi
- `localAllyV36`: chọn xe đồng đội có thời điểm tiếp xúc đầu tiên trên quỹ đạo quét của thân xe, thay vì xe xuất hiện đầu tiên trong mảng. Bỏ qua xe phía sau khi khoảng cách tăng, xe đã chết và xe bị địa hình che chắn. Nếu hòa, chọn theo ID ổn định.
- `driveRouteV35` và `trafficYieldV149`: ghi nhận thời gian chờ cùng một xe chắn lối. Sau ít nhất 1,2 giây chờ liên tục, xe vốn được ưu tiên có thể tự nhường đường nếu xe chắn lối đứng gần như yên và chưa có đường vòng. Mọi đường nhường vẫn phải vượt qua kiểm tra hình học, bờ nước và xe đồng đội; không dịch chuyển tức thời, không thu nhỏ va chạm. Chỉ tích lũy thời gian chờ nếu còn liên tục điều hướng tới xe chắn lối.
- Cập nhật nhãn V155.0 và cache PWA.

## Kiểm thử thực hiện
- 16 địa hình mới: seed 1917392331 + 419431*k + 19031*l, k=0..1, l=0..7. Lưới 12 đơn vị, bán kính xe người chơi 9,15: 1.242.436 điểm đủ rộng; 1.242.435 điểm nối trực tiếp trên lưới. Một điểm nghi vấn trên bản đồ tuyết (seed 1917906917, x=1410,y=3450) được kiểm tra lại với lưới 0,5: tìm được lối 48 bước nối đến (1434,3438), một điểm lưới 12 có hàng xóm liên thông. Như vậy không phát hiện vùng cô lập thật trong mẫu; không thay đổi địa hình.
- 78.803 đoạn đường nhựa/làn, 9.060 đoạn đường mòn/mép, 2.880 đoạn cầu: 0 lỗi trong mẫu, không tính vùng cấm biên.
- Chromium: 65 cặp vật cản gần nhau được khảo sát, 13 khe đủ điều kiện, 26 lượt qua khe hai chiều; 1.956 bước di chuyển qua đường, 76 tiếp xúc cây/đá/nhà, 76 quay tại chỗ và 76 lùi: đạt.
- So sánh trực tiếp mã V154 và V155 bằng Chromium: 32 cấu hình có 2 xe chắn lối, xe xa hơn đứng trước trong danh sách: V154 chọn sai 32, V155 chọn đúng 32. Kiểm tra thêm thứ tự danh sách đảo lại.
- 32 tình huống hành lang rộng phía trước nhưng hẹp phía sau, xe có ID thấp hơn bị xe đứng yên chặn: V154 không lùi được sau 480 bước mô phỏng (8 giây), V155 quay và di chuyển về phía sau hơn 12 đơn vị trong giới hạn 8 giây, không chạm vật cản/xe đứng yên. 4 loại xe, 4 khoảng trống, 2 hướng. Dùng driveRouteV35 và move thật, địa hình tổng hợp, không mô phỏng toàn bộ AI chiến đấu.
- 64 điểm bờ nước: dừng, giữ, quay, lùi đều đạt; 64 thử lao nhanh vẫn mất xe. 408 kiểm tra tốc độ, 336 lượt move thực; 2.304 mô phỏng đạn/tên lửa gặp cây, 1.152 vụ nổ, 240 đường bắn trống: đạt.
- Chromium: khởi động và 120 bước mô phỏng cho mỗi kích thước 1366x768, 1280x800, 390x844; không có lỗi JavaScript. Node kiểm tra cú pháp tất cả JS. Chưa kiểm chứng Service Worker qua HTTP, Netlify thực tế, tay cầm vật lý hoặc toàn bộ seed.
