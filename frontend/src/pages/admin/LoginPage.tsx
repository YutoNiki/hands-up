import { motion } from "framer-motion";
import { Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { Logo } from "../../components/Logo";
import { useToast } from "../../components/Toast";
import { ApiError } from "../../lib/api";
import { useAuth } from "../../lib/auth";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await login(username, password);
      navigate("/admin");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "ログインに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-8">
          <Logo />
        </div>

        <div className="glass rounded-xl2 p-8">
          <div className="flex items-center gap-2 mb-1">
            <Lock size={18} className="text-accent" />
            <h1 className="font-display text-2xl font-bold text-ink">主催者ログイン</h1>
          </div>
          <p className="text-sm text-ink-soft mb-6">ルームの作成・管理を行います。</p>

          <form onSubmit={submit} className="space-y-3">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ユーザー名"
              autoComplete="username"
              className="w-full rounded-2xl border border-line bg-white/80 px-4 py-3 text-ink placeholder:text-ink-faint outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="パスワード"
              autoComplete="current-password"
              className="w-full rounded-2xl border border-line bg-white/80 px-4 py-3 text-ink placeholder:text-ink-faint outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
            />
            <Button type="submit" className="w-full py-3" disabled={loading || !username || !password}>
              {loading && <Loader2 size={16} className="animate-spin" />}
              ログイン
            </Button>
          </form>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-6 mx-auto block text-sm text-ink-faint hover:text-ink-soft transition-colors"
        >
          ← トップに戻る
        </button>
      </motion.div>
    </div>
  );
}
