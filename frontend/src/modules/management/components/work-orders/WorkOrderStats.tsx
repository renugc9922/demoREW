import { ManagementIcon } from "../layout/ManagementSidebar";

type WorkOrderStatsProps = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  delayed: number;
};

export function WorkOrderStats({
  total,
  pending,
  inProgress,
  completed,
  delayed,
}: WorkOrderStatsProps) {
  const stats = [
    { label: "Total Work Orders", value: total, icon: "workOrder" as const, tone: "text-slate-700 bg-slate-100" },
    { label: "Pending", value: pending, icon: "tasks" as const, tone: "text-amber-700 bg-amber-50" },
    { label: "In Progress", value: inProgress, icon: "production" as const, tone: "text-blue-700 bg-blue-50" },
    { label: "Completed", value: completed, icon: "quality" as const, tone: "text-emerald-700 bg-emerald-50" },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Work order summary">
      {stats.map((stat) => (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40" key={stat.label}>
          <div className="flex items-start justify-between">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}>
              <ManagementIcon name={stat.icon} size={19} />
            </div>
            {stat.label === "Total Work Orders" && delayed > 0 && (
              <span className="text-xs font-semibold text-rose-600">{delayed} delayed</span>
            )}
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">{stat.label}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{stat.value}</p>
        </article>
      ))}
    </section>
  );
}
