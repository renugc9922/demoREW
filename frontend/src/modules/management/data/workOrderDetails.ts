import type { WorkOrderPriority, WorkOrderStatus } from "../types/workOrder";

export type WorkOrderTask = {
  id: string;
  name: string;
  employee: string;
  department: string;
  startDate: string;
  dueDate: string;
  status: "To Do" | "In Progress" | "Blocked" | "Completed";
  priority: WorkOrderPriority;
};

export type WorkOrderActivity = {
  label: string;
  description: string;
  actor: string;
  timestamp: string;
  status?: WorkOrderStatus;
  previousStatus?: WorkOrderStatus;
  previousPriority?: WorkOrderPriority;
  newPriority?: WorkOrderPriority;
  reason?: string;
  departmentName?: string;
  previousValue?: string;
  newValue?: string;
  taskId?: string;
  workOrderId?: string;
  departmentAssignmentId?: string;
};

export const mockTasksByWorkOrder: Record<string, WorkOrderTask[]> = {
  default: [
    {
      id: "TSK-1041",
      name: "Review production drawings",
      employee: "Priya Nair",
      department: "Engineering",
      startDate: "2026-11-03",
      dueDate: "2026-11-04",
      status: "Completed",
      priority: "High",
    },
    {
      id: "TSK-1042",
      name: "Prepare materials and tooling",
      employee: "Daniel Brooks",
      department: "Assembly",
      startDate: "2026-11-04",
      dueDate: "2026-11-06",
      status: "In Progress",
      priority: "Urgent",
    },
    {
      id: "TSK-1043",
      name: "Final quality inspection",
      employee: "Maya Patel",
      department: "Quality",
      startDate: "2026-11-06",
      dueDate: "2026-11-07",
      status: "To Do",
      priority: "Medium",
    },
  ],
};

export const mockActivitiesByWorkOrder: Record<string, WorkOrderActivity[]> = {
  default: [
    {
      label: "Work order created",
      description: "Work order was created from a customer production request.",
      actor: "Alex Richardson",
      timestamp: "Nov 3, 2026 · 09:15 AM",
    },
    {
      label: "Department assigned",
      description: "The order was allocated to the primary production department.",
      actor: "Alex Richardson",
      timestamp: "Nov 3, 2026 · 09:32 AM",
    },
    {
      label: "Production started",
      description: "The assigned team began work on the production line.",
      actor: "Daniel Brooks",
      timestamp: "Nov 4, 2026 · 08:00 AM",
    },
    {
      label: "Status updated",
      description: "Progress was updated by the responsible manager.",
      actor: "Alex Richardson",
      timestamp: "Nov 6, 2026 · 11:40 AM",
      status: "In Progress",
    },
  ],
};
