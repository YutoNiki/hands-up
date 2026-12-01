import { Hono } from "hono";
import jwt from "jsonwebtoken";
import { db } from "../db/index.js";
import { config } from "../config.js";
import { requireAdmin } from "../middleware/auth.js";
import { toQuestionDto, type QuestionRow, type RoomRow } from "../db/types.js";

export const questionRoutes = new Hono();

function isAdminRequest(authHeader: string | undefined): boolean {
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice("Bearer ".length) : null;
  if (!token) return false;
  try {
    jwt.verify(token, config.jwtSecret);
    return true;
  } catch {
    return false;
  }
}

// GET /api/rooms/:slug/questions
// 一般ユーザーはアーカイブ済みを除いた質問一覧を、管理者(有効なJWT)は全件を取得できる
questionRoutes.get("/rooms/:slug/questions", (c) => {
  const slug = c.req.param("slug");
  const room = db.prepare("SELECT id FROM rooms WHERE slug = ?").get(slug) as Pick<RoomRow, "id"> | undefined;

  if (!room) {
    return c.json({ error: "ルームが見つかりません" }, 404);
  }

  const admin = isAdminRequest(c.req.header("Authorization"));

  const rows = (
    admin
      ? db
          .prepare("SELECT * FROM questions WHERE room_id = ? ORDER BY likes DESC, created_at ASC")
          .all(room.id)
      : db
          .prepare(
            "SELECT * FROM questions WHERE room_id = ? AND is_archived = 0 ORDER BY likes DESC, created_at ASC"
          )
          .all(room.id)
  ) as QuestionRow[];

  return c.json({ questions: rows.map(toQuestionDto) });
});

// POST /api/rooms/:slug/questions
questionRoutes.post("/rooms/:slug/questions", async (c) => {
  const slug = c.req.param("slug");
  const room = db.prepare("SELECT id FROM rooms WHERE slug = ?").get(slug) as Pick<RoomRow, "id"> | undefined;

  if (!room) {
    return c.json({ error: "ルームが見つかりません" }, 404);
  }

  const body = await c.req.json<{ content?: string }>().catch(() => null);
  const content = body?.content?.trim();

  if (!content) {
    return c.json({ error: "contentが必要です" }, 400);
  }

  if (content.length > 500) {
    return c.json({ error: "質問は500文字以内で入力してください" }, 400);
  }

  const result = db.prepare("INSERT INTO questions (room_id, content) VALUES (?, ?)").run(room.id, content);
  const row = db.prepare("SELECT * FROM questions WHERE id = ?").get(result.lastInsertRowid) as QuestionRow;

  return c.json({ question: toQuestionDto(row) }, 201);
});

// PATCH /api/questions/:id/like
questionRoutes.patch("/questions/:id/like", (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    return c.json({ error: "不正なIDです" }, 400);
  }

  const existing = db.prepare("SELECT * FROM questions WHERE id = ?").get(id) as QuestionRow | undefined;
  if (!existing) {
    return c.json({ error: "質問が見つかりません" }, 404);
  }

  db.prepare("UPDATE questions SET likes = likes + 1 WHERE id = ?").run(id);
  const row = db.prepare("SELECT * FROM questions WHERE id = ?").get(id) as QuestionRow;

  return c.json({ question: toQuestionDto(row) });
});

// PATCH /api/questions/:id/archive
questionRoutes.patch("/questions/:id/archive", requireAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) {
    return c.json({ error: "不正なIDです" }, 400);
  }

  const existing = db.prepare("SELECT * FROM questions WHERE id = ?").get(id) as QuestionRow | undefined;
  if (!existing) {
    return c.json({ error: "質問が見つかりません" }, 404);
  }

  const body = await c.req.json<{ archived?: boolean }>().catch(() => ({}) as { archived?: boolean });
  const archived = body.archived ?? true;

  db.prepare("UPDATE questions SET is_archived = ? WHERE id = ?").run(archived ? 1 : 0, id);
  const row = db.prepare("SELECT * FROM questions WHERE id = ?").get(id) as QuestionRow;

  return c.json({ question: toQuestionDto(row) });
});
