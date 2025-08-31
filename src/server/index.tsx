import { Hono } from 'hono'
import { cors } from 'hono/cors'
import v3Router from './routes/v3'

const app = new Hono()

// CORS設定
const corsOrigins = (c: any) => {
  const allowedOrigin = c.env?.CORS_ORIGIN || 'http://localhost:5173'
  return [allowedOrigin]
}

app.use('*', async (c, next) => {
  const corsMiddleware = cors({
    origin: corsOrigins(c),
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
  return corsMiddleware(c, next)
})

// API v3 ルーターをマウント
app.route('/api/v3', v3Router)

// ヘルスチェックAPI（既存）
app.get('/api/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 静的ファイルはwrangler.jsonc の assets 設定で自動配信される
// SPAフォールバックも not_found_handling: "single-page-application" で自動処理される

export default app
