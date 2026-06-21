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
  HelpCircle,
  Plug,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { logout } from "@/store/authSlice";
import { cn } from "@/lib/utils";
import { getMockBills, getMockComplaints } from "@/mocks/mockData";
import { ConsumerBottomNav } from "../components/ConsumerBottomNav";
import { ConsumerMobileHeader } from "../components/ConsumerMobileHeader";

const nav = [
  {
    to: "/consumer/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    end: true,
  },
  { to: "/consumer/connection", icon: Plug, label: "My Connection" },
  { to: "/consumer/bills", icon: Receipt, label: "Bills" },
  { to: "/consumer/payments", icon: CreditCard, label: "Payments" },
  { to: "/consumer/complaints", icon: AlertTriangle, label: "Complaints" },
  { to: "/consumer/notifications", icon: Bell, label: "Notifications" },
  { to: "/consumer/settings", icon: Settings, label: "Settings" },
  { to: "/consumer/help", icon: HelpCircle, label: "Help & Support" },
];

const pageTitles: Record<string, string> = {
  "/consumer/dashboard": "Dashboard",
  "/consumer/connection": "My Connection",
  "/consumer/bills": "Bills",
  "/consumer/payments": "Payments",
  "/consumer/complaints": "Complaints",
  "/consumer/notifications": "Notifications",
  "/consumer/profile": "My Profile",
  "/consumer/settings": "Settings",
  "/consumer/help": "Help & Support",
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 shadow-lg shadow-sky-600/30">
            <img src={swmsLogoIcon} alt="SWMS" className="h-8 w-8 object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">SWMS</p>
              <p className="truncate text-[10px] leading-tight text-slate-400">
                Consumer Portal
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
                    ? "bg-sky-600 text-white shadow-lg shadow-sky-600/20"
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
          title="Profile"
          className={({ isActive }) =>
            cn(
              "group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition duration-150",
              isActive
                ? "bg-sky-600 text-white"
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
              {!collapsed && <span className="flex-1 truncate">Profile</span>}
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
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}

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
  const profileRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const { pathname } = useLocation();

  const bills = getMockBills();
  const openBills = bills.filter((b) =>
    ["unpaid", "partial", "overdue"].includes(b.status),
  );
  const complaints = getMockComplaints();
  const openComplaints = complaints.filter(
    (c) => !["closed", "resolved"].includes(c.status),
  );
  const notifCount = openBills.length + openComplaints.length;

  const pageTitle =
    pageTitles[pathname] ??
    pageTitles[pathname.split("/").slice(0, 3).join("/")] ??
    "Consumer Portal";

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
          <img src={swmsLogoIcon} alt="SWMS" className="h-7 w-7 object-contain hidden sm:block" />
          <h1 className="text-base sm:text-xl font-bold text-slate-900">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* Bell */}
        <div className="relative">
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
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-sky-600 text-[9px] font-bold text-white ring-2 ring-white">
                {notifCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full z-40 mt-2 w-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-sm font-semibold text-slate-900">
                  Notifications
                </p>
                <p className="text-xs text-slate-500">{notifCount} alert(s)</p>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {openBills.map((b) => (
                  <Link
                    key={b.id}
                    to="/consumer/bills"
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-600">
                      ₹
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Bill Due: Rs. {b.due_amount.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">
                        Due by {b.due_date}
                      </p>
                    </div>
                  </Link>
                ))}
                {openComplaints.map((c) => (
                  <Link
                    key={c.id}
                    to={`/consumer/complaints/${c.id}`}
                    onClick={() => setNotifOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-bold text-rose-600">
                      !
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {c.subject}
                      </p>
                      <p className="text-xs text-slate-500 capitalize">
                        {c.status.replace("_", " ")}
                      </p>
                    </div>
                  </Link>
                ))}
                {notifCount === 0 && (
                  <div className="px-4 py-6 text-center text-sm text-slate-500">
                    No new notifications ✅
                  </div>
                )}
              </div>
              <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
                <Link
                  to="/consumer/notifications"
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-sky-600 hover:text-sky-700"
                >
                  View all →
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
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-cyan-500 text-xs font-bold text-white">
                {user?.name?.charAt(0)?.toUpperCase() ?? "C"}
              </div>
            )}
            <div className="hidden flex-col text-left sm:flex">
              <span className="text-xs font-semibold leading-tight text-slate-900">
                {user?.name ?? "Consumer"}
              </span>
              <span className="text-[10px] leading-tight text-slate-500">
                Consumer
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
                My Profile
              </Link>
              <Link
                to="/consumer/settings"
                onClick={() => setProfileOpen(false)}
                className="block px-4 py-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-3 text-left text-sm text-rose-600 hover:bg-rose-50"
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

export function ConsumerPortalLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const pageTitle =
    pageTitles[pathname] ??
    pageTitles[pathname.split("/").slice(0, 3).join("/")] ??
    "SWMS";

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
        <div className="px-4 py-4 sm:px-6 md:px-8">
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
