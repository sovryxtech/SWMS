import { useAppSelector } from '@/hooks'
import { Bell, Maximize2, ChevronDown, Calendar } from 'lucide-react'

export function Header() {
  const user = useAppSelector((state) => state.auth.user)

  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <header style={{
      position: 'fixed', top: 0, left: '240px', right: 0, zIndex: 30,
      height: '56px', background: '#fff',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 20px',
    }}>
      {/* Left: Nepal flag + gov name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Flag_of_Nepal.svg/24px-Flag_of_Nepal.svg.png"
          alt="Nepal Flag"
          style={{ height: '22px', flexShrink: 0 }}
        />
        <span style={{ fontSize: '14px', fontWeight: 700, color: '#111827' }}>Government of Nepal</span>
      </div>

      {/* Right: date, bell, fullscreen, user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* Date pill */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '5px 12px', borderRadius: '6px',
          border: '1px solid #e5e7eb', background: '#f9fafb',
          fontSize: '12px', color: '#374151', fontWeight: 500,
        }}>
          <Calendar size={13} color="#6b7280" />
          {dateStr}
        </div>

        {/* Bell with notification dot */}
        <button style={{
          position: 'relative', width: 36, height: 36, borderRadius: '8px',
          border: '1px solid #e5e7eb', background: '#f9fafb',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#6b7280', transition: 'all 0.15s',
        }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#eff6ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#f9fafb')}>
          <Bell size={16} />
          <span style={{
            position: 'absolute', top: '7px', right: '7px',
            width: '8px', height: '8px', borderRadius: '50%',
            background: '#ef4444', border: '1.5px solid #fff',
          }} />
        </button>

        {/* Fullscreen */}
        <button style={{
          width: 36, height: 36, borderRadius: '8px',
          border: '1px solid #e5e7eb', background: '#f9fafb',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#6b7280', transition: 'all 0.15s',
        }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#eff6ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#f9fafb')}
          onClick={() => document.documentElement.requestFullscreen?.()}>
          <Maximize2 size={15} />
        </button>

        {/* User chip */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '5px 10px 5px 6px', borderRadius: '8px',
          border: '1px solid #e5e7eb', background: '#f9fafb',
          cursor: 'pointer', transition: 'all 0.15s',
        }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#eff6ff')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#f9fafb')}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            background: 'linear-gradient(135deg, #1a56db, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', fontWeight: 800, color: '#fff', flexShrink: 0,
          }}>
            {user?.name?.charAt(0)?.toUpperCase() ?? 'S'}
          </div>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
              {user?.name ?? 'Super Admin'}
            </div>
            <div style={{ fontSize: '10px', color: '#6b7280', textTransform: 'capitalize', lineHeight: 1.2 }}>
              {user?.role?.replace('_', ' ') ?? 'Super Admin'}
            </div>
          </div>
          <ChevronDown size={13} color="#9ca3af" />
        </div>
      </div>
    </header>
  )
}
