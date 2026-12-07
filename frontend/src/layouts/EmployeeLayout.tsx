import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useState } from 'react'
import { Icon } from '../components/common/Icon'
import { useAuth } from '../auth/auth'
type NavItem = readonly [label: string, path: string, icon: Parameters<typeof Icon>[0]['name']]
type NavGroup = { label: string; items: readonly NavItem[] }
const nav: readonly NavGroup[] = [
 {label:'Overview',items:[['Dashboard','/employee/dashboard','grid'],['My Tasks','/employee/tasks','tasks']]},
 {label:'MY WORK',items:[['My Attendance','/employee/attendance','calendar'],['Apply for Leave','/employee/leave','leave'],['My Salary','/employee/salary','wallet']]},
 {label:'PERSONAL',items:[['My Profile','/employee/profile','user'],['Notifications','/employee/notifications','bell'],['Work History','/employee/history','history']]},
]
export function EmployeeLayout(){
 const [mobileOpen,setMobileOpen]=useState(false); const location=useLocation(); const navigate=useNavigate();  const { logout, user } = useAuth();
 const initials = user?.name?.split(" ").map(part=>part[0]).join("").slice(0,2).toUpperCase() ?? "WF";
 const current=nav.flatMap(x=>x.items).find(x=>location.pathname===x[1])?.[0]??'Dashboard'
 return <div className="employee-portal app-shell">
  <aside className={`sidebar ${mobileOpen?'sidebar-open':''}`}>
   <div className="brand"><div className="brand-mark"><Icon name="building" size={22}/></div><div><b>WorkForge</b><small>WORKFORCE & OPERATIONS</small></div><button className="mobile-close" onClick={()=>setMobileOpen(false)} aria-label="Close menu"><Icon name="close"/></button></div>
   <div className="workspace-label">WORKSPACE</div>
   <div className="nav-groups">{nav.map(group=><div className="nav-group" key={group.label}><div className="nav-caption">{group.label}</div>{group.items.map(([label,path,icon])=><NavLink key={path} to={path} onClick={()=>setMobileOpen(false)} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon name={icon} size={18}/><span>{label}</span>{label==='Notifications'&&<i className="nav-count">2</i>}</NavLink>)}</div>)}</div>
   <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Icon name="alert"/></div><b>Need assistance?</b><p>Contact your manager for support with tasks or attendance.</p><a href="mailto:hr@workforge.demo">Contact support <Icon name="arrow" size={13}/></a></div><div className="sidebar-user"><div className="avatar">{initials}</div><div><b>{user?.name ?? "Employee"}</b><small>{user?.designation ?? "Employee"}{user?.employeeId ? ` · ${user.employeeId}` : ""}</small></div><Icon name="more"/></div></div>
  </aside>
  {mobileOpen&&<button className="mobile-scrim" aria-label="Close navigation" onClick={()=>setMobileOpen(false)}/>}
  <main className="main-area"><header className="topbar"><div className="topbar-left"><button className="menu-button" onClick={()=>setMobileOpen(true)} aria-label="Open navigation"><Icon name="menu"/></button><span className="breadcrumb-muted">Employee Portal</span><Icon name="chevron" size={15}/><b>{current}</b></div><div className="topbar-right"><span className="environment-pill"><i/> Demo workspace</span><NavLink to="/employee/notifications" className="top-icon" aria-label="Notifications"><Icon name="bell"/><i/></NavLink><div className="top-divider"/><div className="top-user"><div className="avatar avatar-small">{initials}</div><div><b>{user?.name ?? "Employee"}</b><small>{user?.designation ?? "Employee"}{user?.department ? ` · ${user.department}` : ""}</small></div><button className="logout-button" onClick={()=>{logout();navigate('/login',{replace:true})}}>Log out</button></div></div></header><div className="content-area"><Outlet/></div><footer className="footer"><span>© 2026 WorkForge · Workforce & Operations</span><span>Employee Portal <i className="footer-dot"/> Demo data</span></footer></main>
 </div>
}
