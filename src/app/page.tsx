"use client";

import { useState, useMemo } from "react";
import { KeyInput } from "@/components/KeyInput";
import { ActionPanel } from "@/components/ActionPanel";
import { ActivityLog } from "@/components/ActivityLog";
import { classifyKey } from "@/lib/stripe";

interface LogEntry {
  id: string;
  action: string;
  success: boolean;
  timestamp: string;
  result: unknown;
  error?: string;
}

const CANNOT_DO = [
  "Log in to Stripe Dashboard",
  "Wire your Stripe balance to attacker's bank (no such API)",
  "Add attacker's bank as payout destination (requires Dashboard KYC)",
  "View full card numbers or CVVs",
  "Access your server or database",
];

const CAN_DO = [
  "Charge saved customer cards off-session (bills real customers)",
  "Use your account as a fraud mule (stolen cards → your account → chargebacks)",
  "Issue refunds (direct money OUT of your balance)",
  "Create checkout/payment links (launder payments through you)",
  "Transfer platform balance to Connect accounts (if platform)",
  "Cancel subscriptions, create fake invoices, exfiltrate all PII",
];

const MONEY_FLOW = [
  { action: "Refund", flow: "Your balance → customer's card", direct: true },
  { action: "Charge saved card", flow: "Customer's card → your balance", direct: false },
  { action: "Payment link / checkout", flow: "Buyer's card → your balance", direct: false },
  { action: "Stolen card + PaymentIntent", flow: "Stolen card → your balance → chargebacks", direct: false },
  { action: "Connect transfer", flow: "Your balance → connected acct_...", direct: "maybe" },
  { action: "Payout to bank", flow: "Only to pre-verified bank in Dashboard", direct: false },
];

export default function Home() {
  const [secretKey, setSecretKey] = useState("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showIntel, setShowIntel] = useState(true);

  const keyType = useMemo(() => {
    if (secretKey.length < 10) return null;
    return classifyKey(secretKey);
  }, [secretKey]);

  const connected = secretKey.startsWith("sk_") || secretKey.startsWith("rk_");

  function handleLog(entry: LogEntry) {
    setLogs((prev) => [entry, ...prev]);
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-300">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,255,100,0.03)_0%,_transparent_50%)]" />

      <header className="relative border-b border-zinc-800 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="font-mono text-lg font-bold text-green-400">
              stripe-key-compromise-lab
            </h1>
            <p className="font-mono text-[11px] text-zinc-600">
              educational security simulator — v1.0
            </p>
          </div>
          <div className="hidden items-center gap-2 font-mono text-[10px] text-zinc-600 sm:flex">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            local-only · no key persistence
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 py-6">
        <div className="mb-6 rounded-lg border border-amber-900/50 bg-amber-950/20 p-4">
          <p className="font-mono text-xs leading-relaxed text-amber-400/90">
            <strong className="text-amber-300">⚠ EDUCATIONAL USE ONLY.</strong> This lab
            demonstrates what an attacker can do with a leaked Stripe secret key. Only use
            keys you own. If a live key is exposed in production, rotate it immediately in
            the Stripe Dashboard.
          </p>
        </div>

        <KeyInput
          value={secretKey}
          onChange={setSecretKey}
          keyType={keyType}
          connected={connected}
        />

        {!connected ? (
          <div className="mt-8 rounded-lg border border-dashed border-zinc-800 p-12 text-center">
            <p className="font-mono text-sm text-zinc-600">
              Paste a Stripe secret key above to begin the compromise simulation.
            </p>
            <p className="mt-2 font-mono text-xs text-zinc-700">
              Recommended: use a test key (sk_test_...) from your Stripe Dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <ActionPanel
                secretKey={secretKey}
                keyType={keyType ?? "unknown"}
                onLog={handleLog}
              />
            </div>
            <div className="lg:col-span-2">
              <div className="sticky top-6 h-[calc(100vh-8rem)]">
                <ActivityLog entries={logs} onClear={() => setLogs([])} />
              </div>
            </div>
          </div>
        )}

        <section className="mt-10">
          <button
            onClick={() => setShowIntel(!showIntel)}
            className="font-mono text-xs text-zinc-500 hover:text-zinc-300"
          >
            {showIntel ? "▼" : "▶"} threat intelligence reference
          </button>

          {showIntel && (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-red-900/30 bg-red-950/10 p-4">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase text-red-400">
                  With sk_live_... an attacker CAN
                </h3>
                <ul className="space-y-1.5">
                  {CAN_DO.map((item) => (
                    <li key={item} className="flex gap-2 font-mono text-xs text-zinc-400">
                      <span className="text-red-500">+</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-green-900/30 bg-green-950/10 p-4">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase text-green-400">
                  With only the secret key they CANNOT
                </h3>
                <ul className="space-y-1.5">
                  {CANNOT_DO.map((item) => (
                    <li key={item} className="flex gap-2 font-mono text-xs text-zinc-400">
                      <span className="text-green-500">−</span> {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 md:col-span-2">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase text-zinc-400">
                  Where does the money actually go?
                </h3>
                <div className="space-y-2">
                  {MONEY_FLOW.map((item) => (
                    <div
                      key={item.action}
                      className="flex flex-wrap items-center gap-2 font-mono text-xs"
                    >
                      <span className="w-44 text-zinc-300">{item.action}</span>
                      <span className="text-zinc-600">→</span>
                      <span className="text-zinc-500">{item.flow}</span>
                      {item.direct === true && (
                        <span className="rounded bg-red-500/20 px-1.5 text-[10px] text-red-400">
                          direct loss
                        </span>
                      )}
                      {item.direct === "maybe" && (
                        <span className="rounded bg-orange-500/20 px-1.5 text-[10px] text-orange-400">
                          if Connect
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[11px] text-zinc-600">
                  Run &quot;Why Can&apos;t Attacker Steal Balance?&quot; in Abuse Scenarios for the full breakdown.
                </p>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 md:col-span-2">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase text-zinc-400">
                  If a live key is exposed — immediate response
                </h3>
                <ol className="grid gap-2 sm:grid-cols-2">
                  {[
                    "Rotate/revoke the key in Stripe Dashboard",
                    "Create a new live key and update all apps",
                    "Review API logs for suspicious activity",
                    "Audit refunds, customers, subscriptions, payment intents",
                    "Check Connect transfers if applicable",
                    "Investigate how the key leaked (GitHub, logs, frontend bundle, CI)",
                  ].map((step, i) => (
                    <li key={step} className="flex gap-2 font-mono text-xs text-zinc-500">
                      <span className="text-green-600">{i + 1}.</span> {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 md:col-span-2">
                <h3 className="mb-3 font-mono text-xs font-bold uppercase text-zinc-400">
                  Severity by key type
                </h3>
                <table className="w-full font-mono text-xs">
                  <thead>
                    <tr className="text-left text-zinc-600">
                      <th className="pb-2 pr-4">Key</th>
                      <th className="pb-2">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="text-zinc-400">
                    <tr>
                      <td className="py-1 pr-4 text-zinc-500">pk_live_...</td>
                      <td className="text-green-500">Low — intended to be public</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-4 text-yellow-600">sk_test_...</td>
                      <td className="text-yellow-500">Medium — test env compromise</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-4 text-red-500">sk_live_...</td>
                      <td className="text-red-500">Critical</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-4 text-orange-500">rk_live_...</td>
                      <td className="text-orange-500">Depends on granted permissions</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
