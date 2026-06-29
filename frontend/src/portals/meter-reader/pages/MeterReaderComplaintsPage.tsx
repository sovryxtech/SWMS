import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MessageSquare,
  ChevronRight,
  ChevronLeft,
  Search,
  RefreshCw,
  Download,
  FileText,
  Plus,
  ClipboardList,
  FolderOpen,
  Loader2,
  Ban,
} from "lucide-react";
import {
  fetchComplaints,
  fetchComplaintStats,
} from "@/modules/complaints/services/complaintService";
import type { ComplaintStats } from "@/modules/complaints/services/complaintService";
import { StatCard } from "@/components/shared";
import { useT } from "@/i18n";
import type { Complaint } from "@/types";

const PAGE_SIZE = 7;

const PRIORITY_COLOR: Record<string, string> = {
  high: "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-blue-100 text-blue-700",
};

const STATUS_ICON_MAP: Record<
  string,
  { icon: React.ReactNode; color: string }
> = {
  pending: {
    icon: <Clock className="h-3.5 w-3.5" />,
    color: "text-amber-600",
  },
  in_progress: {
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    color: "text-blue-600",
  },
  resolved: {
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    color: "text-emerald-600",
  },
  closed: {
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    color: "text-slate-500",
  },
};

function formatDate(isoDate: string) {
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(isoDate: string) {
  const d = new Date(isoDate);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ComplaintRow({
  complaint,
  idx,
  onView,
}: {
  complaint: Complaint;
  idx: number;
  onView: (c: Complaint) => void;
}) {
  const t = useT() as any;
  const statusInfo =
    STATUS_ICON_MAP[complaint.status] ?? STATUS_ICON_MAP.pending;

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50/60 transition-colors text-sm">
      <td className="px-4 py-3 text-slate-500 text-xs">{idx}</td>
      <td className="px-4 py-3 font-mono text-xs text-blue-600">
        {complaint.ticket_number}
      </td>
      <td className="px-4 py-3">
        <p className="font-semibold text-slate-900 text-sm">
          {complaint.subject}
        </p>
        <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
          {complaint.description}
        </p>
      </td>
      <td className="px-4 py-3 text-xs text-slate-600">
        {complaint.category ? t(complaint.category) : t('general')}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className={statusInfo.color}>{statusInfo.icon}</span>
          <span className="text-xs font-semibold capitalize text-slate-700">
            {t(complaint.status) || complaint.status.replace("_", " ")}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
            PRIORITY_COLOR[complaint.priority] ?? PRIORITY_COLOR.low
          }`}
        >
          {t(complaint.priority) || complaint.priority}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        <div>{formatDate(complaint.created_at)}</div>
        <div className="text-[10px] text-slate-400">
          {formatTime(complaint.created_at)}
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {complaint.assigned_to ?? t('unassigned')}
      </td>
      <td className="px-4 py-3">
        <button
          onClick={() => onView(complaint)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 transition active:scale-[0.97]"
        >
          <FileText className="h-3 w-3" />
          {t('view')}
        </button>
      </td>
    </tr>
  );
}

export default function MeterReaderComplaintsPage() {
  const t = useT() as any;
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState<ComplaintStats | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = (p: number, q: string, s: string, pri: string) => {
    setLoading(true);
    fetchComplaints({
      page: p,
      per_page: PAGE_SIZE,
      search: q || undefined,
      status: s || undefined,
      priority: pri || undefined,
    })
      .then((res) => {
        setComplaints(res.data ?? []);
        setTotalPages(res.last_page ?? 1);
        setTotalEntries(res.total ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(page, query, status, priority);
  }, [page]);

  useEffect(() => {
    fetchComplaintStats()
      .then(setStats)
      .catch(() => {});
  }, []);

  const handleSearch = () => {
    setPage(1);
    fetchData(1, query, status, priority);
  };

  const handleReset = () => {
    setQuery("");
    setStatus("");
    setPriority("");
    setPage(1);
    fetchData(1, "", "", "");
  };

  const statCards = stats
    ? [
        { label: t('totalTickets'), value: stats.total, icon: ClipboardList, variant: "blue" as const },
        { label: t('open'), value: stats.open, icon: FolderOpen, variant: "orange" as const, status: t('pendingAction') },
        { label: t('inProgress'), value: stats.in_progress, icon: Loader2, variant: "amber" as const, status: t('beingResolved') },
        { label: t('resolved'), value: stats.resolved, icon: Ban, variant: "blue" as const, status: t('closedTickets') },
      ]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t('complaintsAndServiceTickets')}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {t('viewAndManageComplaints')}
          </p>
        </div>
        <button
          onClick={() => navigate("/meter-reader/register-complaint")}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
        >
          <Plus className="h-4 w-4" />
          {t('registerNewComplaint')}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.length > 0
          ? statCards.map((s) => (
              <StatCard key={s.label} {...s} />
            ))
          : Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center gap-2">
          <Search className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800">
            {t('searchComplaintTicketNo')}
          </h2>
        </div>
        <div className="p-5 space-y-4">
          <input
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
            placeholder={t('searchByTicketNo')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[140px]">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">
                {t('status')}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer"
              >
                <option value="">{t('allStatus')}</option>
                <option value="pending">{t('open')}</option>
                <option value="in_progress">{t('inProgress')}</option>
                <option value="resolved">{t('resolved')}</option>
                <option value="closed">{t('closed')}</option>
              </select>
            </div>
            <div className="min-w-[120px]">
              <label className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block mb-1">
                {t('priority')}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-400 cursor-pointer"
              >
                <option value="">{t('all')}</option>
                <option value="high">{t('high')}</option>
                <option value="medium">{t('medium')}</option>
                <option value="low">{t('low')}</option>
              </select>
            </div>
            <div className="flex gap-2 ml-auto">
              <button
                onClick={handleSearch}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition"
              >
                <Search className="h-3.5 w-3.5" />
                {t('search')}
              </button>
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {t('reset')}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-800">
              {t('allComplaintsTickets')}
            </h2>
            <p className="text-[11px] text-slate-400">
              {t('viewAllComplaintsStatus')}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t('refresh')}
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
              <Download className="h-3.5 w-3.5" />
              {t('export')}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    {[
                      "#",
                      t('ticketNo'),
                      t('complaintLabel'),
                      t('type'),
                      t('status'),
                      t('priority'),
                      t('date'),
                      t('assignedTo'),
                      t('action'),
                    ].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c, i) => (
                    <ComplaintRow
                      key={c.id}
                      complaint={c}
                      idx={(page - 1) * PAGE_SIZE + i + 1}
                      onView={() =>
                        navigate(`/meter-reader/complaint/${c.ticket_number}`)
                      }
                    />
                  ))}
                  {complaints.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-14 text-center">
                        <MessageSquare className="mx-auto mb-3 h-10 w-10 text-slate-200" />
                        <p className="text-sm font-semibold text-slate-400">
                          {t('noComplaintsFound')}
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3">
              <p className="text-xs text-slate-500">
                {t('showingEntries', {
                  start: totalEntries === 0 ? 0 : (page - 1) * PAGE_SIZE + 1,
                  end: Math.min(page * PAGE_SIZE, totalEntries),
                  total: totalEntries,
                })}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                        page === p
                          ? "border-blue-500 bg-blue-500 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                {totalPages > 5 && (
                  <span className="px-1 text-slate-400 text-xs">...</span>
                )}
                {totalPages > 5 && (
                  <button
                    onClick={() => setPage(totalPages)}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                      page === totalPages
                        ? "border-blue-500 bg-blue-500 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {totalPages}
                  </button>
                )}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-40 transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
