import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft, CheckCircle2, Clock, XCircle, Wrench,
  MessageSquare, Loader2, AlertTriangle, Tag, Calendar,
  LifeBuoy, Send, ShieldCheck, User,
} from "lucide-react";
import { useQuery, invalidateCache } from "@/hooks";
import { useT } from "@/i18n";
import { useAppSelector } from "@/hooks";
import {
  fetchSupportTicket,
  fetchSupportMessages,
  replyToSupportTicket,
  type SupportTicket,
  type SupportTicketMessage,
} from "@/services/supportApi";

interface StatusMeta { labelKey: string; icon: React.ElementType; badge: string; iconColor: string; bg: string }
const STATUS_META: Record<string, StatusMeta> = {
  open:        { labelKey: "openStatus",   icon: Clock,        badge: "bg-blue-100 text-blue-700",        iconColor: "text-blue-500",    bg: "bg-blue-50"    },
  in_progress: { labelKey: "inProgress",   icon: Wrench,       badge: "bg-amber-100 text-amber-700",      iconColor: "text-amber-500",   bg: "bg-amber-50"   },
  resolved:    { labelKey: "resolved",     icon: CheckCircle2, badge: "bg-emerald-100 text-emerald-700",  iconColor: "text-emerald-500", bg: "bg-emerald-50" },
  closed:      { labelKey: "closedStatus", icon: XCircle,      badge: "bg-slate-100 text-slate-600",      iconColor: "text-slate-400",   bg: "bg-slate-50"   },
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

export default function SupportTicketDetailPage({ basePath }: { basePath: string }) {
  const t = useT() as any;
  const { id } = useParams();
  const currentUser = useAppSelector((s) => s.auth.user);

  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const { data: ticket, loading, error, refetch } = useQuery<SupportTicket>(
    `support-ticket-${id}`,
    () => fetchSupportTicket(Number(id)),
    { ttl: 30_000, enabled: !!id },
  );

  const { data: messages, refetch: refetchMessages } = useQuery<SupportTicketMessage[]>(
    `support-ticket-${id}-messages`,
    () => fetchSupportMessages(Number(id)),
    { ttl: 30_000, enabled: !!id },
  );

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
        <p className="text-sm text-slate-500">{t("noSupportTicketsFound")}</p>
        <Link to={basePath} className="text-sm font-semibold text-blue-600 hover:underline">
          ← {t("backToSupport")}
        </Link>
      </div>
    );
  }

  const meta = STATUS_META[ticket.status] ?? STATUS_META.open;
  const Icon = meta.icon;
  const thread = messages ?? [];

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    setReplyError(null);
    try {
      await replyToSupportTicket(ticket.id, replyText);
      setReplyText("");
      invalidateCache(`support-ticket-${ticket.id}`);
      invalidateCache(`support-ticket-${ticket.id}-messages`);
      invalidateCache("my-support-tickets");
      invalidateCache("my-support-stats");
      refetch();
      refetchMessages();
    } catch (err: any) {
      setReplyError(err?.response?.data?.message ?? "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const isResolvedOrClosed = ticket.status === "resolved" || ticket.status === "closed";

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Back */}
      <Link to={basePath}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
        <ArrowLeft className="h-4 w-4" /> {t("backToSupport")}
      </Link>

      {/* Header card */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className={`flex items-center gap-4 border-b px-5 py-4 ${meta.bg}`}>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <Icon className={`h-6 w-6 ${meta.iconColor}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-extrabold text-slate-900 truncate">{ticket.subject}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="font-mono text-xs font-bold text-blue-600">{ticket.ticket_number}</span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${meta.badge}`}>{t(meta.labelKey) || meta.labelKey}</span>
              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${PRIORITY_BADGE[ticket.priority] ?? PRIORITY_BADGE.medium}`}>
                {t(ticket.priority + "Priority") || ticket.priority}
              </span>
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                {categoryLabel(t, ticket.category)}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-0 divide-x divide-y divide-slate-100 sm:grid-cols-3">
          {[
            { icon: Calendar, label: t("openedOn"), value: ticket.created_at ?? "—" },
            { icon: Tag,      label: t("ticketNumber"), value: ticket.ticket_number },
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

        {isResolvedOrClosed && ticket.resolution_notes && (
          <div className="mx-5 mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 mb-1">{t("resolutionNotes")}</p>
            <p className="text-sm text-emerald-800 whitespace-pre-wrap">{ticket.resolution_notes}</p>
          </div>
        )}
      </div>

      {/* Conversation */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <MessageSquare className="h-4 w-4 text-blue-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-800">{t("replies")}</h3>
            <p className="text-xs text-slate-500">{thread.length} {t("ticketReplies").toLowerCase()}</p>
          </div>
        </div>

        <div className="space-y-4 p-5">
          {thread.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <MessageSquare className="h-9 w-9 text-slate-200" />
              <p className="text-sm text-slate-400">{t("noRepliesYet")}</p>
            </div>
          )}

          {thread.map((m) => {
            const staff = m.is_staff;
            const isMine = m.user_id === currentUser?.id;
            return (
              <div key={m.id} className={`flex gap-3 ${staff ? "" : isMine ? "flex-row-reverse" : ""}`}>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ${
                  staff ? "bg-emerald-500" : "bg-blue-600"
                }`}>
                  {staff ? <ShieldCheck className="h-4 w-4" /> : (m.user?.name?.charAt(0)?.toUpperCase() ?? "U")}
                </div>
                <div className={`max-w-[80%] rounded-2xl border px-4 py-3 ${
                  staff ? "border-emerald-100 bg-emerald-50/60" : isMine ? "border-blue-100 bg-blue-50/60" : "border-slate-100 bg-slate-50"
                }`}>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-800">
                      {staff ? t("replyAsSupport") : (m.user?.name ?? "You")}
                    </span>
                    <span className="text-[10px] text-slate-400">{m.created_at}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{m.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reply box */}
      <form onSubmit={handleReply} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50 px-5 py-3.5">
          <LifeBuoy className="h-4 w-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-800">{t("reply")}</h3>
          {isResolvedOrClosed && (
            <span className="ml-auto text-[10px] font-semibold text-amber-600">{t("resolvedNote")}</span>
          )}
        </div>
        <div className="p-5 space-y-3">
          {replyError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-2.5 text-sm text-rose-700">{replyError}</div>
          )}
          <textarea rows={3} value={replyText} onChange={(e) => setReplyText(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition"
            placeholder={t("writeReply")} />
          <div className="flex justify-end">
            <button type="submit" disabled={sending || !replyText.trim()}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50">
              {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("submitting")}</> : <><Send className="h-4 w-4" /> {t("sendReply")}</>}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
