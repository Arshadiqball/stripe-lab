"use client";

interface LogEntry {
  id: string;
  action: string;
  success: boolean;
  timestamp: string;
  result: unknown;
  error?: string;
}

interface ActivityLogProps {
  entries: LogEntry[];
  onClear: () => void;
}

export function ActivityLog({ entries, onClear }: ActivityLogProps) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-green-500">
          Activity Log
        </h2>
        {entries.length > 0 && (
          <button
            onClick={onClear}
            className="font-mono text-[10px] text-zinc-600 hover:text-zinc-400"
          >
            clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
        {entries.length === 0 ? (
          <p className="text-zinc-600">
            $ awaiting commands...
            <br />
            <span className="text-zinc-700">
              Actions and API responses will appear here.
            </span>
          </p>
        ) : (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="border-l-2 border-zinc-800 pl-3">
                <div className="flex items-center gap-2">
                  <span
                    className={
                      entry.success ? "text-green-400" : "text-red-400"
                    }
                  >
                    {entry.success ? "✓" : "✗"}
                  </span>
                  <span className="text-zinc-300">{entry.action}</span>
                  <span className="text-zinc-600">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                {entry.error && (
                  <pre className="mt-1 whitespace-pre-wrap text-red-400/80">
                    {entry.error}
                  </pre>
                )}
                {entry.success && entry.result != null && (
                  <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap text-green-400/70">
                    {JSON.stringify(entry.result, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
