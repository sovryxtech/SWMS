import { useEffect, useRef, useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks'
import { useNavigate } from 'react-router-dom'
import { logout } from '@/store/authSlice'
import { useT } from '@/i18n'
import { Bell, Maximize2, ChevronDown, Calendar, Settings, LogOut, Menu } from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const t = useT()
  const user = useAppSelector((state) => state.auth.user)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <header className="admin-header">
      {/* Left: hamburger (mobile) + Nepal flag + gov name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={onMenuClick}
          className="admin-header-hamburger"
          aria-label={t('toggleNavigation')}
        >
          <Menu size={20} />
        </button>

        <img
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Flag_of_Nepal.svg/24px-Flag_of_Nepal.svg.png"
          alt="Nepal Flag"
          style={{ height: '22px', flexShrink: 0 }}
        />
        <span className="admin-header-title">Government of Nepal</span>
      </div>

      {/* Right: date, bell, fullscreen, user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* Date pill — hidden on small screens */}
        <div className="admin-header-date">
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

        {/* Fullscreen — hidden on small screens */}
        <button
          className="admin-header-fullscreen"
          style={{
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

        {/* User chip + dropdown */}
        <div ref={ref} style={{ position: 'relative' }}>
          <div
            role="button"
            tabIndex={0}
            onClick={() => setOpen((v) => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '5px 10px 5px 6px', borderRadius: '8px',
              border: '1px solid #e5e7eb', background: '#f9fafb',
              cursor: 'pointer', transition: 'all 0.15s',
            }}>
            {user?.profile_photo ? (
              <img
                src={user.profile_photo}
                alt=""
                style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
              />
            ) : (
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'linear-gradient(135deg, #1a56db, #3b82f6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '12px', fontWeight: 800, color: '#fff', flexShrink: 0,
              }}>
                {user?.name?.charAt(0)?.toUpperCase() ?? 'S'}
              </div>
            )}
            <div className="admin-header-user-info">
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>
                {user?.name ?? 'Super Admin'}
              </div>
              <div style={{ fontSize: '10px', color: '#6b7280', textTransform: 'capitalize', lineHeight: 1.2 }}>
                {user?.role?.replace('_', ' ') ?? 'Super Admin'}
              </div>
            </div>
            <ChevronDown size={13} color="#9ca3af" className="admin-header-chevron" />
          </div>

          {open && (
            <div style={{
              position: 'absolute', top: 'calc(100% + 4px)', right: 0,
              width: 180, background: '#fff', borderRadius: '8px',
              border: '1px solid #e5e7eb', boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
              padding: '4px', overflow: 'hidden', zIndex: 50,
            }}>
              <button onClick={() => { setOpen(false); navigate('/settings') }} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                width: '100%', padding: '8px 10px', borderRadius: '6px',
                border: 'none', background: 'none', cursor: 'pointer',
                fontSize: '13px', color: '#374151', textAlign: 'left',
              }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f3f4f6')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}>
                <Settings size={14} /> Profile Settings
              </button>
              <hr style={{ margin: '2px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />
              <button onClick={() => { dispatch(logout()); navigate('/login') }} style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                width: '100%', padding: '8px 10px', borderRadius: '6px',
                border: 'none', background: 'none', cursor: 'pointer',
                fontSize: '13px', color: '#dc2626', textAlign: 'left',
              }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#fef2f2')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'none')}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
