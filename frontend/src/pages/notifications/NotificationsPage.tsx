import { useState, useEffect } from "react";
import { Bell, Receipt, AlertTriangle, CheckCircle2, X, Package } from "lucide-react";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { useT } from "@/i18n";

interface NotificationItem {
  id: number;
  type: string;
  subject: string;
  message: string;
  created_at: string;
  is_read: boolean;
  data?: Record<string, any>;
}

const TYPE_ICON: Record<string, { icon: React.ReactNode; bg: string }> = {
  bill_generated: { icon: <Receipt className="h-5 w-5 text-amber-600" />, bg: "bg-amber-100" },
  payment_confirmed: { icon: <CheckCircle2 className="h-5 w-5 text-blue-600" />, bg: "bg-blue-100" },
  payment_verified: { icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />, bg: "bg-emerald-100" },
  payment_rejected: { icon: <AlertTriangle className="h-5 w-5 text-rose-600" />, bg: "bg-rose-100" },
  low_stock: { icon: <Package className="h-5 w-5 text-orange-600" />, bg: "bg-orange-100" },
  complaint: { icon: <AlertTriangle className="h-5 w-5 text-rose-600" />, bg: "bg-rose-100" },
};

function getIcon(type: string) {
  for (const key of Object.keys(TYPE_ICON)) {
    if (type.startsWith(key)) return TYPE_ICON[key];
  }
  return { icon: <Bell className="h-5 w-5 text-slate-600" />, bg: "bg-slate-100" };
}

export default function NotificationsPage() {
  const t = useT();
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await api.get(endpoints.notifications.list, { params: { per_page: 50 } });
      if (res.data?.success) setNotifs(res.data.data);
    } catch { /* silent */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const unreadCount = notifs.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    try {
      await api.post(endpoints.notifications.markAllRead);
      setNotifs((ns) => ns.map((n) => ({ ...n, is_read: true })));
    } catch { /* silent */ }
  };

  const dismiss = async (id: number) => {
    try {
      await api.delete(endpoints.notifications.destroy(id));
      setNotifs((ns) => ns.filter((n) => n.id !== id));
    } catch { /* silent */ }
  };

  const markRead = async (id: number) => {
    try {
      await api.post(endpoints.notifications.markRead(id));
      setNotifs((ns) => ns.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch { /* silent */ }
  };

  const filtered = filter === "all" ? notifs : notifs.filter((n) => !n.is_read);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-600" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t('notifications')}</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {unreadCount > 0 ? t('unreadCount', { count: unreadCount }) : t('allCaughtUp')}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> {t('markAllRead')}
          </button>
        )}
      </div>

      <div className="flex gap-1">
        {(["all", "unread"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-xs font-bold capitalize transition ${
              filter === f
                ? "bg-sky-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t(f)} {f === "unread" && unreadCount > 0 && `(${unreadCount})`}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {filtered.map((n) => {
            const cfg = getIcon(n.type);
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`flex items-start gap-4 px-5 py-4 transition group cursor-pointer ${
                  !n.is_read ? "bg-sky-50/40 hover:bg-sky-50" : "hover:bg-slate-50"
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${cfg.bg}`}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-bold ${!n.is_read ? "text-slate-900" : "text-slate-700"}`}>
                      {n.subject}
                      {!n.is_read && <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-sky-600 align-middle" />}
                    </p>
                    <button
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); dismiss(n.id); }}
                      className="shrink-0 flex h-6 w-6 items-center justify-center rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{new Date(n.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-14 text-center">
              <Bell className="mx-auto mb-3 h-10 w-10 text-slate-200" />
              <p className="text-sm font-semibold text-slate-400">{t('noNotifications')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
