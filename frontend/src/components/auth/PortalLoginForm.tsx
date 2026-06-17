import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, User, Lock, Eye, EyeOff, UserCog } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { login, clearError, getRedirectPath } from '@/store/authSlice'
import { DEMO_CREDENTIALS } from '@/mocks/credentials'
import type { PortalType } from '@/mocks/mockAuth'
import swmsLogoFull from '@/assets/swms-logo-full.png'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'

/*
  TARGET login card (from reference image):
  ─────────────────────────────────────────
  Card: white, border-radius 16px, padding 40px, border 1px #E5E7EB, shadow subtle
  Width: ~480–520px (fits 60% panel nicely)

  Header (centered):
  • Emblem image: 100px × 100px centered
  • "Municipality" — 18px, bold, #2563EB
  • "Water Supply Management" — 12px, #9CA3AF
  • "Welcome Back!" — 32px, 800 weight, #111827
  • "Sign in to continue to your account" — 14px, #9CA3AF

  Form fields:
  • Label: 13px, 600 weight, #374151, mb 6px
  • Input: h=54px, border 1px #D1D5DB, border-radius 10px, bg white, 
           left-icon (gray), placeholder #9CA3AF, fontSize 14px
  • Focus: border #2563EB

  Remember Me row:
  • Checkbox (blue accent) + "Remember Me" 14px #374151
  • "Forgot Password?" 14px bold #2563EB right-aligned

  Sign In button:
  • h=54px, w=100%, bg #2563EB, text white, 15px bold, border-radius 10px
  • "Sign In" + ArrowRight icon right-side
  • Hover: #1D4ED8

  Divider: thin line + "or" center

  Contact Administrator:
  • h=54px, w=100%, bg white, border 1px #D1D5DB, border-radius 10px
  • UserCog icon (gray) + "Contact Administrator" 14px #374151

  Footer below card:
  • "© 2026 Water Management System. All rights reserved." — 12px #9CA3AF
  • "Powered by Municipality IT Department" — 12px, "Municipality IT Department" in #2563EB
*/

interface PortalLoginFormProps {
  portal: PortalType
  title?: string
  subtitle?: string
  registerLink?: string
  defaultEmail?: string
  defaultPassword?: string
}

/**
 * Colorful municipality coat-of-arms style emblem SVG
 * Closely matches the reference: circular seal with mountains, sun, stars, wheat, ribbon
 */
