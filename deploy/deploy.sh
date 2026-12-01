#!/usr/bin/env bash
#
# HandsUp デプロイスクリプト（母艦 → Raspberry Pi）
#
#   - フロントエンドとバックエンドを母艦でビルド
#   - 必要なら Pi に Node.js(arm64) を導入
#   - ビルド済みアセットを rsync で転送
#   - Pi 上で本番依存のみ install（native な better-sqlite3 を arm64 向けに用意）
#   - systemd サービスとして登録・再起動
#
# 使い方:  ./deploy/deploy.sh
#
set -euo pipefail

# ---- 設定（環境変数で上書き可）----
PI_HOST="${PI_HOST:-yuto@10.203.7.219}"
REMOTE_DIR="${REMOTE_DIR:-/home/yuto/handsup}"
NODE_VER="${NODE_VER:-20.18.1}"
NODE_ARCH="${NODE_ARCH:-arm64}"
APP_PORT="${APP_PORT:-3000}"

# 母艦の Node（PATH に無い場合に備える）
export PATH="$HOME/.local/opt/node-v20.18.1-linux-x64/bin:$PATH"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SSH="ssh -o BatchMode=yes ${PI_HOST}"

echo "▶ 1/6  フロントエンドをビルド"
( cd "$ROOT/frontend" && npm run build )

echo "▶ 2/6  バックエンドをビルド"
( cd "$ROOT/backend" && npm run build )

echo "▶ 3/6  Pi の Node.js を確認 / 導入"
$SSH bash -s <<EOF
set -e
if ! command -v node >/dev/null 2>&1; then
  echo "  Node.js 未導入 → v${NODE_VER} (${NODE_ARCH}) を導入します"
  mkdir -p ~/.local/opt
  cd ~/.local/opt
  curl -fsSL -o node.tar.xz "https://nodejs.org/dist/v${NODE_VER}/node-v${NODE_VER}-linux-${NODE_ARCH}.tar.xz"
  tar -xf node.tar.xz && rm node.tar.xz
  sudo ln -sf "\$HOME/.local/opt/node-v${NODE_VER}-linux-${NODE_ARCH}/bin/node" /usr/local/bin/node
  sudo ln -sf "\$HOME/.local/opt/node-v${NODE_VER}-linux-${NODE_ARCH}/bin/npm"  /usr/local/bin/npm
fi
echo "  node \$(node --version) / npm \$(npm --version)"
EOF

echo "▶ 4/6  アセットを転送 (rsync)"
$SSH "mkdir -p ${REMOTE_DIR}/backend ${REMOTE_DIR}/frontend"
# バックエンド: ビルド済み dist と依存定義のみ（src やdev成果物は送らない）
rsync -az --delete \
  "$ROOT/backend/dist/" "${PI_HOST}:${REMOTE_DIR}/backend/dist/"
rsync -az \
  "$ROOT/backend/package.json" "$ROOT/backend/package-lock.json" \
  "${PI_HOST}:${REMOTE_DIR}/backend/"
# フロントエンド: 静的アセット
rsync -az --delete \
  "$ROOT/frontend/dist/" "${PI_HOST}:${REMOTE_DIR}/frontend/dist/"

echo "▶ 5/6  Pi 上で本番依存を install + .env を用意"
$SSH bash -s <<EOF
set -e
export PATH="\$HOME/.local/opt/node-v${NODE_VER}-linux-${NODE_ARCH}/bin:\$PATH"
# npm install（増分）: 既にビルド済みの better-sqlite3 は再コンパイルされない。
# 初回のみ better-sqlite3 を arm64 向けにソースビルドするため 15〜20 分程度かかる。
cd ${REMOTE_DIR}/backend
npm install --omit=dev --no-audit --no-fund
mkdir -p data
# .env が無ければ安全なシークレットを生成して作成
if [ ! -f .env ]; then
  echo "  .env を新規生成します（ADMIN_PASSWORD を控えてください）"
  JWT=\$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
  PW=\$(node -e "console.log(require('crypto').randomBytes(9).toString('base64url'))")
  cat > .env <<ENV
PORT=${APP_PORT}
JWT_SECRET=\${JWT}
ADMIN_USERNAME=admin
ADMIN_PASSWORD=\${PW}
DB_PATH=${REMOTE_DIR}/backend/data/livequ.db
STATIC_DIR=${REMOTE_DIR}/frontend/dist
ENV
  echo "  ================================================"
  echo "   管理者ログイン  ユーザー名: admin"
  echo "   管理者ログイン  パスワード: \${PW}"
  echo "  ================================================"
else
  echo "  既存の .env を保持します"
fi
EOF

echo "▶ 6/6  systemd サービスを登録・起動"
scp -q "$ROOT/deploy/handsup.service" "${PI_HOST}:/tmp/handsup.service"
$SSH bash -s <<'EOF'
set -e
sudo mv /tmp/handsup.service /etc/systemd/system/handsup.service
sudo systemctl daemon-reload
sudo systemctl enable handsup >/dev/null 2>&1 || true
sudo systemctl restart handsup
sleep 2
systemctl --no-pager --lines=0 status handsup | head -5 || true
echo "--- ヘルスチェック ---"
curl -fsS "http://localhost:${APP_PORT:-3000}/api/health" && echo
EOF

echo "✅ デプロイ完了: http://10.203.7.219:${APP_PORT}/"
