# STEEL WILDLANDS V152.0 – Shoreline & Passage Recovery

Nâng cấp từ V151.0. Không thay đổi bán kính va chạm, bản đồ, tốc độ, đồ họa, âm thanh, mẫu xe người chơi, màu xe, điều khiển hoặc cơ chế chắn đạn.

## Sửa lỗi
- Xe người chơi chạy chậm khi tiếp xúc chéo bờ nước có thể tiếp tục trượt dọc bờ nếu đoạn di chuyển được xác nhận khô, không vướng vật cản. Tiếp xúc gần trực diện vẫn dừng; lao xuống nước nhanh vẫn mất xe. Không dịch chuyển tức thời hay bỏ qua va chạm.
- Không làm mất trạng thái tiếp xúc khi người chơi đứng yên sau khi bị chặn: vẫn có thể đánh lái tại chỗ cạnh bờ sau khi dừng lâu, không cần đạp ga vào nước.
- Nhãn phiên bản và cache PWA cập nhật V152.0.

## Kết quả kiểm thử
- 16 cấu hình (8 bản đồ, seed 287325179 + 183143*k + 10501*l): lưới 12 đơn vị, 1.244.835 điểm đủ rộng liên thông trên từng bản đồ; 78.605 đoạn đường nhựa/làn, 8.213 đoạn đường mòn, 2.937 đoạn cầu, không lỗi trong mẫu. Các vùng biên cấm đi không tính là đường thông.
- 67 cặp vật cản gần được khảo sát; 12 khe với khoảng dư sau bán kính xe từ 0,1 đến 30 đơn vị và đoạn ngang được xác minh thông; 24 lượt lái qua theo hai chiều đều đạt.
- 1.933 bước qua đường; 80 lần tiếp xúc vật cản (32 cây, 32 đá, 16 nhà), 80 quay đầu, 80 lùi; không lỗi.
- 64 vị trí bờ: dừng/giữ/quay/lùi an toàn khi chạy chậm, mất xe khi lao nhanh. 128 tiếp xúc chéo: 125 lướt dọc bờ, 3 góc gần trực diện dừng an toàn; 64 lượt đánh lái sau 4 giây đứng yên, đạt.
- 408 kiểm tra tốc độ (336 bước lái), 2.304 mô phỏng đạn/tên lửa gặp cây, 1.152 kiểm tra vụ nổ, 240 đường bắn trống: đạt.
- Chromium chạy 120 bước tại mỗi kích thước 1366x768, 1280x800, 390x844; không lỗi JS. Kiểm thử script nhúng, chưa xác minh Netlify hay Service Worker qua HTTP thực tế. Không kiểm thử tay cầm hoặc thiết bị vật lý. Không bảo đảm mọi seed hay mọi trận chen lấn.
