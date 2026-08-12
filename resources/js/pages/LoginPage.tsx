import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'
import { DEMO_CREDENTIALS } from '@/mocks/credentials'

export default function LoginPage() {
  const t = useT()
  const demoAccounts = [
    { label: t('platformRole'), email: DEMO_CREDENTIALS.platform.email, password: DEMO_CREDENTIALS.platform.password },
    { label: t('staffRole'), email: DEMO_CREDENTIALS.admin.email, password: DEMO_CREDENTIALS.admin.password },
    { label: t('readerRole'), email: DEMO_CREDENTIALS.meterReader.email, password: DEMO_CREDENTIALS.meterReader.password },
    { label: t('citizenRole'), email: DEMO_CREDENTIALS.consumer.email, password: DEMO_CREDENTIALS.consumer.password },
  ]

  return (
    <PortalLoginForm
      title={t('singleLoginTitle')}
      subtitle={t('singleLoginSubtitle')}
      demoAccounts={demoAccounts}
    />
  )
}
