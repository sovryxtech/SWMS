import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import type { NavItem } from "@/constants/navigation";

// Sidebar widths keep in sync with Sidebar component (w-[220px] / w-[72px])
const SIDEBAR_FULL = 220;
const SIDEBAR_COLLAPSED = 72;
// Header height in px — keep in sync with Header h-[64px]
const HEADER_H = 64;

interface DashboardLayoutProps {
  nav?: NavItem[];
}

export function DashboardLayout({ nav }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Track mobile manually so we never depend on Tailwind breakpoints being generated
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (!e.matches) setMobileOpen(false); // close drawer when going desktop
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Block body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const marginLeft = isMobile ? 0 : sidebarOpen ? SIDEBAR_FULL : SIDEBAR_COLLAPSED;

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f1f5f9, #f8fafc, #f0f9ff)", overflowX: "hidden" }}>

      {/* ── Sidebar ── */}
      <Sidebar
        nav={nav}
        collapsed={!sidebarOpen}
        mobileOpen={mobileOpen}
        onToggle={() => setSidebarOpen((o) => !o)}
        onClose={() => setMobileOpen(false)}
      />

      {/* ── Header ── */}
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onOpenMobile={() => setMobileOpen(true)}
      />

      {/* ── Backdrop — blocks interaction + scroll when mobile drawer open ── */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
          style={{
            position: "fixed", inset: 0, zIndex: 40,
            background: "rgba(15,23,42,0.5)",
            backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* ── Main content ── */}
      <main
        style={{
          marginLeft,
          paddingTop: HEADER_H,
          minHeight: "100vh",
          backgroundColor: "#F7F9FC",
          transition: "margin-left 0.3s cubic-bezier(0.4,0,0.2,1)",
          overflowX: "hidden",
          maxWidth: `calc(100vw - ${marginLeft}px)`,
        }}
      >
        <div style={{ padding: isMobile ? "12px" : "24px 28px" }}>
          <Outlet />
          <div style={{
            marginTop: 32, paddingTop: 24,
            borderTop: "1px solid #e2e8f0",
            textAlign: "center", fontSize: 13, color: "#94a3b8",
          }}>
            © 2026 Sovryxtech Company. All rights reserved.
          </div>
        </div>
      </main>
    </div>
  );
}
