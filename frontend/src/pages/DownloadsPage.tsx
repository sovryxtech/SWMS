import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Download, FileText, Loader2, Search,
  Building2, MapPin, Phone, Mail, Droplet, ShieldCheck,
} from "lucide-react";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";
import { getPublicPortalBundle, type PortalBundle } from "@/services/portalManagement";
import { useQuery } from "@/hooks/useQuery";
import { useT } from "@/i18n";

const shell = "w-full px-6 md:px-10";

function text(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function bool(value: unknown) {
  return value === true || value === 1 || value === "1" || value === "true";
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

const CATEGORY_COLORS: Record<string, string> = {
  Form: "bg-blue-100 text-blue-700",
  Document: "bg-emerald-100 text-emerald-700",
  Report: "bg-purple-100 text-purple-700",
  Brochure: "bg-amber-100 text-amber-700",
  Guideline: "bg-rose-100 text-rose-700",
};

export default function DownloadsPage() {
  const t = useT() as any;
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const { data: bundle, loading } = useQuery<PortalBundle>({
    key: "portal-bundle",
    fetcher: getPublicPortalBundle,
    ttl: 300_000,
  });

  const allDownloads = useMemo(() => {
    if (!bundle) return [];
    return bundle.downloads.filter((d) => bool(d.published) && text(d.file_path));
  }, [bundle]);

  const categories = useMemo(() => {
    const cats = ["All", ...new Set(allDownloads.map((d) => text(d.category, "Other")))];
    return cats;
  }, [allDownloads]);

  const filtered = useMemo(() => {
    let items = allDownloads;
    if (activeCategory !== "All") items = items.filter((d) => text(d.category, "Other") === activeCategory);
    if (search) items = items.filter((d) => text(d.title).toLowerCase().includes(search.toLowerCase()));
    return items;
  }, [allDownloads, activeCategory, search]);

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
          <span className="font-semibold">{t("language") || "English"}</span>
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
              <Download className="h-6 w-6" /> {t("downloads")}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[12px] font-bold text-slate-600">{filtered.length}</span>
            </h2>
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text" placeholder={t("searchDownloads")} value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-4 text-[13px] outline-none focus:border-[var(--portal-primary)]"
              />
            </div>
          </div>

          {/* Category filter */}
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-4 py-2 text-[12px] font-bold transition ${
                  activeCategory === cat
                    ? "bg-[var(--portal-primary)] text-white"
                    : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {cat === "All" ? t("all") || "All" : cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Download className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="text-[15px] font-bold text-slate-500">{search ? t("noDownloadsMatchSearch") : t("noDownloadsAvailable")}</p>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              {filtered.map((download) => (
                <a
                  key={String(download.id ?? download.title)}
                  href={String(text(download.file_path) && !String(download.file_path).startsWith("data:") ? text(download.file_path) : "#")}
                  target="_blank" rel="noopener noreferrer"
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 transition hover:border-[var(--portal-primary)] hover:bg-blue-50/50 ${!text(download.file_path) || String(download.file_path).startsWith("data:") ? "pointer-events-none opacity-60" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--portal-primary)]/10">
                      <FileText className="h-5 w-5 text-[var(--portal-primary)]" />
                    </div>
                    <div>
                      <p className="text-[14px] font-extrabold text-slate-900">{text(download.title)}</p>
                      {text(download.description) && (
                        <p className="text-[12px] text-slate-500">{text(download.description)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded px-2.5 py-1 text-[11px] font-bold ${CATEGORY_COLORS[text(download.category)] ?? "bg-slate-100 text-slate-600"}`}>
                      {text(download.category, "Other")}
                    </span>
                    {text(download.file_path) && !String(download.file_path).startsWith("data:") ? (
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--portal-primary)] text-white transition hover:bg-[var(--portal-secondary)]">
                        <Download className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">{t("noFileAvailable")}</span>
                    )}
                  </div>
                </a>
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
