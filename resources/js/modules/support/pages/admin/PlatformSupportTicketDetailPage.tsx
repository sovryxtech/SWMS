import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useT } from "@/i18n";
import { Panel } from "@/components/admin";
import { Button, Badge } from "@/components/ui";
import { useQuery, invalidateCache } from "@/hooks";
import {
  ArrowLeft, Clock, Wrench, CheckCircle2, XCircle,
  MessageSquare, Loader2, Send, ShieldCheck, User,
  Calendar, Tag, RefreshCw, LifeBuoy,
} from "lucide-react";
import {
  fetchSupportTicket,
  fetchSupportMessages,
  replyToSupportTicket,
  updateSupportTicketStatus,
  assignSupportTicket,
  type SupportTicket,
  type SupportTicketMessage,
} from "@/services/supportApi";
import { fetchEmployees } from "@/modules/employees/services/employeeService";

const ROLE_KEY: Record<string, string> = {
  citizen:       "roleCitizen",
  meter_reader:  "roleMeterReader",
  super_admin:   "roleSuperAdmin",
  admin:         "roleAdmin",
  billing_staff: "roleBillingStaff",
  accountant:    "roleAccountant",
  technician:    "roleTechnician",
};

interface StatusMeta { labelKey: string; icon: React.ElementType; badge: string }
const STATUS_META: Record<string, StatusMeta> = {
  open:        { labelKey: "openStatus",   icon: Clock,        badge: "bg-blue-100 text-blue-700" },
  in_progress: { labelKey: "inProgress",   icon: Wrench,       badge: "bg-amber-100 text-amber-700" },
  resolved:    { labelKey: "resolved",     icon: CheckCircle2, badge: "bg-emerald-100 text-emerald-700" },
  closed:      { labelKey: "closedStatus", icon: XCircle,      badge: "bg-slate-100 text-slate-600" },
};

const PRIORITY_BADGE: Record<string, string> = {
  critical: "bg-rose-100 text-rose-700",
  high:     "bg-orange-100 text-orange-700",
  medium:   "bg-amber-100 text-amber-700",
  low:      "bg-slate-100 text-slate-600",
};

