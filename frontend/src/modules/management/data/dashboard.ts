import type {
  DashboardStat,
  EmployeeAvailabilityData,
  OperationalAlert,
  ProductionProgressData,
  RecentActivity,
  StatusMetric,
  UpcomingDeadline,
} from "../types/dashboard";

export const dashboardStats: DashboardStat[] = [
  {
    label: "Active Work Orders",
    value: "24",
    description: "Currently in production",
    trend: "+8.4%",
    trendDirection: "up",
    icon: "workOrder",
  },
  {
    label: "Pending Tasks",
    value: "18",
    description: "Awaiting team action",
    trend: "4 urgent",
    trendDirection: "neutral",
    icon: "tasks",
  },
  {
    label: "Completed Tasks",
    value: "142",
    description: "Completed this month",
    trend: "+12.6%",
    trendDirection: "up",
    icon: "quality",
  },
  {
    label: "Delayed Jobs",
    value: "6",
    description: "Require attention",
    trend: "-2 from last week",
    trendDirection: "down",
    icon: "attendance",
  },
];

export const workOrderStatuses: StatusMetric[] = [
  { label: "Pending", value: 12, color: "bg-slate-300" },
  { label: "In Progress", value: 24, color: "bg-blue-600" },
  { label: "On Hold", value: 5, color: "bg-amber-500" },
  { label: "Completed", value: 38, color: "bg-emerald-500" },
];

export const taskStatuses: StatusMetric[] = [
  { label: "To Do", value: 18, color: "bg-slate-300" },
  { label: "In Progress", value: 27, color: "bg-blue-600" },
  { label: "Blocked", value: 6, color: "bg-rose-500" },
  { label: "Completed", value: 49, color: "bg-emerald-500" },
];

export const productionProgress: ProductionProgressData = {
  target: 1200,
  actual: 948,
  unit: "units",
};

export const employeeAvailability: EmployeeAvailabilityData = {
  available: 28,
  occupied: 64,
  absent: 8,
  total: 100,
};

export const upcomingDeadlines: UpcomingDeadline[] = [
  {
    id: "WO-2481",
    customer: "Northstar Components",
    job: "Hydraulic valve assembly",
    dueDate: "Today, 4:30 PM",
    status: "In Progress",
    priority: "High",
  },
  {
    id: "WO-2476",
    customer: "Apex Industrial",
    job: "Precision shaft batch",
    dueDate: "Tomorrow",
    status: "Pending",
    priority: "Medium",
  },
  {
    id: "WO-2469",
    customer: "Meridian Energy",
    job: "Control panel fabrication",
    dueDate: "Nov 10, 2026",
    status: "In Progress",
    priority: "High",
  },
  {
    id: "WO-2458",
    customer: "Cobalt Systems",
    job: "Safety enclosure units",
    dueDate: "Nov 12, 2026",
    status: "On Hold",
    priority: "Low",
  },
];

export const recentActivities: RecentActivity[] = [
  {
    description: "Work order WO-2481 moved to final inspection",
    responsible: "Priya Nair",
    timestamp: "12 minutes ago",
    icon: "quality",
  },
  {
    description: "Production target updated for Line 02",
    responsible: "Alex Richardson",
    timestamp: "38 minutes ago",
    icon: "production",
  },
  {
    description: "Task reassigned on WO-2476",
    responsible: "Daniel Brooks",
    timestamp: "1 hour ago",
    icon: "tasks",
  },
  {
    description: "Attendance exception reported for Shift B",
    responsible: "Maya Patel",
    timestamp: "2 hours ago",
    icon: "attendance",
  },
];

export const operationalAlerts: OperationalAlert[] = [
  {
    title: "2 work orders are delayed",
    description: "WO-2451 and WO-2448 are beyond their planned completion date.",
    severity: "Critical",
  },
  {
    title: "Deadline approaching",
    description: "Northstar Components order is due today at 4:30 PM.",
    severity: "Warning",
  },
  {
    title: "Quality reviews pending",
    description: "3 completed batches are waiting for quality approval.",
    severity: "Review",
  },
];
