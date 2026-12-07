export type Activity = {
  initials: string;
  name: string;
  action: string;
  detail: string;
  time: string;
  color: string;
};

export const activities: Activity[] = [
  { initials: "AK", name: "Amit Kulkarni", action: "updated work order", detail: "WO-2026-014", time: "10 min ago", color: "lavender" },
  { initials: "SP", name: "Sneha Patil", action: "completed a task in", detail: "Steel bracket fabrication", time: "32 min ago", color: "peach" },
  { initials: "RV", name: "Rahul Verma", action: "created a work order", detail: "WO-2026-015", time: "1 hour ago", color: "mint" },
];
