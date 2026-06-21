import React, { useState, useMemo } from "react";
import { PageHeader } from "@/components/ui";
import { Panel } from "@/components/admin";
import { Button } from "@/components/ui";
import { useQuery, invalidateCache } from "@/hooks";
import { getSettingByKey, updateSettingByKey } from "@/services/settings";
import { Save } from "lucide-react";

export default function BillingConfigPage() {

  const { data: qrData, refetch: refetchQr } = useQuery({
    key: "settings.payment.qr",
    fetcher: async () => {
      const res = await getSettingByKey("payment.qr");
      return res ? res.value : null;
    },
    ttl: 0,
  });

  const { data: tariffsData, refetch: refetchTariffs } = useQuery({
    key: "settings.billing.tariffs",
    fetcher: async () => {
      const res = await getSettingByKey("billing.tariffs");
      return res ? res.value : [];
    },
    ttl: 0,
  });

  const { data: taxesData, refetch: refetchTaxes } = useQuery({
    key: "settings.billing.taxes",
    fetcher: async () => {
      const res = await getSettingByKey("billing.taxes");
      return res ? res.value : { name: "VAT", percent: 0 };
    },
    ttl: 0,
  });

  const { data: billingDefaultsData, refetch: refetchBillingDefaults } =
    useQuery({
      key: "settings.billing.defaults",
      fetcher: async () => {
        const res = await getSettingByKey("billing.defaults");
        return res
          ? res.value
          : {
              minimum_charge: 50,
              rate_per_unit: 6,
              service_charge: 100,
              meter_rent: 50,
            };
      },
      ttl: 0,
    });

  const { data: penaltyData, refetch: refetchPenalty } = useQuery({
    key: "settings.billing.penalty",
    fetcher: async () => {
      const res = await getSettingByKey("billing.penalty");
      return res
        ? res.value
        : { enabled: true, grace_days: 15, rate: 5 };
    },
    ttl: 0,
  });

  const [saving, setSaving] = useState(false);

  // Local editable state
  const [qrConfig, setQrConfig] = useState(
    () => qrData ?? { enabled: false, provider: "", merchant_id: "" },
  );
  const [tariffsJson, setTariffsJson] = useState(() =>
    JSON.stringify(tariffsData ?? [], null, 2),
  );
  const [taxes, setTaxes] = useState(
    () => taxesData ?? { name: "VAT", percent: 0 },
  );
  const [billingDefaults, setBillingDefaults] = useState(
    () =>
      billingDefaultsData ?? {
        minimum_charge: 50,
        rate_per_unit: 6,
        service_charge: 100,
        meter_rent: 50,
      },
  );

  const [penaltyConfig, setPenaltyConfig] = useState(
    () => penaltyData ?? { enabled: true, grace_days: 15, rate: 5 },
  );

  // Keep local state in sync when remote data arrives
  React.useEffect(() => {
    if (qrData !== undefined) {
      const newVal = qrData ?? {
        enabled: false,
        provider: "",
        merchant_id: "",
      };
      const t = setTimeout(() => {
        setQrConfig((prev) => {
          try {
            if (JSON.stringify(prev) === JSON.stringify(newVal)) return prev;
          } catch {
            // ignore
          }
          return newVal;
        });
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [qrData]);

  React.useEffect(() => {
    if (tariffsData !== undefined) {
      const newVal = JSON.stringify(tariffsData ?? [], null, 2);
      const t = setTimeout(
        () => setTariffsJson((prev) => (prev === newVal ? prev : newVal)),
        0,
      );
      return () => clearTimeout(t);
    }
    return undefined;
  }, [tariffsData]);

  React.useEffect(() => {
    if (taxesData !== undefined) {
      const newVal = taxesData ?? { name: "VAT", percent: 0 };
      const t = setTimeout(() => {
        setTaxes((prev) => {
          try {
            if (JSON.stringify(prev) === JSON.stringify(newVal)) return prev;
          } catch {
            // ignore
          }
          return newVal;
        });
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [taxesData]);

  React.useEffect(() => {
    if (billingDefaultsData !== undefined) {
      const newVal = billingDefaultsData ?? {
        minimum_charge: 50,
        rate_per_unit: 6,
        service_charge: 100,
        meter_rent: 50,
      };
      const t = setTimeout(() => {
        setBillingDefaults((prev) => {
          try {
            if (JSON.stringify(prev) === JSON.stringify(newVal)) return prev;
          } catch {
            // ignore
          }
          return newVal;
        });
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [billingDefaultsData]);

  React.useEffect(() => {
    if (penaltyData !== undefined) {
      const newVal = penaltyData ?? { enabled: true, grace_days: 15, rate: 5 };
      const t = setTimeout(() => {
        setPenaltyConfig((prev) => {
          try {
            if (JSON.stringify(prev) === JSON.stringify(newVal)) return prev;
          } catch {
            // ignore
          }
          return newVal;
        });
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [penaltyData]);

  const parsedTariffs = useMemo(() => {
    try {
      return JSON.parse(tariffsJson);
    } catch {
      return null;
    }
  }, [tariffsJson]);

  async function handleSave() {
    if (parsedTariffs === null) {
      alert("Tariff rules JSON is invalid. Please fix before saving.");
      return;
    }

    setSaving(true);
    try {
      await updateSettingByKey("payment.qr", qrConfig);
      await updateSettingByKey("billing.tariffs", parsedTariffs);
      await updateSettingByKey("billing.taxes", taxes);
      await updateSettingByKey("billing.defaults", billingDefaults);
      await updateSettingByKey("billing.penalty", penaltyConfig);

      // invalidate caches and refetch
      invalidateCache("settings.payment");
      invalidateCache("settings.billing");
      invalidateCache("settings.billing.defaults");
      invalidateCache("settings.billing.penalty");
      refetchQr();
      refetchTariffs();
      refetchTaxes();
      refetchBillingDefaults();
      refetchPenalty();

      alert("Configuration saved");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      alert("Save failed: " + msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Payment Configuration"
        subtitle="Configure QR payment, tariff rules, taxes, and billing options"
        actions={
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            loading={saving}
          >
            <Save className="h-4 w-4" /> Save
          </Button>
        }
      />


      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="QR Payment" description="Settings for QR-based payments">
          <div className="p-5 grid gap-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={!!qrConfig?.enabled}
                onChange={(e) =>
                  setQrConfig({ ...qrConfig, enabled: e.target.checked })
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700">Enable QR payments</span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Provider
              </span>
              <input
                className="form-input"
                value={qrConfig?.provider ?? ""}
                onChange={(e) =>
                  setQrConfig({ ...qrConfig, provider: e.target.value })
                }
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Merchant / Account ID
              </span>
              <input
                className="form-input"
                value={qrConfig?.merchant_id ?? ""}
                onChange={(e) =>
                  setQrConfig({ ...qrConfig, merchant_id: e.target.value })
                }
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                QR Image
              </span>

              {qrConfig?.image ? (
                <div className="flex items-start gap-3">
                  <img
                    src={qrConfig.image}
                    alt="QR preview"
                    className="h-28 w-28 rounded-md object-contain border"
                  />
                  <div className="flex flex-col gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () =>
                          setQrConfig({ ...qrConfig, image: reader.result });
                        reader.readAsDataURL(file);
                      }}
                    />
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold bg-white hover:bg-slate-50"
                      onClick={() =>
                        setQrConfig({ ...qrConfig, image: undefined })
                      }
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        setQrConfig({ ...qrConfig, image: reader.result });
                      reader.readAsDataURL(file);
                    }}
                  />
                  <div className="text-xs text-slate-500">
                    Upload a QR image (PNG/JPEG) or leave blank to use generated
                    pattern
                  </div>
                </div>
              )}
            </label>
          </div>
        </Panel>

        <Panel
          title="Taxes"
          description="Configure tax defaults applied to bills"
        >
          <div className="p-5 grid gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Tax name
              </span>
              <input
                className="form-input"
                value={taxes?.name ?? "VAT"}
                onChange={(e) => setTaxes({ ...taxes, name: e.target.value })}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-500">
                Tax percent
              </span>
              <input
                className="form-input"
                type="number"
                value={taxes?.percent ?? 0}
                onChange={(e) =>
                  setTaxes({ ...taxes, percent: Number(e.target.value) })
                }
              />
            </label>
          </div>
        </Panel>
      </div>

      <Panel
        title="Billing Defaults"
        description="Defaults used by meter readers when generating bills (min charge, per-unit rate, service charge)"
      >
        <div className="p-5 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Minimum Charge (Rs.)
            </span>
            <input
              className="form-input"
              type="number"
              value={billingDefaults?.minimum_charge ?? 50}
              onChange={(e) =>
                setBillingDefaults({
                  ...billingDefaults,
                  minimum_charge: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Rate per unit (Rs.)
            </span>
            <input
              className="form-input"
              type="number"
              value={billingDefaults?.rate_per_unit ?? 6}
              onChange={(e) =>
                setBillingDefaults({
                  ...billingDefaults,
                  rate_per_unit: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Service Charge (Rs.)
            </span>
            <input
              className="form-input"
              type="number"
              value={billingDefaults?.service_charge ?? 100}
              onChange={(e) =>
                setBillingDefaults({
                  ...billingDefaults,
                  service_charge: Number(e.target.value),
                })
              }
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Meter Rent (optional)
            </span>
            <input
              className="form-input"
              type="number"
              value={billingDefaults?.meter_rent ?? 50}
              onChange={(e) =>
                setBillingDefaults({
                  ...billingDefaults,
                  meter_rent: Number(e.target.value),
                })
              }
            />
          </label>
        </div>
      </Panel>

      <Panel
        title="Late Penalty"
        description="Automatically add a penalty to new bills when previous bills are overdue"
      >
        <div className="p-5 grid gap-4 sm:grid-cols-3">
          <label className="flex items-center gap-3 sm:col-span-3">
            <input
              type="checkbox"
              checked={!!penaltyConfig?.enabled}
              onChange={(e) =>
                setPenaltyConfig({ ...penaltyConfig, enabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">Enable late payment penalty</span>
          </label>

          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Grace Period (days)
            </span>
            <input
              className="form-input"
              type="number"
              min={0}
              value={penaltyConfig?.grace_days ?? 15}
              onChange={(e) =>
                setPenaltyConfig({
                  ...penaltyConfig,
                  grace_days: Number(e.target.value),
                })
              }
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Days after due date before penalty applies
            </p>
          </label>

          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-xs font-semibold text-slate-500">
              Penalty Rate (%)
            </span>
            <input
              className="form-input"
              type="number"
              min={0}
              step={0.5}
              value={penaltyConfig?.rate ?? 5}
              onChange={(e) =>
                setPenaltyConfig({
                  ...penaltyConfig,
                  rate: Number(e.target.value),
                })
              }
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Percentage of overdue amount charged per month
            </p>
          </label>

          <div className="sm:col-span-1 flex items-end pb-3">
            <p className="text-xs text-slate-500">
              {penaltyConfig?.enabled
                ? `Penalty of ${penaltyConfig?.rate ?? 5}% applies ${(penaltyConfig?.grace_days ?? 15) > 0 ? `after ${penaltyConfig?.grace_days} days past due` : "immediately after due date"}`
                : "Penalty is disabled"}
            </p>
          </div>
        </div>
      </Panel>

      <Panel
        title="Tariff Rules"
        description="Define billing tariff tiers as a JSON array (min, max, unit_rate, fixed_charge)"
      >
        <div className="p-5">
          <textarea
            className="w-full rounded border border-slate-200 bg-white p-3 text-sm"
            rows={12}
            value={tariffsJson}
            onChange={(e) => setTariffsJson(e.target.value)}
          />

          <div className="mt-3 flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setTariffsJson(
                  '[\n  { "min": 0, "max": 10, "unit_rate": 20, "fixed_charge": 25 },\n  { "min": 11, "max": 30, "unit_rate": 30, "fixed_charge": 30 }\n]',
                )
              }
            >
              Load example
            </Button>
            <div className="text-sm text-slate-500">
              JSON must be an array of tariff rules. Save to apply.
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
