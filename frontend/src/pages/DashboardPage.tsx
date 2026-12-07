import { activities } from "../data/activities";
import type { WorkOrder } from "../data/workOrders";
import { Icon } from "../components/Icon";
import { StatusBadge } from "../components/StatusBadge";

type DashboardPageProps = {
  filteredOrders: WorkOrder[];
  totalOrders: number;
  search: string;
  onNavigate: (page: string) => void;
};

export function DashboardPage({
  filteredOrders,
  totalOrders,
  search,
  onNavigate,
}: DashboardPageProps) {
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" />YOUR WORKSPACE AT A GLANCE</div>
          <h1>Good morning, Admin <span>✳</span></h1>
          <p className="welcome-subtitle">Here’s what’s happening across your operations today.</p>
        </div>
        <div className="welcome-date"><Icon name="calendar" size={17} />{today}</div>
      </section>

      <div className="demo-notice"><span className="demo-notice-dot" />Preview mode — all figures and work orders below are sample data.</div>

      <section className="stats-grid" aria-label="Workspace summary">
        <article className="stat-card"><div className="stat-top"><span className="stat-label">Total employees</span><span className="stat-icon stat-icon-blue"><Icon name="users" size={19} /></span></div><div className="stat-value">48</div><div className="stat-footer"><span className="stat-note">Across all departments</span></div><div className="stat-bottom-line line-blue" /></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-label">Active work orders</span><span className="stat-icon stat-icon-violet"><Icon name="work" size={19} /></span></div><div className="stat-value">12</div><div className="stat-footer"><span className="stat-note">4 due this week</span></div><div className="stat-bottom-line line-violet" /></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-label">Tasks in progress</span><span className="stat-icon stat-icon-amber"><Icon name="clock" size={19} /></span></div><div className="stat-value">08</div><div className="stat-footer"><span className="stat-note">Across active work orders</span></div><div className="stat-bottom-line line-amber" /></article>
        <article className="stat-card"><div className="stat-top"><span className="stat-label">Completed this month</span><span className="stat-icon stat-icon-green"><Icon name="check" size={20} /></span></div><div className="stat-value">36</div><div className="stat-footer"><span className="stat-note">Sample completed work orders</span></div><div className="stat-bottom-line line-green" /></article>
      </section>

      <section className="middle-grid">
        <article className="panel progress-panel">
          <div className="panel-heading"><div><h2>Work overview</h2><p>Progress across current work orders</p></div><button className="text-button" onClick={() => onNavigate("Work orders")}>View all <Icon name="arrow" size={15} /></button></div>
          <div className="overview-total"><div><span className="muted-label">Overall completion</span><div className="overview-number">68<span>%</span></div></div><span className="overview-pill">Illustrative</span></div>
          <div className="progress-track"><div className="progress-fill" style={{ width: "68%" }} /></div>
          <div className="progress-legend"><span><i className="legend-dot dot-blue" />Completed <strong>24</strong></span><span><i className="legend-dot dot-amber" />In progress <strong>12</strong></span><span><i className="legend-dot dot-grey" />Pending <strong>8</strong></span></div>
          <div className="overview-divider" />
          <div className="department-heading"><h3>Department workload</h3><span>Sample distribution</span></div>
          <div className="department-row"><div className="department-info"><span>CNC Machining</span><strong>78%</strong></div><div className="mini-track"><div className="mini-fill fill-blue" style={{ width: "78%" }} /></div></div>
          <div className="department-row"><div className="department-info"><span>Fabrication</span><strong>62%</strong></div><div className="mini-track"><div className="mini-fill fill-violet" style={{ width: "62%" }} /></div></div>
          <div className="department-row"><div className="department-info"><span>Assembly</span><strong>45%</strong></div><div className="mini-track"><div className="mini-fill fill-green" style={{ width: "45%" }} /></div></div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading"><div><h2>Recent activity</h2><p>A snapshot of recent team updates</p></div><button className="icon-button subtle-button" aria-label="More activity options"><Icon name="more" /></button></div>
          <div className="activity-list">
            {activities.map((activity, index) => <div className="activity-item" key={activity.name}><div className={`activity-avatar avatar-${activity.color}`}>{activity.initials}</div><div className="activity-copy"><p><strong>{activity.name}</strong> {activity.action}</p><span className="activity-detail">{activity.detail}</span><span className="activity-time"><Icon name="clock" size={12} /> {activity.time}</span></div>{index === 0 && <span className="activity-unread" />}</div>)}
          </div>
          <button className="activity-footer" onClick={() => onNavigate("Reports")}>View activity reports <Icon name="arrow" size={15} /></button>
        </article>
      </section>

      <section className="panel orders-panel">
        <div className="panel-heading orders-heading"><div><h2>Recent work orders</h2><p>Keep an eye on your latest jobs and their progress.</p></div><button className="primary-button" onClick={() => onNavigate("Work orders")}><Icon name="plus" size={17} /> Work orders</button></div>
        <div className="table-scroll"><table><thead><tr><th>Work order</th><th>Customer</th><th>Job description</th><th>Due date</th><th>Progress</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
          {filteredOrders.map((order) => <tr key={order.id}><td><span className="order-id">{order.id}</span></td><td><span className="table-primary">{order.customer}</span></td><td>{order.job}</td><td><span className="due-date"><Icon name="calendar" size={14} />{order.due}</span></td><td><div className="table-progress"><div className="mini-track"><div className={`mini-fill ${order.progress === 100 ? "fill-green" : "fill-blue"}`} style={{ width: `${order.progress}%` }} /></div><span>{order.progress}%</span></div></td><td><StatusBadge status={order.status} /></td><td><button className="icon-button row-more" aria-label={`More options for ${order.id}`} onClick={() => onNavigate("Work orders")}><Icon name="more" /></button></td></tr>)}
          {filteredOrders.length === 0 && <tr><td colSpan={7} className="empty-state">No sample work orders match “{search}”.</td></tr>}
        </tbody></table></div>
        <div className="table-footer">Showing {filteredOrders.length} of {totalOrders} sample work orders<button className="text-button" onClick={() => onNavigate("Work orders")}>Explore work orders <Icon name="arrow" size={15} /></button></div>
      </section>

      <footer className="page-footer"><span>© 2026 WorkForge</span><span>Integrated Workforce & Operations Management</span><span className="footer-status"><i /> UI preview</span></footer>
    </div>
  );
}