function MunicipalityEmblem({ size = 100 }: { size?: number }) {
  const cx = size / 2
  const cy = size / 2
  const r  = size / 2 - 2

  // precompute sun rays
  const rayAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]
  const sr = size * 0.14  // sun radius from center-top
  const sunCy = cy - size * 0.18

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      aria-label="Municipality emblem"
      style={{ display: 'block' }}
    >
      {/* ── outer circle (gold border) ── */}
      <circle cx={cx} cy={cy} r={r} fill="#EAF4FF" stroke="#C8A84B" strokeWidth="2.5" />
      {/* inner thin ring */}
      <circle cx={cx} cy={cy} r={r - 5} stroke="#C8A84B" strokeWidth="0.8" fill="none" />

      {/* ── sky background ── */}
      <clipPath id="seal-clip">
        <circle cx={cx} cy={cy} r={r - 2} />
      </clipPath>
      <rect x={2} y={2} width={size - 4} height={size - 4} fill="#D6EAFF" clipPath="url(#seal-clip)" />

      {/* ── sun rays ── */}
      {rayAngles.map((deg) => {
        const rad = (deg - 90) * Math.PI / 180
        const x1  = cx + (sr - 3) * Math.cos(rad)
        const y1  = sunCy + (sr - 3) * Math.sin(rad)
        const x2  = cx + (sr + 5) * Math.cos(rad)
        const y2  = sunCy + (sr + 5) * Math.sin(rad)
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F59E0B" strokeWidth="1.5" />
      })}
      {/* sun circle */}
      <circle cx={cx} cy={sunCy} r={sr - 4} fill="#F59E0B" />

      {/* ── mountains ── */}
      {/* far mountain (lighter) */}
      <path
        d={`M${size*0.08} ${cy+size*0.18} L${cx-size*0.1} ${cy-size*0.05} L${cx+size*0.08} ${cy+size*0.18} Z`}
        fill="#90C4E8"
        clipPath="url(#seal-clip)"
      />
      {/* main peak left */}
      <path
        d={`M${size*0.05} ${cy+size*0.22} L${cx-size*0.02} ${cy-size*0.1} L${cx+size*0.15} ${cy+size*0.22} Z`}
        fill="#3B82F6"
        clipPath="url(#seal-clip)"
      />
      {/* snow cap */}
      <path
        d={`M${cx-size*0.02} ${cy-size*0.1} L${cx-size*0.07} ${cy-size*0.02} L${cx+size*0.05} ${cy-size*0.02} Z`}
        fill="white" opacity="0.7"
        clipPath="url(#seal-clip)"
      />
      {/* main peak right */}
      <path
        d={`M${cx} ${cy-size*0.08} L${cx+size*0.28} ${cy+size*0.22} L${cx-size*0.08} ${cy+size*0.22} Z`}
        fill="#1D4ED8"
        clipPath="url(#seal-clip)"
      />
      {/* snow cap right */}
      <path
        d={`M${cx} ${cy-size*0.08} L${cx-size*0.04} ${cy} L${cx+size*0.04} ${cy} Z`}
        fill="white" opacity="0.8"
        clipPath="url(#seal-clip)"
      />

      {/* ── water/river ── */}
      <path
        d={`M${size*0.08} ${cy+size*0.25} Q${cx} ${cy+size*0.2} ${size*0.92} ${cy+size*0.25}`}
        stroke="#2563EB" strokeWidth="2" fill="#93C5FD" opacity="0.7"
        clipPath="url(#seal-clip)"
      />
      <rect
        x={size*0.08} y={cy+size*0.25}
        width={size*0.84} height={size*0.12}
        fill="#BFDBFE" opacity="0.5"
        clipPath="url(#seal-clip)"
      />

      {/* ── red star at top ── */}
      <text
        x={cx} y={cy - r + 12}
        fontSize={size * 0.1}
        fill="#EF4444"
        textAnchor="middle"
        dominantBaseline="middle"
        fontWeight="bold"
      >★</text>

      {/* ── red ribbon banner at bottom ── */}
      <rect
        x={size * 0.1} y={size * 0.82}
        width={size * 0.8} height={size * 0.1}
        rx={3} fill="#DC2626"
        clipPath="url(#seal-clip)"
      />
      <text
        x={cx} y={size * 0.88}
        fontSize={size * 0.065}
        fill="white"
        textAnchor="middle"
        dominantBaseline="middle"
        fontWeight="700"
        letterSpacing="0.5"
      >MUNICIPALITY</text>

      {/* ── wheat stalks left ── */}
      <line x1={size*0.1} y1={size*0.75} x2={size*0.05} y2={size*0.4} stroke="#D97706" strokeWidth="1.2" />
      <ellipse cx={size*0.05} cy={size*0.38} rx={size*0.025} ry={size*0.05} fill="#D97706" transform={`rotate(-15,${size*0.05},${size*0.38})`} />
      <line x1={size*0.13} y1={size*0.75} x2={size*0.08} y2={size*0.42} stroke="#D97706" strokeWidth="1.2" />
      <ellipse cx={size*0.08} cy={size*0.4} rx={size*0.022} ry={size*0.045} fill="#D97706" transform={`rotate(-10,${size*0.08},${size*0.4})`} />

      {/* ── wheat stalks right ── */}
      <line x1={size*0.9} y1={size*0.75} x2={size*0.95} y2={size*0.4} stroke="#D97706" strokeWidth="1.2" />
      <ellipse cx={size*0.95} cy={size*0.38} rx={size*0.025} ry={size*0.05} fill="#D97706" transform={`rotate(15,${size*0.95},${size*0.38})`} />
      <line x1={size*0.87} y1={size*0.75} x2={size*0.92} y2={size*0.42} stroke="#D97706" strokeWidth="1.2" />
      <ellipse cx={size*0.92} cy={size*0.4} rx={size*0.022} ry={size*0.045} fill="#D97706" transform={`rotate(10,${size*0.92},${size*0.4})`} />

      {/* ── outer gold ring on top ── */}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#C8A84B" strokeWidth="2.5" />
    </svg>
  )
}

