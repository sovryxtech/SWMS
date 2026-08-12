import { useEffect, useRef, useState } from "react";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import {
  LogOut,
  Home,
  Search,
  CloudUpload,
  History,
  Menu,
  Bell,
  ChevronDown,
  X,
  ChevronRight,
  Gauge,
  CreditCard,
  AlertTriangle,
  CheckSquare,
  Settings,
  LifeBuoy,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout } from "@/store/authSlice";
import { cn } from "@/lib/utils";
import { fetchPendingCount } from "../services/meterReaderService";
// import { useAutoSync } from "@/portals/meter-reader/hooks/useAutoSync"; // DISABLED: Offline functionality removed
import { BottomNav } from "../components/BottomNav";
import { MobileHeader } from "../components/MobileHeader";
import { useLocale } from "@/i18n";
import { useT } from "@/i18n";

// ─── Static nav config (icons + routes only) ─────────────────
const NAV_CONFIG = [
  { to: "/meter-reader",              icon: Home,          key: "navDashboard",    end: true },
  { to: "/meter-reader/take-reading", icon: Gauge,         key: "navTakeReading" },
  { to: "/meter-reader/search",       icon: Search,        key: "navConsumerList" },
  { to: "/meter-reader/history",      icon: History,       key: "navReadingHistory" },
  { to: "/meter-reader/payments",     icon: CreditCard,    key: "navPayments" },
  { to: "/meter-reader/complaints",   icon: AlertTriangle, key: "navComplaints" },
  { to: "/meter-reader/tasks",        icon: CheckSquare,   key: "navMyTasks" },
  { to: "/meter-reader/sync",         icon: CloudUpload,   key: "navSyncData",   badge: true },
  { to: "/meter-reader/settings",     icon: Settings,      key: "navSettings" },
  { to: "/meter-reader/help-support", icon: LifeBuoy,      key: "navHelpSupport" },
];

// ─── Page title key map ──────────────────────────────────────────────────────
const PAGE_TITLE_KEYS: Record<string, string> = {
  "/meter-reader":             "fieldDashboard",
  "/meter-reader/search":      "navConsumerList",
  "/meter-reader/history":     "navReadingHistory",
  "/meter-reader/payments":    "navPayments",
  "/meter-reader/complaints":  "navComplaints",
  "/meter-reader/tasks":       "navMyTasks",
  "/meter-reader/sync":        "navSyncData",
  "/meter-reader/settings":    "navSettings",
  "/meter-reader/help-support": "navHelpSupport",
};

// ─── Sidebar ─────────────────────────────────────────────────
function Sidebar({
  collapsed,
  mobileOpen,
  pending,
  onClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  pending: number;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const t = useT() as any;
  const nav = NAV_CONFIG.map((item) => ({ ...item, label: t(item.key as any) }));

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/meter-reader/login");
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0d1b2e] text-slate-100 shadow-2xl shadow-slate-950/30 transition-all duration-300",
        collapsed ? "w-[72px]" : "w-[220px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full sm:translate-x-0",
      )}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between border-b border-slate-800/70 px-4"
        style={{ minHeight: 64 }}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <img src={swmsLogoIcon} alt="SWMS" className="h-8 w-8 object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">SWMS</p>
              <p className="truncate text-[10px] leading-tight text-slate-400">
                {t('meterReaderPortal')}
              </p>
            </div>
          )}
        </div>
        {/* Mobile close */}
        <button
          type="button"
          onClick={onClose}
          className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-700/50 hover:text-white sm:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <div className="space-y-0.5">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={item.label}
              className={({ isActive }) =>
                cn(
                  "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition duration-150",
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
                      {/* pending badge */}
                      {item.badge && pending > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                          {pending}
                        </span>
                      )}
                      {!isActive && (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-600 transition group-hover:text-slate-400" />
                      )}
                    </>
                  )}
                  {/* collapsed badge dot */}
                  {collapsed && item.badge && pending > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-bold text-white">
                      {pending}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Logout */}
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
          {!collapsed && <span>{t('navLogout')}</span>}
        </button>
      </div>
    </aside>
  );
}

