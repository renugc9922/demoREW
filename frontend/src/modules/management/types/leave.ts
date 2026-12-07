export type LeaveStatus = "Pending" | "Approved" | "Rejected";
export type LeaveType = "Annual" | "Sick" | "Personal" | "Emergency";

export type LeaveRequest = {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  reason: string;
  status: LeaveStatus;
  managementRemarks: string;
  requestDate: string;
};
