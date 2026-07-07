import { useState, useEffect } from 'react'
import {
  Users, CheckCircle2, Clock, CloudOff, Wifi, WifiOff,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatCard } from '@/components/shared'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  countConsumersOffline,
  countPendingReadingsOffline,
  getSyncStatusOffline,
} from '@/lib/offline/idb'

export default function OfflineDashboardCards() {
  const online = useOnlineStatus()
  const [consumerCount, setConsumerCount] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setConsumerCount(await countConsumersOffline())
      setPendingCount(await countPendingReadingsOffline())
      const status = await getSyncStatusOffline()
      setLastSyncTime(status?.last_upload_at ?? status?.last_download_at ?? null)
    }
    load()
    const interval = setInterval(load, 10000)
    return () => clearInterval(interval)
  }, [])

  return (
    <>
      <Link to="/meter-reader/search" className="block">
        <StatCard
          icon={Users}
          label="Offline Consumers"
          value={consumerCount}
          status={consumerCount > 0 ? 'Available offline' : 'No data synced'}
          variant="blue"
        />
      </Link>
      <Link to="/meter-reader/history" className="block">
        <StatCard
          icon={CheckCircle2}
          label="Read Today"
          value={0}
          status="Today's readings"
          variant="emerald"
        />
      </Link>
      <Link to="/meter-reader/sync" className="block">
        <StatCard
          icon={Clock}
          label="Pending Sync"
          value={pendingCount}
          status={pendingCount > 0 ? `${pendingCount} pending upload${pendingCount !== 1 ? 's' : ''}` : 'All synced'}
          variant={pendingCount > 0 ? 'amber' : 'blue'}
        />
      </Link>
      <div className="block">
        <StatCard
          icon={online ? Wifi : WifiOff}
          label="Connection"
          value={online ? 'Online' : 'Offline'}
          status={online
            ? 'Connected to server'
            : lastSyncTime
              ? `Last sync: ${new Date(lastSyncTime).toLocaleTimeString()}`
              : 'No internet connection'
          }
          variant={online ? 'violet' : 'rose'}
        />
      </div>
    </>
  )
}
