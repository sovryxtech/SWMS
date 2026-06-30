import { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useT } from '@/i18n'
import type { TranslationKeys } from '@/i18n/translations/en'
import { useAppDispatch } from '@/hooks'
import { logout } from '@/store/authSlice'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import {
  LayoutDashboard, Users, FileText, Receipt, Gauge,
  Bell, Package, MapPin, BarChart3, UserCog,
  LogOut, ExternalLink, HelpCircle, Settings,
  UserCheck, ChevronDown, X,
} from 'lucide-react'

const mainNav: { to: string; icon: React.ElementType; labelKey: TranslationKeys }[] = [
  { to: '/consumers',     icon: Users,    labelKey: 'consumers' },
  { to: '/billing',       icon: FileText, labelKey: 'billing' },
  { to: '/meter-reading', icon: Gauge,    labelKey: 'meterReading' },
  { to: '/payments',      icon: Receipt,  labelKey: 'payments' },
  { to: '/complaints',    icon: Bell,     labelKey: 'complaints' },
  { to: '/inventory',     icon: Package,  labelKey: 'inventory' },
  { to: '/gis-network',   icon: MapPin,   labelKey: 'gisNetwork' },
]

const reportSubItems: { to: string; labelKey: TranslationKeys }[] = [
  { to: '/reports', labelKey: 'dashboard' },
  { to: '/reports/history', labelKey: 'reportHistory' },
]

const settingsSubItems: { to: string; labelKey: TranslationKeys }[] = [
  { to: '/settings', labelKey: 'profile' },
  { to: '/settings/billing', labelKey: 'billingConfiguration' },
  { to: '/settings/organization-website', labelKey: 'organizationWebsite' },
]

