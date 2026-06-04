import { useState } from 'react'
import { useAppSelector } from '@/hooks'
import { MOCK_CONSUMER, updateMockProfile } from '@/mocks/mockData'
import { Button } from '@/components/ui/button'

export default function ConsumerProfilePage() {
  const user = useAppSelector((s) => s.auth.user)
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    name: MOCK_CONSUMER.name,
    phone: MOCK_CONSUMER.phone ?? '',
    email: MOCK_CONSUMER.email ?? '',
    address: MOCK_CONSUMER.address ?? '',
    ward_number: MOCK_CONSUMER.ward_number ?? '',
    municipality: MOCK_CONSUMER.municipality ?? '',
    district: MOCK_CONSUMER.district ?? '',
  })

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    updateMockProfile(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-900">My profile</h1>

      {saved && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Profile updated (saved locally for demo).
        </div>
      )}

      <div className="card">
        <div className="card-body space-y-4">
          <p className="text-sm text-slate-500">
            Account: <strong>{user?.email}</strong> · Consumer ID:{' '}
            <strong className="font-mono">{MOCK_CONSUMER.consumer_code}</strong>
          </p>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ['name', 'Full name'],
                ['phone', 'Phone'],
                ['email', 'Email'],
                ['address', 'Address'],
                ['ward_number', 'Ward'],
                ['municipality', 'Municipality'],
                ['district', 'District'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                <label className="filter-label">{label}</label>
                <input
                  className="form-input mt-1"
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <Button type="submit" variant="primary">
                Save changes
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-body text-sm text-slate-600">
          <p>
            <strong>Connection:</strong> {MOCK_CONSUMER.connection_type} ·{' '}
            <span className="capitalize">{MOCK_CONSUMER.connection_status}</span>
          </p>
          <p className="mt-1">
            <strong>Connected since:</strong> {MOCK_CONSUMER.connection_date}
          </p>
        </div>
      </div>
    </div>
  )
}
