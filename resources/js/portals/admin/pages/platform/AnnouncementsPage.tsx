import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Megaphone, Plus, Send } from "lucide-react";
import { useT } from "@/i18n";
import { Panel, RowActions, SectionHeader } from "@/components/admin";
import { Button } from "@/components/ui";
import { DataTable, StatusBadge } from "@/components/shared";
import { fetchAnnouncements, deleteAnnouncement, updateAnnouncement } from "@/modules/organizations/services/platformService";
import { usePageData, clearPageCache } from "@/hooks/usePageData";
import type { Announcement } from "@/types";

const audienceLabel = (t: (k: string) => string, a: Announcement) => {
  switch (a.audience) {
    case "all":
      return t("annAll");
    case "super_admin":
      return t("annSuperAdmin");
    case "tenant_staff":
      return t("annTenantStaff");
    case "consumer":
      return t("annConsumer");
    default:
      return a.audience;
  }
};

export default function AnnouncementsPage() {
  const t = useT();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<number | null>(null);
  const [toggling, setToggling] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetcher = useCallback(async () => {
    return fetchAnnouncements();
  }, []);

  const { data: announcements, error, refresh } = usePageData<Announcement[]>("platform_announcements", fetcher);
  const list = announcements ?? [];

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete announcement "${title}"?`)) return;
    setDeleting(id);
    setActionError(null);
    try {
      await deleteAnnouncement(id);
      clearPageCache("platform_announcements");
      refresh();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || `Failed to delete announcement "${title}"`);
    }
    setDeleting(null);
  };

  const handleToggle = async (a: Announcement) => {
    setToggling(a.id);
    setActionError(null);
    try {
      await updateAnnouncement(a.id, { is_published: !a.is_published });
      clearPageCache("platform_announcements");
      refresh();
    } catch (err: any) {
      setActionError(err?.response?.data?.message || err?.message || `Failed to update announcement "${a.title}"`);
    }
    setToggling(null);
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t("announcements")}
        description={t("announcementBody") ?? "Platform-wide announcements."}
        actions={
          <Button variant="primary" size="sm" onClick={() => navigate("/platform/announcements/new")}>
            <Plus className="h-4 w-4" /> {t("addAnnouncement")}
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {actionError}
        </div>
      )}

      <Panel title={t("allAnnouncements")} description={t("announcementBody") ?? "All announcements"}>
        <DataTable<Announcement>
          data={list}
          keyField="id"
          columns={[
            {
              key: "title",
              header: t("announcementTitle"),
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{row.title}</p>
                    <p className="truncate text-xs text-slate-500">{row.body}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "audience",
              header: t("announcementAudience"),
              render: (row) => <span className="badge badge-blue">{audienceLabel(t, row)}</span>,
            },
            {
              key: "priority",
              header: t("announcementPriority"),
              render: (row) => (
                <span
                  className={`badge ${
                    row.priority === "critical"
                      ? "badge-danger"
                      : row.priority === "important"
                        ? "badge-warning"
                        : "badge-default"
                  } capitalize`}
                >
                  {row.priority}
                </span>
              ),
            },
            {
              key: "status",
              header: t("announcementStatus"),
              render: (row) => <StatusBadge status={row.is_published ? "published" : "draft"} />,
            },
            {
              key: "published_at",
              header: t("auditPerformedAt"),
              render: (row) =>
                row.published_at ? new Date(row.published_at).toLocaleDateString("en-GB") : "—",
            },
            {
              key: "action",
              header: t("actions"),
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(row)}
                    disabled={toggling === row.id}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100 disabled:opacity-50"
                  >
                    {toggling === row.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    {row.is_published ? t("unpublishAnnouncement") : t("publishAnnouncement")}
                  </button>
                  <RowActions
                    label={row.title}
                    onEdit={() => navigate(`/platform/announcements/${row.id}/edit`)}
                    onDelete={() => handleDelete(row.id, row.title)}
                  />
                  {deleting === row.id && <Loader2 className="h-4 w-4 animate-spin text-rose-500" />}
                </div>
              ),
            },
          ]}
          emptyMessage={t("noAnnouncementsFound")}
        />
      </Panel>
    </div>
  );
}
