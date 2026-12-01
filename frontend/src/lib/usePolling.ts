import { useEffect, useRef } from "react";

/**
 * 指定間隔でコールバックを実行する。タブが非表示の間はポーリングを止め、
 * Raspberry Pi 側の負荷を抑える。
 */
export function usePolling(callback: () => void, intervalMs: number) {
  const saved = useRef(callback);
  saved.current = callback;

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;

    const start = () => {
      if (timer) return;
      timer = setInterval(() => saved.current(), intervalMs);
    };
    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        saved.current(); // 復帰時に即時更新
        start();
      }
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intervalMs]);
}
