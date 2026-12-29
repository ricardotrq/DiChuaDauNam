#!/bin/bash
cd "$(dirname "$0")"

# Nạp nvm và các đường dẫn Node.js phổ biến trên macOS
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
export PATH="$HOME/.nvm/versions/node/v22.14.0/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "=========================================="
echo "  🪷 ĐI CHÙA LỄ PHẬT ĐẦU NĂM - LAUNCHER"
echo "=========================================="

if ! command -v node >/dev/null 2>&1; then
  echo "❌ Không tìm thấy Node.js. Vui lòng cài đặt Node.js trước."
  read -p "Nhấn Enter để đóng..."
  exit 1
fi

LAN_IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "")

# Nếu cổng 3000 đã chạy sẵn thì mở trình duyệt luôn
if lsof -i :3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "✅ Ứng dụng đang chạy sẵn tại: http://localhost:3000"
  if [ -n "$LAN_IP" ]; then
    echo "📱 Mở trên điện thoại (cùng Wi-Fi): http://$LAN_IP:3000"
  fi
  open "http://localhost:3000"
  exit 0
fi

echo "🚀 Đang khởi động server..."
if [ -n "$LAN_IP" ]; then
  echo "📱 Link mở trên điện thoại (cùng Wi-Fi): http://$LAN_IP:3000"
fi
echo "💻 Link mở trên máy tính: http://localhost:3000"
echo "ℹ️  Giữ cửa sổ này mở trong khi dùng web (nhấn Ctrl+C để dừng)."
echo ""

# Tự động mở trình duyệt sau 1 giây
(sleep 1 && open "http://localhost:3000") &

# Chạy server
node server.js
