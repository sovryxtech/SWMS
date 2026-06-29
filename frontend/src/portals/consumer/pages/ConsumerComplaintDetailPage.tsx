import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, CheckCircle2, Clock, XCircle, Wrench,
  MessageSquare, Loader2, AlertTriangle, Tag, Calendar,
  User, FileText,
} from "lucide-react";
import { useQuery } from "@/hooks";
import { fetchMyComplaint, type CitizenComplaint } from "../services/consumerApi";
import { useT } from "@/i18n";

// ── Status / priority config ───────────────────────────────────────────────

interface StatusMeta { labelKey: string; icon: React.ElementType; badge: string; iconColor: string; bg: string }
const STATUS_META: Record<string, StatusMeta> = {
  pending:     { labelKey: "openStatus",   icon: Clock,        badge: "bg-amber-100 text-amber-700",     iconColor: "text-amber-500",   bg: "bg-amber-50"   },
  in_progress: { labelKey: "inProgress",   icon: Wrench,       badge: "bg-blue-100 text-blue-700",       iconColor: "text-blue-500",    bg: "bg-blue-50"    },
  resolved:    { labelKey: "resolved",     icon: CheckCircle2, badge: "bg-emerald-100 text-emerald-700", iconColor: "text-emerald-500", bg: "bg-emerald-50" },
  closed:      { labelKey: "closedStatus", icon: CheckCircle2, badge: "bg-slate-100 text-slate-600",     iconColor: "text-slate-400",   bg: "bg-slate-50"   },
  rejected:    { labelKey: "rejected",     icon: XCircle,      badge: "bg-rose-100 text-rose-700",       iconColor: "text-rose-500",    bg: "bg-rose-50"    },
};

const PRIORITY_BADGE: Record<string, string> = {
  high:   "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low:    "bg-slate-100 text-slate-600",
};

// Timeline steps
const TIMELINE_STEPS = [
  { key: "pending",     labelKey: "timelineSubmitted",         subKey: "timelineSubmittedDesc" },
  { key: "in_progress", labelKey: "timelineInvestigating", subKey: "timelineInvestigatingDesc" },
  { key: "resolved",    labelKey: "timelineResolved",           subKey: "timelineResolvedDesc" },
  { key: "closed",      labelKey: "timelineClosed",      subKey: "timelineClosedDesc" },
];
const TIMELINE_REJECTED_STEPS = [
  { key: "pending",  labelKey: "timelineSubmitted", subKey: "timelineSubmittedDescRejected" },
  { key: "rejected", labelKey: "timelineRejected",  subKey: "timelineRejectedDesc" },
];

// ── Component ──────────────────────────────────────────────────────────────

