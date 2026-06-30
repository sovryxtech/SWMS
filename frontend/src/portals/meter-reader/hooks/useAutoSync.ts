import { useEffect, useRef } from 'react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import offlineSyncService from '@/lib/offline/index'
import { countPendingReadingsOffline } from '@/lib/offline/idb'

export function useAutoSync() {
  const online = useOnlineStatus()
  const wasOffline = useRef(false)

  useEffect(() => {
    if (online && wasOffline.current) {
      // Connection restored - trigger auto sync
      const doSync = async () => {
        const pending = await countPendingReadingsOffline()
        if (pending > 0) {
          try {
            await offlineSyncService.syncPendingReadings()
          } catch {
            // Silent fail - retry will happen on next connection
          }
        }
      }
      doSync()
    }
    wasOffline.current = !online
  }, [online])
}
