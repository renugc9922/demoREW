import type { DashboardStat } from "../../types/dashboard";
import { ManagementIcon } from "../layout/ManagementSidebar";

export function StatCard({ stat }: { stat: DashboardStat }) {
  const trendColor =
    stat.trendDirection === "down" ? "text-emerald-600" : "text-blue-700";

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          <ManagementIcon name={stat.icon} size={19} />
        </div>
        {stat.trend && (
          <span className={`text-xs font-bold ${trendColor}`}>{stat.trend}</span>
        )}
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{stat.label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{stat.value}</p>
      <p className="mt-1 text-xs text-slate-400">{stat.description}</p>
    </article>
  );
}
