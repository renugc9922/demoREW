export type TaskStatus = 'Pending' | 'In Progress' | 'Blocked' | 'Completed' | 'Under Review'
export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'


export interface EmployeeTask {
  id: string;
  employeeId: string;
  title: string;
  workOrder: string;
  department: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  expectedQty: number;
  completedQty: number;
  instructions: string;
  feedback?: string;
  workNotes?: string;
}

export interface LeaveRequest {
  id: string; type: string; from: string; to: string; days: number; reason: string; status: LeaveStatus
}
export interface NotificationItem {
  id: string; title: string; message: string; time: string; category: 'Task' | 'Attendance' | 'Announcement' | 'System'; read: boolean
}
