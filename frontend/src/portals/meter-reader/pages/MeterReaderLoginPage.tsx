import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'

export default function MeterReaderLoginPage() {
  const t = useT()
  return (
    <PortalLoginForm
      portal="meter_reader"
      title={t('meterReaderSignIn')}
      subtitle={t('meterReaderSignInDesc')}
    />
  )
}
