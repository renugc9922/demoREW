import type { StatusMetric } from "../../types/dashboard";

export function TaskStatusOverview({ statuses }: { statuses: StatusMetric[] }) {
  const total = statuses.reduce((sum, status) => sum + status.value, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div>
        <h3 className="font-bold text-slate-900">Task status</h3>
        <p className="mt-1 text-xs text-slate-500">Team workload across all active orders</p>
      </div>
      <div className="mt-5 space-y-4">
        {statuses.map((status) => (
          <div key={status.label}>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-slate-600">{status.label}</span>
              <span className="font-bold text-slate-800">
                {status.value} <span className="font-normal text-slate-400">({Math.round((status.value / total) * 100)}%)</span>
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className={`h-2 rounded-full ${status.color}`}
                style={{ width: `${(status.value / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
