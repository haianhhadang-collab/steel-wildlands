# Steel Wildlands V190.0 – Release Safety

Dựa trên V189.0. Sửa theo báo cáo rà soát `RA-SOAT-3-GAME.md` (22/12/2026), nhóm ưu tiên 1.

- **SW-2:** `window.IRON_TEST` chỉ có khi mở trang kèm `?test=1`; bản phát hành không còn lộ công cụ kiểm thử (kill, tick, fire, state).
- **SW-1:** mìn của người chơi hiện mờ (vòng kích nổ nét đứt và chấm tâm, vòng tròn nhỏ đếm ngược 10 s) để không tự trúng mìn mình. Mìn của địch vẫn vô hình. Luật nổ không đổi. Đã sửa lời Hướng dẫn và bỏ câu nhắc "so với V188.0".
- **SW-4:** cụm điều khiển cảm ứng chỉ ẩn khi tay cầm đã thực sự được bấm (`Pad44.active`), không ẩn chỉ vì trình duyệt báo có gamepad kết nối.
- **SW-3:** các README chuyển vào `docs/`; `netlify.toml` trả 404 cho `/docs/*` và `/README*`, nên lịch sử phiên bản không còn công khai trên web.
- Phiên bản tệp `?v=1900`, cache `steel-wildlands-v190-0`.
