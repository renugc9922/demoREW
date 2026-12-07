import { useAuth, roleLabel, type Role } from '../auth/auth'

const content: Record<Role, { title: string; description: string; stats: [string, string, string][]; tasks: string[] }> = {
  ADMIN: { title: 'Admin / Owner Dashboard', description: 'A consolidated view of your workforce and operations.', stats: [['Total employees', '128', '+8 this month'], ['Departments', '8', 'Across the organisation'], ['Active work orders', '24', '6 due this week']], tasks: ['Review organisation activity', 'Manage user accounts and roles', 'Review operational reports'] },
  MANAGEMENT: { title: 'Management Dashboard', description: 'Monitor team activity, work orders and operational progress.', stats: [['Team members', '32', 'Across assigned teams'], ['Active tasks', '18', '5 need attention'], ['Pending approvals', '7', 'Leave and work requests']], tasks: ['Review pending team requests', 'Track production and task progress', 'Coordinate department activities'] },
  EMPLOYEE: { title: 'Employee Dashboard', description: 'Your workspace for tasks, attendance and personal information.', stats: [['My tasks', '5', '2 due soon'], ['Attendance', 'Present', 'Today'], ['Leave balance', '12 days', 'Available']], tasks: ['View and update assigned tasks', 'Check attendance and request corrections', 'Apply for leave and view salary details'] },
}

export default function Dashboard({ role }: { role: Role }) {
  const { user, logout } = useAuth()
  const data = content[role]
  const managementNav = [
    ['employee_profile', '♙', 'Employee details'],
    ['attendance', '◷', 'Attendance'],
    ['task_progress', '✓', 'Team Tasks'],
    ['production_quality', '▤', 'Production & Quality'],
    ['leave_records', '▧', 'Leave records'],
  ] as const
  const permittedNav = role === 'MANAGEMENT' ? managementNav.filter(([permission]) => user?.permissions?.includes(permission)) : []
  const managementTasks: Record<string, string> = {
    employee_profile: 'Review authorized employee basic details',
    attendance: 'Review authorized employee attendance',
    task_progress: 'Track assigned team task progress',
    production_quality: 'Review production and quality records',
    leave_records: 'Review employee leave records',
  }
  const visibleTasks = role === 'MANAGEMENT' ? permittedNav.map(([permission]) => managementTasks[permission]) : data.tasks
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">W</div><div><strong>WorkForge</strong><span>WORKFORCE & OPERATIONS</span></div></div>
      <div className="nav-caption">WORKSPACE</div>
      <div className="nav-item active"><span>▦</span> Dashboard</div>
      {role === 'ADMIN' && <><div className="nav-item"><span>♙</span> User & Role Management</div><div className="nav-item"><span>▤</span> Employee Management</div><div className="nav-item"><span>▥</span> Reports & Analytics</div></>}
      {role === 'MANAGEMENT' && <><div className="nav-item"><span>✓</span> Team Tasks</div><div className="nav-item"><span>◷</span> Attendance</div><div className="nav-item"><span>▤</span> Production</div></>}
      {role === 'EMPLOYEE' && <><div className="nav-item"><span>✓</span> My Tasks</div><div className="nav-item"><span>◷</span> My Attendance</div><div className="nav-item"><span>▤</span> My Salary</div><div className="nav-item"><span>♙</span> My Profile</div></>}
      <div className="sidebar-bottom"><div className="secure-note">🔒 &nbsp; Access limited to your role</div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Dashboard</div><div className="user-menu"><div className="avatar">{user?.name.slice(0, 1).toUpperCase()}</div><div className="user-details"><strong>{user?.name}</strong><span>{roleLabel[role]}</span></div><button className="logout-button" onClick={logout}>Log out</button></div></header>
      <section className="page-content"><div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>{data.title}</h1><p>{data.description}</p></div><span className="role-pill">{roleLabel[role]}</span></div>
        <div className="stats-grid">{data.stats.map(([label, value, note]) => <article className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}</div>
        <div className="content-grid"><article className="panel"><div className="panel-heading"><div><h2>Quick access</h2><p>Common activities for your role</p></div></div><div className="task-list">{visibleTasks.map((task, index) => <div className="task-row" key={task}><span className="task-number">0{index + 1}</span><span>{task}</span><span className="task-arrow">→</span></div>)}</div></article><article className="panel info-panel"><div className="info-icon">✦</div><h2>Your workspace</h2><p>{role === 'MANAGEMENT' ? `This account can access ${permittedNav.length} employee-data area(s) selected by Admin. Unselected areas are hidden.` : `This account can only view the ${roleLabel[role]} workspace. Other role areas are restricted.`}</p><div className="access-line"><span className="status-dot"/> Role access active</div></article></div>
        <div className="demo-warning"><strong>Frontend demo:</strong> The displayed figures and quick-access items are sample UI content. Connect the Spring Boot API and enforce server-side role permissions before production use.</div>
      </section>
    </main>
  </div>
}
