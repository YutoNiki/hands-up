import { Hand } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid place-items-center w-9 h-9 rounded-xl bg-accent text-white shadow-soft rotate-[-6deg]">
        <Hand size={19} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-xl font-bold tracking-tight text-ink">
          Hands<span className="text-coral">Up</span>
        </span>
      )}
    </div>
  );
}
