// いいねは匿名のためサーバー側で個人を識別しない。
// 同一端末での二重いいねを防ぐため、押した質問IDを localStorage に保持する。
const KEY = "livequ_liked";

function readSet(): Set<number> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch {
    return new Set();
  }
}

export function hasLiked(id: number): boolean {
  return readSet().has(id);
}

export function rememberLike(id: number): void {
  const set = readSet();
  set.add(id);
  localStorage.setItem(KEY, JSON.stringify([...set]));
}
