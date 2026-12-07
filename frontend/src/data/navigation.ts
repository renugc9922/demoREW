export type IconName =
  | "dashboard"
  | "users"
  | "building"
  | "customers"
  | "work"
  | "tasks"
  | "attendance"
  | "payroll"
  | "reports"
  | "settings"
  | "search"
  | "bell"
  | "chevron"
  | "arrow"
  | "clock"
  | "check"
  | "menu"
  | "plus"
  | "calendar"
  | "more"
  | "close";

export type NavigationItem = {
  label: string;
  icon: IconName;
  group: string;
};

export const navigation: NavigationItem[] = [
  { label: "Dashboard", icon: "dashboard", group: "Overview" },
  { label: "Employees", icon: "users", group: "People & resources" },
  { label: "Departments", icon: "building", group: "People & resources" },
  { label: "Customers", icon: "customers", group: "People & resources" },
  { label: "Work orders", icon: "work", group: "Operations" },
  { label: "Tasks", icon: "tasks", group: "Operations" },
  { label: "Attendance", icon: "attendance", group: "Operations" },
  { label: "Payroll", icon: "payroll", group: "Finance" },
  { label: "Reports", icon: "reports", group: "Finance" },
];

export const navigationGroups = [
  "Overview",
  "People & resources",
  "Operations",
  "Finance",
];
