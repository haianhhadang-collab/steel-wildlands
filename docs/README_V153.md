# STEEL WILDLANDS V153.0 – Narrow Detour & Corner Recovery

Nâng cấp V152.0, giữ nguyên hình học bản đồ, bán kính va chạm, tốc độ, cây chắn đạn, giao diện và điều khiển.

## Sửa lỗi
- Xe AI giữ đường vòng hẹp đã chọn bằng cách xác định khoảng đệm cho chính chặng đường vòng. Chỉ giảm khoảng đệm lập đường, không thay đổi bán kính vật lý hoặc khoảng an toàn ven nước. Khi hủy đường vòng, tính lại khoảng đệm theo đích ban đầu.
- Không dừng vô hạn ở điểm rẽ chính xác khi chặng tiếp theo không còn thông: phanh và yêu cầu tính lại tuyến đường. Không bỏ qua vật cản.
- Xe người chơi có thể đánh lái tại chỗ khi tự dừng ngay sát bờ khô (không cần đâm vào nước trước); không tự dịch chuyển, không cho quay tại chỗ ở vùng đất trống với điều khiển cổ điển.
- Cập nhật nhãn phiên bản và cache PWA V153.0.

## Kiểm thử
- 16 cấu hình (8 bản đồ, seed 391827401 + 183143*k + 10501*l): lưới 12 đơn vị, bán kính 9,15; 1.246.048 điểm đủ rộng liên thông trên từng bản đồ; 78.846 đoạn đường nhựa/làn, 8.643 đoạn đường mòn, 2.844 đoạn cầu, không lỗi trong mẫu. Không tính vùng cấm biên bản đồ. Hình học không thay đổi.
- 55 cặp vật cản gần khảo sát, 11 khe đủ điều kiện, 22 lượt lái qua khe theo hai chiều; 1.941 bước kiểm tra đường; 82 lần tiếp xúc cây/đá/nhà, 82 đánh lái và 82 lùi; đạt.
- 32 tình huống hồi quy đường vòng hẹp mô phỏng với hai tường chữ nhật, 4 loại xe AI, 4 khoảng đệm, 2 chiều: V152 hủy đường vòng ở cả 32 trường hợp; V153 giữ và đi qua cả 32. 16 tình huống điểm rẽ bị chặn xác nhận yêu cầu tính lại tuyến (không khẳng định luôn tìm được đường thay thế).
- 64 trường hợp tự dừng sát bờ rồi đánh lái; 64 lần dừng/lùi cạnh bờ, 64 lần lao nhanh xuống nước vẫn mất xe; 128 lượt lướt chéo bờ, 64 lượt đánh lái sau 4 giây; đạt.
- 408 kiểm tra tốc độ (336 bước lái); 2.304 đạn/tên lửa gặp cây, 1.152 vụ nổ, 240 đường bắn trống: đạt.
- Chromium chạy 120 bước tại mỗi kích thước 1366x768, 1280x800, 390x844, không lỗi JS. Cú pháp JS kiểm tra bằng Node. Kiểm thử trình duyệt bằng script nhúng; môi trường chặn truy cập localhost (ERR_BLOCKED_BY_ADMINISTRATOR), chưa xác nhận Service Worker qua HTTP và Netlify thực tế. Không kiểm thử tay cầm vật lý hoặc toàn bộ seed có thể sinh ra.
