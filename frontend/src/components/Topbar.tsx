import { Icon } from "./Icon";

type TopbarProps = {
  activePage: string;
  search: string;
  showNotifications: boolean;
  onSearchChange: (value: string) => void;
  onToggleNotifications: () => void;
  onCloseNotifications: () => void;
  onOpenSidebar: () => void;
};

export function Topbar({
  activePage,
  search,
  showNotifications,
  onSearchChange,
  onToggleNotifications,
  onCloseNotifications,
  onOpenSidebar,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onOpenSidebar}>
          <Icon name="menu" size={21} />
        </button>
        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <strong>{activePage}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <label className="search-box">
          <Icon name="search" size={17} />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search work orders..."
            aria-label="Search work orders"
          />
          <kbd>⌘ K</kbd>
        </label>
        <div className="notification-wrap">
          <button className="icon-button notification-button" aria-label="Notifications" onClick={onToggleNotifications}>
            <Icon name="bell" size={19} />
            <span className="notification-dot" />
          </button>
          {showNotifications && (
            <div className="notification-popover">
              <strong>Notifications</strong>
              <p>You’re all caught up with this demo workspace.</p>
              <button onClick={onCloseNotifications}>Close</button>
            </div>
          )}
        </div>
        <div className="topbar-profile">
          <div className="user-avatar">RG</div>
          <div>
            <strong>REW Admin</strong>
            <span>Administrator</span>
          </div>
          <Icon name="chevron" size={15} />
        </div>
      </div>
    </header>
  );
}
