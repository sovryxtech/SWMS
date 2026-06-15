import { useEffect, useState, useCallback } from 'react'

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

export function useInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setSupported(true)
    }
    window.addEventListener('beforeinstallprompt', handler as EventListener)
    window.addEventListener('appinstalled', () => {
      setDeferredPrompt(null)
      setSupported(false)
    })
    return () => {
      window.removeEventListener('beforeinstallprompt', handler as EventListener)
    }
  }, [])

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return { outcome: 'unsupported' }
    try {
      await deferredPrompt.prompt()
      const choice = await deferredPrompt.userChoice
      setDeferredPrompt(null)
      return choice
    } catch (err) {
      return { outcome: 'dismissed', platform: 'unknown' }
    }
  }, [deferredPrompt])

  return { supported, promptInstall, deferredPrompt }
}

export default useInstallPrompt
