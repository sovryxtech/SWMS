import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import { LogOut, ChevronDown, ChevronRight, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout } from "@/store/authSlice";
import { mainNav } from "@/constants/navigation";
import type { NavItem } from "@/constants/navigation";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n";

interface SidebarProps {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
  nav?: NavItem[];
}

/** Nav items hidden from non-super-admin roles in the admin portal */
const ADMIN_EXCLUDED_PATHS = ["/settings/organization-website"];

export function Sidebar({
  collapsed = false,
  mobileOpen = false,
  onClose,
  nav = mainNav,
}: SidebarProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const t = useT();

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const open: Record<string, boolean> = {};
    for (const item of nav) {
      if (item.children?.some((c) => pathname.startsWith(c.to))) {
        open[item.to] = true;
      }
    }
    return open;
  });

  const toggleMenu = (to: string) => {
    setOpenMenus((prev) => ({ ...prev, [to]: !prev[to] }));
  };

  // Filter out admin-excluded items for non-super-admin roles
  const isSuperAdmin = user?.role === "super_admin";
  const filteredNav = isSuperAdmin
    ? nav
    : nav
        .map((item) => {
          if (item.children) {
            const filtered = item.children.filter(
              (c) => !ADMIN_EXCLUDED_PATHS.includes(c.to),
            );
            if (filtered.length === 0 && ADMIN_EXCLUDED_PATHS.includes(item.to)) {
              return null;
            }
            return { ...item, children: filtered };
          }
          if (ADMIN_EXCLUDED_PATHS.includes(item.to)) {
            return null;
          }
          return item;
        })
        .filter(Boolean) as NavItem[];

  const handleLogout = async () => {
    const logoutPath = user?.role === 'super_admin' ? '/super-admin/login' : user?.role === 'meter_reader' ? '/meter-reader/login' : user?.role === 'citizen' ? '/consumer/login' : '/admin/login';
    await dispatch(logout());
    navigate(logoutPath);
  };

  const isActiveParent = (item: (typeof nav)[number]) =>
    pathname === item.to || item.children?.some((c) => pathname.startsWith(c.to));

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0d1b2e] text-slate-100 shadow-2xl shadow-slate-950/30 transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[220px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0",
      )}
      style={{ minHeight: "100vh" }}
    >
      {/* ── Logo ── */}
      <div
        className="flex items-center justify-between border-b border-slate-800/70 px-4"
        style={{ minHeight: 64 }}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white shadow-lg">
            <img src={swmsLogoIcon} alt="SWMS" className="h-10 w-10 object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{t('appName')}</p>
              <p className="truncate text-[10px] leading-tight text-slate-400">
                {t('waterManagementSystem')}
              </p>
            </div>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-700/50 hover:text-white sm:hidden"
            aria-label={t('closeSidebar')}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label={t('sidebar')}>
        <div className="space-y-0.5">
          {filteredNav.map((item) => {
            const active = isActiveParent(item);
            const expanded = openMenus[item.to];
            const hasChildren = item.children && item.children.length > 0;
            const label = t(item.labelKey);

            if (hasChildren) {
              return (
                <div key={item.to}>
                  <button
                    type="button"
                    onClick={() => {
                      if (collapsed) {
                        navigate(item.to);
                      } else {
                        toggleMenu(item.to);
                      }
                    }}
                    title={label}
                    aria-expanded={expanded}
                    className={cn(
                      "group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition duration-150",
                      active
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-[18px] w-[18px] shrink-0 transition-colors",
                        active ? "text-white" : "text-slate-400 group-hover:text-white",
                      )}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate text-left">{label}</span>
                        {expanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500 transition group-hover:text-slate-300" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:text-slate-400" />
                        )}
                      </>
                    )}
                  </button>

                  {!collapsed && expanded && (
                    <div className="ml-2 mt-0.5 space-y-0.5 border-l border-slate-700/50 pl-2">
                      {item.children!.map((child) => {
                        const childActive =
                          pathname === child.to || pathname.startsWith(child.to);
                        const childLabel = t(child.labelKey);
                        return (
                          <NavLink
                            key={child.to}
                            to={child.to}
                            onClick={() => onClose?.()}
                            className={cn(
                              "group flex h-9 items-center gap-3 rounded-lg px-3 text-xs font-medium transition duration-150",
                              childActive
                                ? "bg-blue-500/20 text-blue-300"
                                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200",
                            )}
                          >
                            {child.icon && (
                              <child.icon className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span className="truncate">{childLabel}</span>
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={label}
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
                        isActive ? "text-white" : "text-slate-400 group-hover:text-white",
                      )}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">{label}</span>
                        {!isActive && (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:text-slate-400" />
                        )}
                      </>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* ── Logout ── */}
      <div className="border-t border-slate-800/70 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white",
            collapsed ? "justify-center" : "",
          )}
          aria-label={t('logout')}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>{t('logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