export default function ConsumerComplaintDetailPage() {
  const t = useT() as any;
  const { id } = useParams();

  const { data: complaint, loading, error } = useQuery<CitizenComplaint>(
    `consumer-complaint-${id}`,
    () => fetchMyComplaint(Number(id)),
    { ttl: 60_000, enabled: !!id },
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loading")}</span>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <MessageSquare className="h-12 w-12 text-slate-200" />
        <p className="text-sm text-slate-500">{t("complaintNotFound")}</p>
        <Link to="/consumer/complaints" className="text-sm font-semibold text-blue-600 hover:underline">
          ← {t("backToComplaints")}
        </Link>
      </div>
    );
  }

  const meta  = STATUS_META[complaint.status] ?? STATUS_META.pending;
  const Icon  = meta.icon;
  const steps = complaint.status === "rejected" ? TIMELINE_REJECTED_STEPS : TIMELINE_STEPS;
  const ORDER = ["pending", "in_progress", "resolved", "closed", "rejected"];
  const currentIdx = steps.findIndex((s) => s.key === complaint.status);

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Back */}
      <Link to="/consumer/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4" /> {t("backToComplaints")}
      </Link>

      {/* Header card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className={`flex items-center gap-4 border-b px-5 py-4 ${meta.bg}`}>
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm`}>
            <Icon className={`h-6 w-6 ${meta.iconColor}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-extrabold text-slate-900 truncate">{complaint.subject}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="font-mono text-xs font-bold text-blue-600">{complaint.ticket_number}</span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.badge}`}>{t(meta.labelKey) || meta.labelKey}</span>
              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[complaint.priority] ?? PRIORITY_BADGE.low}`}>
                {t(complaint.priority + "Priority") || complaint.priority} {t("priorityLabel")}
              </span>
            </div>
          </div>
        </div>

        {/* Detail grid */}
        <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-slate-100 sm:grid-cols-4">
          {[
            { icon: Calendar, label: t("filedOn"),    value: complaint.created_at ?? "—"    },
            { icon: Tag,      label: t("category"),    value: t((complaint.category ?? "general") === "supply" ? "noWaterSupply" : (complaint.category ?? "general") === "pressure" ? "lowPressure" : (complaint.category ?? "general") === "leakage" ? "leakage" : (complaint.category ?? "general") === "quality" ? "waterQuality" : (complaint.category ?? "general") === "billing" ? "billingIssue" : (complaint.category ?? "general") === "meter" ? "meterDamage" : "otherCategory") || (complaint.category ?? "general").replace(/_/g, " ") },
            { icon: User,     label: t("assignedTo"), value: complaint.assigned_to ? `${t("staff") || "Staff"} #${complaint.assigned_to}` : t("unassigned") },
            { icon: Calendar, label: t("resolvedOn"), value: complaint.resolved_at ?? "—"  },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <div className="flex items-center gap-1.5 mb-1">
                <row.icon className="h-3.5 w-3.5 text-slate-400" />
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{row.label}</p>
              </div>
              <p className="text-sm font-semibold text-slate-800 capitalize">{row.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <FileText className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-bold text-slate-800">{t("description")}</h2>
        </div>
        <div className="px-5 py-4">
          <p className="text-sm text-slate-700 leading-relaxed">{complaint.description}</p>
        </div>
      </div>

      {/* Resolution notes */}
      {complaint.resolution_notes && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 border-b border-emerald-100 px-5 py-3.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-emerald-800">{t("resolutionNotes")}</h2>
          </div>
          <div className="px-5 py-4">
            <p className="text-sm text-emerald-900 leading-relaxed">{complaint.resolution_notes}</p>
          </div>
        </div>
      )}

      {/* Status Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-800">{t("statusTimeline")}</h2>
        </div>
        <div className="p-5">
          <ol className="relative space-y-0">
            {steps.map((step, i) => {
              const done   = i <= currentIdx;
              const active = i === currentIdx;
              const isLast = i === steps.length - 1;
              const StepIcon = done
                ? (step.key === "rejected" ? XCircle : step.key === "resolved" || step.key === "closed" ? CheckCircle2 : (i < currentIdx ? CheckCircle2 : Clock))
                : Clock;

              return (
                <li key={step.key} className="flex gap-4">
                  {/* Connector column */}
                  <div className="flex flex-col items-center">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-200"
                        : done
                        ? "border-emerald-500 bg-emerald-50 text-emerald-600"
                        : "border-slate-200 bg-white text-slate-300"
                    }`}>
                      <StepIcon className="h-4 w-4" />
                    </div>
                    {!isLast && (
                      <div className={`mt-1 w-0.5 flex-1 ${done && !active ? "bg-emerald-400" : "bg-slate-200"}`}
                        style={{ minHeight: 28 }} />
                    )}
                  </div>
                  {/* Content */}
                  <div className={`pb-6 pt-1 min-w-0 flex-1 ${isLast ? "pb-0" : ""}`}>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-sm font-bold ${done ? "text-slate-900" : "text-slate-400"}`}>
                        {t(step.labelKey) || step.labelKey}
                      </p>
                      {active && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">{t("current")}</span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 ${done ? "text-slate-500" : "text-slate-300"}`}>{t(step.subKey) || step.subKey}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Rejection alert */}
      {complaint.status === "rejected" && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4">
          <XCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-rose-800">{t("complaintRejected")}</p>
            <p className="text-xs text-rose-700 mt-0.5">
              {t("complaintRejectedNote")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
