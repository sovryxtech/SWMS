import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const contentMargin = mobileOpen ? 0 : sidebarOpen ? 220 : 72;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-sky-50/40">
      <Sidebar
        collapsed={!sidebarOpen}
        mobileOpen={mobileOpen}
        onToggle={() => setSidebarOpen((open) => !open)}
        onClose={() => setMobileOpen(false)}
      />

      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((open) => !open)}
        onOpenMobile={() => setMobileOpen(true)}
      />

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/25 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <main
        className="min-h-screen pt-[64px] transition-all duration-300"
        style={{ marginLeft: contentMargin, backgroundColor: "#F7F9FC" }}
      >
        <div className="p-6 md:p-8 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
