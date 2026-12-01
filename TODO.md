# 開発タスク

## フェーズ 1: セットアップと基礎構築
- [x] バックエンドプロジェクトの初期化 (Hono + SQLite)
- [x] フロントエンドプロジェクトの初期化 (Vite + React + Tailwind CSS)
- [x] データベーススキーマの作成 (Room, Questionテーブル)

## フェーズ 2: バックエンドAPIの実装
- [x] GET /api/rooms - ルーム一覧取得
- [x] POST /api/rooms - ルーム作成
- [x] GET /api/rooms/:slug/questions - 特定ルームの質問一覧取得
- [x] POST /api/rooms/:slug/questions - 質問投稿
- [x] PATCH /api/questions/:id/like - いいね追加
- [x] PATCH /api/questions/:id/archive - 質問のアーカイブ（管理者用）
- [x] POST /api/auth/login - 管理者ログイン認証 (JWT)

## フェーズ 3: フロントエンドの実装（管理者画面）
- [x] ログイン画面の作成
- [x] ダッシュボード作成 (ルーム一覧、新規作成)
- [x] ルーム作成時のQRコード生成とダウンロード機能 (qrcode.react)
- [x] 質問管理画面 (アーカイブ機能)

## フェーズ 4: フロントエンドの実装（一般ユーザー画面）
- [x] ルーム参加画面のUI作成
- [x] 質問投稿フォームの作成
- [x] 質問一覧の表示 (Framer Motionを使ったソートアニメーション)
- [x] いいねボタンとインタラクションの実装
- [x] リアルタイム更新の実装 (定期的なポーリングまたはWebSocket) — タブ非表示時に停止する4〜5秒ポーリング

## フェーズ 5: デザインのブラッシュアップ
- [x] Tailwind CSSを用いたモダンで洗練されたスタイリング（Glassmorphismの導入）
- [x] アニメーションのチューニング
- [ ] レスポンシブデザインの確認（実機での最終確認は未実施）

## フェーズ 6: デプロイスクリプトの作成
- [x] 開発マシンでビルドし、SSH経由でRaspberry Piへファイルを転送するシェルスクリプトの作成 (deploy/deploy.sh)
- [x] ラズパイ上での起動スクリプト (systemd) の作成 (deploy/handsup.service)

### デプロイ実績メモ
- 実機は **aarch64 (Debian 13, 約512MB RAM)** — Pi Zero 2 W 相当。claude.md 記載の ARMv6 ではなかった。
- 母艦(x86_64)でビルド → rsync転送 → Pi上で `npm install --omit=dev`(native better-sqlite3をarm64ビルド、初回のみ約16分) → systemd起動。
- 稼働メモリ RSS 約60MB。`http://10.203.7.219:3000/` で公開中。
- 管理者パスワードは Pi の `~/handsup/backend/.env` に格納（初回デプロイ時に自動生成）。
