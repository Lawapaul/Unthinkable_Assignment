import type { ComplaintHistory, ComplaintStatus } from "../types/api";
import { statusLabels } from "../utils/constants";

const steps: ComplaintStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED"];

export function ComplaintTimeline({ history }: { history: ComplaintHistory[] }) {
  const reached = new Set(history.map((item) => item.status));
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        {steps.map((step) => (
          <div key={step} className={`rounded-lg border p-3 ${reached.has(step) ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
            <div className="text-sm font-semibold">{reached.has(step) ? "✓" : "○"} {statusLabels[step]}</div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {history.map((item) => (
          <div key={item.id} className="border-l-2 border-slate-200 pl-3">
            <div className="text-sm font-medium">{statusLabels[item.status]} by {item.actor.name}</div>
            <div className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</div>
            {item.note && <div className="mt-1 text-sm text-slate-600">{item.note}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
