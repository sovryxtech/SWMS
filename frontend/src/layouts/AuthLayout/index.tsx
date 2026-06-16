import { Outlet, useNavigate } from 'react-router-dom'
import { Droplets, Users, Gauge, Receipt, CreditCard, BarChart2, ArrowLeft } from 'lucide-react'

/*
  TARGET DESIGN (from reference image):
  ─────────────────────────────────────
  LEFT (40%):
  • Pure white/light-blue gradient bg  (#EBF3FB → #F0F7FF)
  • SWMS brand: large Droplets icon (blue, 52px) + "SWMS" (bold, 32px, #0F172A) + "Water Management System" (14px gray)
    — no card/border box, just inline flex
  • Description paragraph: 14px, #334155
  • Feature rows: small blue icon circle (36px) + bold title (13px) + gray description (12px)
    separated by thin #E2E8F0 divider lines — NO card boxes, NO border-radius
  • Bottom ~30% filled with illustrated water scene image (water tower/infrastructure illustration)

  RIGHT (60%):
  • Background #F8FAFC (very light off-white)
  • Language pill top-right: globe icon + "English" + chevron, white bg, border, pill shape, ~130×38px
  • Login card centered: white, border-radius 16px, padding 40px, shadow subtle
  • Emblem 100×100px centered
  • "Municipality" bold blue 18px, "Water Supply Management" 12px gray
  • "Welcome Back!" 32px bold black
  • "Sign in to continue to your account" 14px gray
  • Labels: 13px semibold #374151
  • Inputs: white bg, 1px #D1D5DB border, 12px radius, 54px height, left icon
  • Remember Me row + Forgot Password link
  • Sign In: solid blue button 56px height, white text, "Sign In" + arrow-right
  • Divider "or"
  • Contact Administrator: white bg, #D1D5DB border, 54px, icon + text
  • Footer: "© 2026 ... All rights reserved." + "Powered by Municipality IT Department" (blue link)
*/

const features = [
  { icon: Users,      title: 'Consumer Management', description: 'Manage consumers and connections' },
  { icon: Gauge,      title: 'Meter Reading',        description: 'Record and manage meter readings' },
  { icon: Receipt,    title: 'Billing & Collection', description: 'Generate bills and collect payments' },
  { icon: CreditCard, title: 'Payment Tracking',     description: 'Track payments and outstanding amounts' },
  { icon: BarChart2,  title: 'Reports & Analytics',  description: 'View reports and system analytics' },
]

function FeatureRow({
  title,
  description,
  icon: Icon,
  isLast,
}: {
  title: string
  description: string
  icon: typeof Users
  isLast: boolean
}) {
  return (
    <>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '13px 0',
      }}>
        {/* Icon circle — 38px, light blue bg */}
        <div style={{
          flexShrink: 0,
          width: 38,
          height: 38,
          borderRadius: '50%',
          background: '#DBEAFE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#2563EB',
        }}>
          <Icon size={18} strokeWidth={1.8} />
        </div>
        <div>
          <p style={{ fontSize: 13.5, fontWeight: 700, color: '#0F172A', margin: 0, lineHeight: 1.25 }}>
            {title}
          </p>
          <p style={{ fontSize: 12, color: '#64748B', margin: '2px 0 0', lineHeight: 1.4 }}>
            {description}
          </p>
        </div>
      </div>
      {!isLast && (
        <div style={{ height: 1, background: '#E2E8F0', margin: '0' }} />
      )}
    </>
  )
}

export function AuthLayout() {
  const navigate = useNavigate()

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    }}>

      {/* ════════════════════════════════
          LEFT PANEL  40%
      ════════════════════════════════ */}
      <aside style={{
        position: 'relative',
        width: '40%',
        height: '100vh',
        flexShrink: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        /* gradient background matching target — light blue top, white bottom */
        background: 'linear-gradient(175deg, #EBF3FB 0%, #EDF4FC 40%, #F0F7FF 70%, #E8F3FF 100%)',
      }}>

        {/* ── Content layer (above illustration) ── */}
        <div style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          /* leave bottom 32% for illustration */
          maxHeight: '68%',
          padding: '36px 36px 0 36px',
          flexShrink: 0,
        }}>

          {/* ── SWMS Brand (no box, inline) ── */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
            {/* Drop icon in a rounded square */}
            <div style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(37,99,235,0.25)',
            }}>
              <Droplets size={28} color="#FFFFFF" strokeWidth={1.8} />
            </div>
            <div>
              <p style={{ fontSize: 30, fontWeight: 800, color: '#0F172A', margin: 0, lineHeight: 1 }}>SWMS</p>
              <p style={{ fontSize: 13, color: '#64748B', margin: '3px 0 0' }}>Water Management System</p>
            </div>
          </div>

          {/* ── Description ── */}
          <p style={{
            fontSize: 14,
            color: '#475569',
            lineHeight: 1.6,
            margin: '0 0 24px 0',
            maxWidth: 340,
          }}>
            A comprehensive platform for efficient water supply management, consumer services, billing, and operations.
          </p>

          {/* ── Feature list (no card boxes — divider-separated rows) ── */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {features.map((f, i) => (
              <FeatureRow
                key={f.title}
                icon={f.icon}
                title={f.title}
                description={f.description}
                isLast={i === features.length - 1}
              />
            ))}
          </div>
        </div>

        {/* ── Illustration image — fills bottom portion ── */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '35%',
          zIndex: 1,
          overflow: 'hidden',
        }}>
          <img
            src="https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=800&q=75&fit=crop"
            alt="Water infrastructure illustration"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 60%',
              /* fade top edge into the panel bg */
              maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 20%, black 60%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 20%, black 60%)',
              opacity: 0.85,
            }}
            onError={(e) => {
              // fallback to a different image if this fails
              const el = e.currentTarget as HTMLImageElement
              el.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=75&fit=crop'
            }}
          />
        </div>
      </aside>

      {/* ════════════════════════════════
          RIGHT PANEL  60%
      ════════════════════════════════ */}
      <main style={{
        flex: 1,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#F8FAFC',
        overflow: 'hidden',
        position: 'relative',
        padding: '0 40px',
      }}>

        {/* ── Form — centered, no wrapper div, no scroll ── */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Outlet />
        </div>

        {/* ── Footer ── */}
        <div style={{
          paddingTop: 20,
          paddingBottom: 20,
          borderTop: '1px solid #E2E8F0',
          textAlign: 'center',
          fontSize: 13,
          color: '#64748B',
        }}>
          <p style={{ margin: 0 }}>
            © 2026 Sovryxtech Company. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  )
}
