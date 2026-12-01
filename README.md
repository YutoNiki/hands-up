# HandsUp

授業やイベント中に、参加者が**匿名で質問を投稿・閲覧・いいね**できるリアルタイムQ&A Webアプリケーションです。
管理者はルームを作成し、参加用のQRコードを配布。参加者はログイン不要でアクセスできます。

Raspberry Pi Zero 2 W（512MB RAM）のような非力なマシンでも常駐稼働できるよう、軽量なスタックと低メモリ運用を前提に設計されています。

## 主な機能

- 🙋 **匿名質問投稿** — ログイン不要。ルームURL/QRコードを知っていれば誰でも投稿可能
- 👍 **いいね** — 質問は「いいね数順 → 投稿が古い順」で自動ソート
- 🔄 **ほぼリアルタイム更新** — 4〜5秒間隔のポーリング（タブ非表示時は自動停止して省電力）
- 🔐 **管理者ダッシュボード** — JWT認証。ルームの作成・削除、QRコード生成/ダウンロード、質問のアーカイブ
- 📱 **レスポンシブ / モダンUI** — Glassmorphism、Framer Motion によるソート・いいねアニメーション

## 技術スタック

| 領域 | 使用技術 |
|---|---|
| フロントエンド | React 19 (Vite), TypeScript, Tailwind CSS, Framer Motion, lucide-react, qrcode.react, React Router |
| バックエンド | Node.js, [Hono](https://hono.dev/), better-sqlite3 (SQLite), JWT (jsonwebtoken), bcryptjs |
| デプロイ | 母艦でビルド → rsync 転送 → Raspberry Pi 上で systemd 常駐 |

フロントエンドはビルド後の静的ファイルをバックエンド（Hono）がそのまま配信するため、本番は **Node プロセス1つ** で完結します。

## ディレクトリ構成

```
hands-up/
├── backend/            # Hono + SQLite API サーバー（静的フロントも配信）
│   ├── src/
│   │   ├── index.ts    # エントリポイント / ルーティング / 静的配信
│   │   ├── config.ts   # 環境変数の読み込み
│   │   ├── db/         # SQLite 初期化・スキーマ・型
│   │   ├── routes/     # auth / rooms / questions
│   │   ├── middleware/ # requireAdmin (JWT 検証)
│   │   └── utils/      # slug 生成
│   └── .env.example
├── frontend/           # React + Vite SPA
│   └── src/
│       ├── pages/      # Landing / Room / admin(Login, Dashboard, ManageRoom)
│       ├── components/ # QuestionCard, QrCard, Toast など
│       └── lib/        # api クライアント, 認証, ポーリング
└── deploy/             # deploy.sh（母艦→Pi）/ handsup.service（systemd）
```

## セットアップ（ローカル開発）

前提: Node.js 20 以上。

### 1. バックエンド

```bash
cd backend
cp .env.example .env        # 必要に応じて値を編集
npm install
npm run dev                 # tsx watch で起動（デフォルト http://localhost:3000）
```

`.env` の設定項目:

| 変数 | 説明 | デフォルト |
|---|---|---|
| `PORT` | 待ち受けポート | `3000` |
| `JWT_SECRET` | JWT 署名用シークレット（本番では必ず長いランダム文字列に） | `dev-secret-change-me` |
| `ADMIN_USERNAME` | 管理者ユーザー名 | `admin` |
| `ADMIN_PASSWORD` | 管理者パスワード（起動時にbcryptハッシュ化） | `admin1234` |
| `DB_PATH` | SQLite ファイルのパス | `./data/livequ.db` |
| `STATIC_DIR` | 配信する frontend/dist のパス（任意） | `../frontend/dist` |

### 2. フロントエンド

別ターミナルで:

```bash
cd frontend
npm install
npm run dev                 # Vite 開発サーバー（http://localhost:5173）
```

開発中はフロント（5173）からバックエンド（3000）の `/api` を叩きます。

## 使い方

1. 管理者が `http://<ホスト>/admin/login` から `ADMIN_USERNAME` / `ADMIN_PASSWORD` でログイン
2. ダッシュボードで **ルームを作成** → 一意なURL（`/r/<slug>`）とQRコードが発行される
3. 参加者はQRコード/URLからルームに入り、**匿名で質問を投稿・いいね**
4. 管理者は質問管理画面で、不要な質問を **アーカイブ**（参加者側の一覧から非表示に）したり、ルームを削除できる

## 本番ビルド

```bash
# フロントエンド（静的アセットを frontend/dist に生成）
cd frontend && npm run build

# バックエンド（dist に TypeScript をコンパイル）
cd ../backend && npm run build
npm start                   # node dist/index.js（frontend/dist を自動配信）
```

ビルド済みフロントが存在すれば、バックエンドが同一ポートで SPA を配信します（API以外のパスは `index.html` にフォールバック）。

## Raspberry Pi へのデプロイ

母艦（開発マシン）でビルドし、`deploy/deploy.sh` で Pi へ転送・常駐化します。

```bash
# 接続先などは環境変数で上書き可能
PI_HOST=user@<pi-ip> REMOTE_DIR=/home/user/handsup ./deploy/deploy.sh
```

スクリプトが行うこと:

1. 母艦でフロント/バックエンドをビルド
2. Pi に Node.js(arm64) が無ければ導入
3. `dist` と依存定義を rsync 転送
4. Pi 上で本番依存のみ install（`better-sqlite3` を arm64 向けにビルド。**初回は15〜20分程度**）
5. `.env` が無ければ安全なシークレット・管理者パスワードを自動生成（**初回出力を必ず控えること**）
6. systemd サービス（`handsup.service`、メモリ上限220M）として登録・再起動 → ヘルスチェック

## API 仕様

ベースパス: `/api`

| メソッド | パス | 認証 | 説明 |
|---|---|---|---|
| `GET` | `/api/health` | — | ヘルスチェック |
| `POST` | `/api/auth/login` | — | 管理者ログイン。`{username, password}` → `{token}`（JWT, 7日間有効） |
| `GET` | `/api/rooms` | 管理者 | ルーム一覧（質問数付き） |
| `POST` | `/api/rooms` | 管理者 | ルーム作成。`{name}` → ルーム（slug自動採番） |
| `DELETE` | `/api/rooms/:slug` | 管理者 | ルーム削除（質問もカスケード削除） |
| `GET` | `/api/rooms/:slug/questions` | 任意 | 質問一覧。管理者はアーカイブ済みも含む全件、一般は未アーカイブのみ |
| `POST` | `/api/rooms/:slug/questions` | — | 質問投稿。`{content}`（最大500文字） |
| `PATCH` | `/api/questions/:id/like` | — | いいね +1 |
| `PATCH` | `/api/questions/:id/archive` | 管理者 | アーカイブ切替。`{archived?: boolean}`（省略時 `true`） |

管理者APIは `Authorization: Bearer <token>` ヘッダが必要です。

## データモデル（SQLite）

- **rooms**: `id`, `name`, `slug`, `created_at`
- **questions**: `id`, `room_id`(FK, ON DELETE CASCADE), `content`, `likes`, `is_archived`, `created_at`

## ライセンス

未定（個人プロジェクト）。
