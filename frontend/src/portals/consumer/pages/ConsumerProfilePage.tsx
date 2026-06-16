import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Lock,
  CheckCircle2,
  Edit,
} from "lucide-react";
import { useAppSelector } from "@/hooks";
import { MOCK_CONSUMER, updateMockProfile } from "@/mocks/mockData";

const METER_NUMBER = "MTR-00852";

export default function ConsumerProfilePage() {
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: MOCK_CONSUMER.name,
    phone: MOCK_CONSUMER.phone ?? "",
    email: MOCK_CONSUMER.email ?? "",
    address: MOCK_CONSUMER.address ?? "",
    ward_number: String(MOCK_CONSUMER.ward_number ?? ""),
    municipality: MOCK_CONSUMER.municipality ?? "",
    district: MOCK_CONSUMER.district ?? "",
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMockProfile(form);
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const fields: [keyof typeof form, string, string][] = [
    ["name", "Full Name", "col-span-2"],
    ["phone", "Phone", ""],
    ["email", "Email", ""],
    ["address", "Address", "col-span-2"],
    ["ward_number", "Ward", ""],
    ["municipality", "Municipality", ""],
    ["district", "District", ""],
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage your personal information
          </p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-100 transition"
          >
            <Edit className="h-4 w-4" /> Edit Profile
          </button>
        )}
      </div>

      {saved && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm font-semibold text-emerald-800">
            Profile updated successfully.
          </p>
        </div>
      )}

      {/* Profile card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5 bg-slate-50">
          <h2 className="text-sm font-bold text-slate-800">
            Consumer Information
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
                Consumer ID:{" "}
                <span className="font-mono font-semibold text-sky-700">
                  {MOCK_CONSUMER.consumer_code}
                </span>
              </p>
              <p className="text-sm text-slate-500">
                Account: <span className="font-medium">{user?.email}</span>
              </p>
            </div>
          </div>

          {!editing ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: User, label: "Full Name", value: form.name },
                { icon: Phone, label: "Phone", value: form.phone },
                { icon: Mail, label: "Email", value: form.email },
                { icon: MapPin, label: "Address", value: form.address },
                { icon: MapPin, label: "Ward", value: form.ward_number },
                {
                  icon: MapPin,
                  label: "Municipality",
                  value: form.municipality,
                },
                { icon: MapPin, label: "District", value: form.district },
              ].map((row) => (
                <div
                  key={row.label}
                  className={row.label === "Address" ? "sm:col-span-2" : ""}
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
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 transition shadow-sm"
                >
                  <CheckCircle2 className="h-4 w-4" /> Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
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
            Connection Summary
          </h2>
        </div>
        <div className="grid gap-0 divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
          {[
            { label: "Meter Number", value: METER_NUMBER },
            { label: "Connection Type", value: MOCK_CONSUMER.connection_type },
            { label: "Status", value: MOCK_CONSUMER.connection_status },
            { label: "Connected Since", value: MOCK_CONSUMER.connection_date },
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
            <Lock className="h-4 w-4 text-slate-500" /> Change Password
          </button>
        </div>
      </div>
    </div>
  );
}
