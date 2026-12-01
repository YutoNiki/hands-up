import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Loader2, MessagesSquare, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminShell } from "../../components/AdminShell";
import { Button } from "../../components/Button";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useToast } from "../../components/Toast";
import { ApiError, api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Room } from "../../lib/types";

export function DashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [target, setTarget] = useState<Room | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      const { rooms } = await api.listRooms();
      setRooms(rooms);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate("/admin/login");
        return;
      }
      toast.error("ルームの取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const { room } = await api.createRoom(trimmed);
      setName("");
      setRooms((prev) => [room, ...prev]);
      toast.success("ルームを作成しました");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "作成に失敗しました");
    } finally {
      setCreating(false);
    }
  };

  const deleteRoom = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      await api.deleteRoom(target.slug);
      setRooms((prev) => prev.filter((r) => r.id !== target.id));
      toast.success("ルームを削除しました");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "削除に失敗しました");
    } finally {
      setDeleting(false);
      setTarget(null);
    }
  };

  return (
    <AdminShell>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink">ダッシュボード</h1>
        <p className="mt-1 text-ink-soft">ルームを作成し、参加用のQRコードを配布しましょう。</p>
      </div>

      {/* 新規作成 */}
      <form onSubmit={create} className="glass rounded-xl2 p-4 flex flex-col sm:flex-row gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ルーム名 (例: データベース概論 第3回)"
          className="flex-1 rounded-2xl border border-line bg-white/80 px-4 py-3 text-ink placeholder:text-ink-faint outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
        />
        <Button type="submit" className="py-3 px-6" disabled={!name.trim() || creating}>
          {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          作成する
        </Button>
      </form>

      {/* 一覧 */}
      <div className="mt-8">
        {loading ? (
          <div className="flex justify-center py-16 text-ink-faint">
            <Loader2 className="animate-spin" />
          </div>
        ) : rooms.length === 0 ? (
          <div className="text-center py-16 text-ink-faint">
            <MessagesSquare size={40} className="mx-auto mb-3 opacity-60" />
            <p className="font-medium text-ink-soft">まだルームがありません</p>
            <p className="text-sm mt-1">上のフォームから最初のルームを作成してください。</p>
          </div>
        ) : (
          <ul className="grid sm:grid-cols-2 gap-3">
            <AnimatePresence initial={false}>
              {rooms.map((room) => (
                <motion.li
                  key={room.id}
                  layout
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/admin/rooms/${room.slug}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") navigate(`/admin/rooms/${room.slug}`);
                    }}
                    className="relative w-full text-left card rounded-xl2 p-5 hover:shadow-lift hover:-translate-y-0.5 transition-all group cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-ink leading-snug pr-6">
                        {room.name}
                      </h3>
                      <ChevronRight
                        size={18}
                        className="shrink-0 mt-1 text-ink-faint group-hover:text-accent group-hover:translate-x-0.5 transition-all"
                      />
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-sm text-ink-faint">
                      <code className="rounded-md bg-accent-soft px-2 py-0.5 text-accent text-xs">
                        {room.slug}
                      </code>
                      <span className="inline-flex items-center gap-1">
                        <MessagesSquare size={14} />
                        {room.questionCount ?? 0}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTarget(room);
                      }}
                      title="ルームを削除"
                      className="absolute bottom-3 right-3 grid place-items-center w-8 h-8 rounded-lg text-ink-faint opacity-0 group-hover:opacity-100 hover:text-coral hover:bg-coral-soft transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={target !== null}
        danger
        busy={deleting}
        title="ルームを削除しますか？"
        message={`「${target?.name ?? ""}」と、投稿されたすべての質問（${target?.questionCount ?? 0}件）が完全に削除されます。この操作は取り消せません。`}
        confirmLabel="削除する"
        onConfirm={deleteRoom}
        onCancel={() => setTarget(null)}
      />
    </AdminShell>
  );
}
