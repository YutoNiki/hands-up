import { Hono } from "hono";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config.js";

export const authRoutes = new Hono();

authRoutes.post("/login", async (c) => {
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => null);

  if (!body?.username || !body?.password) {
    return c.json({ error: "usernameとpasswordが必要です" }, 400);
  }

  const usernameMatches = body.username === config.adminUsername;
  const passwordMatches = bcrypt.compareSync(body.password, config.adminPasswordHash);

  if (!usernameMatches || !passwordMatches) {
    return c.json({ error: "ユーザー名またはパスワードが違います" }, 401);
  }

  const token = jwt.sign({ sub: config.adminUsername, role: "admin" }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });

  return c.json({ token });
});
