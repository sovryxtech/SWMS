import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { login, clearError } from '@/store/authSlice'
import {
  Droplets, Mail, Lock, Eye, EyeOff, AlertCircle,
  Shield, CheckCircle, Phone, ArrowRight, ArrowLeft,
} from 'lucide-react'

const NepalFlag = () => (
  <svg viewBox="0 0 16 20" style={{ height: '1.1rem', width: 'auto', flexShrink: 0 }} fill="none">
    <polygon points="0,0 16,6 0,12" fill="#003893" />
    <polygon points="0,8 13,14 0,20" fill="#DC143C" />
  </svg>
)

const s: Record<string, React.CSSProperties> = {
  page:       { minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f1f5f9', fontFamily: "'Segoe UI', system-ui, sans-serif" },
  topbar:     { background: '#003893', color: '#fff', fontSize: '11px', padding: '6px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 },
  topbarL:    { display: 'flex', alignItems: 'center', gap: '8px' },
  topbarR:    { display: 'flex', alignItems: 'center', gap: '4px', color: '#93c5fd', textDecoration: 'none' },
  scroll:     { flex: 1, overflowY: 'auto', padding: '32px 16px' },
  center:     { maxWidth: '900px', margin: '0 auto', width: '100%' },
  card:       { display: 'flex', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', background: '#fff' },
  leftPanel:  { flex: '0 0 45%', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px', color: '#fff', background: 'linear-gradient(135deg,#003893 0%,#1a4fa0 50%,#0066cc 100%)', overflow: 'hidden' },
  rightPanel: { flex: 1, padding: '40px', display: 'flex', flexDirection: 'column', background: '#fff' },
  footer:     { background: '#001a4d', color: '#93c5fd', fontSize: '11px', textAlign: 'center', padding: '12px 16px', flexShrink: 0 },
}

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error, token } = useAppSelector((st) => st.auth)

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [role, setRole]         = useState<'admin' | 'consumer'>('admin')

  useEffect(() => { if (token) navigate('/dashboard', { replace: true }) }, [token, navigate])
  useEffect(() => () => { dispatch(clearError()) }, [dispatch])

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); dispatch(login({ email, password })) }

  const inputStyle: React.CSSProperties = {
    width: '100%', borderRadius: '10px', border: '1.5px solid #cbd5e1',
    padding: '11px 14px 11px 40px', fontSize: '14px', outline: 'none',
    background: '#fff', color: '#1e293b', boxSizing: 'border-box',
  }

  return (
    <div style={s.page}>
      {/* Gov top bar */}
      <div style={s.topbar}>
        <div style={s.topbarL}>
          <NepalFlag />
          <span style={{ fontWeight: 600 }}>Government of Nepal</span>
          <span style={{ color: '#93c5fd', margin: '0 4px' }}>|</span>
          <span style={{ color: '#bfdbfe' }}>Smart Water Management System</span>
        </div>
        <a href="tel:014567890" style={s.topbarR}>
          <Phone size={12} /> 01-4567890
        </a>
      </div>

      {/* Scrollable body */}
      <div style={s.scroll}>
        <div style={s.center}>
          <div style={s.card}>

            {/* ── Left panel ── */}
            <div style={s.leftPanel}>
              <img src="https://images.unsplash.com/photo-1548407260-da850faa41e3?w=800&q=80"
                alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.15 }} />

              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                {/* Logo */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: 52, height: 52, borderRadius: '12px', background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Droplets size={26} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '18px', lineHeight: 1.2 }}>SWMS</div>
                    <div style={{ fontSize: '11px', color: '#93c5fd', lineHeight: 1.2 }}>Smart Water Management System</div>
                  </div>
                </div>

                <div>
                  <h2 style={{ fontSize: '28px', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px', color: '#fff' }}>Welcome Back</h2>
                  <p style={{ fontSize: '13px', color: '#bfdbfe', lineHeight: 1.6 }}>
                    Sign in to manage water utility operations, billing, consumer records, and infrastructure.
                  </p>
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {['Consumer & billing management', 'Real-time meter reading (POS)',
                    'GIS infrastructure mapping', 'Complaint tracking & resolution',
                    'Revenue analytics & reports'].map((f) => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#dbeafe' }}>
                      <CheckCircle size={15} color="#4ade80" style={{ flexShrink: 0 }} /> {f}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Stats */}
              <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '32px' }}>
                {[{ value: '12,456', label: 'Consumers' }, { value: '96%', label: 'Collection' }, { value: '5 Wards', label: 'Coverage' }].map((st) => (
                  <div key={st.label} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', padding: '12px', textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, fontSize: '18px', color: '#fff' }}>{st.value}</div>
                    <div style={{ fontSize: '10px', color: '#93c5fd' }}>{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right panel ── */}
            <div style={s.rightPanel}>
              <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Sign In</h1>
                <p style={{ fontSize: '13px', color: '#64748b' }}>Access your SWMS account</p>
              </div>

              {/* Role toggle */}
              <div style={{ display: 'flex', background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '4px', marginBottom: '24px' }}>
                {(['admin', 'consumer'] as const).map((r) => (
                  <button key={r} type="button" onClick={() => setRole(r)} style={{
                    flex: 1, borderRadius: '8px', padding: '9px 8px', fontSize: '13px', fontWeight: 700,
                    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                    background: role === r ? '#003893' : 'transparent',
                    color: role === r ? '#fff' : '#64748b',
                    boxShadow: role === r ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                  }}>
                    {r === 'admin' ? '🏛️ Admin / Staff' : '👤 Consumer'}
                  </button>
                ))}
              </div>

              {/* Error */}
              {error && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '10px', padding: '12px', marginBottom: '16px' }}>
                  <AlertCircle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span style={{ fontSize: '13px', color: '#b91c1c' }}>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Email */}
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>
                    {role === 'consumer' ? 'Email / Consumer ID' : 'Email Address'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={15} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type={role === 'consumer' ? 'text' : 'email'} style={inputStyle}
                      placeholder={role === 'consumer' ? 'CON-00001 or email' : 'admin@swms.gov.np'}
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      onFocus={(e) => { e.target.style.borderColor = '#003893'; e.target.style.boxShadow = '0 0 0 3px rgba(0,56,147,0.12)' }}
                      onBlur={(e) => { e.target.style.borderColor = '#cbd5e1'; e.target.style.boxShadow = 'none' }}
                      required />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>Password</label>
                    <a href="#" style={{ fontSize: '12px', fontWeight: 600, color: '#003893', textDecoration: 'none' }}>Forgot password?</a>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock size={15} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input type={showPw ? 'text' : 'password'} style={{ ...inputStyle, paddingRight: '42px' }}
                      placeholder="Enter your password"
                      value={password} onChange={(e) => setPassword(e.target.value)}
                      onFocus={(e) => { e.target.style.borderColor = '#003893'; e.target.style.boxShadow = '0 0 0 3px rgba(0,56,147,0.12)' }}
                      onBlur={(e) => { e.target.style.borderColor = '#cbd5e1'; e.target.style.boxShadow = 'none' }}
                      required />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                      {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Remember */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input id="remember" type="checkbox" style={{ width: '16px', height: '16px', cursor: 'pointer' }} />
                  <label htmlFor="remember" style={{ fontSize: '12px', color: '#475569', cursor: 'pointer' }}>Keep me signed in</label>
                </div>

                {/* Submit */}
                <button type="submit" disabled={loading} style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  background: loading ? '#94a3b8' : '#003893', color: '#fff', border: 'none', borderRadius: '10px',
                  padding: '13px 20px', fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 3px 10px rgba(0,56,147,0.3)', transition: 'background 0.15s',
                }}
                  onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = '#002266' }}
                  onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = '#003893' }}>
                  {loading
                    ? <><svg style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }}/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }}/></svg> Signing in…</>
                    : <>Sign In <ArrowRight size={16} /></>}
                </button>
              </form>

              {/* Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
                <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
                <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>OR</span>
                <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
              </div>

              {/* Register CTA */}
              <div style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <p style={{ fontSize: '12px', color: '#475569', marginBottom: '10px' }}>
                  {role === 'consumer' ? 'New consumer? Register your connection online.' : 'Consumer self-service portal:'}
                </p>
                <Link to="/register" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  background: 'transparent', border: '2px solid #003893', borderRadius: '8px',
                  padding: '10px 16px', fontSize: '13px', fontWeight: 700, color: '#003893', textDecoration: 'none',
                  transition: 'background 0.15s',
                }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#dbeafe')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}>
                  Consumer Registration <ArrowRight size={15} />
                </Link>
              </div>

              {/* Security + back */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '20px', fontSize: '11px', color: '#94a3b8' }}>
                <Shield size={12} /> Secured with 256-bit SSL · Government of Nepal
              </div>
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#94a3b8', textDecoration: 'none' }}>
                  <ArrowLeft size={13} /> Back to Home
                </Link>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div style={s.footer}>© 2025 Smart Water Management System (SWMS) · Government of Nepal · All Rights Reserved</div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
