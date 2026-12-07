import type { DepartmentAssignment } from "../types/departmentAssignment";

export const departmentManagers = [
  "Alex Richardson",
  "Jordan Lee",
  "Priya Nair",
  "Daniel Brooks",
  "Maya Patel",
];

export const departmentAssignmentDepartments = [
  { id: "assembly", name: "Assembly" },
  { id: "fabrication", name: "Fabrication" },
  { id: "finishing", name: "Finishing" },
  { id: "machining", name: "Machining" },
  { id: "welding", name: "Welding" },
];

export const departmentAssignmentsByWorkOrder: Record<string, DepartmentAssignment[]> = {};
