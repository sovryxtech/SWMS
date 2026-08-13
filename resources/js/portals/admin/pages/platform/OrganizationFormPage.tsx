import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { useT } from '@/i18n'
import { SectionHeader, Panel } from '@/components/admin'
import { Button } from '@/components/ui'
import type { Organization, PlatformPaymentGateway } from '@/types'
import { createOrganization, fetchOrganization, fetchPaymentGateways, updateOrganization } from '@/modules/organizations/services/platformService'

type OrganizationForm = {
  name: string
  code: string
  email: string
  phone: string
  address: string
  municipality: string
  district: string
  province: string
  status: Organization['status']
  gateway_id: string
  merchant_id: string
  merchant_code: string
  api_key: string
  secret_key: string
  gateway_environment: 'sandbox' | 'production'
  gateway_enabled: boolean
}

const emptyForm: OrganizationForm = {
  name: '',
  code: '',
  email: '',
  phone: '',
  address: '',
  municipality: '',
  district: '',
  province: '',
  status: 'active',
  gateway_id: '',
  merchant_id: '',
  merchant_code: '',
  api_key: '',
  secret_key: '',
  gateway_environment: 'sandbox',
  gateway_enabled: true,
}

export default function OrganizationFormPage() {
  const t = useT()
  const navigate = useNavigate()
  const { id } = useParams()
  const numericId = id ? Number(id) : null
  const isEdit = Number.isFinite(numericId) && numericId !== null

  const [form, setForm] = useState<OrganizationForm>(emptyForm)
  const [gateways, setGateways] = useState<PlatformPaymentGateway[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const gatewayRows = await fetchPaymentGateways()
        setGateways(gatewayRows)

        if (!isEdit || !numericId) {
          setLoading(false)
          return
        }

        const org = await fetchOrganization(numericId)
        if (!org) {
          setLoading(false)
          return
        }

        setForm({
          name: org.name ?? '',
          code: org.code ?? '',
          email: org.email ?? '',
          phone: org.phone ?? '',
          address: org.address ?? '',
          municipality: org.municipality ?? '',
          district: org.district ?? '',
          province: org.province ?? '',
          status: org.status ?? 'active',
          gateway_id: org.payment_gateway_config?.gateway_id ? String(org.payment_gateway_config.gateway_id) : '',
          merchant_id: org.payment_gateway_config?.merchant_id ?? '',
          merchant_code: org.payment_gateway_config?.merchant_code ?? '',
          api_key: org.payment_gateway_config?.api_key ?? '',
          secret_key: org.payment_gateway_config?.secret_key ?? '',
          gateway_environment: org.payment_gateway_config?.environment ?? 'sandbox',
          gateway_enabled: org.payment_gateway_config?.is_enabled ?? true,
        })
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load data')
      } finally {
        setLoading(false)
      }
    })()
  }, [isEdit, numericId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const selectedGateway = gateways.find((g) => g.id === Number(form.gateway_id))
    const payload: Partial<Organization> = {
      name: form.name,
      code: form.code,
      slug: form.code.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      email: form.email || null,
      phone: form.phone || null,
      address: form.address || null,
      municipality: form.municipality || null,
      district: form.district || null,
      province: form.province || null,
      status: form.status,
      payment_gateway_config: form.gateway_id ? {
        gateway_id: Number(form.gateway_id),
        gateway_name: selectedGateway?.name ?? null,
        merchant_id: form.merchant_id || null,
        merchant_code: form.merchant_code || null,
        api_key: form.api_key || null,
        secret_key: form.secret_key || null,
        environment: form.gateway_environment,
        is_enabled: form.gateway_enabled,
      } : null,
    }

    try {
      if (isEdit && numericId) await updateOrganization(numericId, payload)
      else await createOrganization(payload)
      navigate('/platform/organizations')
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t('saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="flex h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-slate-400" /></div>
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title={isEdit ? t('editOrganization') : t('addOrganization')}
        description={t('orgOverviewDesc')}
        actions={<Button type="button" variant="outline" size="sm" onClick={() => navigate('/platform/organizations')}><ArrowLeft className="h-4 w-4" />{t('cancel')}</Button>}
      />

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      <Panel className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationName')} <span className="text-rose-500">*</span></label>
              <input name="name" required value={form.name} onChange={handleChange} placeholder="e.g. Bharatpur Metropolitan City Water Board" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationCode')} <span className="text-rose-500">*</span></label>
              <input name="code" required value={form.code} onChange={handleChange} placeholder="e.g. BMC-WS" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('email')}</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="info@org.gov.np" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('phone')}</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="056-520123" className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationMunicipality')}</label>
              <input name="municipality" value={form.municipality} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationDistrict')}</label>
              <input name="district" value={form.district} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationProvince')}</label>
              <input name="province" value={form.province} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('organizationStatus')}</label>
              <select name="status" value={form.status} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                <option value="active">{t('orgActive')}</option>
                <option value="suspended">{t('orgSuspended')}</option>
                <option value="inactive">{t('orgInactive')}</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">{t('address')}</label>
              <textarea name="address" rows={3} value={form.address} onChange={handleChange} className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="mb-4">
              <h3 className="text-sm font-bold text-slate-900">Office payment gateway configuration</h3>
              <p className="mt-1 text-xs text-slate-500">Configure which platform gateway and merchant credentials this organization will use in the office/admin portal.</p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Payment Gateway</label>
                <select name="gateway_id" value={form.gateway_id} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                  <option value="">No gateway configured</option>
                  {gateways.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.environment})</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Gateway Environment</label>
                <select name="gateway_environment" value={form.gateway_environment} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                  <option value="sandbox">{t('gatewayEnvSandbox')}</option>
                  <option value="production">{t('gatewayEnvProduction')}</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Merchant ID</label>
                <input name="merchant_id" value={form.merchant_id} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Merchant Code</label>
                <input name="merchant_code" value={form.merchant_code} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">API Key</label>
                <input name="api_key" value={form.api_key} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Secret Key</label>
                <input type="password" name="secret_key" value={form.secret_key} onChange={handleChange} className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
                <input type="checkbox" checked={form.gateway_enabled} onChange={(e) => setForm((prev) => ({ ...prev, gateway_enabled: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                Enable this payment gateway for the office organization
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Button type="button" variant="outline" onClick={() => navigate('/platform/organizations')}>{t('cancel')}</Button>
            <Button type="submit" variant="primary" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{t('save')}</Button>
          </div>
        </form>
      </Panel>
    </div>
  )
}
