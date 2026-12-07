import type { LeaveRequest } from "../types/leave";

export const initialLeaveRequests: LeaveRequest[] = [
  {
    id: "LV-001",
    employeeId: "EMP-003",
    leaveType: "Sick",
    startDate: "2026-11-06",
    endDate: "2026-11-07",
    numberOfDays: 2,
    reason: "Medical recovery",
    status: "Approved",
    managementRemarks: "Approved by Management",
    requestDate: "2026-11-05",
  },
  {
    id: "LV-002",
    employeeId: "EMP-007",
    leaveType: "Annual",
    startDate: "2026-11-12",
    endDate: "2026-11-14",
    numberOfDays: 3,
    reason: "Personal travel",
    status: "Pending",
    managementRemarks: "",
    requestDate: "2026-11-06",
  },
];