const managementNav: { to: string; icon: React.ElementType; labelKey: TranslationKeys }[] = [
  { to: '/employees',       icon: UserCog,   labelKey: 'employees' },
  { to: '/user-management', icon: UserCheck, labelKey: 'users' },
]

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const t = useT()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [reportsOpen, setReportsOpen] = useState(() => pathname.startsWith('/reports'))
  const [settingsOpen, setSettingsOpen] = useState(() => pathname.startsWith('/settings'))

  const handleLogout = async () => {
    await dispatch(logout())
    navigate('/login')
  }

  // Close sidebar on nav click (mobile only — desktop ignores this)
  const handleNavClick = () => {
    if (window.innerWidth < 768) onClose()
  }

  return (
    <aside className={`admin-sidebar${isOpen ? ' admin-sidebar--open' : ''}`}>

      {/* ── Logo ── */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '10px',
            background: 'linear-gradient(135deg, #1a56db, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            boxShadow: '0 2px 8px rgba(26,86,219,0.3)',
          }}>
            <img src={swmsLogoIcon} alt="SWMS" style={{ width: 28, height: 28, objectFit: 'contain' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>{t('appName')}</div>
            <div style={{ fontSize: '10px', color: '#6b7280', lineHeight: 1.3 }}>{t('appFullName')}</div>
            <div style={{ fontSize: '9px', color: '#9ca3af', lineHeight: 1.2 }}>{t('drinkingWaterSanitation')}</div>
          </div>
          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            className="admin-sidebar-close"
            aria-label={t('closeSidebar')}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* ── Dashboard link ── */}
      <div style={{ padding: '10px 10px 0', flexShrink: 0 }}>
        <NavLink to="/dashboard" onClick={handleNavClick}
          className={({ isActive }) => `side-nav-link side-nav-link--dashboard${isActive ? ' side-nav-link--active' : ''}`}>
          {({ isActive }) => (
            <>
              <LayoutDashboard size={16} style={{ flexShrink: 0, color: isActive ? '#fff' : '#1a56db' }} />
              <span>{t('dashboard')}</span>
            </>
          )}
        </NavLink>
      </div>

      {/* ── Scrollable nav ── */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '6px 10px 10px' }}>

        <SectionLabel>{t('menu')}</SectionLabel>
        {mainNav.map((item) => (
          <SideNavLink key={item.to} to={item.to} icon={item.icon} label={t(item.labelKey)} onClick={handleNavClick} />
        ))}

        {/* Reports submenu */}
        <div>
          <button
            type="button"
            onClick={() => setReportsOpen((v) => !v)}
            className={`side-nav-link${reportsOpen ? ' side-nav-link--active' : ''}`}
            style={{ width: '100%', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}
          >
            <BarChart3 size={15} />
            <span style={{ flex: 1 }}>{t('reportsAnalytics')}</span>
            <ChevronDown size={13} style={{
              transform: `rotate(${reportsOpen ? 180 : 0}deg)`,
              transition: 'transform 0.2s',
            }} />
          </button>
          {reportsOpen && (
            <div style={{ paddingLeft: '8px' }}>
              {reportSubItems.map((item) => {
                const active = item.to === '/reports' ? pathname === '/reports' : pathname.startsWith(item.to)
                return (
                  <NavLink key={item.to} to={item.to} onClick={handleNavClick}
                    className={`side-nav-link${active ? ' side-nav-link--active' : ''}`}
                    style={{ paddingLeft: '20px' }}
                  >
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                )
              })}
            </div>
          )}
        </div>

        <SectionLabel>{t('management')}</SectionLabel>
        {managementNav.map((item) => (
          <SideNavLink key={item.to} to={item.to} icon={item.icon} label={t(item.labelKey)} onClick={handleNavClick} />
        ))}

        {/* Account submenu */}
        <div>
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            className={`side-nav-link${settingsOpen ? ' side-nav-link--active' : ''}`}
            style={{
              width: '100%', border: 'none', cursor: 'pointer',
              fontFamily: 'inherit', textAlign: 'left',
            }}
          >
            <Settings size={15} />
            <span style={{ flex: 1 }}>{t('account')}</span>
            <ChevronDown
              size={13}
              style={{
                transform: `rotate(${settingsOpen ? 180 : 0}deg)`,
                transition: 'transform 0.2s',
              }}
            />
          </button>
          {settingsOpen && (
            <div style={{ paddingLeft: '8px' }}>
              {settingsSubItems.map((item) => {
                const active = pathname === item.to || (item.to !== '/settings' && pathname.startsWith(item.to))
                return (
                  <NavLink key={item.to} to={item.to} onClick={handleNavClick}
                    className={`side-nav-link${active ? ' side-nav-link--active' : ''}`}
                    style={{ paddingLeft: '20px' }}
                  >
                    <span>{t(item.labelKey)}</span>
                  </NavLink>
                )
              })}
            </div>
          )}
        </div>

        <SectionLabel>{t('quickLinks')}</SectionLabel>
        <a
          href="/citizen-portal"
          target="_blank"
          rel="noreferrer"
          style={qlStyle}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#eff6ff'; (e.currentTarget as HTMLElement).style.color = '#1a56db' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#374151' }}>
          <Receipt size={15} style={{ color: '#6b7280', flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{t('citizenPortal')}</span>
          <ExternalLink size={12} color="#9ca3af" />
        </a>
        <button
          onClick={() => {}}
          style={{ ...qlStyle, width: '100%', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.color = '#1a56db' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#374151' }}>
          <HelpCircle size={15} style={{ color: '#6b7280', flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{t('helpSupport')}</span>
        </button>

      </nav>

      {/* ── Footer: logout only ── */}
      <div style={{ borderTop: '1px solid #f3f4f6', padding: '10px', flexShrink: 0 }}>
        <button onClick={handleLogout} style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
          padding: '8px', borderRadius: '6px', border: '1px solid #e5e7eb',
          background: '#f9fafb', color: '#6b7280',
          fontSize: '12px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          transition: 'all 0.15s',
        }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = '#fecaca' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = '#e5e7eb' }}>
          <LogOut size={13} /> {t('signOut')}
        </button>
      </div>

    </aside>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: '10px', fontWeight: 700, color: '#9ca3af',
      textTransform: 'uppercase', letterSpacing: '0.08em',
      padding: '10px 12px 5px',
    }}>
      {children}
    </div>
  )
}

function SideNavLink({ to, icon: Icon, label, onClick }: { to: string; icon: React.ElementType; label: string; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) => `side-nav-link${isActive ? ' side-nav-link--active' : ''}`}
    >
      {({ isActive }) => (
        <>
          <Icon size={15} className="side-nav-icon" style={{ flexShrink: 0, color: isActive ? '#fff' : '#6b7280' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
        </>
      )}
    </NavLink>
  )
}

const qlStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '10px',
  padding: '8px 12px', borderRadius: '6px', marginBottom: '1px',
  fontSize: '13px', fontWeight: 500,
  textDecoration: 'none', transition: 'all 0.15s',
  background: 'transparent', color: '#374151',
}
