import { useEffect, useState } from 'react'
import { Wifi, WifiOff } from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { getUnsyncedCount } from '@/mocks/meterReaderStore'

export function OnlineBanner() {
  const online = useOnlineStatus()
  const [pending, setPending] = useState(getUnsyncedCount)

  useEffect(() => {
    const tick = () => setPending(getUnsyncedCount())
    tick()
    const id = setInterval(tick, 1500)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
        online
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-amber-300 bg-amber-50 text-amber-900'
      }`}
    >
      <div className="flex items-center gap-2 font-semibold">
        {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
        {online ? 'Online — data will sync to server' : 'Offline — readings saved locally'}
      </div>
      {pending > 0 && (
        <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white">
          {pending} pending
        </span>
      )}
    </div>
  )
}
