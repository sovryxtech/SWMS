import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle, CheckCircle2, Clock, Plus, X,
  ChevronRight, MessageSquare, Loader2, RefreshCw,
  XCircle, Wrench,
} from "lucide-react";
import { useQuery } from "@/hooks";
import { invalidateCache } from "@/hooks/useQuery";
import { useT } from "@/i18n";
import {
  fetchMyComplaints, fileComplaint,
  type CitizenComplaint,
} from "../services/consumerApi";

// ── Constants ──────────────────────────────────────────────────────────────

const CATEGORIES = [
  { value: "supply",   labelKey: "noWaterSupply" },
  { value: "pressure", labelKey: "lowPressure" },
  { value: "leakage",  labelKey: "leakage" },
  { value: "quality",  labelKey: "waterQuality" },
  { value: "billing",  labelKey: "billingIssue" },
  { value: "meter",    labelKey: "meterDamage" },
  { value: "general",  labelKey: "otherCategory" },
];

type StatusKey = "all" | "pending" | "in_progress" | "resolved" | "rejected";

const STATUS_TABS: { key: StatusKey; labelKey: string }[] = [
  { key: "all",         labelKey: "all"         },
  { key: "pending",     labelKey: "openStatus"        },
  { key: "in_progress", labelKey: "inProgress" },
  { key: "resolved",    labelKey: "resolved"    },
  { key: "rejected",    labelKey: "rejected"    },
];

interface StatusMeta { labelKey: string; icon: React.ElementType; badge: string; iconColor: string; bg: string }
const STATUS_META: Record<string, StatusMeta> = {
  pending:     { labelKey: "openStatus",   icon: Clock,         badge: "bg-amber-100 text-amber-700",  iconColor: "text-amber-500",  bg: "bg-amber-50"  },
  in_progress: { labelKey: "inProgress",   icon: Wrench,        badge: "bg-blue-100 text-blue-700",    iconColor: "text-blue-500",   bg: "bg-blue-50"   },
  resolved:    { labelKey: "resolved",     icon: CheckCircle2,  badge: "bg-emerald-100 text-emerald-700", iconColor: "text-emerald-500", bg: "bg-emerald-50" },
  closed:      { labelKey: "closedStatus", icon: CheckCircle2,  badge: "bg-slate-100 text-slate-600",  iconColor: "text-slate-400",  bg: "bg-slate-50"  },
  rejected:    { labelKey: "rejected",     icon: XCircle,       badge: "bg-rose-100 text-rose-700",    iconColor: "text-rose-500",   bg: "bg-rose-50"   },
};

const PRIORITY_BADGE: Record<string, string> = {
  high:   "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-slate-100 text-slate-600",
};

// ── Main component ──────────────────────────────────────────────────────────

