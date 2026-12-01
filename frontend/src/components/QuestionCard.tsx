import { AnimatePresence, motion } from "framer-motion";
import { ArrowBigUp, Archive, ArchiveRestore } from "lucide-react";
import { useState } from "react";
import type { Question } from "../lib/types";

interface Props {
  question: Question;
  liked: boolean;
  rank: number;
  onLike: (id: number) => void;
  // 管理者用
  admin?: boolean;
  onToggleArchive?: (q: Question) => void;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "たった今";
  if (min < 60) return `${min}分前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}時間前`;
  return `${Math.floor(hr / 24)}日前`;
}

export function QuestionCard({ question, liked, rank, onLike, admin, onToggleArchive }: Props) {
  const [burst, setBurst] = useState(0);

  const handleLike = () => {
    if (liked) return;
    setBurst((n) => n + 1);
    onLike(question.id);
  };

  const isTop = rank === 0 && question.likes > 0;

  return (
    <motion.li
      layout
      layoutId={`q-${question.id}`}
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: question.isArchived ? 0.55 : 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 500, damping: 38, mass: 0.8 }}
      className={`card rounded-xl2 p-4 flex gap-3.5 items-start ${
        isTop ? "ring-1 ring-accent/30" : ""
      }`}
    >
      {/* いいねボタン */}
      <button
        onClick={handleLike}
        disabled={liked}
        aria-label="いいね"
        className={`relative shrink-0 flex flex-col items-center gap-0.5 rounded-2xl px-3 py-2 transition-colors ${
          liked
            ? "bg-coral-soft text-coral cursor-default"
            : "bg-canvas hover:bg-accent-soft text-ink-soft hover:text-accent"
        }`}
      >
        <motion.span
          key={burst}
          animate={
            burst > 0
              ? { scale: [1, 1.5, 0.85, 1.15, 1], rotate: [0, -8, 6, -3, 0] }
              : {}
          }
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <ArrowBigUp
            size={22}
            strokeWidth={2.3}
            fill={liked ? "currentColor" : "none"}
          />
        </motion.span>
        <motion.span layout className="text-sm font-bold tabular-nums">
          {question.likes}
        </motion.span>

        {/* いいね時に飛び散る粒 */}
        <AnimatePresence>
          {burst > 0 && (
            <motion.span
              key={`spark-${burst}`}
              className="pointer-events-none absolute inset-0"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            >
              {[...Array(6)].map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-3 h-1 w-1 rounded-full bg-coral"
                  initial={{ x: 0, y: 0, opacity: 1 }}
                  animate={{
                    x: Math.cos((i / 6) * Math.PI * 2) * 22,
                    y: Math.sin((i / 6) * Math.PI * 2) * 22 - 4,
                    opacity: 0,
                  }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              ))}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* 本文 */}
      <div className="min-w-0 flex-1">
        <p className="text-ink leading-relaxed whitespace-pre-wrap break-words">
          {question.content}
        </p>
        <div className="mt-2 flex items-center gap-3 text-xs text-ink-faint">
          <span>{timeAgo(question.createdAt)}</span>
          {isTop && <span className="text-accent font-medium">🔥 注目の質問</span>}
          {question.isArchived && <span className="text-coral font-medium">アーカイブ済み</span>}
        </div>
      </div>

      {/* 管理者アクション */}
      {admin && onToggleArchive && (
        <button
          onClick={() => onToggleArchive(question)}
          title={question.isArchived ? "復元" : "アーカイブ"}
          className="shrink-0 grid place-items-center w-9 h-9 rounded-xl text-ink-faint hover:text-ink hover:bg-black/[0.04] transition-colors"
        >
          {question.isArchived ? <ArchiveRestore size={18} /> : <Archive size={18} />}
        </button>
      )}
    </motion.li>
  );
}
