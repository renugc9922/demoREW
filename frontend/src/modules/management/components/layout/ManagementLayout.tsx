import { useState, type ReactNode } from "react";
import { ManagementSidebar } from "./ManagementSidebar";
import { ManagementTopbar } from "./ManagementTopbar";

type ManagementLayoutProps = {
  children: ReactNode;
  pageContent?: Partial<Record<string, ReactNode>>;
  allowedItems?: Set<string>;
};

export function ManagementLayout({ children, pageContent, allowedItems }: ManagementLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {isSidebarOpen && (
        <button
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
          type="button"
        />
      )}

      <ManagementSidebar
        activeItem={activeItem}
        isCollapsed={isSidebarCollapsed}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={setActiveItem}
        onToggleCollapsed={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
      />

      <div
        className={`min-h-screen transition-[padding] duration-200 ${
          isSidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        <ManagementTopbar
          onMenuClick={() => setIsSidebarOpen(true)}
          pageTitle={activeItem}
        />
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
          {!allowedItems || allowedItems.has(activeItem)
            ? pageContent?.[activeItem] ?? children
            : children}
        </main>
      </div>
    </div>
  );
}
