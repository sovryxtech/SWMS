import { useEffect, useState } from 'react'

export function AgentationLoader() {
  const [AgentComp, setAgentComp] = useState<any>(null)

  useEffect(() => {
    let mounted = true
    // load only in browser
    if (typeof window === 'undefined') return

    import('agentation')
      .then((mod) => {
        if (mounted) setAgentComp(() => mod.Agentation || mod.PageFeedbackToolbarCSS)
      })
      .catch(() => {
        // ignore load errors in dev
      })

    return () => {
      mounted = false
    }
  }, [])

  if (!AgentComp) return null

  const Comp = AgentComp
  return (
    <Comp
      enableDemoMode={true}
      demoDelay={600}
      demoAnnotations={[{ selector: '#add-consumer-btn', comment: 'Add consumer button' }]}
      onSubmit={(output: any, annotations: any) => {
        // eslint-disable-next-line no-console
        console.log('Agentation submit:', output, annotations)
      }}
    />
  )
}

export default AgentationLoader
