"use client";

import { useState } from "react";
import {
  LAB_ACTIONS,
  CATEGORY_LABELS,
  SEVERITY_COLORS,
  type ActionCategory,
  type LabAction,
} from "@/lib/actions";

interface LogEntry {
  id: string;
  action: string;
  success: boolean;
  timestamp: string;
  result: unknown;
  error?: string;
}

interface ActionPanelProps {
  secretKey: string;
  keyType: string;
  onLog: (entry: LogEntry) => void;
}

export function ActionPanel({ secretKey, keyType, onLog }: ActionPanelProps) {
  const [activeCategory, setActiveCategory] = useState<ActionCategory>("recon");
  const [loading, setLoading] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, Record<string, string>>>({});
  const [confirmDialog, setConfirmDialog] = useState<LabAction | null>(null);

  const categories = Object.keys(CATEGORY_LABELS) as ActionCategory[];
  const filtered = LAB_ACTIONS.filter((a) => a.category === activeCategory);

  async function runAction(action: LabAction, confirmed = false) {
    if (!secretKey) return;

    if (action.destructive && keyType === "live" && !confirmed) {
      setConfirmDialog(action);
      return;
    }

    setLoading(action.id);
    setConfirmDialog(null);

    const params: Record<string, string | number> = {};
    const fields = formValues[action.id] ?? {};
    for (const [k, v] of Object.entries(fields)) {
      if (v !== "") {
        const field = action.fields?.find((f) => f.name === k);
        params[k] = field?.type === "number" ? Number(v) : v;
      }
    }

    try {
      const res = await fetch("/api/lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: secretKey,
          action: action.id,
          params,
          confirmed,
        }),
      });
      const data = await res.json();

      onLog({
        id: crypto.randomUUID(),
        action: action.name,
        success: data.success,
        timestamp: data.meta?.timestamp ?? new Date().toISOString(),
        result: data.data ?? data,
        error: data.error,
      });
    } catch (err) {
      onLog({
        id: crypto.randomUUID(),
        action: action.name,
        success: false,
        timestamp: new Date().toISOString(),
        result: null,
        error: err instanceof Error ? err.message : "Request failed",
      });
    } finally {
      setLoading(null);
    }
  }

  function updateField(actionId: string, field: string, value: string) {
    setFormValues((prev) => ({
      ...prev,
      [actionId]: { ...prev[actionId], [field]: value },
    }));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded border px-3 py-1.5 font-mono text-xs transition-colors ${
              activeCategory === cat
                ? "border-green-500 bg-green-500/10 text-green-400"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {filtered.map((action) => (
          <div
            key={action.id}
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-mono text-sm font-semibold text-zinc-100">
                  {action.name}
                  {action.destructive && (
                    <span className="ml-2 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-400">
                      destructive
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-xs text-zinc-500">{action.description}</p>
                <p className="mt-2 rounded border border-zinc-800 bg-zinc-950/80 px-2 py-1.5 text-[11px] leading-relaxed text-amber-500/90">
                  <span className="font-bold text-amber-400">Impact: </span>
                  {action.impact}
                </p>
              </div>
              <span
                className={`shrink-0 font-mono text-[10px] uppercase ${SEVERITY_COLORS[action.severity]}`}
              >
                {action.severity}
              </span>
            </div>

            {action.fields && action.fields.length > 0 && (
              <div className="mb-3 grid gap-2 sm:grid-cols-2">
                {action.fields.map((field) => (
                  <div key={field.name}>
                    <label className="mb-1 block font-mono text-[10px] uppercase text-zinc-500">
                      {field.label}
                      {field.required && <span className="text-red-400"> *</span>}
                    </label>
                    <input
                      type={field.type === "number" ? "number" : "text"}
                      placeholder={field.placeholder}
                      value={formValues[action.id]?.[field.name] ?? ""}
                      onChange={(e) =>
                        updateField(action.id, field.name, e.target.value)
                      }
                      className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-xs text-green-300 placeholder:text-zinc-600 focus:border-green-600 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => runAction(action)}
              disabled={loading === action.id}
              className={`rounded px-4 py-2 font-mono text-xs transition-colors disabled:opacity-50 ${
                action.destructive
                  ? "border border-red-800 bg-red-950 text-red-400 hover:bg-red-900"
                  : "border border-green-800 bg-green-950 text-green-400 hover:bg-green-900"
              }`}
            >
              {loading === action.id ? "executing..." : `> execute ${action.id}`}
            </button>
          </div>
        ))}
      </div>

      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="max-w-md rounded-lg border border-red-800 bg-zinc-950 p-6">
            <h3 className="font-mono text-lg font-bold text-red-400">
              ⚠ LIVE KEY WARNING
            </h3>
            <p className="mt-3 text-sm text-zinc-400">
              You are about to run <strong className="text-red-300">{confirmDialog.name}</strong>{" "}
              against a <strong className="text-red-300">LIVE</strong> Stripe key. This will
              make real changes to a production account.
            </p>
            <p className="mt-2 text-xs text-zinc-600">
              Only proceed if you own this account and are conducting authorized security
              testing. Otherwise, rotate the key immediately.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => runAction(confirmDialog, true)}
                className="rounded bg-red-600 px-4 py-2 font-mono text-xs text-white hover:bg-red-500"
              >
                Confirm — execute on live
              </button>
              <button
                onClick={() => setConfirmDialog(null)}
                className="rounded border border-zinc-700 px-4 py-2 font-mono text-xs text-zinc-400 hover:text-zinc-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
