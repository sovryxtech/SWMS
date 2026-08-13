import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Bell, ChevronDown, Menu, Search,
  Receipt, AlertTriangle, CheckCircle2, Package, DollarSign,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout } from "@/store/authSlice";
import { isSuperAdminRole } from "@/utils/roles";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useT, useLocale } from "@/i18n";
import type { TranslationKeys } from "@/i18n/translations/en";

interface NotificationItem {
  id: number;
  type: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
  data?: Record<string, unknown>;
}

const NOTIF_ICONS: Record<string, { icon: React.ReactNode; bg: string }> = {
  bill_generated:    { icon: <Receipt      className="h-4 w-4 text-amber-600"   />, bg: "bg-amber-100"   },
  payment:           { icon: <DollarSign   className="h-4 w-4 text-blue-600"    />, bg: "bg-blue-100"    },
  payment_confirmed: { icon: <CheckCircle2 className="h-4 w-4 text-blue-600"    />, bg: "bg-blue-100"    },
  payment_verified:  { icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />, bg: "bg-emerald-100" },
  payment_rejected:  { icon: <AlertTriangle className="h-4 w-4 text-rose-600"   />, bg: "bg-rose-100"    },
  low_stock:         { icon: <Package      className="h-4 w-4 text-orange-600"  />, bg: "bg-orange-100"  },
  complaint:         { icon: <AlertTriangle className="h-4 w-4 text-rose-600"   />, bg: "bg-rose-100"    },
};

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}

// Maps pathname prefixes → translation keys
const PAGE_TITLE_KEYS: Array<[string, TranslationKeys]> = [
  ["/dashboard",      "dashboard"],
  ["/consumers",      "consumers"],
  ["/meter-reading",  "meterManagement"],
  ["/billing",        "billing"],
  ["/payments",       "payments"],
  ["/complaints",     "complaints"],
  ["/inventory",      "inventory"],
  ["/employees",      "employees"],
  ["/reports",        "reports"],
  ["/settings",       "settings"],
  ["/notifications",  "notifications"],
  ["/gis-network",    "gisNetwork"],
  ["/platform",       "platform"],
];

const SEARCH_PLACEHOLDER_KEYS: Array<[string, TranslationKeys]> = [
  ["/dashboard",     "searchAnything"],
  ["/consumers",     "searchConsumers"],
  ["/meter-reading", "searchMeters"],
  ["/billing",       "searchByBillConsumer"],
  ["/payments",      "searchPayments"],
  ["/complaints",    "searchComplaints"],
  ["/inventory",     "searchInventory"],
  ["/employees",     "searchEmployees"],
  ["/reports",       "searchReports"],
  ["/platform",      "searchAnything"],
];

