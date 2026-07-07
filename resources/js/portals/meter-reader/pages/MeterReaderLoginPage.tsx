import { WifiOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'
import { useOnlineStatus, useAppSelector } from '@/hooks'

export default function MeterReaderLoginPage() {
  const t = useT()
  const navigate = useNavigate()
  const online = useOnlineStatus()
  const { token } = useAppSelector((s) => s.auth)

  if (!online && token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-blue-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/80 px-8 py-12 text-center shadow-lg backdrop-blur">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <WifiOff size={28} className="text-amber-600" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-900">{t('offlineMode')}</h2>
          <p className="mb-8 text-sm text-slate-500">{t('offlineContinueMsg')}</p>
          <button
            onClick={() => navigate('/meter-reader')}
            className="w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
          >
            {t('continueOffline')}
          </button>
        </div>
      </div>
    )
  }

  if (!online && !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-blue-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white/80 px-8 py-12 text-center shadow-lg backdrop-blur">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <WifiOff size={28} className="text-red-500" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-slate-900">{t('noConnection')}</h2>
          <p className="text-sm text-slate-500">{t('offlineLoginUnavailable')}</p>
        </div>
      </div>
    )
  }

  return (
    <PortalLoginForm
      portal="meter_reader"
      title={t('meterReaderSignIn')}
      subtitle={t('meterReaderSignInDesc')}
    />
  )
}
