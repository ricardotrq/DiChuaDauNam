#!/bin/bash
cd "$(dirname "$0")"

# Nạp nvm và đường dẫn Node.js trên macOS
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
export PATH="$HOME/.nvm/versions/node/v22.14.0/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

echo "=================================================="
echo "  ☁️  ĐẨY WEB ĐI CHÙA LÊN CLOUDFLARE (MIỄN PHÍ)"
echo "=================================================="
echo ""
echo "Bước 1: Kiểm tra đăng nhập Cloudflare..."
echo "(Nếu chưa đăng nhập, trình duyệt sẽ tự mở để bạn đăng nhập tài khoản Cloudflare miễn phí)"
echo ""

npx --yes wrangler whoami >/dev/null 2>&1 || npx --yes wrangler login

echo ""
echo "Bước 2: Đang triển khai lên Cloudflare Workers..."
echo ""
npx --yes wrangler deploy

echo ""
echo "✅ Hoàn tất! Bạn có thể chia sẻ đường link https://...workers.dev ở trên cho mọi người cùng vào!"
read -p "Nhấn Enter để đóng cửa sổ..."
