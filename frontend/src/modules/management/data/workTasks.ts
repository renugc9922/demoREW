import type { WorkTask } from "../types/workTask";

export type DepartmentEmployee = {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
};

export const departmentEmployees: DepartmentEmployee[] = [
  { id: "EMP-001", name: "Priya Nair", departmentId: "assembly", departmentName: "Assembly" },
  { id: "EMP-002", name: "Daniel Brooks", departmentId: "assembly", departmentName: "Assembly" },
  { id: "EMP-003", name: "Maya Patel", departmentId: "fabrication", departmentName: "Fabrication" },
  { id: "EMP-004", name: "Owen Carter", departmentId: "fabrication", departmentName: "Fabrication" },
  { id: "EMP-005", name: "Lena Hoffman", departmentId: "machining", departmentName: "Machining" },
  { id: "EMP-006", name: "Marcus Chen", departmentId: "machining", departmentName: "Machining" },
  { id: "EMP-007", name: "Sofia Reyes", departmentId: "finishing", departmentName: "Finishing" },
  { id: "EMP-008", name: "Ethan Cole", departmentId: "welding", departmentName: "Welding" },
];

export const workTasksByWorkOrder: Record<string, WorkTask[]> = {};
