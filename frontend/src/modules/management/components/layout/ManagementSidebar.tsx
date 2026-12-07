import type { ReactNode } from "react";
import { useAuth } from "../../../../auth/auth";

export type ManagementNavigationItem = {
  label: string;
  icon: keyof typeof iconPaths;
};

type ManagementSidebarProps = {
  activeItem: string;
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onSelect: (label: string) => void;
  onToggleCollapsed: () => void;
};

const navigationGroups: { label: string; items: ManagementNavigationItem[] }[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", icon: "dashboard" }],
  },
  {
    label: "Work Management",
    items: [
      { label: "Work Orders", icon: "workOrder" },
      { label: "Task Management", icon: "tasks" },
      { label: "Production Workflow", icon: "production" },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Employee Coordination", icon: "employees" },
      { label: "Attendance", icon: "attendance" },
      { label: "Customers", icon: "customers" },
      { label: "Quality Management", icon: "quality" },
    ],
  },
  {
    label: "Insights",
    items: [{ label: "Reports & Analytics", icon: "reports" }, { label: "Payroll", icon: "reports" }],
  },
  {
    label: "Account",
    items: [
      { label: "My Profile", icon: "profile" },
      { label: "Settings", icon: "settings" },
    ],
  },
];

const iconPaths = {
  dashboard: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  workOrder: "M4 7h16v13H4z M8 7V4h8v3 M4 12h16 M10 12v2h4v-2",
  tasks: "m5 12 4 4L19 6 M5 5h6 M5 19h14",
  production: "M5 19V9 M12 19V5 M19 19v-7 M3 19h18",
  employees:
    "M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20 M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7 M17 11a3 3 0 1 0-1.5-5.6 M16 15h1a3 3 0 0 1 3 3v2",
  attendance:
    "M8 3v3 M16 3v3 M4 10h16 M6 5h12a2 2 0 0 1 2 2v13H4V7a2 2 0 0 1 2-2z M8 15h3",
  quality: "M12 3 20 6v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z M8 12l2.5 2.5L16 9",
  customers: "M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2 M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 8h4 M19 6v4",
  check: "m5 12 4 4L19 6",
  reports: "M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16v-6",
  profile:
    "M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.3 3h-4.6l-.3 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.3 2.6h4.6l.3-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
  close: "M18 6 6 18 M6 6l12 12",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  collapse: "m15 6-6 6 6 6",
  expand: "m9 6 6 6-6 6",
  chevronDown: "m6 9 6 6 6-6",
} as const;

export type ManagementIconName = keyof typeof iconPaths;

export function ManagementIcon({
  name,
  size = 19,
}: {
  name: ManagementIconName;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}

function NavigationButton({
  children,
  item,
  isActive,
  isCollapsed,
  onSelect,
}: {
  children: ReactNode;
  item: ManagementNavigationItem;
  isActive: boolean;
  isCollapsed: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      aria-current={isActive ? "page" : undefined}
      aria-label={isCollapsed ? item.label : undefined}
      className={`management-nav-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
        isActive
          ? "management-nav-item-active bg-slate-900 !text-white shadow-sm"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      } ${isCollapsed ? "justify-center px-2" : ""}`}
      onClick={onSelect}
      title={isCollapsed ? item.label : undefined}
      type="button"
    >
      <span className="shrink-0">
        <ManagementIcon name={item.icon} size={18} />
      </span>
      {!isCollapsed && (
        <span className="management-nav-label min-w-0 truncate text-inherit">{children}</span>
      )}
    </button>
  );
}

export function ManagementSidebar({
  activeItem,
  isOpen,
  isCollapsed,
  onClose,
  onSelect,
  onToggleCollapsed,
}: ManagementSidebarProps) {
  const { user } = useAuth();
  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "WF";
  return (
    <aside
      aria-label="Management navigation"
      className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-[transform,width] duration-200 lg:translate-x-0 ${
        isCollapsed ? "lg:w-20" : "lg:w-72"
      } ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div
        className={`flex h-20 shrink-0 items-center border-b border-slate-100 px-5 ${
          isCollapsed ? "lg:justify-center lg:px-3" : "justify-between"
        }`}
      >
        <div className={`flex items-center gap-3 ${isCollapsed ? "lg:gap-0" : ""}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold text-white">
            W
          </div>
          {!isCollapsed && (
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-sm font-bold tracking-wide text-slate-900">WorkForge</p>
              <p className="truncate text-[10px] font-semibold tracking-[0.16em] text-slate-400">
                MANAGEMENT
              </p>
            </div>
          )}
          <div className="lg:hidden">
            <p className="text-sm font-bold tracking-wide text-slate-900">WorkForge</p>
            <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400">MANAGEMENT</p>
          </div>
        </div>
        <button
          aria-label="Close navigation"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          onClick={onClose}
          type="button"
        >
          <ManagementIcon name="close" size={19} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 [scrollbar-color:#cbd5e1_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent">
        <nav className="space-y-6">
          {navigationGroups.map((group) => (
            <div key={group.label}>
              {!isCollapsed && (
                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavigationButton
                    isActive={activeItem === item.label}
                    isCollapsed={isCollapsed}
                    item={item}
                    key={item.label}
                    onSelect={() => {
                      onSelect(item.label);
                      onClose();
                    }}
                  >
                    {item.label}
                  </NavigationButton>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-100 p-3">
        <div
          className={`mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3 ${
            isCollapsed ? "lg:justify-center lg:p-2" : ""
          }`}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
            {initials}
          </div>
          {!isCollapsed && (
            <div className="hidden min-w-0 lg:block">
              <p className="truncate text-xs font-semibold text-slate-800">{user?.name ?? "WorkForge user"}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.designation ?? "Management user"}</p>
            </div>
          )}
        </div>
        <button
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:flex"
          onClick={onToggleCollapsed}
          type="button"
        >
          <ManagementIcon name={isCollapsed ? "expand" : "collapse"} size={16} />
          {!isCollapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
