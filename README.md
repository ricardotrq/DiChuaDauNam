# 🪷 Đi Chùa Lễ Phật Đầu Năm — Tết Đinh Mùi 2027

Ứng dụng web du xuân lễ Phật đầu năm cùng hội bạn, hỗ trợ **Tỉnh Đồng Tháp** và nhiều tỉnh thành khác, chạy cả **Local (Node.js)** lẫn **Cloudflare Workers (miễn phí, WebSocket thời gian thực 24/7)**.

## Tính năng chính
- **Tạo tài khoản nhanh (lưu `localStorage`):** Nhập tên hiển thị, chọn nhân vật Chibi **Nam / Nữ** và tải ảnh đại diện.
- **Lọc chùa theo Tỉnh/Thành → Xã/Phường:** Mặc định tải các điểm chùa nổi tiếng tại **Tỉnh Đồng Tháp**.
- **Check-in lưu dấu đầu năm:** Tự động đếm số lần check-in và cập nhật thời điểm gần nhất cho từng chùa (không tạo trùng), xuất ảnh **Hộ Chiếu Check-in Tết 2027** kèm lá xăm gần nhất.
- **Chánh Điện toàn cảnh 1 tượng Phật & 7 đệm tròn màu đỏ:** Chibi Nam/Nữ quay mặt lên Phật, bước chân di chuyển và quỳ lễ Phật đồng bộ thời gian thực giữa nhiều thiết bị qua WebSocket.
- **🎋 Xin Xăm Đầu Năm (24 quẻ đại cát):** Hiệu ứng lắc ống xăm & mở cuộn xăm, tăng tỷ lệ trùng điềm may mắn khi đi từ 3 điểm chùa trở lên.
- **📸 Chụp Ảnh Kỷ Niệm & Rủ Bạn Bè:** Xuất ảnh PNG kỷ niệm lễ Phật cùng hội bạn và copy link mời bạn vào thẳng đúng ngôi chùa.

## Cách chạy Local
```bash
npm start
```
Hoặc nhấn đúp vào `Start-DiChua.command` (macOS) / `Start-DiChua.bat` (Windows), sau đó mở `http://localhost:3000`.

## Cách triển khai lên Cloudflare Workers (Miễn phí)
```bash
npm run deploy:cf
```
Hoặc nhấn đúp vào `Deploy-Cloudflare.command` (macOS).
