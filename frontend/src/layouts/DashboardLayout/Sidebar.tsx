import { NavLink, useNavigate } from "react-router-dom";
import { Droplets, LogOut, ChevronRight, X } from "lucide-react";
import { useAppDispatch } from "@/hooks";
import { logout } from "@/store/authSlice";
import { mainNav } from "@/constants/navigation";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}

export function Sidebar({
  collapsed = false,
  mobileOpen = false,
  onClose,
}: SidebarProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/admin/login");
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0d1b2e] text-slate-100 shadow-2xl shadow-slate-950/30 transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[220px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0",
      )}
      style={{ minHeight: "100vh" }}
    >
      {/* ── Logo ────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between border-b border-slate-800/70 px-4"
        style={{ minHeight: 64 }}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
            <Droplets className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">SWMS</p>
              <p className="truncate text-[10px] leading-tight text-slate-400">
                Water Management System
              </p>
            </div>
          )}
        </div>

        {/* Mobile close */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-700/50 hover:text-white sm:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ── Navigation ──────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <div className="space-y-0.5">
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition duration-150",
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-white",
                    )}
                  />
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{item.label}</span>
                      {!isActive && (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:text-slate-400" />
                      )}
                    </>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* ── Logout ──────────────────────────────────────────────── */}
      <div className="border-t border-slate-800/70 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white",
            collapsed ? "justify-center" : "",
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
