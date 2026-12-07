import type { OperationalAlert } from "../../types/dashboard";
import { ManagementIcon } from "../layout/ManagementSidebar";

const alertStyles: Record<OperationalAlert["severity"], { icon: string; tone: string }> = {
  Critical: { icon: "bg-rose-100 text-rose-600", tone: "border-rose-100" },
  Warning: { icon: "bg-amber-100 text-amber-600", tone: "border-amber-100" },
  Review: { icon: "bg-blue-100 text-blue-600", tone: "border-blue-100" },
};

export function OperationalAlerts({ alerts }: { alerts: OperationalAlert[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="mb-5">
        <h3 className="font-bold text-slate-900">Operational alerts</h3>
        <p className="mt-1 text-xs text-slate-500">Items that may need your attention</p>
      </div>
      <div className="space-y-3">
        {alerts.map((alert) => {
          const style = alertStyles[alert.severity];
          return (
            <div className={`flex gap-3 rounded-xl border p-3 ${style.tone}`} key={alert.title}>
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.icon}`}>
                <ManagementIcon name={alert.severity === "Review" ? "quality" : "bell"} size={15} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{alert.title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{alert.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