export default function PlatformSupportTicketDetailPage() {
  const t = useT() as any;
  const { id } = useParams();
  const ticketId = Number(id);

  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [showResolveNotes, setShowResolveNotes] = useState(false);
  const [busy, setBusy] = useState(false);
  const [assigneeId, setAssigneeId] = useState<string>("");

  const { data: ticket, loading, error, refetch } = useQuery<SupportTicket>(
    `support-ticket-${ticketId}`,
    () => fetchSupportTicket(ticketId),
    { ttl: 30_000, enabled: !!id },
  );

  const { data: messages, refetch: refetchMessages } = useQuery<SupportTicketMessage[]>(
    `support-ticket-${ticketId}-messages`,
    () => fetchSupportMessages(ticketId),
    { ttl: 30_000, enabled: !!id },
  );

  const { data: staffData } = useQuery<{ data: Array<{ id: number; name: string; role: string }> }>(
    "support-staff-list",
    () => fetchEmployees({ per_page: 100 }),
    { ttl: 300_000 },
  );

  const staff = useMemo(() => staffData?.data ?? [], [staffData]);

  useEffect(() => {
    if (ticket?.assigned_to) setAssigneeId(String(ticket.assigned_to));
    else setAssigneeId("");
  }, [ticket?.assigned_to]);

  const refresh = () => {
    invalidateCache(`support-ticket-${ticketId}`);
    invalidateCache(`support-ticket-${ticketId}-messages`);
    invalidateCache("admin-support-tickets");
    invalidateCache("admin-support-stats");
    refetch();
    refetchMessages();
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    setReplyError(null);
    try {
      await replyToSupportTicket(ticketId, replyText);
      setReplyText("");
      refresh();
    } catch (err: any) {
      setReplyError(err?.response?.data?.message ?? "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (status: SupportTicket["status"]) => {
    setBusy(true);
    try {
      await updateSupportTicketStatus(
        ticketId,
        status,
        status === "resolved" && resolutionNotes ? resolutionNotes : undefined,
      );
      setShowResolveNotes(false);
      setResolutionNotes("");
      refresh();
    } catch {
      /* handled by UI feedback via status unchanged */
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async (value: string) => {
    setAssigneeId(value);
    try {
      await assignSupportTicket(ticketId, value ? Number(value) : null);
      invalidateCache(`support-ticket-${ticketId}`);
      invalidateCache("admin-support-tickets");
      refetch();
    } catch {
      /* keep previous selection on failure */
      setAssigneeId(ticket?.assigned_to ? String(ticket.assigned_to) : "");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
        <span className="ml-3 text-sm text-slate-500">{t("loading")}</span>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <MessageSquare className="h-12 w-12 text-slate-200" />
        <p className="text-sm text-slate-500">{t("noSupportTickets")}</p>
        <Link to="/platform/support" className="text-sm font-semibold text-blue-600 hover:underline">
          ← {t("backToSupport")}
        </Link>
      </div>
    );
  }

  const statusMeta = STATUS_META[ticket.status] ?? STATUS_META.open;
  const StatusIcon = statusMeta.icon;
  const thread = messages ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/platform/support"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" /> {t("backToSupport")}
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={refresh}>
            <RefreshCw className="h-4 w-4 mr-1" /> {t("refresh")}
          </Button>
          {ticket.status === "closed" && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => changeStatus("open")}>
              {t("reopenTicket")}
            </Button>
          )}
        </div>
      </div>

      {/* Ticket info */}
      <Panel className="overflow-hidden">
        <div className={`flex items-center gap-4 border-b px-5 py-4 ${statusMeta.badge}`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <StatusIcon className="h-6 w-6 text-slate-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-slate-900 truncate">{ticket.subject}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="font-mono text-xs font-bold text-blue-600">{ticket.ticket_number}</span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusMeta.badge}`}>
                {t(statusMeta.labelKey)}
              </span>
              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[ticket.priority] ?? PRIORITY_BADGE.medium}`}>
                {t(ticket.priority + "Priority")}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-slate-100 sm:grid-cols-4">
          {[
            { icon: User,   label: t("ticketFrom"),  value: `${ticket.user?.name ?? "—"} (${t(ROLE_KEY[ticket.user_role] ?? "roleCitizen")})` },
            { icon: Calendar, label: t("openedOn"),   value: ticket.created_at ?? "—" },
            { icon: Tag,      label: t("category"),   value: t(`supportCat${ticket.category ? ticket.category.charAt(0).toUpperCase() + ticket.category.slice(1) : "General"}`) },
            { icon: User,     label: t("assignedTo"), value: ticket.assignedTo?.name ?? t("unassigned") },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <div className="flex items-center gap-1.5 mb-1">
                <row.icon className="h-3.5 w-3.5 text-slate-400" />
                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{row.label}</p>
              </div>
              <p className="text-sm font-semibold text-slate-800">{row.value}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-2">{t("description")}</p>
          <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
        </div>

        {ticket.resolution_notes && (
          <div className="mx-5 mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 mb-1">{t("resolutionNotes")}</p>
            <p className="text-sm text-emerald-800 whitespace-pre-wrap">{ticket.resolution_notes}</p>
          </div>
        )}
      </Panel>

      {/* Actions */}
      <Panel title={t("updateStatus")}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" disabled={busy || ticket.status === "in_progress"} onClick={() => changeStatus("in_progress")}>
              <Wrench className="h-4 w-4 mr-1" /> {t("markInProgress")}
            </Button>
            <Button
              variant={ticket.status === "resolved" ? "primary" : "outline"}
              size="sm"
              disabled={busy}
              onClick={() => (ticket.status === "resolved" ? changeStatus("in_progress") : setShowResolveNotes(true))}
            >
              <CheckCircle2 className="h-4 w-4 mr-1" />
              {ticket.status === "resolved" ? t("reopenTicket") : t("markResolved")}
            </Button>
            <Button variant="outline" size="sm" disabled={busy || ticket.status === "closed"} onClick={() => changeStatus("closed")}>
              <XCircle className="h-4 w-4 mr-1" /> {t("markClosed")}
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500">{t("assignTo")}</label>
            <div className="flex items-center gap-2">
              <select
                value={assigneeId}
                onChange={(e) => handleAssign(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">{t("unassigned")}</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} · {t(ROLE_KEY[s.role] ?? s.role)}</option>
                ))}
              </select>
              <Button variant="outline" size="sm" disabled={!assigneeId} onClick={() => handleAssign("")}>
                {t("unassign")}
              </Button>
            </div>
          </div>
        </div>

        {showResolveNotes && (
          <div className="mt-4 space-y-2">
            <textarea
              rows={2}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
              placeholder={t("resolutionNotes")}
            />
            <div className="flex gap-2">
              <Button size="sm" disabled={busy} onClick={() => changeStatus("resolved")}>
                <CheckCircle2 className="h-4 w-4 mr-1" /> {t("markResolved")}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setShowResolveNotes(false); setResolutionNotes(""); }}>
                {t("cancel")}
              </Button>
            </div>
          </div>
        )}
      </Panel>

      {/* Conversation */}
      <Panel title={t("replies")} description={`${thread.length} ${t("ticketReplies").toLowerCase()}`}>
        <div className="space-y-4 p-5">
          {thread.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <MessageSquare className="h-9 w-9 text-slate-200" />
              <p className="text-sm text-slate-400">{t("noRepliesYet")}</p>
            </div>
          )}

          {thread.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.is_staff ? "" : "flex-row-reverse"}`}>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ${
                m.is_staff ? "bg-emerald-500" : "bg-blue-600"
              }`}>
                {m.is_staff ? <ShieldCheck className="h-4 w-4" /> : (m.user?.name?.charAt(0)?.toUpperCase() ?? "U")}
              </div>
              <div className={`max-w-[80%] rounded-2xl border px-4 py-3 ${
                m.is_staff ? "border-emerald-100 bg-emerald-50/60" : "border-blue-100 bg-blue-50/60"
              }`}>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-slate-800">
                    {m.is_staff ? t("replyAsSupport") : m.user?.name ?? "Requester"}
                  </span>
                  <span className="text-[10px] text-slate-400">{m.created_at}</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{m.message}</p>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {/* Reply box */}
      <Panel title={t("replyAsSupport")}>
        <form onSubmit={handleReply} className="p-5 space-y-3">
          {replyError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">{replyError}</div>
          )}
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <textarea
              rows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
              placeholder={t("writeReply")}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" disabled={sending || !replyText.trim()} loading={sending}>
              <Send className="h-4 w-4 mr-1.5" /> {t("sendReply")}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
