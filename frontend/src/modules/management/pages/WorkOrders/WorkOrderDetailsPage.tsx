import { useState } from "react";
import {
  mockActivitiesByWorkOrder,
  type WorkOrderActivity,
} from "../../data/workOrderDetails";
import type { WorkOrder, WorkOrderPriority, WorkOrderStatus } from "../../types/workOrder";
import { ManagementIcon } from "../../components/layout/ManagementSidebar";
import { WorkOrderPriorityBadge } from "../../components/work-orders/WorkOrderPriorityBadge";
import { WorkOrderStatusBadge } from "../../components/work-orders/WorkOrderStatusBadge";
import { DepartmentAssignments } from "../../components/work-orders/DepartmentAssignments";
import type { DepartmentAssignment } from "../../types/departmentAssignment";
import { TaskManagement } from "../../components/work-orders/TaskManagement";
import type { WorkTask, WorkTaskActivity } from "../../types/workTask";
import type { EmployeeAvailability } from "../../state/ManagementDataContext";
import type { LeaveRequest } from "../../types/leave";

type WorkOrderDetailsPageProps = {
  order?: WorkOrder;
  onBack: () => void;
  onEdit: () => void;
  activities?: WorkOrderActivity[];
  onPriorityChange: (priority: WorkOrderPriority) => void;
  onStatusChange: (status: WorkOrderStatus, reason?: string) => void;
  assignments: DepartmentAssignment[];
  onAddAssignment: (input: Omit<DepartmentAssignment, "id" | "workOrderId" | "remainingQuantity" | "progressPercentage" | "createdAt" | "updatedAt">) => void;
  onUpdateAssignment: (assignmentId: string, changes: Partial<Omit<DepartmentAssignment, "id" | "workOrderId" | "remainingQuantity" | "progressPercentage" | "createdAt" | "updatedAt">>) => void;
  tasks: WorkTask[];
  taskActivitiesByTask: Record<string, WorkTaskActivity[]>;
  onAddTask: (input: Omit<WorkTask, "id" | "workOrderId" | "remainingQuantity" | "progressPercentage" | "createdAt" | "updatedAt">) => void;
  onUpdateTask: (taskId: string, changes: Partial<Omit<WorkTask, "id" | "workOrderId" | "remainingQuantity" | "progressPercentage" | "createdAt" | "updatedAt">>) => void;
  availabilityByEmployee: Record<string, EmployeeAvailability>;
  leaveRequests: LeaveRequest[];
};

