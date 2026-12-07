export type DepartmentAssignmentStatus =
  | "Pending"
  | "In Progress"
  | "On Hold"
  | "Completed";

export type DepartmentAssignment = {
  id: string;
  workOrderId: string;
  departmentId: string;
  departmentName: string;
  responsibleManager: string;
  startDate: string;
  dueDate: string;
  status: DepartmentAssignmentStatus;
  assignedQuantity: number;
  completedQuantity: number;
  remainingQuantity: number;
  progressPercentage: number;
  instructions: string;
  createdAt: string;
  updatedAt: string;
};
