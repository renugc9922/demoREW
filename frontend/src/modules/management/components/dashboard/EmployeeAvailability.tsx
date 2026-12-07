import type { EmployeeAvailabilityData } from "../../types/dashboard";

export function EmployeeAvailability({ availability }: { availability: EmployeeAvailabilityData }) {
  const entries = [
    { label: "Available", value: availability.available, color: "bg-emerald-500" },
    { label: "Occupied", value: availability.occupied, color: "bg-blue-600" },
    { label: "Absent", value: availability.absent, color: "bg-amber-500" },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-slate-900">Employee availability</h3>
          <p className="mt-1 text-xs text-slate-500">Current workforce status</p>
        </div>
        <span className="text-2xl font-bold text-slate-900">{availability.total}</span>
      </div>
      <div className="mt-6 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {entries.map((entry) => (
          <div
            className={entry.color}
            key={entry.label}
            style={{ width: `${(entry.value / availability.total) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-5 space-y-3">
        {entries.map((entry) => (
          <div className="flex items-center justify-between" key={entry.label}>
            <span className="flex items-center gap-2 text-xs text-slate-500">
              <span className={`h-2 w-2 rounded-full ${entry.color}`} />
              {entry.label}
            </span>
            <span className="text-sm font-bold text-slate-800">{entry.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
