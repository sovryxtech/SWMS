import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  X,
  ChevronRight,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { getMockComplaints, addMockComplaint } from "@/mocks/mockData";

const COMPLAINT_TYPES = [
  { value: "leakage", label: "Leakage" },
  { value: "supply", label: "No Water Supply" },
  { value: "pressure", label: "Low Pressure" },
  { value: "billing", label: "Billing Issue" },
  { value: "meter", label: "Meter Damage" },
  { value: "general", label: "Other" },
];

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Open" },
  { key: "in_progress", label: "In Progress" },
  { key: "resolved", label: "Resolved" },
  { key: "rejected", label: "Rejected" },
] as const;

const STATUS_CONFIG: Record<
  string,
  { label: string; icon: React.ReactNode; badgeClass: string }
> = {
  pending: {
    label: "Open",
    icon: <Clock className="h-3.5 w-3.5" />,
    badgeClass: "bg-amber-100 text-amber-700",
  },
  in_progress: {
    label: "In Progress",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    badgeClass: "bg-blue-100 text-blue-700",
  },
  resolved: {
    label: "Resolved",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
  closed: {
    label: "Closed",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    badgeClass: "bg-slate-100 text-slate-600",
  },
  rejected: {
    label: "Rejected",
    icon: <X className="h-3.5 w-3.5" />,
    badgeClass: "bg-rose-100 text-rose-700",
  },
};

export default function ConsumerComplaintsPage() {
  const navigate = useNavigate();
  const [refresh, setRefresh] = useState(0);
  void refresh;

  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "all" | "pending" | "in_progress" | "resolved" | "rejected"
  >("all");
  const [category, setCategory] = useState("supply");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [submitting, setSubmitting] = useState(false);

  // refresh is a cache-buster: incrementing it forces getMockComplaints() to re-run
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allComplaints = useMemo(() => getMockComplaints(), [refresh]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return allComplaints;
    return allComplaints.filter((c) => c.status === activeTab);
  }, [allComplaints, activeTab]);

  const stats = {
    total: allComplaints.length,
    open: allComplaints.filter((c) => c.status === "pending").length,
    inProgress: allComplaints.filter((c) => c.status === "in_progress").length,
    resolved: allComplaints.filter((c) => c.status === "resolved").length,
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      const c = addMockComplaint(subject, description, category);
      setSubject("");
      setDescription("");
      setCategory("supply");
      setSubmitting(false);
      setShowForm(false);
      setRefresh((n) => n + 1);
      navigate(`/consumer/complaints/${c.id}`);
    }, 500);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Complaints</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track and manage your service complaints
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm"
        >
          <Plus className="h-4 w-4" /> Register Complaint
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Tickets",
            value: stats.total,
            icon: "📋",
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Open",
            value: stats.open,
            icon: "📂",
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "In Progress",
            value: stats.inProgress,
            icon: "🔄",
            color: "text-sky-600",
            bg: "bg-sky-50",
          },
          {
            label: "Resolved",
            value: stats.resolved,
            icon: "✅",
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${s.bg}`}
              >
                {s.icon}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 truncate">
                  {s.label}
                </p>
                <p
                  className={`text-2xl font-extrabold leading-tight ${s.color}`}
                >
                  {s.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Register Complaint Form (modal-like panel) */}
      {showForm && (
        <div className="rounded-xl border border-sky-200 bg-sky-50/50 shadow-sm overflow-hidden">
          <div className="border-b border-sky-100 px-5 py-3.5 bg-sky-50 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">
              Register New Complaint
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Complaint Type grid */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                Complaint Type
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {COMPLAINT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setCategory(t.value)}
                    className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                      category === t.value
                        ? "border-sky-500 bg-sky-50 text-sky-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                Subject <span className="text-rose-500">*</span>
              </label>
              <input
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                placeholder="Brief description of the issue"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition resize-none"
                placeholder="Describe your issue in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">
                Priority
              </label>
              <div className="flex gap-2">
                {(["low", "medium", "high"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`rounded-xl border-2 px-4 py-2 text-xs font-bold capitalize transition ${
                      priority === p
                        ? p === "high"
                          ? "border-rose-500 bg-rose-50 text-rose-700"
                          : p === "medium"
                            ? "border-amber-500 bg-amber-50 text-amber-700"
                            : "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm disabled:opacity-60"
              >
                {submitting ? "Submitting…" : "Submit Complaint"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets list */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">My Tickets</h2>
          <button
            onClick={() => setRefresh((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-4 py-2 bg-white">
          {STATUS_TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === t.key
                  ? "bg-sky-600 text-white"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
              {t.key !== "all" && (
                <span className="ml-1.5 rounded-full bg-white/20 px-1.5 py-0.5 text-[10px]">
                  {allComplaints.filter((c) => c.status === t.key).length}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((c) => {
            const cfg = STATUS_CONFIG[c.status] ?? STATUS_CONFIG.pending;
            return (
              <Link
                key={c.id}
                to={`/consumer/complaints/${c.id}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition group"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cfg.badgeClass.split(" ")[0]}`}
                  >
                    <span className={cfg.badgeClass.split(" ")[1]}>
                      {cfg.icon}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {c.subject}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono text-[10px] text-sky-600">
                        {c.ticket_number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.badgeClass}`}
                      >
                        {cfg.icon} {cfg.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {c.created_at.slice(0, 10)}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 shrink-0 ml-3" />
              </Link>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-14 text-center">
              <MessageSquare className="mx-auto mb-3 h-10 w-10 text-slate-200" />
              <p className="text-sm font-semibold text-slate-400">
                No complaints found
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
