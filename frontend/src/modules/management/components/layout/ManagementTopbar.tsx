import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../../../auth/auth";
import { ManagementIcon } from "./ManagementSidebar";

type ManagementTopbarProps = {
  pageTitle: string;
  onMenuClick: () => void;
};

export function ManagementTopbar({ pageTitle, onMenuClick }: ManagementTopbarProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() ?? "WF";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open navigation"
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          onClick={onMenuClick}
          type="button"
        >
          <ManagementIcon name="dashboard" size={20} />
        </button>
        <div className="min-w-0">
          <div className="hidden items-center gap-2 text-xs font-medium text-slate-400 sm:flex">
            <span>Management</span>
            <span>/</span>
            <span className="text-slate-600">{pageTitle}</span>
          </div>
          <h1 className="truncate text-lg font-bold text-slate-900 sm:mt-1 sm:text-xl">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          aria-label="View notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          type="button"
        >
          <ManagementIcon name="bell" size={20} />
          <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full border-2 border-white bg-amber-500" />
        </button>

        <div className="relative border-l border-slate-200 pl-3 sm:pl-5">
          <button
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-xl p-1.5 text-left hover:bg-slate-50"
            onClick={() => setIsProfileOpen((open) => !open)}
            type="button"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
              {initials}
            </div>
            <span className="text-slate-400">
              <ManagementIcon name="chevronDown" size={15} />
            </span>
          </button>

          {isProfileOpen && (
            <div
              className="absolute right-0 top-14 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/60"
              role="menu"
            >
              <button
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => setIsProfileOpen(false)}
                role="menuitem"
                type="button"
              >
                <ManagementIcon name="profile" size={17} />
                {user?.name ?? "Profile"}
              </button>
              <button
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  logout();
                  navigate("/login", { replace: true });
                }}
                role="menuitem"
                type="button"
              >
                <ManagementIcon name="close" size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
