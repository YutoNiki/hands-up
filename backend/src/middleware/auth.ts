import type { Context, Next } from "hono";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export async function requireAdmin(c: Context, next: Next) {
  const header = c.req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

  if (!token) {
    return c.json({ error: "認証が必要です" }, 401);
  }

  try {
    jwt.verify(token, config.jwtSecret);
  } catch {
    return c.json({ error: "トークンが無効です" }, 401);
  }

  await next();
}
