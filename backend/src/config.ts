import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const adminPassword = process.env.ADMIN_PASSWORD ?? "admin1234";

export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? path.join(__dirname, "..", "data", "livequ.db"),
  jwtSecret: process.env.JWT_SECRET ?? "dev-secret-change-me",
  jwtExpiresIn: "7d" as const,
  adminUsername: process.env.ADMIN_USERNAME ?? "admin",
  // 起動時に一度だけハッシュ化し、リクエストごとの再計算を避ける
  adminPasswordHash: bcrypt.hashSync(adminPassword, 10),
};
