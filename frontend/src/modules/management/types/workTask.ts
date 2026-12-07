import type { WorkOrderPriority } from "./workOrder";

export type WorkTaskStatus =
  | "Pending"
  | "In Progress"
  | "On Hold"
  | "Completed"
  | "Cancelled";

export type WorkTask = {
  id: string;
  workOrderId: string;
  departmentAssignmentId: string;
  taskTitle: string;
  description: string;
  assignedEmployeeId: string;
  assignedEmployeeName: string;
  priority: WorkOrderPriority;
  status: WorkTaskStatus;
  startDate: string;
  dueDate: string;
  assignedQuantity: number;
  completedQuantity: number;
  remainingQuantity: number;
  progressPercentage: number;
  instructions: string;
  remarks: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkTaskActivity = {
  label: string;
  taskId: string;
  workOrderId: string;
  departmentAssignmentId: string;
  description: string;
  actor: string;
  timestamp: string;
  previousValue?: string;
  newValue?: string;
};
