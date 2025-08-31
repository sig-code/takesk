# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 開発環境とコマンド

### 必須コマンド
- **フルスタック開発**: `bun run dev` - 両サーバーを同時起動（Wrangler APIサーバー :8787 + Vite開発サーバー :5173）
- **プロダクションビルド**: `bun run build` - distディレクトリにビルド成果物を生成
- **デプロイ**: `bun run deploy` - ビルド後にWranglerでCloudflare Workersにデプロイ
- **型生成**: `bun run cf-typegen` - Cloudflare Workersの設定から型定義を生成

### 重要な注意事項
- **Bunランタイム使用**: このプロジェクトはnpmではなくBunを使用
- **開発時のAPI接続**: Vite devサーバーは `/api` を `http://localhost:8787` にプロキシ
- **並列実行**: `dev`コマンドはシェル演算子`&`でWranglerとViteを同時起動
- **ポート設定**: wrangler.jsonc でAPIサーバーポートを8787に固定

## アーキテクチャ

### フルスタック構成
Cloudflare Workers (Hono) + React SPA のフルスタック CRUD アプリケーション

**フロントエンド**
- `src/client/App.tsx` - タスク管理のCRUD UIを実装
- `src/client/api.ts` - API v3クライアント関数（型安全なAPI通信）
- React 19 + TypeScript、インライン編集とリアルタイム更新

**バックエンド**
- `src/server/index.tsx` - メインサーバー（CORS設定、ルーティング、SPA配信）
- `src/server/routes/v3.tsx` - API v3専用ルーター（CRUDエンドポイント）
- メモリ内配列でタスクデータを管理（再起動時にリセット）

### API v3 設計
バージョニングされたRESTful API:
- `GET /api/v3/tasks` - 全タスク取得
- `POST /api/v3/tasks` - 新規タスク作成
- `PUT /api/v3/tasks/:id` - タスク更新
- `DELETE /api/v3/tasks/:id` - タスク削除

統一レスポンス形式: `{ success: boolean, data?: T, error?: string, version: "v3" }`

### データモデル
```typescript
interface Task {
  id: string
  title: string
  description: string
  completed: boolean
  createdAt: string
  updatedAt: string
}
```

### 重要な設定ファイル
- `vite.config.ts` - API プロキシ設定 (`/api` → `localhost:8787`)
- `wrangler.jsonc` - Cloudflare Workers設定、Static Assets設定、環境変数
- 型定義は `src/server/routes/v3.tsx` と `src/client/api.ts` で共有

### Static Assets とCORS設定
- **Static Assets**: `wrangler.jsonc` の `assets` 設定で `/dist` ディレクトリを自動配信
- **SPA フォールバック**: `not_found_handling: "single-page-application"` で自動処理
- **CORS設定**: 環境変数 `CORS_ORIGIN` で動的に設定（開発環境: localhost:5173、本番環境: workers.dev URL）
- **重要**: `serveStatic` は非推奨のため使用禁止（`__STATIC_CONTENT_MANIFEST` エラーの原因）

### デプロイメント
- **開発**: `bun run dev`で両サーバー同時起動（Vite + Wrangler dev）
- **本番**: Cloudflare Workers + Static Assets（API + 静的ファイル自動配信 + SPAフォールバック）