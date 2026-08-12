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
  LayoutDashboard,
  Receipt,
  CreditCard,
  AlertTriangle,
  User,
  Menu,
  Bell,
  ChevronDown,
  X,
  ChevronRight,
  Settings,
  Plug,
  LifeBuoy,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout } from "@/store/authSlice";
import { cn } from "@/lib/utils";
import { fetchConsumerNotifications, type ConsumerNotification } from "../services/consumerApi";
import { ConsumerBottomNav } from "../components/ConsumerBottomNav";
import { ConsumerMobileHeader } from "../components/ConsumerMobileHeader";

import { useLocale, useT } from "@/i18n";

const NAV_CONFIG = [
  {
    to: "/consumer/dashboard",
    icon: LayoutDashboard,
    key: "navDashboard",
    end: true,
  },
  { to: "/consumer/connection", icon: Plug, key: "navMyConnection" },
  { to: "/consumer/bills", icon: Receipt, key: "navBills" },
  { to: "/consumer/payments", icon: CreditCard, key: "navPayments" },
  { to: "/consumer/complaints", icon: AlertTriangle, key: "navComplaints" },
  { to: "/consumer/notifications", icon: Bell, key: "navNotifications" },
  { to: "/consumer/settings", icon: Settings, key: "navSettings" },
  { to: "/consumer/help-support", icon: LifeBuoy, key: "navHelpSupport" },
];

const PAGE_TITLE_KEYS: Record<string, string> = {
  "/consumer/dashboard": "navDashboard",
  "/consumer/connection": "navMyConnection",
  "/consumer/bills": "navBills",
  "/consumer/payments": "navPayments",
  "/consumer/complaints": "navComplaints",
  "/consumer/notifications": "navNotifications",
  "/consumer/profile": "myProfile",
  "/consumer/settings": "navSettings",
  "/consumer/help-support": "navHelpSupport",
};

function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const t = useT() as any;
  const nav = NAV_CONFIG.map((item) => ({ ...item, label: t(item.key) }));

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/consumer/login");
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
                {t("consumerPortal")}
              </p>
            </div>
          )}
        </div>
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

      {/* Profile + Logout */}
      <div className="border-t border-slate-800/70 p-3 space-y-0.5">
        <NavLink
          to="/consumer/profile"
          title={t("myProfile")}
          className={({ isActive }) =>
            cn(
              "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition duration-150",
              isActive
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white",
            )
          }
        >
          {({ isActive }) => (
            <>
              <User
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  isActive
                    ? "text-white"
                    : "text-slate-400 group-hover:text-white",
                )}
              />
              {!collapsed && <span className="flex-1 truncate">{t("myProfile")}</span>}
            </>
          )}
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white",
            collapsed ? "justify-center" : "",
          )}
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>{t("navLogout")}</span>}
        </button>
      </div>
    </aside>
  );
}

const NOTIF_ICONS: Record<string, string> = {
  bill_generated: "💰",
  payment_confirmed: "💳",
  payment_verified: "✅",
  payment_rejected: "❌",
  payment_info_requested: "📋",
  complaint: "⚠️",
  complaint_status: "📢",
  system: "🔔",
};

