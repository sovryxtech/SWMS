import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  CheckCircle2,
  Edit,
  AlertTriangle,
} from "lucide-react";
import { useAppSelector } from "@/hooks";
import { useT } from "@/i18n";
import {
  fetchConnectionProfile,
  updateProfile,
  type ConsumerProfile,
} from "../services/consumerApi";

export default function ConsumerProfilePage() {
  const t = useT() as any;
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const [profile, setProfile] = useState<ConsumerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    ward_number: "",
    municipality: "",
    district: "",
  });

  useEffect(() => {
    setLoading(true);
    fetchConnectionProfile()
      .then((p) => {
        setProfile(p);
        setForm({
          name: p.name ?? "",
          phone: p.phone ?? "",
          email: p.email ?? "",
          address: p.address ?? "",
          ward_number: p.ward_number ?? "",
          municipality: p.municipality ?? "",
          district: p.district ?? "",
        });
      })
      .catch((err) => setError(err?.message ?? "Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const updated = await updateProfile({
        name: form.name,
        phone: form.phone,
        address: form.address,
        ward_number: form.ward_number,
        municipality: form.municipality,
        district: form.district,
      });
      setProfile(updated);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? err?.message ?? "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const fields: [keyof typeof form, string, string][] = [
    ["name", t("fullName"), "col-span-2"],
    ["phone", t("phone"), ""],
    ["email", t("email"), ""],
    ["address", t("address"), "col-span-2"],
    ["ward_number", t("ward"), ""],
    ["municipality", t("municipality"), ""],
    ["district", t("district"), ""],
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white py-20 text-center shadow-sm">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
        <p className="text-sm text-slate-500">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{t("myProfile")}</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {t("managePersonalInfo")}
          </p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-100 transition"
          >
            <Edit className="h-4 w-4" /> {t("editProfile")}
          </button>
        )}
      </div>

      {saved && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0" />
          <p className="text-sm font-semibold text-blue-800">
            {t("profileUpdatedSuccess")}
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Profile card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">
            {t("consumerInfo")}
          </h2>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-4 mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sky-100">
              <User className="h-8 w-8 text-sky-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">{form.name}</h3>
              <p className="text-sm text-slate-500">
                {t("consumerId")}:{" "}
                <span className="font-mono font-semibold text-sky-700">
                  {profile?.consumer_code ?? "—"}
                </span>
              </p>
              <p className="text-sm text-slate-500">
                {t("account")}: <span className="font-medium">{user?.email}</span>
              </p>
            </div>
          </div>

          {!editing ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: User, label: t("fullName"), value: form.name },
                { icon: Phone, label: t("phone"), value: form.phone },
                { icon: Mail, label: t("email"), value: form.email },
                { icon: MapPin, label: t("address"), value: form.address },
                { icon: MapPin, label: t("ward"), value: form.ward_number },
                {
                  icon: MapPin,
                  label: t("municipality"),
                  value: form.municipality,
                },
                { icon: MapPin, label: t("district"), value: form.district },
              ].map((row) => (
                <div
                  key={row.label}
                  className={row.label === t("address") ? "sm:col-span-2" : ""}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <row.icon className="h-3.5 w-3.5 text-slate-400" />
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      {row.label}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    {row.value || "—"}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(([key, label, span]) => (
                  <div key={key} className={span || ""}>
                    <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                      {label}
                    </label>
                    <input
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 transition"
                      value={form[key]}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm disabled:opacity-50"
                >
                  {saving && (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  )}
                  <CheckCircle2 className="h-4 w-4" /> {t("saveChanges")}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  {t("cancel")}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Connection summary */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">
            {t("connectionSummary")}
          </h2>
        </div>
        <div className="grid gap-0 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
          {[
            { label: t("meterNoCol"), value: profile?.meter_number ?? "—" },
            { label: t("connectionType"), value: profile?.connection_type ?? "—" },
            { label: t("statusCol"), value: profile?.connection_status ?? "—" },
            { label: t("connectedSince"), value: profile?.connection_date ?? "—" },
          ].map((row) => (
            <div key={row.label} className="px-5 py-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {row.label}
              </p>
              <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                {row.value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">Security</h2>
        </div>
        <div className="p-5">
          <button
            onClick={() => navigate("/consumer/settings")}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Lock className="h-4 w-4 text-slate-500" /> {t("changePassword")}
          </button>
        </div>
      </div>
    </div>
  );
}
