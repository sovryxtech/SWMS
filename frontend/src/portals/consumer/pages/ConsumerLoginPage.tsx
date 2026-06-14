import { PortalLoginForm } from '@/components/auth'

export default function ConsumerLoginPage() {
  return (
    <PortalLoginForm
      portal="citizen"
      title="Consumer sign in"
      subtitle="View bills, pay online, and manage your water account"
      registerLink="/consumer/register"
    />
  )
}