function Header({
  sidebarOpen,
  onToggleSidebar,
  onOpenMobile,
}: {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<ConsumerNotification[]>([]);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const { pathname } = useLocation();

  const t = useT() as any;
  const { locale, setLocale } = useLocale();

  const loadNotifications = () => {
    fetchConsumerNotifications(5).then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    if (notifOpen) loadNotifications();
  }, [notifOpen]);

  const unread = notifications.filter((n) => !n.is_read);
  const notifCount = unread.length;

  const titleKey =
    PAGE_TITLE_KEYS[pathname] ??
    PAGE_TITLE_KEYS[pathname.split("/").slice(0, 3).join("/")] ??
    "appName";
  const pageTitle = t(titleKey);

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
    navigate("/consumer/login");
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-md transition-all duration-300",
        "left-0 sm:left-[72px]",
        sidebarOpen && "lg:left-[220px]",
      )}
    >
      {/* Left */}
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
          <h1 className="text-base sm:text-xl font-bold text-slate-900">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Language Toggle */}
        <button
          type="button"
          onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}
          title={locale === 'en' ? t('switchToNepali') : t('switchToEnglish')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 hover:border-blue-300 hover:text-blue-700 select-none"
        >
          <span className="text-sm leading-none">{locale === 'en' ? '🇳🇵' : '🇬🇧'}</span>
          <span>{locale === 'en' ? 'नेपाली' : 'EN'}</span>
        </button>

        {/* Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((s) => !s);
              setProfileOpen(false);
            }}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
          >
            <Bell className="h-4 w-4" />
            {notifCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white ring-2 ring-white">
                {notifCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  {t("notifications")}
                </p>
                <p className="text-xs text-slate-500">
                  {notifCount > 0 ? t("unreadNotificationsCount", { count: String(notifCount) }) : t("noNewAlerts")}
                </p>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length > 0 ? notifications.map((n) => (
                  <Link
                    key={n.id}
                    to="/consumer/notifications"
                    onClick={() => setNotifOpen(false)}
                    className={`flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50 ${!n.is_read ? 'bg-blue-50/40' : ''}`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs">
                      {NOTIF_ICONS[n.type] ?? "🔔"}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm ${!n.is_read ? 'font-bold' : 'font-semibold'} text-slate-800 truncate`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  </Link>
                )) : (
                  <div className="px-4 py-8 text-center text-sm text-slate-500">
                    {t("noNotifications")}
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                <Link
                  to="/consumer/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {t("viewAll")} →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((s) => !s);
              setNotifOpen(false);
            }}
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
                {user?.name?.charAt(0)?.toUpperCase() ?? "C"}
              </div>
            )}
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-xs font-semibold leading-tight text-slate-900">
                {user?.name ?? t("consumer")}
              </span>
              <span className="text-[10px] leading-tight text-slate-500">
                {t("consumer")}
              </span>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <Link
                to="/consumer/profile"
                onClick={() => setProfileOpen(false)}
                className="block px-4 py-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                {t("myProfile")}
              </Link>
              <Link
                to="/consumer/settings"
                onClick={() => setProfileOpen(false)}
                className="block px-4 py-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                {t("settings")}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-sm text-rose-600 hover:bg-rose-50"
              >
                {t("navLogout")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function ConsumerPortalLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const t = useT() as any;
  const titleKey =
    PAGE_TITLE_KEYS[pathname] ??
    PAGE_TITLE_KEYS[pathname.split("/").slice(0, 3).join("/")] ??
    "appName";
  const pageTitle = t(titleKey);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Header */}
      <div className="md:hidden print:hidden">
        <ConsumerMobileHeader
          onMenuClick={() => setMobileOpen(true)}
          title={pageTitle}
        />
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:block print:hidden">
        <Sidebar
          collapsed={!sidebarOpen}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
      </div>

      {/* Desktop Header */}
      <div className="hidden md:block print:hidden">
        <Header
          sidebarOpen={sidebarOpen}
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
            onClose={() => setMobileOpen(false)}
          />
        </>
      )}

      {/* Main Content */}
      <main className="min-h-screen pt-[140px] pb-20 md:pt-[64px] md:pb-8 transition-all duration-300 md:ml-[72px] lg:ml-[220px] bg-slate-50 print:ml-0 print:pt-0 print:pb-0 print:min-h-0 print:bg-white">
        <div className="px-4 py-4 sm:px-8 md:px-10">
          <Outlet />
        </div>
      </main>

      {/* Bottom Navigation - mobile only */}
      <div className="print:hidden">
        <ConsumerBottomNav />
      </div>
    </div>
  );
}
