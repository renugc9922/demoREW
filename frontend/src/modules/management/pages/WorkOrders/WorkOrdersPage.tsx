import { useMemo, useState } from "react";
import { CreateWorkOrderPage } from "./CreateWorkOrderPage";
import { WorkOrderDetailsPage } from "./WorkOrderDetailsPage";
import { EditWorkOrderPage } from "./EditWorkOrderPage";
import { WorkOrderFilters } from "../../components/work-orders/WorkOrderFilters";
import { WorkOrderStats } from "../../components/work-orders/WorkOrderStats";
import { WorkOrderTable } from "../../components/work-orders/WorkOrderTable";
import { mockActivitiesByWorkOrder, type WorkOrderActivity } from "../../data/workOrderDetails";
import type { WorkOrder, WorkOrderFilters as WorkOrderFilterValues } from "../../types/workOrder";
import type { WorkOrderPriority, WorkOrderStatus } from "../../types/workOrder";
import type { DepartmentAssignment } from "../../types/departmentAssignment";
import { departmentAssignmentsByWorkOrder } from "../../data/departmentAssignments";
import type { WorkTask, WorkTaskActivity } from "../../types/workTask";
import { useManagementData } from "../../state/ManagementDataContext";

const initialFilters: WorkOrderFilterValues = {
  search: "",
  status: "All",
  priority: "All",
  department: "All",
  sortBy: "createdAt",
};