export default function ConsumerComplaintsPage() {
  const t = useT() as any;
  const navigate  = useNavigate();
  const [tab, setTab]         = useState<StatusKey>("all");
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("supply");
  const [subject, setSubject]   = useState("");
  const [desc, setDesc]         = useState("");
  const [priority, setPriority] = useState<"low"|"medium"|"high">("medium");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError]   = useState<string | null>(null);

  const { data: complaints, loading, error, refetch } = useQuery<CitizenComplaint[]>(
    "consumer-complaints",
    fetchMyComplaints,
    { ttl: 60_000 },
  );

  const all = complaints ?? [];
  const filtered = tab === "all" ? all : all.filter((c) => c.status === tab);

  const count = (s: string) => all.filter((c) => c.status === s).length;
  const stats = [
    { label: t("total"),       value: all.length,            color: "text-slate-800",   bg: "bg-slate-100"   },
    { label: t("openStatus"),        value: count("pending"),       color: "text-amber-700",   bg: "bg-amber-100"   },
    { label: t("inProgress"), value: count("in_progress"),   color: "text-blue-700",    bg: "bg-blue-100"    },
    { label: t("resolved"),    value: count("resolved"),      color: "text-emerald-700", bg: "bg-emerald-100" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !desc.trim()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const result = await fileComplaint({ subject, description: desc, category, priority });
      invalidateCache("consumer-complaints");
      invalidateCache("consumer-dashboard");
      setShowForm(false);
      setSubject(""); setDesc(""); setCategory("supply"); setPriority("medium");
      navigate(`/consumer/complaints/${result.id}`);
    } catch (err: any) {
      setFormError(err?.response?.data?.message ?? "Failed to submit complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("complaints")}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t("trackManageComplaints")}</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
        >
          <Plus className="h-4 w-4" /> {t("newComplaint")}
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            <p className={`text-3xl font-extrabold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* New Complaint Form */}
      {showForm && (
        <div className="rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">{t("registerNewComplaint")}</h2>
            <button onClick={() => setShowForm(false)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 transition">
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {formError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">{formError}</div>
            )}

            {/* Category */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">{t("category")}</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button key={c.value} type="button" onClick={() => setCategory(c.value)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      category === c.value
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}>
                    {t(c.labelKey) || c.labelKey}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">{t("priority")}</label>
              <div className="flex gap-2">
                {(["low","medium","high"] as const).map((p) => (
                  <button key={p} type="button" onClick={() => setPriority(p)}
                    className={`rounded-lg border px-4 py-1.5 text-xs font-bold capitalize transition ${
                      priority === p ? PRIORITY_BADGE[p] + " border-current" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}>
                    {t(p + "Priority") || p}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                {t("subject")} <span className="text-rose-500">*</span>
              </label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                placeholder={t("briefIssueDescription")} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                {t("description")} <span className="text-rose-500">*</span>
              </label>
              <textarea required rows={4} value={desc} onChange={(e) => setDesc(e.target.value)}
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                placeholder={t("describeIssueDetail")} />
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={submitting}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-60">
                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("submitting")}</> : t("submitComplaint")}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition">
                {t("cancel")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets list */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-800">{t("myTickets")}</h2>
          <button onClick={() => { invalidateCache("consumer-complaints"); refetch(); }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition">
            <RefreshCw className="h-3.5 w-3.5" /> {t("refresh")}
          </button>
        </div>

        {/* Tab filter */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 bg-white px-4 py-2.5">
          {STATUS_TABS.map((tItem) => (
            <button key={tItem.key} onClick={() => setTab(tItem.key)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                tab === tItem.key ? "bg-blue-600 text-white shadow-sm" : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}>
              {t(tItem.labelKey) || tItem.labelKey}
              {tItem.key !== "all" && (
                <span className="ml-1.5 rounded-full bg-white/25 px-1.5 text-[10px]">
                  {count(tItem.key)}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            <span className="text-sm text-slate-500">{t("loading")}</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-2 py-14 text-center">
            <AlertTriangle className="h-8 w-8 text-rose-300" />
            <p className="text-sm text-slate-500">{error}</p>
            <button onClick={refetch} className="text-xs font-semibold text-blue-600 hover:underline">{t("retry")}</button>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((c) => {
              const meta = STATUS_META[c.status] ?? STATUS_META.pending;
              const Icon = meta.icon;
              return (
                <Link key={c.id} to={`/consumer/complaints/${c.id}`}
                  className="group flex items-center gap-4 px-5 py-4 hover:bg-slate-50/70 transition">
                  {/* Icon */}
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.bg}`}>
                    <Icon className={`h-5 w-5 ${meta.iconColor}`} />
                  </div>
                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{c.subject}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono text-[10px] font-semibold text-blue-600">{c.ticket_number}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badge}`}>
                        {t(meta.labelKey) || meta.labelKey}
                      </span>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[c.priority] ?? PRIORITY_BADGE.low}`}>
                        {t(c.priority + "Priority") || c.priority}
                      </span>
                      <span className="text-[10px] text-slate-400">{c.created_at}</span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-slate-500 transition" />
                </Link>
              );
            })}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <MessageSquare className="h-10 w-10 text-slate-200" />
                <p className="text-sm text-slate-400">
                  {t("noComplaintsFound")}
                </p>
                {tab === "all" && (
                  <button onClick={() => setShowForm(true)}
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition">
                    <Plus className="h-4 w-4" /> {t("fileFirstComplaint")}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
