import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LifeBuoy,
  Plus,
  ChevronDown,
  ChevronRight,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  MessageSquare,
  RefreshCw,
  X,
  Phone,
  Mail,
  HelpCircle,
  Send,
} from "lucide-react";
import { useQuery, invalidateCache } from "@/hooks";
import { useT } from "@/i18n";
import {
  fetchMyTickets,
  fetchMySupportStats,
  createSupportTicket,
  type SupportTicket,
  type SupportStats,
} from "@/services/supportApi";

const CATEGORIES = [
  { value: "account",   labelKey: "supportCatAccount" },
  { value: "billing",   labelKey: "supportCatBilling" },
  { value: "technical", labelKey: "supportCatTechnical" },
  { value: "meter",     labelKey: "supportCatMeter" },
  { value: "complaint", labelKey: "supportCatComplaint" },
  { value: "general",   labelKey: "supportCatGeneral" },
];

const FAQS = [
  { q: "faqPaymentQuestion",    a: "faqPaymentAnswer" },
  { q: "faqReadingQuestion",    a: "faqReadingAnswer" },
  { q: "faqBillingQuestion",    a: "faqBillingAnswer" },
  { q: "faqComplaintQuestion",  a: "faqComplaintAnswer" },
  { q: "faqAccountQuestion",    a: "faqAccountAnswer" },
  { q: "faqSupportQuestion",    a: "faqSupportAnswer" },
];

type StatusKey = "all" | "open" | "in_progress" | "resolved" | "closed";

const STATUS_TABS: { key: StatusKey; labelKey: string }[] = [
  { key: "all",         labelKey: "all" },
  { key: "open",        labelKey: "openStatus" },
  { key: "in_progress", labelKey: "inProgress" },
  { key: "resolved",    labelKey: "resolved" },
  { key: "closed",      labelKey: "closedStatus" },
];

interface StatusMeta { labelKey: string; icon: React.ElementType; badge: string; iconColor: string; bg: string }
const STATUS_META: Record<string, StatusMeta> = {
  open:        { labelKey: "openStatus",    icon: Clock,        badge: "bg-blue-100 text-blue-700",     iconColor: "text-blue-500",    bg: "bg-blue-50"    },
  in_progress: { labelKey: "inProgress",    icon: Wrench,       badge: "bg-amber-100 text-amber-700",  iconColor: "text-amber-500",   bg: "bg-amber-50"   },
  resolved:    { labelKey: "resolved",      icon: CheckCircle2, badge: "bg-emerald-100 text-emerald-700", iconColor: "text-emerald-500", bg: "bg-emerald-50" },
  closed:      { labelKey: "closedStatus",  icon: XCircle,      badge: "bg-slate-100 text-slate-600",   iconColor: "text-slate-400",   bg: "bg-slate-50"   },
};

const PRIORITY_BADGE: Record<string, string> = {
  critical: "bg-rose-100 text-rose-700",
  high:     "bg-orange-100 text-orange-700",
  medium:   "bg-amber-100 text-amber-700",
  low:      "bg-slate-100 text-slate-600",
};

function categoryLabel(t: (k: string) => string, category: string | null): string {
  const map: Record<string, string> = {
    account:   "supportCatAccount",
    billing:   "supportCatBilling",
    technical: "supportCatTechnical",
    meter:     "supportCatMeter",
    complaint: "supportCatComplaint",
    general:   "supportCatGeneral",
  };
  return t(map[category ?? "general"] ?? "supportCatGeneral") || category || "—";
}

