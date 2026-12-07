import type { UpcomingDeadline } from "../../types/dashboard";

const statusStyles: Record<UpcomingDeadline["status"], string> = {
  "In Progress": "bg-blue-50 text-blue-700",
  Pending: "bg-slate-100 text-slate-600",
  "On Hold": "bg-amber-50 text-amber-700",
};

const priorityStyles: Record<UpcomingDeadline["priority"], string> = {
  High: "text-rose-600",
  Medium: "text-amber-600",
  Low: "text-slate-500",
};

export function UpcomingDeadlines({ deadlines }: { deadlines: UpcomingDeadline[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h3 className="font-bold text-slate-900">Upcoming deadlines</h3>
          <p className="mt-1 text-xs text-slate-500">Work orders requiring close attention</p>
        </div>
        <span className="text-xs font-semibold text-blue-700">View all</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3">Work order</th>
              <th className="px-5 py-3">Customer / job</th>
              <th className="px-5 py-3">Due date</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Priority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {deadlines.map((deadline) => (
              <tr className="text-slate-600" key={deadline.id}>
                <td className="px-5 py-4 font-bold text-slate-800">{deadline.id}</td>
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-700">{deadline.customer}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{deadline.job}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-xs">{deadline.dueDate}</td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[deadline.status]}`}>
                    {deadline.status}
                  </span>
                </td>
                <td className={`px-5 py-4 text-xs font-bold ${priorityStyles[deadline.priority]}`}>
                  {deadline.priority}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
