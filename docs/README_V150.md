# STEEL WILDLANDS V150.0 – Turn & Passage Control

Bản nâng cấp từ V149.0. Giữ nguyên bản đồ sinh ngẫu nhiên, tốc độ ngoài đường nhựa của V147, vùng va chạm, che chắn cây V146, một mẫu xe người chơi/ba màu, giao diện và điều khiển.

## Thay đổi
- Tích phân cung quay trong một bước mô phỏng thay vì dùng góc cuối cho cả bước; hướng tính lực va chạm khớp với hướng chuyển động.
- Xe người chơi chạy chậm/dừng cạnh xe khác có thể đánh lái tại chỗ để thoát chen lấn, không tự dịch chuyển, không thu nhỏ va chạm. Đánh dấu trạng thái kẹt khi đang bò vào xe khác để giữ khả năng đánh lái.
- AI giảm ga theo khoảng cách ở 24 đơn vị cuối của điểm điều hướng và dùng phanh analog; tránh áp dụng mức ga tối thiểu ngay trước điểm đến.
- Đồng bộ phiên bản HUD, menu và cache PWA.

## Kiểm thử tự động thực hiện
- 16 cấu hình mới (8 bản đồ, 2 seed mỗi bản đồ): lưới 12 đơn vị, 1.244.825 điểm đủ khoảng trống, tất cả thuộc thành phần liên thông lớn nhất trên mỗi bản đồ; 78.624 đoạn đường nhựa/làn, 9.328 đoạn đường mòn, 2.790 đoạn cầu, không lỗi. Các điểm đường đi vào biên địa hình được loại theo quy tắc của game.
- Kiểm tra vehicleStepV94 trên 45.369 đoạn đường ở 8 bản đồ; 80 tiếp xúc cây/đá/nhà, 80 quay đầu, 80 lùi; 32 tình huống hai xe đi ngược chiều vượt qua; 64 vị trí mép nước cho mỗi nhóm xe (người chơi/AI), dừng và lùi an toàn ở tốc độ thấp, tốc độ cao vẫn nguy hiểm.
- Kiểm thử mới: 64 lần đánh lái cạnh xe, 64 lần không quay tại chỗ trên đất trống với điều khiển cổ điển, 384 bước tiến/lùi đánh lái theo cung, 192 điểm đến ngắn của AI, 17.280 bước lái tiến/lùi ngẫu nhiên ở ga thấp, không vào vùng cấm.
- 408 kiểm tra tốc độ (bao gồm 336 bước di chuyển, đủ 7 mức); 2.304 mô phỏng đạn súng/tên lửa, 1.152 vụ nổ che chắn và 240 đường đạn trống; không lỗi.
- Node kiểm tra cú pháp toàn bộ JS. Chromium: khởi động và 120 bước cập nhật ở từng kích thước 1366x768, 1280x800, 390x844, không page error. Kiểm tra bằng HTML nhúng script; chưa kiểm thử PWA/Netlify thực tế hoặc tay cầm vật lý.

Giới hạn: kiểm thử hữu hạn theo seed và lấy mẫu; chưa chứng minh mọi tình huống đa xe hoặc mọi địa hình có thể sinh ngẫu nhiên. Không thay đổi thuật toán sinh địa hình lần này.
