export type SalaryBasis = "Monthly" | "Daily" | "Hourly" | "Per Task";
export type DeductionBasis = "Fixed" | "Percentage";
export type PayrollStatus = "Processed";

export type SalaryConfig = {
  id: string;
  employeeId: string;
  payBasis: SalaryBasis;
  rate: number;
  effectiveDate: string;
  allowances: number;
  overtimeRate: number;
  overtimeHours: number;
  otherAdditions: number;
  paidLeave: boolean;
  attendanceDeduction: boolean;
  halfDayDeduction: boolean;
  advanceDeduction: number;
  otherDeduction: number;
  deductionBasis: DeductionBasis;
  deductionRate: number;
  active: boolean;
};

export type PayrollBreakdown = {
  baseEarnings: number;
  allowances: number;
  overtime: number;
  otherAdditions: number;
  attendanceDeduction: number;
  advanceDeduction: number;
  otherDeduction: number;
  gross: number;
  deductions: number;
  net: number;
  affectedAbsentDays: number;
  affectedHalfDays: number;
  payableDays: number;
  eligibleHours: number;
  completedQuantity: number;
};

export type PayrollSnapshot = {
  id: string;
  employeeId: string;
  employeeName: string;
  payBasis: SalaryBasis;
  rate: number;
  period: string;
  processedAt: string;
  status: PayrollStatus;
  breakdown: PayrollBreakdown;
};
