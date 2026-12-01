# LiveQ Clone Project

## プロジェクト概要
授業中に匿名で質問を募集・閲覧できるWebアプリケーション。
リソースの厳しいRaspberry Pi Zero W（ARMv6, 512MB RAM）上で稼働させ、Cloudflare Tunnel経由で公開することを前提とする。

## 技術スタック
- Frontend: React (Vite), Tailwind CSS, Framer Motion, Lucide React (Icons), qrcode.react
- Backend: Node.js, Hono (軽量フレームワーク), SQLite (better-sqlite3)
- 通信: REST API + WebSocket (または短い間隔のポーリング)
- デプロイ: SSH経由でRaspberry Pi Zero Wへ送信し、ローカルで実行

## デザイン・UI規約
- AIが生成したような典型的なUIを避け、洗練されたモダンなデザイン（例：Glassmorphism、洗練されたグラデーション背景、適切な余白）を採用すること。
- Framer Motionを利用し、リストの並び替え（AnimatePresence）、いいね時のバウンス、ページ遷移に滑らかなアニメーションを実装すること。
- レスポンシブ対応必須（主にスマートフォンからのアクセスを想定）。

## アーキテクチャと制約
- Raspberry Pi Zero W上で動くため、バックエンドは極力メモリ消費を抑えること。
- ビルドプロセスもラズパイ上では重いため、フロントエンドのビルドは開発マシン（母艦）で行い、静的ファイルをバックエンドから配信、または母艦からビルド済みアセットをSSHで送る構成にする。
- データベースは単一のSQLiteファイルを使用。

## データモデル
- `Room`: id, name, slug (URL用), created_at
- `Question`: id, room_id, content, likes, is_archived, created_at
