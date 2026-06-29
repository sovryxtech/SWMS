import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, CalendarDays, Clock, MapPin, Loader2,
  Building2, Phone, Mail, Search,
} from "lucide-react";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import { getPublicPortalBundle, type PortalBundle, type PortalRecord } from "@/services/portalManagement";
import { useQuery } from "@/hooks/useQuery";
import { useT } from "@/i18n";
import { LanguageToggle } from "@/components/shared/LanguageToggle";

const shell = "w-full px-6 md:px-10";

const DAY_ORDER = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function list(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string" && value.trim().startsWith("[")) {
    try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.map(String) : []; }
    catch { return []; }
  }
  if (typeof value === "string" && value.trim()) return value.split("\n").map((x) => x.trim()).filter(Boolean);
  return [];
}

function Skeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eaf4fd]">
      <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#003f8c]" />
    </div>
  );
}

export default function WaterSchedulePage() {
  const t = useT() as any;
  const [search, setSearch] = useState("");
  const [groupBy, setGroupBy] = useState<"day" | "ward">("day");

  const { data: bundle, loading } = useQuery<PortalBundle>({
    key: "portal-bundle",
    fetcher: getPublicPortalBundle,
    ttl: 300_000,
  });

  const allSchedules = useMemo(
    () => bundle?.water_schedules.filter((s) => text(s.status) !== "Inactive") ?? [],
    [bundle],
  );

  const filtered = search
    ? allSchedules.filter((s) =>
        text(s.ward).toLowerCase().includes(search.toLowerCase()) ||
        text(s.area).toLowerCase().includes(search.toLowerCase()) ||
        text(s.day).toLowerCase().includes(search.toLowerCase())
      )
    : allSchedules;

  const grouped = useMemo(() => {
    const groups: Record<string, PortalRecord[]> = {};
    for (const s of filtered) {
      const key = groupBy === "day" ? text(s.day, "Other") : text(s.ward, "Other");
      if (!groups[key]) groups[key] = [];
      groups[key].push(s);
    }
    if (groupBy === "day") {
      const sorted: Record<string, PortalRecord[]> = {};
      for (const day of DAY_ORDER) {
        if (groups[day]) sorted[day] = groups[day];
      }
      for (const k of Object.keys(groups).sort()) {
        if (!sorted[k]) sorted[k] = groups[k];
      }
      return sorted;
    }
    const sorted: Record<string, PortalRecord[]> = {};
    for (const k of Object.keys(groups).sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, "")) || 0;
      const nb = parseInt(b.replace(/\D/g, "")) || 0;
      return na - nb;
    })) {
      sorted[k] = groups[k];
    }
    return sorted;
  }, [filtered, groupBy]);

  if (loading) return <Skeleton />;
  if (!bundle) return null;

  const org = bundle.organization;
  const contactNumbers = list(bundle.contact.contact_numbers);
  const emails = list(bundle.contact.emails);
  const locations = list(bundle.contact.office_locations);

  const themeVars = {
    "--portal-primary": text(org.theme_color, "#003f8c"),
    "--portal-secondary": text(org.secondary_color, "#07863d"),
  } as React.CSSProperties;

  return (
    <main className="min-h-screen bg-[#eaf4fd] text-[#061a38]" style={themeVars}>
      <div className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} flex min-h-10 items-center justify-between py-2 text-[13px]`}>
          <Link to="/" className="flex items-center gap-2 font-bold hover:underline">
            <ArrowLeft className="h-4 w-4" /> {t("backToHome")}
          </Link>
          <div className="text-black">
            <LanguageToggle />
          </div>
        </div>
      </div>

      <header className="bg-white shadow-sm">
        <div className={`${shell} flex min-h-[90px] items-center gap-5 py-4`}>
          <img src={text(org.logo_path) || swmsLogoIcon} alt={text(org.short_name, "SWMS")} className="h-[60px] w-[58px] object-contain" />
          <div>
            <h1 className="text-[22px] font-extrabold text-[var(--portal-primary)]">{text(org.name, "Smart Water Management System")}</h1>
            <p className="text-[13px] font-bold italic text-[var(--portal-secondary)]">{text(org.tagline, "Clean Water, Healthy Life")}</p>
          </div>
        </div>
      </header>

      <div className={`${shell} py-8`}>
        <div className="rounded-xl border border-slate-300 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="flex items-center gap-3 text-[22px] font-extrabold text-[var(--portal-primary)]">
              <CalendarDays className="h-6 w-6" /> {t("waterSupplySchedule")}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[12px] font-bold text-slate-600">{filtered.length}</span>
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full max-w-[200px] sm:w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text" placeholder={t("searchWardAreaDay")} value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-[13px] outline-none focus:border-[var(--portal-primary)]"
                />
              </div>
              <div className="flex rounded-lg border border-slate-300 overflow-hidden">
                <button
                  onClick={() => setGroupBy("day")}
                  className={`px-3 py-2 text-[12px] font-semibold transition ${groupBy === "day" ? "bg-[var(--portal-primary)] text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  {t("byDay")}
                </button>
                <button
                  onClick={() => setGroupBy("ward")}
                  className={`px-3 py-2 text-[12px] font-semibold transition ${groupBy === "ward" ? "bg-[var(--portal-primary)] text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`}
                >
                  {t("byWard")}
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <CalendarDays className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="text-[15px] font-bold text-slate-500">{search ? t("noSchedulesMatchSearch") : t("noSchedulesAvailable")}</p>
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              {Object.entries(grouped).map(([key, schedules]) => (
                <div key={key}>
                  <h3 className="mb-3 flex items-center gap-2 text-[16px] font-extrabold text-[var(--portal-primary)] border-b border-slate-200 pb-2">
                    {groupBy === "day" ? <CalendarDays className="h-5 w-5" /> : <MapPin className="h-5 w-5" />}
                    {key}
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">{schedules.length}</span>
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {schedules.map((s) => (
                      <div
                        key={String(s.id ?? s.area)}
                        className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-[14px] text-[var(--portal-primary)]">
                            {text(s.area)}
                          </div>
                          <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold text-white ${text(s.status) === "Active" ? "bg-green-600" : "bg-slate-400"}`}>
                            {text(s.status, "Active")}
                          </span>
                        </div>
                        <div className="mt-2 space-y-1 text-[12px] text-slate-600">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[var(--portal-primary)]" />
                            {text(s.day)}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--portal-primary)]" />
                            {text(s.start_time)} - {text(s.end_time)}
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--portal-primary)]" />
                            {t("ward")}: {text(s.ward)}
                          </div>
                        </div>
                        {text(s.remarks) && (
                          <p className="mt-2 text-[11px] italic text-slate-500 border-t border-slate-100 pt-2">
                            {text(s.remarks)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className="bg-[var(--portal-primary)] text-white">
        <div className={`${shell} py-8`}>
          <div className="grid gap-7 md:grid-cols-[1.25fr_1fr_1fr_1.3fr_1.8fr]">
            <div>
              <h3 className="mb-2 text-[16px] font-extrabold">{t("aboutShortName")} {text(org.short_name, "SWMS")}</h3>
              <p className="text-[12px] leading-relaxed">{text(bundle.footer.footer_description, text(org.description))}</p>
            </div>
            <div className="border-l border-white/35 pl-5">
              <h3 className="mb-2 text-[16px] font-extrabold">{t("quickLinks")}</h3>
              <ul className="space-y-1 text-[12px]">{list(bundle.footer.quick_links).map((item) => <li key={item}>› {item}</li>)}</ul>
            </div>
            <div className="border-l border-white/35 pl-5">
              <h3 className="mb-2 text-[16px] font-extrabold">{t("usefulLinks")}</h3>
              <ul className="space-y-1 text-[12px]">{list(bundle.footer.useful_links).map((item) => <li key={item}>› {item}</li>)}</ul>
            </div>
            <div className="border-l border-white/35 pl-5">
              <h3 className="mb-2 text-[16px] font-extrabold">{t("contactUsFooter")}</h3>
              <div className="grid grid-cols-[18px_1fr] gap-x-2 gap-y-1 text-[12px]">
                <Building2 className="h-4 w-4" /><span>{text(org.name)}</span>
                <MapPin className="h-4 w-4" /><span>{text(org.address, locations[0])}</span>
                <Phone className="h-4 w-4" /><span>{t("phoneLbl") || "Phone"}: {text(org.phone, contactNumbers[0])}</span>
                <Mail className="h-4 w-4" /><span>{t("emailLbl") || "Email"}: {text(org.email, emails[0])}</span>
              </div>
            </div>
            <div className="border-l border-white/35 pl-5">
              <h3 className="mb-2 text-[16px] font-extrabold">{t("ourLocation")}</h3>
              <p className="text-[12px] text-white/60">{t("mapLocationNotSet")}</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/20">
          <div className={`${shell} flex min-h-[60px] flex-wrap items-center justify-between gap-3 py-3 text-[12px]`}>
            <p>{text(bundle.footer.copyright_text)}</p>
            <p>{text(bundle.footer.developer_credit)}</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
