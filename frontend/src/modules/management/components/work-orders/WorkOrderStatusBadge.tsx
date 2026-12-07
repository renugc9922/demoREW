import type { WorkOrderStatus } from "../../types/workOrder";

export function WorkOrderStatusBadge({
  status,
  isOverdue = false,
}: {
  status: WorkOrderStatus;
  isOverdue?: boolean;
}) {
  const label = isOverdue ? "Delayed" : status;
  const styles = isOverdue
    ? "bg-rose-50 text-rose-700"
    : {
        Pending: "bg-slate-100 text-slate-600",
          Draft: "bg-violet-50 text-violet-700",
          "In Progress": "bg-blue-50 text-blue-700",
        "On Hold": "bg-amber-50 text-amber-700",
        Completed: "bg-emerald-50 text-emerald-700",
        Cancelled: "bg-slate-200 text-slate-600",
      }[status];

  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>{label}</span>;
}
