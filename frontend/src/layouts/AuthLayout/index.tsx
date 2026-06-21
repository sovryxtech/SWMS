import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { getPublicPortalBundle, defaultPortalBundle } from '@/services/portalManagement'
import type { PortalBundle } from '@/services/portalManagement'

function formatStat(value: number): string {
  if (value >= 1_000_000) return `Rs. ${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(0).replace(/\.0$/, '')}+`
  return String(value)
}

export function AuthLayout() {
  const [bundle, setBundle] = useState<PortalBundle | null>(null)

  useEffect(() => {
    getPublicPortalBundle().then(setBundle)
  }, [])

  const h = bundle?.homepage ?? defaultPortalBundle.homepage
  const s = bundle?.stats ?? defaultPortalBundle.stats
  const features = (bundle?.quick_services ?? defaultPortalBundle.quick_services).map((qs) => qs.service_name as string)
  const statsData = [
    { value: formatStat(Number(s.total_consumers ?? 0)), label: 'Consumers' },
    { value: formatStat(Number(s.active_connections ?? 0)), label: 'Connections' },
    { value: `${s.online_payments_pct ?? 0}%`, label: 'Online Payments' },
    { value: `${s.complaints_resolved_pct ?? 0}%`, label: 'Resolved' },
  ]

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    }}>
      {/* ════════════════════════════════
          LEFT PANEL  60%
      ════════════════════════════════ */}
      <aside style={{
        position: 'relative',
        width: '60%',
        height: '100vh',
        flexShrink: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Water background image */}
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
        }}>
          <img
            src="https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=1200&q=80&fit=crop"
            alt="Water facility"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 40%',
            }}
            onError={(e) => {
              const el = e.currentTarget as HTMLImageElement
              el.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&fit=crop'
            }}
          />
          {/* Dark blue gradient overlay */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(15,23,42,0.88) 0%, rgba(30,58,138,0.75) 50%, rgba(37,99,235,0.55) 100%)',
          }} />
        </div>

        {/* Content */}
        <div style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '48px 56px',
          color: '#FFFFFF',
        }}>
          <h1 style={{
            fontSize: 38,
            fontWeight: 800,
            margin: '0 0 6px 0',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
          }}>
            {h.hero_title ?? 'Smart Water Management System'}
          </h1>
          <p style={{
            fontSize: 18,
            color: 'rgba(255,255,255,0.7)',
            margin: '0 0 32px 0',
            fontWeight: 500,
          }}>
            {h.hero_description ?? 'Digital Water Supply Management Platform'}
          </p>

          {/* Feature list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 40 }}>
            {features.map((f) => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <CheckCircle size={22} color="#10B981" strokeWidth={2.5} />
                <span style={{ fontSize: 17, color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}>{f}</span>
              </div>
            ))}
          </div>

          {/* Statistics cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 14,
            maxWidth: 600,
          }}>
            {statsData.map((s) => (
              <div key={s.label} style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(8px)',
                borderRadius: 14,
                padding: '16px 14px',
                textAlign: 'center',
                border: '1px solid rgba(255,255,255,0.15)',
              }}>
                <div style={{ fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 3 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ════════════════════════════════
          RIGHT PANEL  40%
      ════════════════════════════════ */}
      <main style={{
        flex: 1,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#F0F4F8',
        overflow: 'hidden',
        position: 'relative',
        padding: '0 48px',
      }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Outlet />
        </div>

        <div style={{
          paddingTop: 16,
          paddingBottom: 16,
          textAlign: 'center',
          fontSize: 11.5,
          color: '#94A3B8',
        }}>
          <p style={{ margin: 0 }}>© 2026 Sovryxtech Company. All rights reserved.</p>
        </div>
      </main>
    </div>
  )
}
