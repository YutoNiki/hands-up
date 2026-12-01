import { Hono } from "hono";
import { db } from "../db/index.js";
import type { RoomRow } from "../db/types.js";
import { requireAdmin } from "../middleware/auth.js";
import { generateSlug } from "../utils/slug.js";

export const roomRoutes = new Hono();

roomRoutes.get("/", requireAdmin, (c) => {
  const rooms = db
    .prepare(
      `SELECT r.id, r.name, r.slug, r.created_at,
              COUNT(q.id) AS question_count
       FROM rooms r
       LEFT JOIN questions q ON q.room_id = r.id
       GROUP BY r.id
       ORDER BY r.created_at DESC`
    )
    .all() as (RoomRow & { question_count: number })[];

  return c.json({
    rooms: rooms.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      createdAt: r.created_at,
      questionCount: r.question_count,
    })),
  });
});

roomRoutes.post("/", requireAdmin, async (c) => {
  const body = await c.req.json<{ name?: string }>().catch(() => null);
  const name = body?.name?.trim();

  if (!name) {
    return c.json({ error: "nameが必要です" }, 400);
  }

  let slug = generateSlug();
  const slugExists = db.prepare("SELECT 1 FROM rooms WHERE slug = ?");
  while (slugExists.get(slug)) {
    slug = generateSlug();
  }

  const result = db.prepare("INSERT INTO rooms (name, slug) VALUES (?, ?)").run(name, slug);
  const room = db.prepare("SELECT id, name, slug, created_at FROM rooms WHERE id = ?").get(result.lastInsertRowid) as RoomRow;

  return c.json(
    {
      room: {
        id: room.id,
        name: room.name,
        slug: room.slug,
        createdAt: room.created_at,
      },
    },
    201
  );
});

// DELETE /api/rooms/:slug — ルーム削除（管理者用）。質問も FK の ON DELETE CASCADE で連動削除される。
roomRoutes.delete("/:slug", requireAdmin, (c) => {
  const slug = c.req.param("slug");
  const result = db.prepare("DELETE FROM rooms WHERE slug = ?").run(slug);

  if (result.changes === 0) {
    return c.json({ error: "ルームが見つかりません" }, 404);
  }

  return c.json({ ok: true });
});
