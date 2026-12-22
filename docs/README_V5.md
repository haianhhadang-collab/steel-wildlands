# IRON DOMINION V5.0 – Woodland & Scenic Routes

## Cải tiến / Changes
- Mỗi chiến trường sinh tối đa 10 đường đất phụ từ hành lang điều hướng đã có. Đường được kiểm tra từng đoạn, nối đường chính, tránh nước và vật cản; tốc độ trên đường phụ 87% tốc độ chuẩn (trước các hệ số riêng của xe/thời tiết). Hiển thị trên radar và bản đồ lớn.
- Xe được vẽ bằng sprite Canvas độ phân giải cao, lưu đệm, với hình dáng khác nhau cho tám chủng loại; cây thông nhiều tầng, cụm cây thấp trang trí không va chạm; vân đường và lan can cầu được bổ sung.
- AI nghe tiếng súng chỉ nhận khu vực gần đúng; không bám tọa độ trực tiếp qua vật cản. Va chạm đạn kiểm tra đoạn chuyển động và ưu tiên xe gần nhất trong các mục tiêu hợp lệ. Không tiếp tục gây sát thương lan sau khi người chơi bị loại.
- Giữ nguyên sinh địa hình gốc, vật cản và schema lưu trận V4. Các đường phụ được sinh bằng seed riêng, không thay đổi thứ tự RNG của thế giới. Bản lưu V4 có thể có thêm đường phụ khi mở lại; không đổi vị trí đã lưu.
- Vẫn là Canvas 2D giả lập chiều sâu; không sử dụng thư viện hay tài nguyên tải ngoài. Service worker nâng phiên bản cache và thêm art5.js.

## Kiểm thử / Tests
- Chromium (HTML/CSS/JS nạp nội tuyến, localStorage giả lập trong bài kiểm thử chức năng): 8 màn, 64 seed, 512 vị trí an toàn lấy mẫu, 64 đường đi mẫu, 1.200 bước ở màn 40 xe (máu người chơi tăng tạm cho stress test), điều khiển, ba vũ khí, lưu/khôi phục, thắng/thua, song ngữ, bố cục 412x915; không ghi nhận pageerror.
- Tập 64 seed khác: 640 đường phụ, 1.733 đoạn, đều nối đường chính và vượt qua kiểm tra khoảng trống lấy mẫu của thuật toán. Kiểm tra thêm bố cục vật cản cùng seed, thông tin âm thanh và dừng sát thương sau thất bại.
- Node kiểm tra cú pháp 7 tệp JS. ZIP kiểm tra CRC.
- Hạn chế: Chromium bị chặn truy cập localhost (ERR_BLOCKED_BY_ADMINISTRATOR); chưa kiểm thử HTTP/PWA offline thực tế, Netlify, tay cầm hay FPS/nhiệt độ trên máy thật. Đồ họa chưa đạt chất lượng Velocity Warfare V119, đường chính vẫn thẳng; không coi ảnh menu là gameplay 3D thực.
