import type { StatusMetric } from "../../types/dashboard";

export function WorkOrderOverview({ statuses }: { statuses: StatusMetric[] }) {
  const total = statuses.reduce((sum, status) => sum + status.value, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Work order overview</h3>
          <p className="mt-1 text-xs text-slate-500">Current order distribution by status</p>
        </div>
        <span className="text-2xl font-bold text-slate-900">{total}</span>
      </div>
      <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {statuses.map((status) => (
          <div
            className={status.color}
            key={status.label}
            style={{ width: `${(status.value / total) * 100}%` }}
            title={`${status.label}: ${status.value}`}
          />
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4">
        {statuses.map((status) => (
          <div className="flex items-center justify-between gap-3" key={status.label}>
            <span className="flex items-center gap-2 text-xs text-slate-500">
              <span className={`h-2 w-2 rounded-full ${status.color}`} />
              {status.label}
            </span>
            <span className="text-sm font-bold text-slate-800">{status.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
