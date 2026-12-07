import type { ManagementIconName } from "../components/layout/ManagementSidebar";

export type TrendDirection = "up" | "down" | "neutral";

export type DashboardStat = {
  label: string;
  value: string;
  description: string;
  trend?: string;
  trendDirection?: TrendDirection;
  icon: ManagementIconName;
};

export type StatusMetric = {
  label: string;
  value: number;
  color: string;
};

export type ProductionProgressData = {
  target: number;
  actual: number;
  unit: string;
};

export type EmployeeAvailabilityData = {
  available: number;
  occupied: number;
  absent: number;
  total: number;
};

export type UpcomingDeadline = {
  id: string;
  customer: string;
  job: string;
  dueDate: string;
  status: "In Progress" | "Pending" | "On Hold";
  priority: "High" | "Medium" | "Low";
};

export type RecentActivity = {
  description: string;
  responsible: string;
  timestamp: string;
  icon: ManagementIconName;
};

export type OperationalAlert = {
  title: string;
  description: string;
  severity: "Critical" | "Warning" | "Review";
};
