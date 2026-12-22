# IRON DOMINION V6.0 – Luminous Waters

## Thay đổi
- Bờ sông, hồ, màu nước theo độ sâu và các dải phản sáng lưu đệm; gợn sóng động giới hạn theo vùng nhìn và mức đồ họa.
- Nhà dân, công trình đô thị, mái ngói, cửa sổ, đá nhiều lớp; ánh sáng hoàng hôn, đèn cầu ban đêm; lớp tối được vẽ trước xe và đèn pha. Vạch đường liền mạch hơn giữa các ô.
- Va chạm đạn kiểm tra điểm tiếp xúc đầu tiên với xe trên đoạn chuyển động và lấy mẫu vật cản mỗi tối đa 3 đơn vị; không đánh trúng xe ở xa ngoài đoạn đạn. Đây là phép kiểm tra xấp xỉ cho vật cản, không phải vật lý 3D.
- AI không dùng khoảng cách trực tiếp để dừng tấn công khi mất trạng thái thấy người chơi; phục hồi đồng hồ hình ảnh từ thời gian trận lưu.
- Giữ nguyên world.js, seed, collider, kích thước 4320 × 3600, định dạng lưu, 8 màn và số lượng xe. Bổ sung art6.js vào service worker và đổi cache sang v6-0.

## Kiểm thử
- Chromium nạp nội tuyến, lưu trữ giả lập: 8 màn, 64 seed, 512 điểm an toàn, 64 đường đi mẫu; 1200 bước logic ở màn 40 xe (tăng máu người chơi riêng cho stress test); vũ khí, input, lưu/tiếp tục, thắng/thua, ngôn ngữ và bố cục cảm ứng 412×915. Không ghi nhận pageerror trong lượt thử cuối.
- 6 trường hợp kiểm tra va chạm đạn: gần nhất, vật cản, bắn trượt, chủ sở hữu, xe đã chết, mục tiêu ngoài đoạn; kiểm tra phục hồi simTime từ bản lưu giả lập; dựng ảnh cảnh cầu ngày và đêm. Không ghi nhận pageerror.
- Node kiểm tra cú pháp 8 tệp JS. ZIP kiểm tra CRC.
- Hạn chế: ERR_BLOCKED_BY_ADMINISTRATOR khi điều hướng đến địa chỉ kiểm thử. Chưa kiểm thử localStorage thực qua reload, service worker offline, triển khai Netlify, tay cầm, hoặc FPS/nhiệt độ trên thiết bị thật. Canvas 2D giả lập chiều sâu; chưa có núi lớn/thác nước thực, chưa đạt mỹ thuật Velocity Warfare V119.
