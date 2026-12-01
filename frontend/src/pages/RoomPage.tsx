import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Send, Loader2, Inbox } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";
import { QuestionCard } from "../components/QuestionCard";
import { useToast } from "../components/Toast";
import { ApiError, api } from "../lib/api";
import { hasLiked, rememberLike } from "../lib/likes";
import { usePolling } from "../lib/usePolling";
import type { Question } from "../lib/types";

function sortQuestions(list: Question[]): Question[] {
  return [...list].sort((a, b) => {
    if (b.likes !== a.likes) return b.likes - a.likes;
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

export function RoomPage() {
  const { slug = "" } = useParams();
  const toast = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "notfound">("loading");
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [likedVersion, setLikedVersion] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const { questions } = await api.listQuestions(slug);
      setQuestions(sortQuestions(questions));
      setStatus("ready");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setStatus("notfound");
      }
    }
  }, [slug]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  usePolling(refresh, 4000);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || posting) return;
    setPosting(true);
    try {
      const { question } = await api.postQuestion(slug, text);
      setContent("");
      setQuestions((prev) => sortQuestions([...prev, question]));
      toast.success("質問を投稿しました");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "投稿に失敗しました");
    } finally {
      setPosting(false);
    }
  };

  const like = async (id: number) => {
    if (hasLiked(id)) return;
    rememberLike(id);
    setLikedVersion((v) => v + 1);
    // 楽観的更新：即座に +1 して並び替え
    setQuestions((prev) =>
      sortQuestions(prev.map((q) => (q.id === id ? { ...q, likes: q.likes + 1 } : q)))
    );
    try {
      const { question } = await api.likeQuestion(id);
      setQuestions((prev) =>
        sortQuestions(prev.map((q) => (q.id === question.id ? question : q)))
      );
    } catch {
      toast.error("いいねに失敗しました");
    }
  };

  const likedIds = useMemo(() => {
    void likedVersion; // 依存関係のため
    return new Set(questions.filter((q) => hasLiked(q.id)).map((q) => q.id));
  }, [questions, likedVersion]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 glass border-x-0 border-t-0">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-ink-soft hover:text-ink transition-colors">
            <ArrowLeft size={18} />
            <Logo compact />
          </Link>
          <span className="text-xs text-ink-faint font-medium">
            {status === "ready" && `${questions.length}件の質問`}
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 pb-24">
        {status === "notfound" ? (
          <NotFound />
        ) : (
          <>
            {/* 投稿フォーム */}
            <motion.form
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={submit}
              className="mt-6 glass rounded-xl2 p-4"
            >
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(e);
                }}
                placeholder="気になっていること、聞きそびれたこと…匿名で質問してみましょう"
                maxLength={500}
                rows={3}
                className="w-full resize-none bg-transparent text-ink placeholder:text-ink-faint outline-none leading-relaxed"
              />
              <div className="flex items-center justify-between pt-2 border-t border-line/70">
                <span className="text-xs text-ink-faint tabular-nums">{content.length}/500</span>
                <Button type="submit" disabled={!content.trim() || posting}>
                  {posting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  投稿する
                </Button>
              </div>
            </motion.form>

            {/* 質問一覧 */}
            <div className="mt-6">
              {status === "loading" ? (
                <div className="flex justify-center py-16 text-ink-faint">
                  <Loader2 className="animate-spin" />
                </div>
              ) : questions.length === 0 ? (
                <Empty />
              ) : (
                <motion.ul layout className="space-y-3">
                  <AnimatePresence initial={false}>
                    {questions.map((q, i) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        rank={i}
                        liked={likedIds.has(q.id)}
                        onLike={like}
                      />
                    ))}
                  </AnimatePresence>
                </motion.ul>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Empty() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center py-16 text-ink-faint"
    >
      <Inbox size={40} className="mx-auto mb-3 opacity-60" />
      <p className="font-medium text-ink-soft">まだ質問がありません</p>
      <p className="text-sm mt-1">最初の質問を投稿してみましょう。</p>
    </motion.div>
  );
}

function NotFound() {
  return (
    <div className="text-center py-24">
      <p className="font-display text-2xl font-bold text-ink">ルームが見つかりません</p>
      <p className="mt-2 text-ink-soft">コードが正しいかご確認ください。</p>
      <Link to="/" className="inline-block mt-6">
        <Button variant="soft">トップに戻る</Button>
      </Link>
    </div>
  );
}