export function WorkOrdersPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [actionMessage, setActionMessage] = useState("");
  const [showCreatePage, setShowCreatePage] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>();
  const [editingOrderId, setEditingOrderId] = useState<string>();
  const { workOrderActivitiesByOrder, setWorkOrderActivitiesByOrder, workOrders: orders, setWorkOrders: setOrders, customers } = useManagementData();
  const [assignmentsByOrder, setAssignmentsByOrder] = useState<Record<string, DepartmentAssignment[]>>(
    departmentAssignmentsByWorkOrder,
  );
  const { tasksByOrder, setTasksByOrder, taskActivitiesByTask, setTaskActivitiesByTask, availabilityByEmployee, leaveRequests } = useManagementData();
  const today = "2026-11-06";

  const departments = useMemo(
    () => [...new Set(orders.map((order) => order.department))].sort(),
    [orders],
  );
  const filteredOrders = useMemo(() => {
    const search = filters.search.trim().toLowerCase();
    return [...orders]
      .filter((order) => {
        const matchesSearch =
          !search ||
          `${order.id} ${order.customer} ${order.jobTitle}`.toLowerCase().includes(search);
        const matchesStatus = filters.status === "All" || order.status === filters.status;
        const matchesPriority = filters.priority === "All" || order.priority === filters.priority;
        const matchesDepartment =
          filters.department === "All" || order.department === filters.department;
        return matchesSearch && matchesStatus && matchesPriority && matchesDepartment;
      })
      .sort((a, b) => b[filters.sortBy].localeCompare(a[filters.sortBy]));
  }, [filters, orders]);

  const delayedCount = orders.filter(
    (order) =>
      order.dueDate < today &&
      order.status !== "Completed" &&
      order.status !== "Cancelled",
  ).length;

  const handleAction = (action: "view" | "edit", order: WorkOrder) => {
    if (action === "view") {
      setSelectedOrderId(order.id);
      return;
    }
    setEditingOrderId(order.id);
  };

  const updateOrder = (
    orderId: string,
    changes: Partial<WorkOrder>,
    activity: WorkOrderActivity,
  ) => {
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, ...changes, updatedAt: today } : order)),
    );
    setWorkOrderActivitiesByOrder((current) => ({
      ...current,
      [orderId]: [
        ...(current[orderId] ?? mockActivitiesByWorkOrder[orderId] ?? mockActivitiesByWorkOrder.default),
        activity,
      ],
    }));
    setActionMessage(`${orderId} was updated successfully.`);
  };

  if (selectedOrderId) {
    const selectedOrder = orders.find((order) => order.id === selectedOrderId);
    return (
      <WorkOrderDetailsPage
        onBack={() => setSelectedOrderId(undefined)}
        onEdit={() => {
          setSelectedOrderId(undefined);
          setEditingOrderId(selectedOrderId);
        }}
        activities={workOrderActivitiesByOrder[selectedOrderId] ?? mockActivitiesByWorkOrder[selectedOrderId] ?? mockActivitiesByWorkOrder.default}
        assignments={assignmentsByOrder[selectedOrderId] ?? []}
        taskActivitiesByTask={taskActivitiesByTask}
        tasks={tasksByOrder[selectedOrderId] ?? []}
        availabilityByEmployee={availabilityByEmployee}
        leaveRequests={leaveRequests}
        onAddAssignment={(input) => {
          if (!selectedOrder) return;
          const assignment: DepartmentAssignment = {
            ...input,
            id: `DA-${Date.now()}`,
            workOrderId: selectedOrder.id,
            remainingQuantity: input.assignedQuantity - input.completedQuantity,
            progressPercentage: Math.round((input.completedQuantity / input.assignedQuantity) * 100),
            createdAt: today,
            updatedAt: today,
          };
          setAssignmentsByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [...(current[selectedOrder.id] ?? []), assignment],
          }));
          setWorkOrderActivitiesByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [
              ...(current[selectedOrder.id] ?? mockActivitiesByWorkOrder[selectedOrder.id] ?? mockActivitiesByWorkOrder.default),
              {
                label: "Department assigned",
                description: `${assignment.departmentName} was assigned to the work order.`,
                actor: "Management",
                timestamp: new Date().toLocaleString(),
                departmentName: assignment.departmentName,
              },
            ],
          }));
          setActionMessage(`${assignment.departmentName} assignment added.`);
        }}
        onUpdateAssignment={(assignmentId, changes) => {
          if (!selectedOrder) return;
          const currentAssignment = (assignmentsByOrder[selectedOrder.id] ?? []).find((item) => item.id === assignmentId);
          if (!currentAssignment) return;
          const updated = { ...currentAssignment, ...changes };
          if (updated.status === "Completed" && updated.completedQuantity !== updated.assignedQuantity) return;
          const activityDescription = currentAssignment.responsibleManager !== updated.responsibleManager
            ? `${updated.departmentName} manager changed from ${currentAssignment.responsibleManager} to ${updated.responsibleManager}.`
            : `${updated.departmentName} assignment progress or status was updated.`;
          setAssignmentsByOrder((current) => ({
            ...current,
            [selectedOrder.id]: (current[selectedOrder.id] ?? []).map((item) =>
              item.id === assignmentId
                ? {
                    ...updated,
                    remainingQuantity: updated.assignedQuantity - updated.completedQuantity,
                    progressPercentage: Math.round((updated.completedQuantity / updated.assignedQuantity) * 100),
                    updatedAt: today,
                  }
                : item,
            ),
          }));
          setWorkOrderActivitiesByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [
              ...(current[selectedOrder.id] ?? mockActivitiesByWorkOrder[selectedOrder.id] ?? mockActivitiesByWorkOrder.default),
              {
                label: currentAssignment.responsibleManager !== updated.responsibleManager
                  ? "Manager reassigned"
                  : currentAssignment.completedQuantity !== updated.completedQuantity
                    ? "Department progress updated"
                    : "Department status changed",
                description: activityDescription,
                actor: "Management",
                timestamp: new Date().toLocaleString(),
                departmentName: updated.departmentName,
                previousValue: currentAssignment.responsibleManager !== updated.responsibleManager
                  ? currentAssignment.responsibleManager
                  : String(currentAssignment.completedQuantity),
                newValue: currentAssignment.responsibleManager !== updated.responsibleManager
                  ? updated.responsibleManager
                  : String(updated.completedQuantity),
              },
            ],
          }));
          setActionMessage(`${updated.departmentName} assignment updated.`);
        }}
        onAddTask={(input) => {
          if (!selectedOrder) return;
          const assignment = (assignmentsByOrder[selectedOrder.id] ?? []).find(
            (item) => item.id === input.departmentAssignmentId,
          );
          if (!assignment) return;
          const task: WorkTask = {
            ...input,
            id: `TSK-${Date.now()}`,
            workOrderId: selectedOrder.id,
            remainingQuantity: input.assignedQuantity - input.completedQuantity,
            progressPercentage: Math.round((input.completedQuantity / input.assignedQuantity) * 100),
            createdAt: today,
            updatedAt: today,
          };
          const timestamp = new Date().toLocaleString();
          setTasksByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [...(current[selectedOrder.id] ?? []), task],
          }));
          setTaskActivitiesByTask((current) => ({
            ...current,
            [task.id]: [{
              label: "Task created",
              taskId: task.id,
              workOrderId: task.workOrderId,
              departmentAssignmentId: task.departmentAssignmentId,
              description: `${task.taskTitle} was created and assigned to ${task.assignedEmployeeName}.`,
              actor: "Management",
              timestamp,
            }],
          }));
          setWorkOrderActivitiesByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [
              ...(current[selectedOrder.id] ?? mockActivitiesByWorkOrder[selectedOrder.id] ?? mockActivitiesByWorkOrder.default),
              {
                label: "Task created",
                description: `${task.taskTitle} was created under ${assignment.departmentName}.`,
                actor: "Management",
                timestamp,
                taskId: task.id,
                workOrderId: task.workOrderId,
                departmentAssignmentId: task.departmentAssignmentId,
                departmentName: assignment.departmentName,
              },
            ],
          }));
          setActionMessage(`${task.taskTitle} was created.`);
        }}
        onUpdateTask={(taskId, changes) => {
          if (!selectedOrder) return;
          const currentTask = (tasksByOrder[selectedOrder.id] ?? []).find((item) => item.id === taskId);
          if (!currentTask || currentTask.status === "Completed" || currentTask.status === "Cancelled") return;
          const updated = { ...currentTask, ...changes };
          const assignment = (assignmentsByOrder[selectedOrder.id] ?? []).find(
            (item) => item.id === updated.departmentAssignmentId,
          );
          if (!assignment) return;
          const timestamp = new Date().toLocaleString();
          const changedEmployee = currentTask.assignedEmployeeName !== updated.assignedEmployeeName;
          const changedStatus = currentTask.status !== updated.status;
          const changedPriority = currentTask.priority !== updated.priority;
          const changedQuantity = currentTask.completedQuantity !== updated.completedQuantity;
          const label = changedEmployee
            ? "Employee reassigned"
            : changedPriority
              ? "Task priority changed"
              : changedStatus
                ? "Task status changed"
                : changedQuantity
                  ? "Task completed quantity updated"
                  : "Task updated";
          const description = changedEmployee
            ? `${updated.taskTitle} reassigned from ${currentTask.assignedEmployeeName} to ${updated.assignedEmployeeName}.`
            : changedStatus
              ? `${updated.taskTitle} status changed from ${currentTask.status} to ${updated.status}.`
              : changedQuantity
                ? `${updated.taskTitle} completed quantity changed from ${currentTask.completedQuantity} to ${updated.completedQuantity}.`
                : `${updated.taskTitle} was updated.`;
          const taskActivity: WorkTaskActivity = {
            label,
            taskId,
            workOrderId: selectedOrder.id,
            departmentAssignmentId: updated.departmentAssignmentId,
            description,
            actor: "Management",
            timestamp,
            previousValue: changedEmployee
              ? currentTask.assignedEmployeeName
              : changedStatus
                ? currentTask.status
                : changedPriority
                  ? currentTask.priority
                  : changedQuantity
                    ? String(currentTask.completedQuantity)
                    : undefined,
            newValue: changedEmployee
              ? updated.assignedEmployeeName
              : changedStatus
                ? updated.status
                : changedPriority
                  ? updated.priority
                  : changedQuantity
                    ? String(updated.completedQuantity)
                    : undefined,
          };
          setTasksByOrder((current) => ({
            ...current,
            [selectedOrder.id]: (current[selectedOrder.id] ?? []).map((item) =>
              item.id === taskId
                ? {
                    ...updated,
                    remainingQuantity: updated.assignedQuantity - updated.completedQuantity,
                    progressPercentage: Math.round((updated.completedQuantity / updated.assignedQuantity) * 100),
                    updatedAt: today,
                  }
                : item,
            ),
          }));
          setTaskActivitiesByTask((current) => ({
            ...current,
            [taskId]: [...(current[taskId] ?? []), taskActivity],
          }));
          setWorkOrderActivitiesByOrder((current) => ({
            ...current,
            [selectedOrder.id]: [
              ...(current[selectedOrder.id] ?? mockActivitiesByWorkOrder[selectedOrder.id] ?? mockActivitiesByWorkOrder.default),
              {
                label,
                description,
                actor: "Management",
                timestamp,
                taskId,
                workOrderId: selectedOrder.id,
                departmentAssignmentId: updated.departmentAssignmentId,
                departmentName: assignment.departmentName,
                previousValue: taskActivity.previousValue,
                newValue: taskActivity.newValue,
              },
            ],
          }));
          setActionMessage(`${updated.taskTitle} was updated.`);
        }}
        onPriorityChange={(priority: WorkOrderPriority) => {
          if (selectedOrder) {
            updateOrder(selectedOrder.id, { priority }, {
              label: "Priority updated",
              description: `Priority changed from ${selectedOrder.priority} to ${priority}.`,
              actor: "Management",
              timestamp: new Date().toLocaleString(),
              previousPriority: selectedOrder.priority,
              newPriority: priority,
            });
          }
        }}
        onStatusChange={(status: WorkOrderStatus, reason?: string) => {
          if (selectedOrder) {
            updateOrder(selectedOrder.id, { status }, {
              label: "Status updated",
              description: `Status changed from ${selectedOrder.status} to ${status}.`,
              actor: "Management",
              timestamp: new Date().toLocaleString(),
              previousStatus: selectedOrder.status,
              status,
              reason,
            });
          }
        }}
        order={selectedOrder}
      />
    );
  }

  if (editingOrderId) {
    const editingOrder = orders.find((order) => order.id === editingOrderId);
    if (editingOrder) {
      return (
        <EditWorkOrderPage
          onCancel={() => {
            setEditingOrderId(undefined);
            setSelectedOrderId(editingOrder.id);
          }}
          onSaved={(updatedOrder) => {
            setOrders((current) =>
              current.map((order) =>
                order.id === updatedOrder.id ? updatedOrder : order,
              ),
            );
            setEditingOrderId(undefined);
            setActionMessage(`${updatedOrder.id} was updated successfully.`);
            setSelectedOrderId(updatedOrder.id);
          }}
          order={editingOrder}
          customers={customers}
        />
      );
    }
  }

  if (showCreatePage) {
    return (
      <CreateWorkOrderPage
        onCancel={() => setShowCreatePage(false)}
        onCreated={(order) => {
          setOrders((current) => [order, ...current]);
          setShowCreatePage(false);
          setActionMessage(`${order.id} was created successfully in mock data.`);
        }}
        customers={customers}
      />
    );
  }

  return (
    <div>
      <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-700">Work management</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Work orders</h2>
          <p className="mt-2 text-sm text-slate-500">Monitor production commitments from intake through completion.</p>
        </div>
        <button
          className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
          onClick={() => setShowCreatePage(true)}
          type="button"
        >
          <span className="text-lg leading-none">+</span>
          Create Work Order
        </button>
      </header>

      <WorkOrderStats
        completed={orders.filter((order) => order.status === "Completed").length}
        delayed={delayedCount}
        inProgress={orders.filter((order) => order.status === "In Progress").length}
        pending={orders.filter((order) => order.status === "Pending").length}
        total={orders.length}
      />

      <div className="mt-6">
        <WorkOrderFilters
          departments={departments}
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(initialFilters)}
        />
      </div>

      {actionMessage && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
          <span>{actionMessage}</span>
          <button className="font-semibold" onClick={() => setActionMessage("")} type="button">Dismiss</button>
        </div>
      )}

      <div className="mt-6">
        <WorkOrderTable orders={filteredOrders} onAction={handleAction} today={today} />
      </div>
    </div>
  );
}
