import { PortalLoginForm } from '@/components/auth'

export default function AdminLoginPage() {
  return (
    <PortalLoginForm
      portal="admin"
      title="Administration login"
      subtitle="Utility staff console — billing, consumers, reports"
    />
  )
}
