import { ManagementIcon } from "../layout/ManagementSidebar";

function getGreeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardHeader() {
  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);

  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-sm font-semibold text-blue-700">{greeting}, Alex</p>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Operations overview
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-500">
          Keep track of production performance, workforce capacity, and today&apos;s priorities.
        </p>
      </div>
      <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
        <ManagementIcon name="attendance" size={17} />
        <span>{formattedDate}</span>
      </div>
    </header>
  );
}
