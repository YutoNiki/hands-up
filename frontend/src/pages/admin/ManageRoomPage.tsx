import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2, Eye, EyeOff, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { Logo } from "../../components/Logo";
import { QrCard } from "../../components/QrCard";
import { QuestionCard } from "../../components/QuestionCard";
import { useToast } from "../../components/Toast";
import { ApiError, api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { usePolling } from "../../lib/usePolling";
import type { Question, Room } from "../../lib/types";

function sortQuestions(list: Question[]): Question[] {
  return [...list].sort((a, b) => {
    if (b.likes !== a.likes) return b.likes - a.likes;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function ManageRoomPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { logout } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [{ rooms }, { questions }] = await Promise.all([
        api.listRooms(),
        api.listQuestions(slug, true),
      ]);
      setRoom(rooms.find((r) => r.slug === slug) ?? null);
      setQuestions(sortQuestions(questions));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate("/admin/login");
        return;
      }
    } finally {
      setLoading(false);
    }
  }, [slug, logout, navigate]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  usePolling(refresh, 5000);

  const toggleArchive = async (q: Question) => {
    const next = !q.isArchived;
    setQuestions((prev) =>
      sortQuestions(prev.map((x) => (x.id === q.id ? { ...x, isArchived: next } : x)))
    );
    try {
      await api.setArchived(q.id, next);
      toast.success(next ? "アーカイブしました" : "復元しました");
    } catch {
      toast.error("操作に失敗しました");
      void refresh();
    }
  };

  const deleteRoom = async () => {
    setDeleting(true);
    try {
      await api.deleteRoom(slug);
      toast.success("ルームを削除しました");
      navigate("/admin");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "削除に失敗しました");
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const visible = useMemo(
    () => (showArchived ? questions : questions.filter((q) => !q.isArchived)),
    [questions, showArchived]
  );

  const archivedCount = questions.filter((q) => q.isArchived).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 glass border-x-0 border-t-0">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            to="/admin"
            className="flex items-center gap-2 text-ink-soft hover:text-ink transition-colors"
          >
            <ArrowLeft size={18} />
            <Logo compact />
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-24 text-ink-faint">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <div className="grid lg:grid-cols-[300px_1fr] gap-8 items-start">
            {/* 左: ルーム情報 + QR */}
            <div className="lg:sticky lg:top-24 space-y-4">
              <div>
                <h1 className="font-display text-2xl font-bold text-ink leading-snug">
                  {room?.name ?? "ルーム"}
                </h1>
                <p className="mt-1 text-sm text-ink-faint">{questions.length}件の質問</p>
              </div>
              {room && <QrCard slug={room.slug} roomName={room.name} />}

              <button
                onClick={() => setConfirmDelete(true)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-coral hover:bg-coral-soft transition-colors"
              >
                <Trash2 size={15} />
                このルームを削除
              </button>
            </div>

            {/* 右: 質問管理 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-ink">質問一覧</h2>
                <Button
                  variant="ghost"
                  onClick={() => setShowArchived((v) => !v)}
                  className="text-xs"
                >
                  {showArchived ? <EyeOff size={14} /> : <Eye size={14} />}
                  アーカイブ{showArchived ? "を隠す" : `を表示 (${archivedCount})`}
                </Button>
              </div>

              {visible.length === 0 ? (
                <div className="text-center py-16 text-ink-faint card rounded-xl2">
                  <p className="font-medium text-ink-soft">表示する質問がありません</p>
                </div>
              ) : (
                <motion.ul layout className="space-y-3">
                  <AnimatePresence initial={false}>
                    {visible.map((q, i) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        rank={i}
                        liked={false}
                        onLike={() => {}}
                        admin
                        onToggleArchive={toggleArchive}
                      />
                    ))}
                  </AnimatePresence>
                </motion.ul>
              )}
            </div>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmDelete}
        danger
        busy={deleting}
        title="ルームを削除しますか？"
        message={`「${room?.name ?? ""}」と、投稿されたすべての質問（${questions.length}件）が完全に削除されます。この操作は取り消せません。`}
        confirmLabel="削除する"
        onConfirm={deleteRoom}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
