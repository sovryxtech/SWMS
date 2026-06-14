import { PortalLoginForm } from '@/components/auth'

export default function MeterReaderLoginPage() {
  return (
    <PortalLoginForm
      portal="meter_reader"
      title="Meter reader sign in"
      subtitle="Record and sync field meter readings"
    />
  )
}
