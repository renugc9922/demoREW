import { createContext, useContext, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { departmentEmployees } from "../data/workTasks";
import { workTasksByWorkOrder } from "../data/workTasks";
import type { WorkTask, WorkTaskActivity } from "../types/workTask";
import type { WorkOrderActivity } from "../data/workOrderDetails";
import { initialAttendanceRecords } from "../data/attendance";
import { initialLeaveRequests } from "../data/leave";
import type { AttendanceRecord } from "../types/attendance";
import type { LeaveRequest } from "../types/leave";
import { initialPayrollSnapshots, initialSalaryConfigurations } from "../data/payroll";
import type { PayrollSnapshot, SalaryConfig } from "../types/payroll";
import { workOrders } from "../data/workOrders";
import type { WorkOrder } from "../types/workOrder";
import { initialCustomers } from "../data/customers";
import type { Customer } from "../types/customer";

export type EmployeeAvailability = "Available" | "Working" | "On Leave" | "Unavailable";

type ManagementDataContextValue = {
  tasksByOrder: Record<string, WorkTask[]>;
  setTasksByOrder: Dispatch<SetStateAction<Record<string, WorkTask[]>>>;
  availabilityByEmployee: Record<string, EmployeeAvailability>;
  setAvailabilityByEmployee: Dispatch<SetStateAction<Record<string, EmployeeAvailability>>>;
  taskActivitiesByTask: Record<string, WorkTaskActivity[]>;
  setTaskActivitiesByTask: Dispatch<SetStateAction<Record<string, WorkTaskActivity[]>>>;
  workOrderActivitiesByOrder: Record<string, WorkOrderActivity[]>;
  setWorkOrderActivitiesByOrder: Dispatch<SetStateAction<Record<string, WorkOrderActivity[]>>>;
  attendanceRecords: AttendanceRecord[];
  setAttendanceRecords: Dispatch<SetStateAction<AttendanceRecord[]>>;
  leaveRequests: LeaveRequest[];
  setLeaveRequests: Dispatch<SetStateAction<LeaveRequest[]>>;
  salaryConfigurations: SalaryConfig[];
  setSalaryConfigurations: Dispatch<SetStateAction<SalaryConfig[]>>;
  payrollSnapshots: PayrollSnapshot[];
  setPayrollSnapshots: Dispatch<SetStateAction<PayrollSnapshot[]>>;
  workOrders: WorkOrder[];
  setWorkOrders: Dispatch<SetStateAction<WorkOrder[]>>;
  customers: Customer[];
  setCustomers: Dispatch<SetStateAction<Customer[]>>;
};

const initialAvailability = Object.fromEntries(
  departmentEmployees.map((employee, index) => [
    employee.id,
    index === 2 ? "On Leave" : index === 6 ? "Unavailable" : index % 2 === 0 ? "Working" : "Available",
  ]),
) as Record<string, EmployeeAvailability>;

const ManagementDataContext = createContext<ManagementDataContextValue | null>(null);

export function ManagementDataProvider({ children }: { children: ReactNode }) {
  const [tasksByOrder, setTasksByOrder] = useState(workTasksByWorkOrder);
  const [availabilityByEmployee, setAvailabilityByEmployee] = useState(initialAvailability);
  const [taskActivitiesByTask, setTaskActivitiesByTask] = useState<Record<string, WorkTaskActivity[]>>({});
  const [workOrderActivitiesByOrder, setWorkOrderActivitiesByOrder] = useState<Record<string, WorkOrderActivity[]>>({});
  const [attendanceRecords, setAttendanceRecords] = useState(initialAttendanceRecords);
  const [leaveRequests, setLeaveRequests] = useState(initialLeaveRequests);
  const [salaryConfigurations, setSalaryConfigurations] = useState(initialSalaryConfigurations);
  const [payrollSnapshots, setPayrollSnapshots] = useState<PayrollSnapshot[]>(initialPayrollSnapshots);
  const [sharedWorkOrders, setSharedWorkOrders] = useState(workOrders);
  const [customers, setCustomers] = useState(initialCustomers);
  const value = useMemo(
    () => ({ tasksByOrder, setTasksByOrder, availabilityByEmployee, setAvailabilityByEmployee, taskActivitiesByTask, setTaskActivitiesByTask, workOrderActivitiesByOrder, setWorkOrderActivitiesByOrder, attendanceRecords, setAttendanceRecords, leaveRequests, setLeaveRequests, salaryConfigurations, setSalaryConfigurations, payrollSnapshots, setPayrollSnapshots, workOrders: sharedWorkOrders, setWorkOrders: setSharedWorkOrders, customers, setCustomers }),
    [tasksByOrder, availabilityByEmployee, taskActivitiesByTask, workOrderActivitiesByOrder, attendanceRecords, leaveRequests, salaryConfigurations, payrollSnapshots, sharedWorkOrders, customers],
  );
  return <ManagementDataContext.Provider value={value}>{children}</ManagementDataContext.Provider>;
}

export function useManagementData() {
  const value = useContext(ManagementDataContext);
  if (!value) throw new Error("useManagementData must be used within ManagementDataProvider");
  return value;
}
