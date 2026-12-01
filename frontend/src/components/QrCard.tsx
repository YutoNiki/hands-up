import { QRCodeCanvas } from "qrcode.react";
import { Check, Copy, Download } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "./Button";

interface Props {
  slug: string;
  roomName: string;
}

export function QrCard({ slug, roomName }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const joinUrl = `${window.location.origin}/r/${slug}`;

  const download = () => {
    const canvas = wrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `handsup-${slug}.png`;
    a.click();
  };

  const copy = async () => {
    await navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="glass rounded-xl2 p-6 flex flex-col items-center text-center">
      <div ref={wrapRef} className="rounded-2xl bg-white p-4 shadow-soft">
        <QRCodeCanvas
          value={joinUrl}
          size={176}
          level="M"
          marginSize={1}
          fgColor="#1a1523"
          bgColor="#ffffff"
        />
      </div>
      <p className="mt-4 text-sm text-ink-soft">スマホで読み取って参加</p>
      <code className="mt-2 text-xs text-accent bg-accent-soft rounded-md px-2 py-1 break-all">
        {joinUrl}
      </code>
      <div className="mt-4 flex gap-2 w-full">
        <Button variant="soft" onClick={copy} className="flex-1">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "コピー済み" : "リンクをコピー"}
        </Button>
        <Button onClick={download} className="flex-1">
          <Download size={15} />
          QRを保存
        </Button>
      </div>
      <span className="sr-only">{roomName}</span>
    </div>
  );
}
