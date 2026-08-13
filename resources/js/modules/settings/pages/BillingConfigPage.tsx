import React, { useState } from "react";
import { PageHeader } from "@/components/ui";
import { Panel } from "@/components/admin";
import { Button } from "@/components/ui";
import { useQuery, invalidateCache } from "@/hooks";
import { getSettingByKey, updateSettingByKey } from "@/services/settings";
import { Save, Plus, Trash2 } from "lucide-react";
import { useT } from "@/i18n";

interface TariffTier {
  min: number;
  max: number;
  unit_rate: number;
  fixed_charge: number;
}

const DEFAULT_TARIFFS: TariffTier[] = [
  { min: 0,  max: 10, unit_rate: 20, fixed_charge: 25 },
  { min: 11, max: 30, unit_rate: 30, fixed_charge: 30 },
  { min: 31, max: 999999, unit_rate: 45, fixed_charge: 50 },
];

export default function BillingConfigPage() {
  const t = useT();

  const { data: qrData,             refetch: refetchQr }             = useQuery({ key: "settings.payment.qr",          fetcher: async () => { const res = await getSettingByKey("payment.qr");          return res ? res.value : null; }, ttl: 0 });
  const { data: tariffsData,        refetch: refetchTariffs }         = useQuery({ key: "settings.billing.tariffs",     fetcher: async () => { const res = await getSettingByKey("billing.tariffs");     return res ? res.value : []; },  ttl: 0 });
  const { data: taxesData,          refetch: refetchTaxes }           = useQuery({ key: "settings.billing.taxes",       fetcher: async () => { const res = await getSettingByKey("billing.taxes");       return res ? res.value : { name: "VAT", percent: 0 }; }, ttl: 0 });
  const { data: billingDefaultsData, refetch: refetchBillingDefaults } = useQuery({ key: "settings.billing.defaults",  fetcher: async () => { const res = await getSettingByKey("billing.defaults");    return res ? res.value : { minimum_charge: 50, rate_per_unit: 6, service_charge: 100, meter_rent: 50 }; }, ttl: 0 });
  const { data: penaltyData,        refetch: refetchPenalty }         = useQuery({ key: "settings.billing.penalty",    fetcher: async () => { const res = await getSettingByKey("billing.penalty");     return res ? res.value : { enabled: true, grace_days: 15, rate: 5 }; }, ttl: 0 });

  const [saving, setSaving] = useState(false);

  const [qrConfig,        setQrConfig]        = useState(() => qrData ?? { enabled: false, provider: "", merchant_id: "" });
  const [tariffs,         setTariffs]          = useState<TariffTier[]>(() => Array.isArray(tariffsData) && tariffsData.length > 0 ? tariffsData : DEFAULT_TARIFFS);
  const [taxes,           setTaxes]            = useState(() => taxesData ?? { name: "VAT", percent: 0 });
  const [billingDefaults, setBillingDefaults]  = useState(() => billingDefaultsData ?? { minimum_charge: 50, rate_per_unit: 6, service_charge: 100, meter_rent: 50 });
  const [penaltyConfig,   setPenaltyConfig]    = useState(() => penaltyData ?? { enabled: true, grace_days: 15, rate: 5 });

  // Sync when remote data arrives
  React.useEffect(() => { if (qrData !== undefined)             setQrConfig(prev => JSON.stringify(prev) === JSON.stringify(qrData) ? prev : (qrData ?? { enabled: false, provider: "", merchant_id: "" })); }, [qrData]);
  React.useEffect(() => { if (tariffsData !== undefined)        setTariffs(prev => JSON.stringify(prev) === JSON.stringify(tariffsData) ? prev : (Array.isArray(tariffsData) && tariffsData.length > 0 ? tariffsData : DEFAULT_TARIFFS)); }, [tariffsData]);
  React.useEffect(() => { if (taxesData !== undefined)          setTaxes(prev => JSON.stringify(prev) === JSON.stringify(taxesData) ? prev : (taxesData ?? { name: "VAT", percent: 0 })); }, [taxesData]);
  React.useEffect(() => { if (billingDefaultsData !== undefined) setBillingDefaults(prev => JSON.stringify(prev) === JSON.stringify(billingDefaultsData) ? prev : (billingDefaultsData ?? { minimum_charge: 50, rate_per_unit: 6, service_charge: 100, meter_rent: 50 })); }, [billingDefaultsData]);
  React.useEffect(() => { if (penaltyData !== undefined)        setPenaltyConfig(prev => JSON.stringify(prev) === JSON.stringify(penaltyData) ? prev : (penaltyData ?? { enabled: true, grace_days: 15, rate: 5 })); }, [penaltyData]);

  // Tariff helpers
  const updateTier = (idx: number, field: keyof TariffTier, val: number) => {
    setTariffs(prev => prev.map((t, i) => i === idx ? { ...t, [field]: val } : t));
  };
  const addTier = () => {
    const last = tariffs[tariffs.length - 1];
    const newMin = last ? last.max + 1 : 0;
    setTariffs(prev => [...prev, { min: newMin, max: newMin + 20, unit_rate: 0, fixed_charge: 0 }]);
  };
  const removeTier = (idx: number) => {
    setTariffs(prev => prev.filter((_, i) => i !== idx));
  };

  async function handleSave() {
    setSaving(true);
    try {
      await updateSettingByKey("payment.qr",       qrConfig);
      await updateSettingByKey("billing.tariffs",   tariffs);
      await updateSettingByKey("billing.taxes",     taxes);
      await updateSettingByKey("billing.defaults",  billingDefaults);
      await updateSettingByKey("billing.penalty",   penaltyConfig);

      invalidateCache("settings.payment");
      invalidateCache("settings.billing");
      invalidateCache("settings.billing.defaults");
      invalidateCache("settings.billing.penalty");
      refetchQr();
      refetchTariffs();
      refetchTaxes();
      refetchBillingDefaults();
      refetchPenalty();

      alert(t("configSaved"));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(t("saveFailed") + msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("billingPaymentConfig")}
        subtitle={t("billingPaymentConfigDesc")}
        actions={
          <Button variant="primary" size="sm" onClick={handleSave} loading={saving}>
            <Save className="h-4 w-4" /> {t("save")}
          </Button>
        }
      />

      {/* ── Row 1: QR Payment + Taxes ── */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t("qrPayment")} description={t("qrPaymentDesc")}>
          <div className="p-5 grid gap-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={!!qrConfig?.enabled}
                onChange={(e) => setQrConfig({ ...qrConfig, enabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700">{t("enableQrPayments")}</span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("provider")}</span>
              <input className="form-input" value={qrConfig?.provider ?? ""} onChange={(e) => setQrConfig({ ...qrConfig, provider: e.target.value })} />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("merchantAccountId")}</span>
              <input className="form-input" value={qrConfig?.merchant_id ?? ""} onChange={(e) => setQrConfig({ ...qrConfig, merchant_id: e.target.value })} />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("qrImage")}</span>
              {qrConfig?.image ? (
                <div className="flex items-start gap-3">
                  <img src={qrConfig.image} alt={t("qrPreview")} className="h-28 w-28 rounded-md object-contain border" />
                  <div className="flex flex-col gap-2">
                    <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setQrConfig({ ...qrConfig, image: reader.result }); reader.readAsDataURL(file); }} />
                    <button type="button" className="inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold bg-white hover:bg-slate-50" onClick={() => setQrConfig({ ...qrConfig, image: undefined })}>{t("removeImage")}</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setQrConfig({ ...qrConfig, image: reader.result }); reader.readAsDataURL(file); }} />
                  <div className="text-xs text-slate-500">{t("qrUploadHint")}</div>
                </div>
              )}
            </label>
          </div>
        </Panel>

        <Panel title={t("taxes")} description={t("taxesDesc")}>
          <div className="p-5 grid gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("taxName")}</span>
              <input className="form-input" value={taxes?.name ?? "VAT"} onChange={(e) => setTaxes({ ...taxes, name: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("taxPercent")}</span>
              <input className="form-input" type="number" value={taxes?.percent ?? 0} onChange={(e) => setTaxes({ ...taxes, percent: Number(e.target.value) })} />
            </label>
          </div>
        </Panel>
      </div>

      {/* ── Row 2: Billing Defaults ── */}
      <Panel title={t("billingDefaults")} description={t("billingDefaultsDesc")}>
        <div className="p-5 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("minimumCharge")}</span>
            <input className="form-input" type="number" value={billingDefaults?.minimum_charge ?? 50} onChange={(e) => setBillingDefaults({ ...billingDefaults, minimum_charge: Number(e.target.value) })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("ratePerUnit")}</span>
            <input className="form-input" type="number" value={billingDefaults?.rate_per_unit ?? 6} onChange={(e) => setBillingDefaults({ ...billingDefaults, rate_per_unit: Number(e.target.value) })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("serviceCharge")}</span>
            <input className="form-input" type="number" value={billingDefaults?.service_charge ?? 100} onChange={(e) => setBillingDefaults({ ...billingDefaults, service_charge: Number(e.target.value) })} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("meterRentOptional")}</span>
            <input className="form-input" type="number" value={billingDefaults?.meter_rent ?? 50} onChange={(e) => setBillingDefaults({ ...billingDefaults, meter_rent: Number(e.target.value) })} />
          </label>
        </div>
      </Panel>

      {/* ── Row 3: Late Penalty ── */}
      <Panel title={t("latePenalty")} description={t("latePenaltyDesc")}>
        <div className="p-5 grid gap-4 sm:grid-cols-3">
          <label className="flex items-center gap-3 sm:col-span-3">
            <input type="checkbox" checked={!!penaltyConfig?.enabled} onChange={(e) => setPenaltyConfig({ ...penaltyConfig, enabled: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
            <span className="text-sm text-slate-700">{t("enableLatePenalty")}</span>
          </label>
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("gracePeriod")}</span>
            <input className="form-input" type="number" min={0} value={penaltyConfig?.grace_days ?? 15} onChange={(e) => setPenaltyConfig({ ...penaltyConfig, grace_days: Number(e.target.value) })} />
            <p className="mt-1 text-[11px] text-slate-400">{t("gracePeriodHint")}</p>
          </label>
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">{t("penaltyRate")}</span>
            <input className="form-input" type="number" min={0} step={0.5} value={penaltyConfig?.rate ?? 5} onChange={(e) => setPenaltyConfig({ ...penaltyConfig, rate: Number(e.target.value) })} />
            <p className="mt-1 text-[11px] text-slate-400">{t("penaltyRateHint")}</p>
          </label>
          <div className="sm:col-span-1 flex items-end pb-3">
            <p className="text-xs text-slate-500">
              {penaltyConfig?.enabled
                ? t("penaltyApplies", { rate: penaltyConfig?.rate ?? 5, days: penaltyConfig?.grace_days ?? 15 })
                : t("penaltyDisabled")}
            </p>
          </div>
        </div>
      </Panel>

      {/* ── Row 4: Tariff Tiers (structured form, no raw JSON) ── */}
      <Panel title={t("tariffRules")} description={t("tariffRulesDesc")}>
        <div className="p-5">
          {/* Header row */}
          <div className="hidden sm:grid sm:grid-cols-[1fr_1fr_1fr_1fr_40px] gap-2 mb-2">
            {["Min Units", "Max Units", "Rate / Unit (Rs.)", "Fixed Charge (Rs.)", ""].map((h) => (
              <span key={h} className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{h}</span>
            ))}
          </div>

          <div className="space-y-2">
            {tariffs.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">No tariff tiers defined. Add one below.</p>
            ) : (
              tariffs.map((tier, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_1fr_1fr_40px] gap-2 items-center rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5"
                >
                  <label className="block">
                    <span className="mb-0.5 block text-[10px] font-semibold text-slate-400 sm:hidden">Min Units</span>
                    <input
                      type="number"
                      min={0}
                      className="form-input text-sm"
                      value={tier.min}
                      onChange={(e) => updateTier(idx, "min", Number(e.target.value))}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-0.5 block text-[10px] font-semibold text-slate-400 sm:hidden">Max Units</span>
                    <input
                      type="number"
                      min={0}
                      className="form-input text-sm"
                      value={tier.max}
                      onChange={(e) => updateTier(idx, "max", Number(e.target.value))}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-0.5 block text-[10px] font-semibold text-slate-400 sm:hidden">Rate / Unit (Rs.)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      className="form-input text-sm"
                      value={tier.unit_rate}
                      onChange={(e) => updateTier(idx, "unit_rate", Number(e.target.value))}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-0.5 block text-[10px] font-semibold text-slate-400 sm:hidden">Fixed Charge (Rs.)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      className="form-input text-sm"
                      value={tier.fixed_charge}
                      onChange={(e) => updateTier(idx, "fixed_charge", Number(e.target.value))}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeTier(idx)}
                    className="flex items-center justify-center h-8 w-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition col-span-2 sm:col-span-1 ml-auto sm:ml-0"
                    title="Remove tier"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Add tier button */}
          <button
            type="button"
            onClick={addTier}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-blue-300 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-100 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Tier
          </button>

          {/* Summary hint */}
          {tariffs.length > 0 && (
            <p className="mt-3 text-[11px] text-slate-400">
              {tariffs.length} tier{tariffs.length !== 1 ? "s" : ""} configured •{" "}
              Units {tariffs[0].min}–{tariffs[tariffs.length - 1].max === 999999 ? "∞" : tariffs[tariffs.length - 1].max}
            </p>
          )}
        </div>
      </Panel>
    </div>
  );
}