export function PortalLoginForm({
  portal,
  registerLink,
  defaultEmail = '',
  defaultPassword = '',
}: PortalLoginFormProps) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error } = useAppSelector((s) => s.auth)

  const cred =
    portal === 'admin'          ? DEMO_CREDENTIALS.admin
    : portal === 'meter_reader' ? DEMO_CREDENTIALS.meterReader
    : DEMO_CREDENTIALS.consumer

  const [email,    setEmail]    = useState(defaultEmail    || cred.email)
  const [password, setPassword] = useState(defaultPassword || cred.password)
  const [remember, setRemember] = useState(true)
  const [showPw,   setShowPw]   = useState(false)
  const [signingIn, setSigningIn] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSigningIn(true)
    dispatch(clearError())
    const result = await dispatch(login({ email, password, portal }))
    setSigningIn(false)
    if (login.fulfilled.match(result)) {
      navigate(getRedirectPath(result.payload.user.role), { replace: true })
    }
  }

  /* ── shared styles ── */
  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 6,
  }
  const inputStyle: React.CSSProperties = {
    width: '100%',
    height: 46,
    border: '1px solid #D1D5DB',
    borderRadius: 10,
    paddingLeft: 44,
    paddingRight: 16,
    fontSize: 14,
    color: '#111827',
    background: '#FFFFFF',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  }
  const iconWrap: React.CSSProperties = {
    position: 'absolute',
    left: 14,
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#9CA3AF',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
  }

  return (
    <div style={{ width: '100%', maxWidth: 500 }}>

      {/* ══════════════════════════════
          LOGIN CARD
      ══════════════════════════════ */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: 16,
        border: '1px solid #E5E7EB',
        boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
        padding: '28px 40px 24px',
      }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 20 }}>
          <MunicipalityEmblem size={88} />

          <p style={{
            fontSize: 17,
            fontWeight: 700,
            color: '#2563EB',
            margin: '8px 0 0',
            lineHeight: 1,
          }}>
            Municipality
          </p>
          <p style={{
            fontSize: 12,
            color: '#9CA3AF',
            margin: '3px 0 0',
          }}>
            Water Supply Management
          </p>
          <h1 style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#111827',
            margin: '12px 0 0',
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}>
            Welcome Back!
          </h1>
          <p style={{
            fontSize: 13.5,
            color: '#9CA3AF',
            margin: '4px 0 0',
          }}>
            Sign in to continue to your account
          </p>
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: 8,
            padding: '10px 14px',
            fontSize: 13,
            color: '#B91C1C',
            marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit}>

          {/* Username */}
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>Username</label>
            <div style={{ position: 'relative' }}>
              <span style={iconWrap}><User size={16} /></span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your username"
                style={inputStyle}
                onFocus={(e)  => { e.target.style.borderColor = '#2563EB'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)' }}
                onBlur={(e)   => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = 'none' }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>Password</label>
            <div style={{ position: 'relative' }}>
              <span style={iconWrap}><Lock size={16} /></span>
              <input
                type={showPw ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{ ...inputStyle, paddingRight: 44 }}
                onFocus={(e)  => { e.target.style.borderColor = '#2563EB'; e.target.style.boxShadow = '0 0 0 3px rgba(37,99,235,0.1)' }}
                onBlur={(e)   => { e.target.style.borderColor = '#D1D5DB'; e.target.style.boxShadow = 'none' }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#9CA3AF', display: 'flex', alignItems: 'center', padding: 4,
                  lineHeight: 1,
                }}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Remember Me + Forgot Password */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
          }}>
            <label style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              fontSize: 14, color: '#374151', cursor: 'pointer', userSelect: 'none',
              fontWeight: 500,
            }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: '#2563EB', cursor: 'pointer', margin: 0 }}
              />
              Remember Me
            </label>
            <Link
              to="#"
              style={{ fontSize: 14, fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}
            >
              Forgot Password?
            </Link>
          </div>

          {/* Sign In button */}
          <button
            type="submit"
            disabled={loading || signingIn}
            style={{
              width: '100%',
              height: 48,
              borderRadius: 10,
              border: 'none',
              background: loading || signingIn ? '#93C5FD' : '#2563EB',
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 700,
              cursor: loading || signingIn ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              fontFamily: 'inherit',
              letterSpacing: '0.01em',
              transition: 'background 0.15s',
              marginBottom: 0,
            }}
            onMouseEnter={(e) => { if (!loading && !signingIn) (e.currentTarget as HTMLButtonElement).style.background = '#1D4ED8' }}
            onMouseLeave={(e) => { if (!loading && !signingIn) (e.currentTarget as HTMLButtonElement).style.background = '#2563EB' }}
          >
            {loading || signingIn ? (
              <>
                <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
                  <path d="M4 12a8 8 0 018-8" stroke="white" strokeWidth="4" strokeLinecap="round" />
                </svg>
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0' }}>
            <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
            <span style={{ fontSize: 13, color: '#9CA3AF' }}>or</span>
            <div style={{ flex: 1, height: 1, background: '#E5E7EB' }} />
          </div>

          {/* Contact Administrator */}
          <a
            href="mailto:support@swms.gov.np"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              width: '100%',
              height: 48,
              borderRadius: 10,
              border: '1px solid #D1D5DB',
              background: '#FFFFFF',
              fontSize: 14,
              fontWeight: 600,
              color: '#374151',
              textDecoration: 'none',
              boxSizing: 'border-box',
              transition: 'background 0.15s, border-color 0.15s',
            }}
            onMouseEnter={(e) => { const el = e.currentTarget; el.style.background = '#F9FAFB'; el.style.borderColor = '#9CA3AF' }}
            onMouseLeave={(e) => { const el = e.currentTarget; el.style.background = '#FFFFFF'; el.style.borderColor = '#D1D5DB' }}
          >
            <UserCog size={17} color="#6B7280" />
            Contact Administrator
          </a>

          {registerLink && (
            <p style={{ textAlign: 'center', fontSize: 13, color: '#9CA3AF', marginTop: 16 }}>
              New consumer?{' '}
              <Link to={registerLink} style={{ fontWeight: 700, color: '#2563EB', textDecoration: 'none' }}>
                Register here
              </Link>
            </p>
          )}
        </form>
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign: 'center', marginTop: 12, lineHeight: 1.7 }}>
        <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>
          © 2026 Sovryxtech Company. All rights reserved.
        </p>
        <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>
          Powered by{' '}
          <a
            href="#"
            style={{ color: '#2563EB', fontWeight: 600, textDecoration: 'none' }}
          >
            Municipality IT Department
          </a>
        </p>
      </div>
    </div>
  )
}
