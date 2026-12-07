import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Sidebar } from "../components/Sidebar";
import { Topbar } from "../components/Topbar";
import { navigation } from "../data/navigation";
import { sampleOrders } from "../data/workOrders";

export type AppLayoutContext = {
  filteredOrders: typeof sampleOrders;
  totalOrders: number;
  search: string;
  onNavigate: (page: string) => void;
};

const pagePaths: Record<string, string> = {
  Dashboard: "/dashboard",
  Employees: "/employees",
  Departments: "/departments",
  Customers: "/customers",
  "Work orders": "/work-orders",
  Tasks: "/tasks",
  Attendance: "/attendance",
  Payroll: "/payroll",
  Reports: "/reports",
  Settings: "/settings",
  "Help & support": "/help",
  Profile: "/profile",
};

function pageFromPath(pathname: string) {
  const entry = Object.entries(pagePaths).find(([, path]) => path === pathname);
  return entry?.[0] ?? "Dashboard";
}

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const activePage = pageFromPath(location.pathname);

  const filteredOrders = sampleOrders.filter((order) =>
    `${order.id} ${order.customer} ${order.job} ${order.status}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const onNavigate = (page: string) => {
    navigate(pagePaths[page] ?? "/dashboard");
    setSidebarOpen(false);
    setShowNotifications(false);
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <Sidebar
        activePage={activePage}
        sidebarOpen={sidebarOpen}
        onNavigate={onNavigate}
        onClose={() => setSidebarOpen(false)}
      />
      <main className="main-area">
        <Topbar
          activePage={activePage}
          search={search}
          showNotifications={showNotifications}
          onSearchChange={setSearch}
          onToggleNotifications={() =>
            setShowNotifications((isOpen) => !isOpen)
          }
          onCloseNotifications={() => setShowNotifications(false)}
          onOpenSidebar={() => setSidebarOpen(true)}
        />
        <Outlet
          context={{
            filteredOrders,
            totalOrders: sampleOrders.length,
            search,
            onNavigate,
          } satisfies AppLayoutContext}
        />
      </main>
    </div>
  );
}

export function iconForPage(page: string) {
  return navigation.find((item) => item.label === page)?.icon ?? "settings";
}
