import type { ProductionProgressData } from "../../types/dashboard";
import { ManagementIcon } from "../layout/ManagementSidebar";

export function ProductionProgress({ progress }: { progress: ProductionProgressData }) {
  const percentage = Math.round((progress.actual / progress.target) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Production progress</h3>
          <p className="mt-1 text-xs text-slate-500">Today&apos;s output against target</p>
        </div>
        <div className="rounded-xl bg-blue-50 p-2 text-blue-700">
          <ManagementIcon name="production" size={18} />
        </div>
      </div>
      <div className="mt-7 flex items-end justify-between">
        <p className="text-3xl font-bold text-slate-900">{percentage}%</p>
        <p className="text-sm text-slate-500">
          {progress.actual.toLocaleString()} / {progress.target.toLocaleString()} {progress.unit}
        </p>
      </div>
      <div className="mt-3 h-3 rounded-full bg-slate-100">
        <div className="h-3 rounded-full bg-blue-600" style={{ width: `${percentage}%` }} />
      </div>
      <p className="mt-3 text-xs font-medium text-emerald-600">On track for today&apos;s target</p>
    </section>
  );
}
