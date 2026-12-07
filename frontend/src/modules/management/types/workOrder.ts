export type WorkOrderStatus =
  | "Draft"
  | "Pending"
  | "In Progress"
  | "On Hold"
  | "Completed"
  | "Cancelled";
export type WorkOrderPriority = "Low" | "Medium" | "High" | "Urgent";

export type WorkOrder = {
  id: string;
  jobTitle: string;
  customer: string;
  department: string;
  quantity: number;
  unit: string;
  startDate: string;
  dueDate: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  createdAt: string;
  contactPerson?: string;
  description?: string;
  specifications?: string;
  responsibleManager?: string;
  instructions?: string;
  internalNotes?: string;
  attachmentName?: string;
  updatedAt?: string;
};

export type WorkOrderSort = "createdAt" | "dueDate";

export type WorkOrderFilters = {
  search: string;
  status: WorkOrderStatus | "All";
  priority: WorkOrderPriority | "All";
  department: string;
  sortBy: WorkOrderSort;
};
