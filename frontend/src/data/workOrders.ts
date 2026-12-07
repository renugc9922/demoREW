export type WorkOrder = {
  id: string;
  customer: string;
  job: string;
  due: string;
  progress: number;
  status: string;
};

export const sampleOrders: WorkOrder[] = [
  { id: "WO-2026-014", customer: "Precision Components Ltd.", job: "CNC shaft machining", due: "12 Oct 2026", progress: 78, status: "In progress" },
  { id: "WO-2026-013", customer: "Apex Industrial Works", job: "Steel bracket fabrication", due: "13 Oct 2026", progress: 52, status: "In progress" },
  { id: "WO-2026-012", customer: "Vertex Engineering", job: "Custom gear assembly", due: "14 Oct 2026", progress: 100, status: "Completed" },
  { id: "WO-2026-011", customer: "MechNova Industries", job: "Component finishing", due: "15 Oct 2026", progress: 24, status: "Pending" },
];
