import { useParams, Link } from "react-router-dom";
import { getMockComplaints } from "@/mocks/mockData";
import {
  CheckCircle2,
  AlertTriangle,
  X,
  ArrowLeft,
  MessageSquare,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; badgeClass: string }> = {
  pending: { label: "Open", badgeClass: "bg-amber-100 text-amber-700" },
  in_progress: {
    label: "In Progress",
    badgeClass: "bg-blue-100 text-blue-700",
  },
  resolved: {
    label: "Resolved",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
  closed: { label: "Closed", badgeClass: "bg-slate-100 text-slate-600" },
  rejected: { label: "Rejected", badgeClass: "bg-rose-100 text-rose-700" },
};

const PRIORITY_CONFIG: Record<string, string> = {
  high: "bg-rose-100 text-rose-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-blue-100 text-blue-700",
};

const TIMELINE_STEPS = [
  {
    key: "pending",
    label: "Complaint Registered",
    sub: "Waiting for assignment",
    icon: MessageSquare,
  },
  {
    key: "in_progress",
    label: "Assigned to Technician",
    sub: "Under investigation",
    icon: AlertTriangle,
  },
  {
    key: "resolved",
    label: "Issue Fixed",
    sub: "Completed",
    icon: CheckCircle2,
  },
  { key: "closed", label: "Ticket Closed", sub: "Archived", icon: X },
];

const REJECTED_STEPS = [
  {
    key: "pending",
    label: "Complaint Registered",
    sub: "Submitted",
    icon: MessageSquare,
  },
  {
    key: "rejected",
    label: "Request Rejected",
    sub: "Invalid or duplicate",
    icon: X,
  },
];

export default function ConsumerComplaintDetailPage() {
  const { id } = useParams();
  const complaint = getMockComplaints().find((c) => c.id === Number(id));

  if (!complaint) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <MessageSquare className="mb-4 h-12 w-12 text-slate-200" />
        <p className="text-sm font-semibold text-slate-500">
          Complaint not found.
        </p>
        <Link
          to="/consumer/complaints"
          className="mt-3 text-sm font-semibold text-sky-600 hover:text-sky-700"
        >
          ← Back to complaints
        </Link>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[complaint.status] ?? STATUS_CONFIG.pending;
  const steps =
    complaint.status === "rejected" ? REJECTED_STEPS : TIMELINE_STEPS;
  const currentIdx = steps.findIndex((s) => s.key === complaint.status);

  return (
    <div className="space-y-5">
      <Link
        to="/consumer/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:text-sky-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Complaints
      </Link>

      {/* Main detail card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-sky-700 font-bold">
              {complaint.ticket_number}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cfg.badgeClass}`}
            >
              {cfg.label}
            </span>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_CONFIG[complaint.priority] ?? PRIORITY_CONFIG.low}`}
          >
            {complaint.priority} priority
          </span>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {complaint.subject}
            </h1>
            <p className="mt-1 text-sm text-slate-500 capitalize">
              Category: {complaint.category?.replace("_", " ")}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-1">
              Description
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {complaint.description}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { label: "Filed On", value: complaint.created_at.slice(0, 10) },
              {
                label: "Assigned To",
                value: complaint.assigned_to
                  ? `Employee #${complaint.assigned_to}`
                  : "Unassigned",
              },
              {
                label: "Resolved On",
                value: complaint.resolved_at
                  ? complaint.resolved_at.slice(0, 10)
                  : "—",
              },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">
                  {row.label}
                </p>
                <p className="text-sm font-semibold text-slate-800">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
          {complaint.resolution_notes && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 mb-1">
                Resolution Notes
              </p>
              <p className="text-sm text-emerald-900 leading-relaxed">
                {complaint.resolution_notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Status Timeline */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">
            Complaint Status Timeline
          </h2>
        </div>
        <div className="p-5">
          <div className="relative">
            {/* Connector line */}
            <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-200" />
            <div className="space-y-6">
              {steps.map((step, i) => {
                const done = i <= currentIdx;
                const active = i === currentIdx;
                return (
                  <div
                    key={step.key}
                    className="relative flex items-start gap-4 pl-0"
                  >
                    <div
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                        done
                          ? active
                            ? "border-sky-600 bg-sky-600 text-white shadow-md shadow-sky-600/20"
                            : "border-sky-600 bg-sky-50 text-sky-600"
                          : "border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      <step.icon className="h-4 w-4" />
                    </div>
                    <div className="pt-1 min-w-0">
                      <p
                        className={`text-sm font-bold ${done ? "text-slate-900" : "text-slate-400"}`}
                      >
                        {step.label}
                      </p>
                      <p
                        className={`text-xs ${done ? "text-slate-500" : "text-slate-300"}`}
                      >
                        {step.sub}
                      </p>
                    </div>
                    {active && (
                      <span className="ml-auto shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-700">
                        Current
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