function FaqAccordion() {
  const t = useT() as any;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
        <HelpCircle className="h-4 w-4 text-blue-600" />
        <div>
          <h3 className="text-sm font-bold text-slate-800">{t("faq")}</h3>
          <p className="text-xs text-slate-500">{t("faqDesc")}</p>
        </div>
      </div>
      <div className="divide-y divide-slate-100">
        {FAQS.map((faq, idx) => {
          const open = openIdx === idx;
          return (
            <button
              key={faq.q}
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              className="w-full px-5 py-4 text-left transition hover:bg-slate-50/60"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-800">{t(faq.q)}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
              </div>
              {open && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{t(faq.a)}</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SupportTicketsPage({ basePath }: { basePath: string }) {
  const t = useT() as any;
  const navigate = useNavigate();

  const [tab, setTab] = useState<StatusKey>("all");
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState("general");
  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "critical">("medium");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { data, loading, error, refetch } = useQuery<{ items: SupportTicket[] }>(
    `my-support-tickets`,
    () => fetchMyTickets({ per_page: 50 }),
    { ttl: 60_000 },
  );

  const { data: stats } = useQuery<SupportStats>(
    "my-support-stats",
    fetchMySupportStats,
    { ttl: 60_000 },
  );

  const all = data?.items ?? [];
  const filtered = tab === "all" ? all : all.filter((c) => c.status === tab);
  const count = (s: string) => all.filter((c) => c.status === s).length;

  const statCards = useMemo(() => [
    { label: t("total"),       value: all.length,           color: "text-slate-800", bg: "bg-slate-100" },
    { label: t("openStatus"),  value: count("open"),        color: "text-blue-700",  bg: "bg-blue-100" },
    { label: t("inProgress"),  value: count("in_progress"), color: "text-amber-700", bg: "bg-amber-100" },
    { label: t("resolved"),    value: count("resolved"),    color: "text-emerald-700", bg: "bg-emerald-100" },
  ], [all, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !desc.trim()) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const ticket = await createSupportTicket({ subject, description: desc, category, priority });
      invalidateCache("my-support-tickets");
      invalidateCache("my-support-stats");
      setShowForm(false);
      setSubject(""); setDesc(""); setCategory("general"); setPriority("medium");
      navigate(`${basePath}/${ticket.id}`);
    } catch (err: any) {
      setFormError(err?.response?.data?.message ?? "Failed to submit support ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("helpSupport")}</h1>
          <p className="mt-0.5 text-sm text-slate-500">{t("helpSupportDesc")}</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 transition shadow-sm"
        >
          <Plus className="h-4 w-4" /> {t("newSupportTicket")}
        </button>
      </div>

      {/* Hero */}
      <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-teal-50 p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <LifeBuoy className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{t("howCanWeHelp")}</h2>
              <p className="text-sm text-slate-500">{t("trackSupportTickets")}</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 text-sm font-bold text-blue-700 hover:bg-blue-50 transition shadow-sm"
          >
            <Send className="h-4 w-4" /> {t("fileSupportTicket")}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            <p className={`text-3xl font-extrabold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* FAQ */}
        <FaqAccordion />

        {/* Contact */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <Phone className="h-4 w-4 text-blue-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t("contactSupport")}</h3>
              <p className="text-xs text-slate-500">{t("contactSupportDesc")}</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t("supportEmail")}</p>
                <p className="text-sm font-semibold text-slate-800">support@swms.gov.np</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t("supportPhone")}</p>
                <p className="text-sm font-semibold text-slate-800">01-4700000</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t("officeHours")}</p>
                <p className="text-sm font-semibold text-slate-800">Sun – Fri, 10:00 – 17:00</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Ticket Form */}
      {showForm && (
        <div className="rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-800">{t("newSupportTicket")}</h2>
            <button onClick={() => setShowForm(false)} className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 transition">
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {formError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">{formError}</div>
            )}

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

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-2">{t("priority")}</label>
              <div className="flex gap-2">
                {(["low", "medium", "high", "critical"] as const).map((p) => (
                  <button key={p} type="button" onClick={() => setPriority(p)}
                    className={`rounded-lg border px-4 py-1.5 text-xs font-bold capitalize transition ${
                      priority === p ? PRIORITY_BADGE[p] + " border-current" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}>
                    {t(p + "Priority") || p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                {t("subject")} <span className="text-rose-500">*</span>
              </label>
              <input required value={subject} onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
                placeholder={t("supportTicketDesc")} />
            </div>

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
                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("submitting")}</> : t("submitSupportTicket")}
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
          <h2 className="text-sm font-bold text-slate-800">{t("mySupportTickets")}</h2>
          <button onClick={() => { invalidateCache("my-support-tickets"); refetch(); }}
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
              const meta = STATUS_META[c.status] ?? STATUS_META.open;
              const Icon = meta.icon;
              return (
                <Link key={c.id} to={`${basePath}/${c.id}`}
                  className="group flex items-center gap-4 px-5 py-4 hover:bg-slate-50/70 transition">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.bg}`}>
                    <Icon className={`h-5 w-5 ${meta.iconColor}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 truncate">{c.subject}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="font-mono text-[10px] font-semibold text-blue-600">{c.ticket_number}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badge}`}>
                        {t(meta.labelKey) || meta.labelKey}
                      </span>
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[c.priority] ?? PRIORITY_BADGE.medium}`}>
                        {t(c.priority + "Priority") || c.priority}
                      </span>
                      <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                        {categoryLabel(t, c.category)}
                      </span>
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
                  {t("noSupportTicketsFound")}
                </p>
                {tab === "all" && (
                  <button onClick={() => setShowForm(true)}
                    className="inline-flex h-9 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition">
                    <Plus className="h-4 w-4" /> {t("fileFirstSupportTicket")}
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