// ─── Header ──────────────────────────────────────────────────
function Header({
  sidebarOpen,
  pending,
  onToggleSidebar,
  onOpenMobile,
}: {
  sidebarOpen: boolean;
  pending: number;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const { pathname } = useLocation();
  const { locale, setLocale } = useLocale();
  const t = useT() as any;

  const pageTitle = t(PAGE_TITLE_KEYS[pathname] as any ?? 'meterReader');

  useEffect(() => {
    if (!profileOpen) return;
    function onDown(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    function onDown(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [notifOpen]);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/meter-reader/login");
  };

  return (
    <header className="fixed top-0 left-0 right-0 sm:left-[72px] lg:left-[220px] z-30 flex h-[64px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-md transition-all duration-300">
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 sm:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 sm:inline-flex"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-blue-600 hidden sm:block" />
          <h1 className="text-base sm:text-xl font-bold text-slate-900">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Centre: search */}
      <div className="mx-2 sm:mx-4 hidden md:flex flex-1 items-center justify-center">
        <div className="flex w-full max-w-[400px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            placeholder={t('searchConsumerCodeName')}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            onFocus={() => navigate("/meter-reader/search")}
            readOnly
          />
          <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 shadow-sm lg:inline-block">
            Ctrl&nbsp;+&nbsp;/
          </kbd>
        </div>
      </div>

      {/* Right: lang toggle + sync badge + bell + profile */}
      <div className="flex items-center gap-2">
        {/* Language Toggle */}
        <button
          type="button"
          onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
          title={locale === 'en' ? 'Switch to Nepali' : 'Switch to English'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:border-blue-300 hover:text-blue-700 select-none"
        >
          <span className="text-sm leading-none">{locale === 'en' ? '🇳🇵' : '🇬🇧'}</span>
          <span>{locale === 'en' ? 'नेपाली' : 'EN'}</span>
        </button>

        {/* Sync pending badge */}
        {pending > 0 && (
          <Link
            to="/meter-reader/sync"
            className="hidden items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 sm:flex"
          >
            <CloudUpload className="h-3.5 w-3.5" />
            {t('pendingSync', { count: String(pending) })}
          </Link>
        )}

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((s) => !s)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <Bell className="h-4 w-4" />
            {pending > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-bold text-white ring-2 ring-white">
                {pending}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-[280px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-300/20">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  {t('syncStatus')}
                </p>
                <p className="text-xs text-slate-500">
                  {t('pendingReadingsUpload', { count: String(pending) })}
                </p>
              </div>
              <div className="px-4 py-3 text-sm text-slate-600">
                {pending === 0
                  ? t('allReadingsSynced')
                  : t('pendingOfflineReadings', { count: String(pending) })}
              </div>
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
                <Link
                  to="/meter-reader/sync"
                  className="font-semibold text-blue-600 hover:text-blue-700"
                >
                  {t('goToSync')} →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((s) => !s)}
            className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white pl-1 pr-3 text-sm text-slate-700 transition hover:bg-slate-50 hover:border-slate-300"
          >
            {user?.profile_photo ? (
              <img
                src={user.profile_photo}
                alt=""
                className="h-7 w-7 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() ?? "M"}
              </div>
            )}
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-xs font-semibold leading-tight text-slate-900">
                {user?.name ?? "Meter Reader"}
              </span>
              <span className="text-[10px] leading-tight text-slate-500">
                Meter Reader
              </span>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-300/20">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-slate-50"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Layout ──────────────────────────────────────────────────
export function MeterReaderLayout() {
  // useAutoSync(); // DISABLED: Offline functionality removed
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pending, setPending] = useState(0);

  const { pathname } = useLocation();
  const tLayout = useT() as any;
  const pageTitle = tLayout(PAGE_TITLE_KEYS[pathname] as any ?? 'appName');

  useEffect(() => {
    fetchPendingCount().then(setPending).catch(() => setPending(0));
    const interval = setInterval(() => {
      fetchPendingCount().then(setPending).catch(() => {});
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header - Shows on mobile only */}
      <div className="md:hidden print:hidden">
        <MobileHeader
          onMenuClick={() => setMobileOpen(true)}
          title={pageTitle}
        />
      </div>

      {/* Desktop Sidebar - Shows on desktop only */}
      <div className="hidden md:block print:hidden">
        <Sidebar
          collapsed={!sidebarOpen}
          mobileOpen={mobileOpen}
          pending={pending}
          onClose={() => setMobileOpen(false)}
        />
      </div>

      {/* Desktop Header - Shows on desktop only */}
      <div className="hidden md:block print:hidden">
        <Header
          sidebarOpen={sidebarOpen}
          pending={pending}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onOpenMobile={() => setMobileOpen(true)}
        />
      </div>

      {/* Mobile Slide Drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <Sidebar
            collapsed={false}
            mobileOpen={mobileOpen}
            pending={pending}
            onClose={() => setMobileOpen(false)}
          />
        </>
      )}

      {/* Main Content */}
      <main className="min-h-screen pt-[140px] pb-20 md:pt-[64px] md:pb-8 transition-all duration-300 md:ml-[72px] lg:ml-[220px] bg-slate-50 print:ml-0 print:pt-0 print:pb-0 print:min-h-0 print:bg-white">
        <div className="px-4 py-4 sm:px-6 md:px-8">
          <Outlet />
        </div>
      </main>

      {/* Bottom Navigation - Shows on mobile only */}
      <div className="print:hidden">
        <BottomNav />
      </div>
    </div>
  );
}