const transitionMap: Record<WorkOrderStatus, WorkOrderStatus[]> = {
  Draft: ["Pending", "Cancelled"],
  Pending: ["In Progress", "Cancelled"],
  "In Progress": ["On Hold", "Completed", "Cancelled"],
  "On Hold": ["In Progress", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

function formatDate(value?: string) {
  if (!value) return "Not provided";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-400">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-slate-800">{value || "Not provided"}</dd>
    </div>
  );
}

export function WorkOrderDetailsPage({
  order,
  onBack,
  onEdit,
  activities: providedActivities,
  onPriorityChange,
  onStatusChange,
  assignments,
  onAddAssignment,
  onUpdateAssignment,
  tasks,
  taskActivitiesByTask,
  onAddTask,
  onUpdateTask,
  availabilityByEmployee,
  leaveRequests,
}: WorkOrderDetailsPageProps) {
  const [pendingStatus, setPendingStatus] = useState<WorkOrderStatus>();
  const [reason, setReason] = useState("");
  const [statusError, setStatusError] = useState("");
  const [feedback, setFeedback] = useState("");
  if (!order) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <ManagementIcon name="workOrder" size={22} />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-900">Work order not found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The selected work order is unavailable in the current mock data.
        </p>
        <button
          className="mt-6 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          onClick={onBack}
          type="button"
        >
          Back to Work Orders
        </button>
      </div>
    );
  }

  const activities =
    providedActivities ??
    mockActivitiesByWorkOrder[order.id] ??
    mockActivitiesByWorkOrder.default;
  const mockProgress = order.status === "Completed" ? 100 : order.status === "Pending" ? 0 : 68;
  const completedQuantity = Math.round((order.quantity * mockProgress) / 100);
  const remainingQuantity = order.quantity - completedQuantity;
  const availableStatuses = transitionMap[order.status];
  const needsReason = pendingStatus === "On Hold" || pendingStatus === "Cancelled";
  const totalAssigned = assignments.reduce((sum, assignment) => sum + assignment.assignedQuantity, 0);
  const totalCompleted = assignments.reduce((sum, assignment) => sum + assignment.completedQuantity, 0);
  const overallProgress = totalAssigned ? Math.round((totalCompleted / totalAssigned) * 100) : 0;

  const requestStatusChange = (status: WorkOrderStatus) => {
    if (!availableStatuses.includes(status)) {
      setStatusError(`A ${order.status} work order cannot be changed to ${status}.`);
      return;
    }
    setStatusError("");
    setReason("");
    setPendingStatus(status);
  };

  const confirmStatusChange = () => {
    if (!pendingStatus) return;
    if (needsReason && !reason.trim()) {
      setStatusError(
        pendingStatus === "Cancelled"
          ? "Cancellation reason is required."
          : "A reason is required before placing this order on hold.",
      );
      return;
    }
    onStatusChange(pendingStatus, reason.trim() || undefined);
    setFeedback(`Status changed to ${pendingStatus}.`);
    setPendingStatus(undefined);
    setReason("");
    setStatusError("");
  };

  return (
    <div>
      <header className="mb-6">
        <button
          className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
          onClick={onBack}
          type="button"
        >
          <ManagementIcon name="collapse" size={16} />
          Back to work orders
        </button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-700">{order.id}</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {order.jobTitle}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <WorkOrderStatusBadge status={order.status} />
              <WorkOrderPriorityBadge priority={order.priority} />
            </div>
          </div>
          <button
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:self-auto"
            onClick={onEdit}
            type="button"
          >
            <ManagementIcon name="settings" size={16} />
            Edit Work Order
          </button>
        </div>
      </header>

      {feedback && (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{feedback}</span>
          <button className="font-semibold" onClick={() => setFeedback("")} type="button">Dismiss</button>
        </div>
      )}

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h3 className="font-bold text-slate-900">Status & priority management</h3>
            <p className="mt-1 text-xs text-slate-500">Updates apply immediately to this mock work order.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">
              Change status
              <select
                className="mt-2 min-w-48 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
                onChange={(event) => {
                  if (event.target.value) requestStatusChange(event.target.value as WorkOrderStatus);
                  event.target.value = "";
                }}
                value=""
              >
                <option value="">Select next status</option>
                {availableStatuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-600">
              Priority
              <select
                className="mt-2 min-w-40 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700"
                onChange={(event) => {
                  const priority = event.target.value as WorkOrderPriority;
                  onPriorityChange(priority);
                  setFeedback(`Priority changed to ${priority}.`);
                }}
                value={order.priority}
              >
                {["Low", "Medium", "High", "Urgent"].map((priority) => <option key={priority}>{priority}</option>)}
              </select>
            </label>
          </div>
        </div>
        {availableStatuses.length === 0 && (
          <p className="mt-4 text-xs font-medium text-slate-500">This is a terminal status and cannot be reopened.</p>
        )}
        {statusError && <p className="mt-4 text-sm font-medium text-rose-600">{statusError}</p>}
        {pendingStatus && (
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="text-sm font-semibold text-blue-900">
              Confirm change from {order.status} to {pendingStatus}
            </p>
            <p className="mt-1 text-xs text-blue-700">
              {pendingStatus === "Completed"
                ? "This will mark the work order complete."
                : "This status change will be recorded in the activity history."}
            </p>
            {needsReason && (
              <textarea
                className="mt-3 min-h-20 w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-blue-400"
                onChange={(event) => setReason(event.target.value)}
                placeholder={pendingStatus === "Cancelled" ? "Cancellation reason" : "Reason for placing on hold"}
                value={reason}
              />
            )}
            <div className="mt-3 flex gap-2">
              <button className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white" onClick={confirmStatusChange} type="button">Confirm</button>
              <button className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white" onClick={() => setPendingStatus(undefined)} type="button">Keep current status</button>
            </div>
          </div>
        )}
      </section>

      <DepartmentAssignments
        assignments={assignments}
        onAdd={onAddAssignment}
        onUpdate={onUpdateAssignment}
        workOrderId={order.id}
        workOrderQuantity={order.quantity}
      />
      {assignments.length > 0 && (
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
          <h3 className="font-bold text-slate-900">Overall department progress</h3>
          <p className="mt-1 text-xs text-slate-500">Quantity-weighted progress from department assignments</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="h-3 flex-1 rounded-full bg-slate-100">
              <div className="h-3 rounded-full bg-blue-600" style={{ width: `${overallProgress}%` }} />
            </div>
            <span className="text-lg font-bold text-blue-700">{overallProgress}%</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">{totalCompleted} of {totalAssigned} assigned units completed.</p>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
            <h3 className="font-bold text-slate-900">Overview</h3>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <DetailItem label="Customer" value={order.customer} />
              <DetailItem label="Contact person" value={order.contactPerson ?? "Jordan Lee"} />
              <DetailItem label="Product / job name" value={order.jobTitle} />
              <DetailItem label="Ordered quantity" value={`${order.quantity.toLocaleString()} ${order.unit}`} />
              <DetailItem label="Department" value={order.department} />
              <DetailItem label="Responsible manager" value={order.responsibleManager ?? "Alex Richardson"} />
              <DetailItem label="Start date" value={formatDate(order.startDate)} />
              <DetailItem label="Expected delivery" value={formatDate(order.dueDate)} />
            </dl>
            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-medium text-slate-400">Description</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {order.description ?? "Production order for the customer-specified manufacturing requirement."}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-slate-400">Job specifications</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {order.specifications ?? "Specifications are maintained in the associated production documents."}
                </p>
              </div>
            </div>
          </section>

          <TaskManagement
            activitiesByTask={taskActivitiesByTask}
            assignments={assignments}
            onAdd={onAddTask}
            onUpdate={onUpdateTask}
            availabilityByEmployee={availabilityByEmployee}
            leaveRequests={leaveRequests}
            tasks={tasks}
          />
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Production progress</h3>
                <p className="mt-1 text-xs text-slate-500">Illustrative mock production figures</p>
              </div>
              <span className="text-2xl font-bold text-blue-700">{mockProgress}%</span>
            </div>
            <div className="mt-6 h-3 rounded-full bg-slate-100">
              <div className="h-3 rounded-full bg-blue-600" style={{ width: `${mockProgress}%` }} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <DetailItem label="Completed quantity" value={`${completedQuantity.toLocaleString()} ${order.unit}`} />
              <DetailItem label="Remaining quantity" value={`${remainingQuantity.toLocaleString()} ${order.unit}`} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
            <h3 className="font-bold text-slate-900">Documents</h3>
            <p className="mt-1 text-xs text-slate-500">Mock attachments associated with this order</p>
            {order.attachmentName ? (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <ManagementIcon name="workOrder" size={18} />
                <span className="truncate text-sm font-medium text-slate-700">{order.attachmentName}</span>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
                <p className="text-sm font-semibold text-slate-600">No documents attached</p>
                <p className="mt-1 text-xs text-slate-400">Documents will appear here when available.</p>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
            <h3 className="font-bold text-slate-900">Activity timeline</h3>
            <p className="mt-1 text-xs text-slate-500">Mock activity history</p>
            <div className="mt-5 space-y-5">
              {activities.map((activity, index) => (
                <div className="flex gap-3" key={`${activity.label}-${index}`}>
                  <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                    <ManagementIcon name="check" size={15} />
                    {index < activities.length - 1 && <span className="absolute left-1/2 top-8 h-5 w-px -translate-x-1/2 bg-slate-200" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{activity.label}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{activity.description}</p>
                    {activity.reason && (
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Reason: {activity.reason}
                      </p>
                    )}
                    {activity.departmentName && (
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Department: {activity.departmentName}
                        {activity.previousValue && activity.newValue
                          ? ` (${activity.previousValue} → ${activity.newValue})`
                          : ""}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-slate-400">{activity.actor} · {activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/30 sm:p-6">
            <h3 className="font-bold text-slate-900">Additional information</h3>
            <dl className="mt-5 space-y-4">
              <DetailItem label="Additional instructions" value={order.instructions ?? "No additional instructions."} />
              <DetailItem label="Internal notes" value={order.internalNotes ?? "No internal notes."} />
              <DetailItem label="Created date" value={formatDate(order.createdAt)} />
              <DetailItem label="Last updated" value={formatDate(order.updatedAt ?? order.createdAt)} />
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