export function Header({ sidebarOpen, onToggleSidebar, onOpenMobile }: HeaderProps) {
  const [isMobile, setIsMobile]             = useState(() => window.innerWidth < 640);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifs, setNotifs]                 = useState<NotificationItem[]>([]);
  const [profileOpen, setProfileOpen]       = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef   = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const user     = useAppSelector((s) => s.auth.user);
  const { pathname } = useLocation();
  const t = useT();
  const { locale } = useLocale();

  // Resolve translated page title
  const pageTitleKey = PAGE_TITLE_KEYS.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "dashboard";
  const pageTitle    = t(pageTitleKey);

  // Resolve translated search placeholder
  const searchKey    = SEARCH_PLACEHOLDER_KEYS.find(([prefix]) => pathname.startsWith(prefix))?.[1] ?? "searchAnything";
  const searchPlaceholder = t(searchKey);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const fetchNotifs = async () => {
    try {
      const res = await api.get(endpoints.notifications.list, { params: { per_page: 5 } });
      if (res.data?.success) setNotifs(res.data.data ?? []);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchNotifs(); }, []);
  useEffect(() => { if (showNotifications) fetchNotifs(); }, [showNotifications]);

  const unreadCount  = notifs.filter((n) => !n.is_read).length;
  const displayNotifs = notifs.slice(0, 5);

  function getIcon(type: string) {
    for (const key of Object.keys(NOTIF_ICONS)) {
      if (type.startsWith(key)) return NOTIF_ICONS[key];
    }
    return { icon: <Bell className="h-4 w-4 text-slate-600" />, bg: "bg-slate-100" };
  }

  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  useEffect(() => {
    if (!showNotifications) return;
    const onDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifications(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showNotifications]);

  const profileSettingsPath = user?.role && isSuperAdminRole(user.role) ? "/platform/profile" : "/profile";
  const logoutPath = user?.role && isSuperAdminRole(user.role) ? "/super-admin/login" : user?.role === "meter_reader" ? "/meter-reader/login" : user?.role === "citizen" ? "/consumer/login" : "/admin/login";

  const handleLogout = async () => {
    await dispatch(logout());
    window.location.href = logoutPath;
  };

  const nepaliFont = locale === "ne"
    ? { fontFamily: "'Noto Sans Devanagari', 'Segoe UI', system-ui, sans-serif" }
    : {};

  return (
    <header
      className="fixed top-0 z-30 flex h-[64px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm backdrop-blur-md transition-all duration-300"
      style={{ left: isMobile ? 0 : sidebarOpen ? 220 : 72, right: 0 }}
    >
      {/* Left: hamburger + page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 sm:hidden"
          aria-label={t("openSidebar")}
        >
          <Menu className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 sm:inline-flex"
          aria-label={sidebarOpen ? t("collapse") : t("expand")}
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1
          className="truncate text-base font-bold text-slate-900 sm:text-xl"
          style={nepaliFont}
        >
          {pageTitle}
        </h1>
      </div>

      {/* Centre: search */}
      <div className="mx-4 hidden flex-1 items-center justify-center sm:flex">
        <div className="flex w-full max-w-[500px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="search"
            placeholder={searchPlaceholder}
            style={nepaliFont}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
          <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 shadow-sm lg:inline-block">
            Ctrl&nbsp;+&nbsp;/
          </kbd>
        </div>
      </div>

      {/* Right: lang toggle + bell + profile */}
      <div className="flex items-center gap-2">
        <LanguageToggle />

        {/* Notification bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((s) => !s)}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:border-slate-300"
            aria-label={t("notifications")}
          >
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-full z-40 mt-2 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-300/20">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900" style={nepaliFont}>
                  {t("notifications")}
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {displayNotifs.length === 0 && (
                  <div className="px-4 py-6 text-center text-xs text-slate-400" style={nepaliFont}>
                    {t("noNotifications")}
                  </div>
                )}
                {displayNotifs.map((n) => {
                  const cfg = getIcon(n.type);
                  return (
                    <div key={n.id} className="flex items-start gap-3 px-4 py-3 transition hover:bg-slate-50">
                      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
                        {cfg.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-semibold ${!n.is_read ? "text-slate-900" : "text-slate-600"}`}>
                          {n.subject}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">{n.message}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
                <span style={nepaliFont}>
                  {unreadCount > 0 ? `${unreadCount} ${t("unread")}` : t("allCaughtUp")}
                </span>
                <Link to={isSuperAdminRole(user?.role ?? "") ? "/platform/notifications" : "/notifications"} className="font-semibold text-blue-600 hover:text-blue-700" style={nepaliFont}>
                  {t("viewAll")}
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
              <img src={user.profile_photo} alt="" className="h-7 w-7 rounded-lg object-cover" />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() ?? "A"}
              </div>
            )}
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-xs font-semibold leading-tight text-slate-900">
                {user?.name ?? "Admin"}
              </span>
              <span className="text-[10px] leading-tight text-slate-500">
                {user?.role?.replace(/_/g, " ") ?? "System Administrator"}
              </span>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-300/20">
              <Link
                to={profileSettingsPath}
                className="block px-4 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                style={nepaliFont}
              >
                {t("profileSettings")}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-sm text-slate-700 transition hover:bg-rose-50 hover:text-rose-600"
                style={nepaliFont}
              >
                {t("signOut")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
