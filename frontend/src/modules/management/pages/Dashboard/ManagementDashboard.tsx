import {
  dashboardStats,
  employeeAvailability,
  operationalAlerts,
  productionProgress,
  recentActivities,
  taskStatuses,
  upcomingDeadlines,
  workOrderStatuses,
} from "../../data/dashboard";
import { DashboardHeader } from "../../components/dashboard/DashboardHeader";
import { EmployeeAvailability } from "../../components/dashboard/EmployeeAvailability";
import { OperationalAlerts } from "../../components/dashboard/OperationalAlerts";
import { ProductionProgress } from "../../components/dashboard/ProductionProgress";
import { RecentActivities } from "../../components/dashboard/RecentActivities";
import { StatCard } from "../../components/dashboard/StatCard";
import { TaskStatusOverview } from "../../components/dashboard/TaskStatusOverview";
import { UpcomingDeadlines } from "../../components/dashboard/UpcomingDeadlines";
import { WorkOrderOverview } from "../../components/dashboard/WorkOrderOverview";

export function ManagementDashboard() {
  return (
    <div>
      <DashboardHeader />

      <section aria-label="Key performance indicators" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <WorkOrderOverview statuses={workOrderStatuses} />
        <TaskStatusOverview statuses={taskStatuses} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <ProductionProgress progress={productionProgress} />
        <EmployeeAvailability availability={employeeAvailability} />
      </section>

      <section className="mt-6">
        <UpcomingDeadlines deadlines={upcomingDeadlines} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <RecentActivities activities={recentActivities} />
        <OperationalAlerts alerts={operationalAlerts} />
      </section>
    </div>
  );
}
