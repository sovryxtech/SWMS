import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'

export default function ConsumerLoginPage() {
  const t = useT()
  return (
    <PortalLoginForm
      portal="citizen"
      title={t('consumerSignIn')}
      subtitle={t('consumerSignInDesc')}
      registerLink="/consumer/register"
    />
  )
}
