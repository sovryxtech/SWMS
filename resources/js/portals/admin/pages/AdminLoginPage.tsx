import { useT } from '@/i18n'
import { PortalLoginForm } from '@/components/auth'

export default function AdminLoginPage() {
  const t = useT()
  return (
    <PortalLoginForm
      portal="admin"
      title={t('adminSignIn')}
      subtitle={t('adminSignInDesc')}
    />
  )
}
