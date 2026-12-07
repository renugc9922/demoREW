import { Navigate, Route, Routes, useLocation } from "react-router";
import type { ReactNode } from "react";
import { useAuth, type Role } from "../auth/auth";
import type { ManagementPermission } from "../auth/auth";
import AdminDashboard from "../components/AdminDashboard";
import { ManagementLayout } from "../modules/management/components/layout/ManagementLayout";
import { ManagementDashboard } from "../modules/management/pages/Dashboard/ManagementDashboard";
import { EmployeeCoordinationPage } from "../modules/management/pages/Employees/EmployeeCoordinationPage";
import { AttendancePage } from "../modules/management/pages/Attendance/AttendancePage";
import CustomersPage from "../modules/management/pages/Customers/CustomersPage";
import { PayrollPage } from "../modules/management/pages/Payroll/PayrollPage";
import { WorkOrdersPage } from "../modules/management/pages/WorkOrders/WorkOrdersPage";
import { LoginPage } from "../pages/LoginPage";
import { EmployeeLayout } from "../layouts/EmployeeLayout";
import {
  EmployeeDashboard,
  MyTasks,
  MyAttendance,
  ApplyLeave,
  MySalary,
  MyProfile,
  Notifications,
  WorkHistory,
} from "../pages/employee/EmployeePages";

const roleDestinations: Record<Role, string> = {
  ADMIN: "/admin/dashboard",
  MANAGEMENT: "/management",
  EMPLOYEE: "/employee/dashboard",
};

function RoleRoute({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }
  if (user.role !== role) {
    return <Navigate replace to={roleDestinations[user.role]} />;
  }
  return children;
}

function ManagementModule() {
  const { user } = useAuth();
  const permissions = new Set<ManagementPermission>(user?.permissions ?? []);
  const allowedItems = new Set([
    "Dashboard",
    ...(permissions.has("task_progress") || permissions.has("production_quality")
      ? ["Work Orders"]
      : []),
    ...(permissions.has("employee_profile") ? ["Employee Coordination"] : []),
    ...(permissions.has("attendance") ? ["Attendance"] : []),
    "Customers",
    "Payroll",
  ]);

  return (
    <ManagementLayout
      allowedItems={allowedItems}
      pageContent={{
        "Work Orders": <WorkOrdersPage />,
        "Employee Coordination": <EmployeeCoordinationPage />,
        Attendance: <AttendancePage />,
        Payroll: <PayrollPage />,
        Customers: <CustomersPage />,
      }}
    >
      <ManagementDashboard />
    </ManagementLayout>
  );
}

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate replace to={user ? roleDestinations[user.role] : "/login"} />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<LoginPage />} path="/login" />
      <Route
        element={
          <RoleRoute role="ADMIN">
            <AdminDashboard />
          </RoleRoute>
        }
        path="/admin/dashboard"
      />
      <Route
        element={
          <RoleRoute role="MANAGEMENT">
            <ManagementModule />
          </RoleRoute>
        }
        path="/management"
      />
      <Route
        element={
          <RoleRoute role="EMPLOYEE">
            <EmployeeLayout />
          </RoleRoute>
        }
        path="/employee"
      >
        <Route element={<Navigate replace to="dashboard" />} index />
        <Route element={<EmployeeDashboard />} path="dashboard" />
        <Route element={<MyTasks />} path="tasks" />
        <Route element={<MyAttendance />} path="attendance" />
        <Route element={<ApplyLeave />} path="leave" />
        <Route element={<MySalary />} path="salary" />
        <Route element={<MyProfile />} path="profile" />
        <Route element={<Notifications />} path="notifications" />
        <Route element={<WorkHistory />} path="history" />
      </Route>
      <Route element={<HomeRedirect />} path="/" />
      <Route element={<HomeRedirect />} path="*" />
    </Routes>
  );
}
