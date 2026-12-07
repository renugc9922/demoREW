import type { WorkOrder } from "../../types/workOrder";
import { ManagementIcon } from "../layout/ManagementSidebar";
import { WorkOrderPriorityBadge } from "./WorkOrderPriorityBadge";
import { WorkOrderStatusBadge } from "./WorkOrderStatusBadge";

type WorkOrderTableProps = {
  orders: WorkOrder[];
  today: string;
  onAction: (action: "view" | "edit", order: WorkOrder) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${value}T00:00:00`),
  );
}

export function WorkOrderTable({ orders, today, onAction }: WorkOrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <p className="font-semibold text-slate-800">No work orders found</p>
        <p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1180px] text-left text-sm">
          <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-3">Work order</th>
              <th className="px-5 py-3">Job title</th>
              <th className="px-5 py-3">Customer</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Quantity</th>
              <th className="px-5 py-3">Start date</th>
              <th className="px-5 py-3">Due date</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => {
              const isOverdue =
                order.dueDate < today &&
                order.status !== "Completed" &&
                order.status !== "Cancelled";
              return (
                <tr className="text-slate-600" key={order.id}>
                  <td className="px-5 py-4 font-bold text-slate-800">{order.id}</td>
                  <td className="px-5 py-4 font-medium text-slate-700">{order.jobTitle}</td>
                  <td className="px-5 py-4">{order.customer}</td>
                  <td className="px-5 py-4">{order.department}</td>
                  <td className="whitespace-nowrap px-5 py-4">{order.quantity.toLocaleString()} {order.unit}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs">{formatDate(order.startDate)}</td>
                  <td className={`whitespace-nowrap px-5 py-4 text-xs ${isOverdue ? "font-bold text-rose-600" : ""}`}>
                    {formatDate(order.dueDate)}
                  </td>
                  <td className="px-5 py-4"><WorkOrderPriorityBadge priority={order.priority} /></td>
                  <td className="px-5 py-4"><WorkOrderStatusBadge isOverdue={isOverdue} status={order.status} /></td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button aria-label={`View ${order.id}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-700" onClick={() => onAction("view", order)} type="button">
                        <ManagementIcon name="profile" size={16} />
                      </button>
                      <button aria-label={`Edit ${order.id}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-700" onClick={() => onAction("edit", order)} type="button">
                        <ManagementIcon name="settings" size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
