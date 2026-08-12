import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'

export default function SuperAdminLoginPage() {
  const t = useT()
  return (
    <PortalLoginForm
      portal="platform"
      title={t('superAdminSignIn')}
      subtitle={t('superAdminSignInDesc')}
    />
  )
}
