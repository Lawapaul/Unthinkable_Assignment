import type { ComplaintPriority, ComplaintStatus } from "../types/api";
import { priorityLabels, statusLabels } from "../utils/constants";

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const classes = {
    OPEN: "bg-sky-50 text-sky-700 border-sky-200",
    IN_PROGRESS: "bg-amber-50 text-amber-700 border-amber-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200"
  };
  return <span className={`rounded-full border px-2 py-1 text-xs font-medium ${classes[status]}`}>{statusLabels[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: ComplaintPriority }) {
  const classes = {
    LOW: "bg-slate-50 text-slate-600 border-slate-200",
    MEDIUM: "bg-indigo-50 text-indigo-700 border-indigo-200",
    HIGH: "bg-rose-50 text-rose-700 border-rose-200"
  };
  return <span className={`rounded-full border px-2 py-1 text-xs font-medium ${classes[priority]}`}>{priorityLabels[priority]}</span>;
}

export function OverdueBadge({ overdue }: { overdue: boolean }) {
  if (!overdue) return <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-500">On track</span>;
  return <span className="rounded-full border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700">Overdue</span>;
}
