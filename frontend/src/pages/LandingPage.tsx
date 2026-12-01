import { motion } from "framer-motion";
import { ArrowRight, MessageCircleQuestion, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Logo } from "../components/Logo";

export function LandingPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = code.trim().toLowerCase();
    if (slug) navigate(`/r/${encodeURIComponent(slug)}`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <button
          onClick={() => navigate("/admin/login")}
          className="text-sm text-ink-soft hover:text-ink transition-colors"
        >
          主催者ログイン
        </button>
      </header>

      <main className="flex-1 flex items-center">
        <div className="w-full max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-14 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full bg-coral-soft px-3.5 py-1.5 text-sm font-medium text-coral mb-6"
            >
              <Sparkles size={15} />
              匿名で、気兼ねなく質問を
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="font-display text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight text-ink"
            >
              手を挙げにくい
              <br />
              質問も、ここで。
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mt-5 text-lg text-ink-soft leading-relaxed max-w-md"
            >
              授業やイベントで、名前を出さずに質問を投稿。みんなの「いいね」で、聞きたい質問が自然と上に集まります。
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-8 flex items-center gap-6 text-sm text-ink-faint"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={16} /> 完全匿名
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircleQuestion size={16} /> 登録不要
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="glass rounded-xl2 p-8"
          >
            <h2 className="font-display text-2xl font-bold text-ink">ルームに参加</h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              主催者から共有されたコード、またはQRコードから参加できます。
            </p>
            <form onSubmit={join} className="mt-6 space-y-3">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="ルームコード (例: sunny-river-1234)"
                className="w-full rounded-2xl border border-line bg-white/80 px-4 py-3.5 text-ink placeholder:text-ink-faint outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
              />
              <Button type="submit" className="w-full py-3.5" disabled={!code.trim()}>
                参加する <ArrowRight size={17} />
              </Button>
            </form>
          </motion.div>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-6 py-8 text-sm text-ink-faint">
        HandsUp — 匿名質問プラットフォーム
      </footer>
    </div>
  );
}
