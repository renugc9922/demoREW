import { navigation, navigationGroups } from "../data/navigation";
import { Icon } from "./Icon";

type SidebarProps = {
  activePage: string;
  sidebarOpen: boolean;
  onNavigate: (page: string) => void;
  onClose: () => void;
};

export function Sidebar({
  activePage,
  sidebarOpen,
  onNavigate,
  onClose,
}: SidebarProps) {
  return (
    <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">W</div>
        <div className="brand-copy">
          <span className="brand-name">WorkForge</span>
          <span className="brand-subtitle">WORKFORCE & OPERATIONS</span>
        </div>
        <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>

      <div className="workspace-switcher">
        <div className="workspace-avatar">R</div>
        <div className="workspace-copy">
          <strong>REW Management</strong>
          <span>Management workspace</span>
        </div>
        <Icon name="chevron" size={16} />
      </div>

      <nav className="navigation" aria-label="Main navigation">
        {navigationGroups.map((group) => {
          const items = navigation.filter((item) => item.group === group);
          return (
            <div className="nav-group" key={group}>
              <p className="nav-heading">{group}</p>
              {items.map((item) => (
                <button
                  key={item.label}
                  className={`nav-item ${activePage === item.label ? "nav-item-active" : ""}`}
                  onClick={() => {
                    onNavigate(item.label);
                    onClose();
                  }}
                >
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                  {item.label === "Tasks" && <span className="nav-count">8</span>}
                </button>
              ))}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <Icon name="building" size={18} />
          </div>
          <strong>Need a hand?</strong>
          <p>Your workspace, all in one place.</p>
          <button onClick={() => onNavigate("Help & support")}>
            Help & support <Icon name="arrow" size={14} />
          </button>
        </div>

        <button
          className={`nav-item settings-link ${activePage === "Settings" ? "nav-item-active" : ""}`}
          onClick={() => onNavigate("Settings")}
        >
          <Icon name="settings" />
          <span>Settings</span>
        </button>

        <div className="sidebar-user">
          <div className="user-avatar">R</div>
          <div className="sidebar-user-copy">
            <strong>REW Admin</strong>
            <span>Administrator</span>
          </div>
          <button className="icon-button" aria-label="User options" onClick={() => onNavigate("Profile")}>
            <Icon name="more" />
          </button>
        </div>
      </div>
    </aside>
  );
}
