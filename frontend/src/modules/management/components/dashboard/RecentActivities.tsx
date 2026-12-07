import type { RecentActivity } from "../../types/dashboard";
import { ManagementIcon } from "../layout/ManagementSidebar";

export function RecentActivities({ activities }: { activities: RecentActivity[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="mb-5">
        <h3 className="font-bold text-slate-900">Recent activities</h3>
        <p className="mt-1 text-xs text-slate-500">Latest updates from your operation</p>
      </div>
      <div className="space-y-5">
        {activities.map((activity, index) => (
          <div className="flex gap-3" key={`${activity.description}-${index}`}>
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
              <ManagementIcon name={activity.icon} size={15} />
              {index < activities.length - 1 && (
                <span className="absolute left-1/2 top-8 h-5 w-px -translate-x-1/2 bg-slate-200" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium leading-5 text-slate-700">{activity.description}</p>
              <p className="mt-1 text-xs text-slate-400">
                {activity.responsible} <span className="mx-1">•</span> {activity.timestamp}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
