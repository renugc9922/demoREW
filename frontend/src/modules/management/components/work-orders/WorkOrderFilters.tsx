import type {
  WorkOrderFilters as WorkOrderFilterValues,
  WorkOrderPriority,
  WorkOrderStatus,
  WorkOrderSort,
} from "../../types/workOrder";

type WorkOrderFiltersProps = {
  filters: WorkOrderFilterValues;
  departments: string[];
  onChange: (filters: WorkOrderFilterValues) => void;
  onClear: () => void;
};

export function WorkOrderFilters({
  filters,
  departments,
  onChange,
  onClear,
}: WorkOrderFiltersProps) {
  const update = <K extends keyof WorkOrderFilterValues>(key: K, value: WorkOrderFilterValues[K]) =>
    onChange({ ...filters, [key]: value });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/40">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search work orders</span>
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none ring-blue-100 placeholder:text-slate-400 focus:border-blue-400 focus:ring-4"
            onChange={(event) => update("search", event.target.value)}
            placeholder="Search ID, customer, or job title..."
            value={filters.search}
          />
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex">
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400" onChange={(event) => update("status", event.target.value as WorkOrderStatus | "All")} value={filters.status}>
            <option value="All">All statuses</option>
            <option>Draft</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>On Hold</option>
            <option>Completed</option>
          </select>
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400" onChange={(event) => update("priority", event.target.value as WorkOrderPriority | "All")} value={filters.priority}>
            <option value="All">All priorities</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400" onChange={(event) => update("department", event.target.value)} value={filters.department}>
            <option value="All">All departments</option>
            {departments.map((department) => <option key={department}>{department}</option>)}
          </select>
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-400" onChange={(event) => update("sortBy", event.target.value as WorkOrderSort)} value={filters.sortBy}>
            <option value="createdAt">Newest created</option>
            <option value="dueDate">Nearest due date</option>
          </select>
        </div>
        <button className="whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800" onClick={onClear} type="button">
          Clear filters
        </button>
      </div>
    </section>
  );
}
