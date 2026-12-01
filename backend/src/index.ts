import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { authRoutes } from "./routes/auth.js";
import { roomRoutes } from "./routes/rooms.js";
import { questionRoutes } from "./routes/questions.js";
import { config } from "./config.js";
import "./db/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Hono();

app.use("*", logger());
app.use("/api/*", cors());

app.get("/api/health", (c) => c.json({ status: "ok" }));

app.route("/api/auth", authRoutes);
app.route("/api/rooms", roomRoutes);
app.route("/api", questionRoutes);

// --- 静的フロントエンド配信 (母艦でビルドした frontend/dist を配信) ---
const staticRoot = process.env.STATIC_DIR ?? path.join(__dirname, "..", "..", "frontend", "dist");
const hasStatic = fs.existsSync(path.join(staticRoot, "index.html"));

if (hasStatic) {
  const relRoot = path.relative(process.cwd(), staticRoot) || ".";
  // アセット等の実ファイルを配信
  app.use("/*", serveStatic({ root: relRoot }));
  // SPA フォールバック: API 以外の未知パスは index.html を返す
  app.get("*", serveStatic({ path: path.join(relRoot, "index.html") }));
} else {
  console.warn(`[static] ${staticRoot} が見つかりません。フロントは 'npm run dev' で別配信してください。`);
}

app.notFound((c) => c.json({ error: "Not Found" }, 404));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "Internal Server Error" }, 500);
});

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`LiveQ backend listening on http://localhost:${info.port}`);
});
