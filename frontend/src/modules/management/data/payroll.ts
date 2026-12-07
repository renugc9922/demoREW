import type { AttendanceRecord } from "../types/attendance";
import type { LeaveRequest } from "../types/leave";
import type { SalaryConfig, PayrollBreakdown } from "../types/payroll";
import type { WorkTask } from "../types/workTask";

export const initialSalaryConfigurations: SalaryConfig[] = [
  { id: "SAL-001", employeeId: "EMP-001", payBasis: "Monthly", rate: 4800, effectiveDate: "2026-01-01", allowances: 300, overtimeRate: 25, overtimeHours: 0, otherAdditions: 0, paidLeave: true, attendanceDeduction: true, halfDayDeduction: true, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
  { id: "SAL-002", employeeId: "EMP-002", payBasis: "Daily", rate: 180, effectiveDate: "2026-01-01", allowances: 120, overtimeRate: 22, overtimeHours: 0, otherAdditions: 0, paidLeave: false, attendanceDeduction: true, halfDayDeduction: true, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
  { id: "SAL-003", employeeId: "EMP-003", payBasis: "Hourly", rate: 24, effectiveDate: "2026-01-01", allowances: 150, overtimeRate: 30, overtimeHours: 0, otherAdditions: 0, paidLeave: true, attendanceDeduction: true, halfDayDeduction: true, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
  { id: "SAL-004", employeeId: "EMP-004", payBasis: "Per Task", rate: 18, effectiveDate: "2026-01-01", allowances: 100, overtimeRate: 0, overtimeHours: 0, otherAdditions: 0, paidLeave: true, attendanceDeduction: false, halfDayDeduction: false, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
  { id: "SAL-005", employeeId: "EMP-005", payBasis: "Monthly", rate: 5100, effectiveDate: "2026-01-01", allowances: 250, overtimeRate: 25, overtimeHours: 0, otherAdditions: 0, paidLeave: true, attendanceDeduction: true, halfDayDeduction: true, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
  { id: "SAL-006", employeeId: "EMP-006", payBasis: "Daily", rate: 195, effectiveDate: "2026-01-01", allowances: 100, overtimeRate: 22, overtimeHours: 0, otherAdditions: 0, paidLeave: false, attendanceDeduction: true, halfDayDeduction: true, advanceDeduction: 0, otherDeduction: 0, deductionBasis: "Fixed", deductionRate: 0, active: true },
];

export const initialPayrollSnapshots = [];

export function calculatePayroll(
  config: SalaryConfig,
  attendance: AttendanceRecord[],
  leaveRequests: LeaveRequest[],
  tasks: WorkTask[],
  period: string,
): PayrollBreakdown {
  const monthRecords = attendance.filter((record) => record.employeeId === config.employeeId && record.date.startsWith(period));
  const absent = config.attendanceDeduction ? monthRecords.filter((record) => record.status === "Absent").length : 0;
  const halfDay = config.halfDayDeduction ? monthRecords.filter((record) => record.status === "Half Day").length : 0;
  const approvedLeave = leaveRequests.filter((request) => request.employeeId === config.employeeId && request.status === "Approved" && request.startDate.slice(0, 7) === period);
  const paidLeaveDays = config.paidLeave ? approvedLeave.reduce((sum, request) => sum + request.numberOfDays, 0) : 0;
  const payableDays = Math.max(0, 22 - absent - (halfDay * 0.5) + paidLeaveDays);
  const completedQuantity = tasks.filter((task) => task.assignedEmployeeId === config.employeeId && task.status === "Completed").reduce((sum, task) => sum + task.completedQuantity, 0);
  const eligibleHours = monthRecords.reduce((sum, record) => {
    if (!record.checkIn || !record.checkOut) return sum;
    return sum + Math.max(0, (new Date(`1970-01-01T${record.checkOut}:00`).getTime() - new Date(`1970-01-01T${record.checkIn}:00`).getTime()) / 3600000);
  }, 0);
  const baseEarnings = config.payBasis === "Monthly" ? config.rate : config.payBasis === "Daily" ? config.rate * payableDays : config.payBasis === "Hourly" ? config.rate * eligibleHours : config.rate * completedQuantity;
  const attendanceDeduction = config.payBasis === "Monthly" && config.attendanceDeduction ? config.rate * ((absent + halfDay * 0.5) / 22) : config.payBasis === "Daily" && config.attendanceDeduction ? config.rate * (absent + halfDay * 0.5) : 0;
  const overtime = config.overtimeRate * config.overtimeHours;
  const gross = Math.max(0, baseEarnings + config.allowances + overtime + config.otherAdditions);
  const configuredDeduction = config.deductionBasis === "Percentage" ? gross * config.deductionRate / 100 : config.deductionRate;
  const deductions = Math.min(gross, attendanceDeduction + config.advanceDeduction + config.otherDeduction + configuredDeduction);
  return { baseEarnings, allowances: config.allowances, overtime, otherAdditions: config.otherAdditions, attendanceDeduction, advanceDeduction: config.advanceDeduction, otherDeduction: config.otherDeduction + configuredDeduction, gross, deductions, net: gross - deductions, affectedAbsentDays: absent, affectedHalfDays: halfDay, payableDays, eligibleHours, completedQuantity };
}
