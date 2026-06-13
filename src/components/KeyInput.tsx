"use client";

interface KeyInputProps {
  value: string;
  onChange: (value: string) => void;
  keyType: string | null;
  connected: boolean;
}

const KEY_BADGES: Record<string, { label: string; className: string }> = {
  live: { label: "LIVE — CRITICAL", className: "bg-red-500/20 text-red-400 border-red-800" },
  test: { label: "TEST — SAFE FOR LAB", className: "bg-yellow-500/20 text-yellow-400 border-yellow-800" },
  restricted: { label: "RESTRICTED", className: "bg-orange-500/20 text-orange-400 border-orange-800" },
  unknown: { label: "UNKNOWN FORMAT", className: "bg-zinc-500/20 text-zinc-400 border-zinc-700" },
};

export function KeyInput({ value, onChange, keyType, connected }: KeyInputProps) {
  const badge = keyType ? KEY_BADGES[keyType] : null;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
      <label className="mb-2 block font-mono text-xs uppercase tracking-wider text-zinc-500">
        Victim Stripe Secret Key
      </label>
      <div className="flex gap-3">
        <input
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="sk_live_... or sk_test_..."
          className="flex-1 rounded border border-zinc-700 bg-zinc-950 px-4 py-3 font-mono text-sm text-green-300 placeholder:text-zinc-600 focus:border-green-600 focus:outline-none"
          autoComplete="off"
          spellCheck={false}
        />
        {connected && (
          <div className="flex items-center gap-2 rounded border border-green-800 bg-green-950 px-4 font-mono text-xs text-green-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            connected
          </div>
        )}
      </div>

      {badge && value.length > 10 && (
        <div className="mt-3 flex items-center gap-3">
          <span
            className={`rounded border px-2 py-1 font-mono text-[10px] font-bold uppercase ${badge.className}`}
          >
            {badge.label}
          </span>
          {keyType === "live" && (
            <p className="text-xs text-red-400/80">
              Live key detected. Destructive actions require explicit confirmation.
            </p>
          )}
        </div>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-zinc-600">
        Key is sent to your local server only — never stored. Use{" "}
        <code className="text-yellow-600">sk_test_</code> keys for safe practice.
      </p>
    </div>
  );
}
