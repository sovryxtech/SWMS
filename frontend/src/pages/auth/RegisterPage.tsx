import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { register, clearError } from '@/store/authSlice'
import {
  Droplets, Mail, Lock, Eye, EyeOff, AlertCircle,
  User, Phone, MapPin, CheckCircle, Shield, ArrowRight, ArrowLeft,
  UserPlus, Search, FileText, ChevronRight, Receipt, AlertTriangle,
} from 'lucide-react'

// ── Shared styles ──────────────────────────────────────────────────────────
const page: React.CSSProperties  = { minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f1f5f9', fontFamily: "'Segoe UI', system-ui, sans-serif" }
const topbar: React.CSSProperties = { background: '#003893', color: '#fff', fontSize: '11px', padding: '6px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }
const scroll: React.CSSProperties = { flex: 1, overflowY: 'auto', padding: '32px 16px' }
const center: React.CSSProperties = { maxWidth: '960px', margin: '0 auto', width: '100%' }
const card: React.CSSProperties   = { display: 'flex', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', background: '#fff', overflow: 'visible' }
const leftPanel: React.CSSProperties = { flex: '0 0 42%', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px', color: '#fff', background: 'linear-gradient(135deg,#003893 0%,#1a4fa0 50%,#0066cc 100%)', borderRadius: '16px 0 0 16px', overflow: 'hidden' }
const rightPanel: React.CSSProperties = { flex: 1, padding: '36px 40px', display: 'flex', flexDirection: 'column', background: '#fff', borderRadius: '0 16px 16px 0' }
const footer: React.CSSProperties = { background: '#001a4d', color: '#93c5fd', fontSize: '11px', textAlign: 'center', padding: '12px 16px', flexShrink: 0 }

const inp: React.CSSProperties = {
  width: '100%', borderRadius: '10px', border: '1.5px solid #cbd5e1',
  padding: '10px 14px 10px 40px', fontSize: '13px', outline: 'none',
  background: '#fff', color: '#1e293b', boxSizing: 'border-box',
}
const inpFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.borderColor = '#003893'; e.target.style.boxShadow = '0 0 0 3px rgba(0,56,147,0.12)'
}
const inpBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.target.style.borderColor = '#cbd5e1'; e.target.style.boxShadow = 'none'
}

// ── Nepal Flag ─────────────────────────────────────────────────────────────
const NepalFlag = () => (
  <svg viewBox="0 0 16 20" style={{ height: '1.1rem', width: 'auto', flexShrink: 0 }} fill="none">
    <polygon points="0,0 16,6 0,12" fill="#003893" />
    <polygon points="0,8 13,14 0,20" fill="#DC143C" />
  </svg>
)

// ── Back button ────────────────────────────────────────────────────────────
function BackBtn({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      background: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '8px',
      padding: '7px 14px', fontSize: '13px', fontWeight: 700, color: '#003893',
      cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap',
    }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#dbeafe')}
      onMouseLeave={(e) => (e.currentTarget.style.background = '#eff6ff')}>
      <ArrowLeft size={14} /> {label}
    </button>
  )
}

// ── Primary action button ──────────────────────────────────────────────────
function PrimaryBtn({ children, onClick, type = 'button', loading = false, disabled = false, color = '#003893' }:
  { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit'; loading?: boolean; disabled?: boolean; color?: string }) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} style={{
      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      background: disabled || loading ? '#94a3b8' : color, color: '#fff', border: 'none',
      borderRadius: '10px', padding: '12px 20px', fontSize: '14px', fontWeight: 700,
      cursor: disabled || loading ? 'not-allowed' : 'pointer',
      boxShadow: `0 3px 10px ${color}44`, transition: 'background 0.15s',
    }}
      onMouseEnter={(e) => { if (!disabled && !loading) e.currentTarget.style.background = color === '#003893' ? '#002266' : '#15803d' }}
      onMouseLeave={(e) => { if (!disabled && !loading) e.currentTarget.style.background = color }}>
      {loading
        ? <><svg style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
            <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }} />
          </svg> {typeof children === 'string' ? children : 'Loading…'}</>
        : children}
    </button>
  )
}

// ── Step dot ───────────────────────────────────────────────────────────────
function StepDot({ n, active, done }: { n: number; active: boolean; done: boolean }) {
  const bg = done ? '#16a34a' : active ? '#003893' : '#fff'
  const border = done ? '#16a34a' : active ? '#003893' : '#cbd5e1'
  const color = done || active ? '#fff' : '#94a3b8'
  return (
    <div style={{ width: 32, height: 32, borderRadius: '50%', border: `2px solid ${border}`, background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 800, flexShrink: 0, transition: 'all 0.2s' }}>
      {done ? <CheckCircle size={16} /> : n}
    </div>
  )
}

type Flow = 'choose' | 'new' | 'existing'


export default function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error, token } = useAppSelector((s) => s.auth)

  const [flow, setFlow]         = useState<Flow>('choose')
  const [step, setStep]         = useState(1)
  const [name, setName]         = useState('')
  const [phone, setPhone]       = useState('')
  const [address, setAddress]   = useState('')
  const [ward, setWard]         = useState('')
  const [connType, setConnType] = useState('residential')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [showCf, setShowCf]     = useState(false)
  const [agreed, setAgreed]     = useState(false)
  const [consumerId, setConsumerId] = useState('')
  const [meterNo, setMeterNo]       = useState('')
  const [exEmail, setExEmail]       = useState('')
  const [exPw, setExPw]             = useState('')
  const [exCf, setExCf]             = useState('')
  const [showExPw, setShowExPw]     = useState(false)
  const [validErr, setValidErr] = useState('')

  const anyError = validErr || error

  useEffect(() => { if (token) navigate('/dashboard', { replace: true }) }, [token, navigate])
  useEffect(() => () => { dispatch(clearError()) }, [dispatch])

  const pwLen = password.length
  const pwStr = pwLen === 0 ? 0 : pwLen < 6 ? 1 : pwLen < 8 ? 2 : pwLen < 12 ? 3 : 4
  const pwColors = ['#e2e8f0', '#ef4444', '#f59e0b', '#3b82f6', '#22c55e']
  const pwLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  const handleNewSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setValidErr('')
    if (password !== confirm) { setValidErr('Passwords do not match'); return }
    if (password.length < 8)  { setValidErr('Password must be at least 8 characters'); return }
    if (!agreed)              { setValidErr('Please accept the terms and conditions'); return }
    dispatch(register({ name, email, password, password_confirmation: confirm }))
  }

  const handleExistingSubmit = (e: React.FormEvent) => {
    e.preventDefault(); setValidErr('')
    if (exPw !== exCf) { setValidErr('Passwords do not match'); return }
    dispatch(register({ name: consumerId, email: exEmail, password: exPw, password_confirmation: exCf }))
  }

  // ── Error box ─────────────────────────────────────────────────────────────
  const ErrorBox = () => anyError ? (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: '10px', padding: '12px', marginBottom: '4px' }}>
      <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0, marginTop: '1px' }} />
      <span style={{ fontSize: '13px', color: '#b91c1c' }}>{anyError}</span>
    </div>
  ) : null

  // ── Label ─────────────────────────────────────────────────────────────────
  const Label = ({ children }: { children: React.ReactNode }) => (
    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '6px' }}>{children}</label>
  )

  // ── CHOOSE FLOW ───────────────────────────────────────────────────────────
  const ChooseFlow = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>Consumer Registration</h1>
        <p style={{ fontSize: '13px', color: '#64748b' }}>Select how you'd like to register</p>
      </div>

      {/* New consumer */}
      <button type="button" onClick={() => setFlow('new')} style={{
        display: 'flex', alignItems: 'flex-start', gap: '16px', background: '#fff',
        border: '2px solid #e2e8f0', borderRadius: '14px', padding: '20px', textAlign: 'left',
        cursor: 'pointer', transition: 'all 0.15s', width: '100%',
      }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#003893'; e.currentTarget.style.background = '#eff6ff' }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fff' }}>
        <div style={{ width: 52, height: 52, borderRadius: '12px', background: '#dbeafe', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <UserPlus size={26} color="#2563eb" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>New Consumer</span>
            <ChevronRight size={18} color="#94a3b8" />
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '10px' }}>
            Apply for a new water connection. Fill in your personal details, connection type, and create your account.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['New Connection', 'Residential / Commercial', 'Online Application'].map((t) => (
              <span key={t} style={{ background: '#dbeafe', border: '1px solid #bfdbfe', borderRadius: '999px', padding: '2px 10px', fontSize: '11px', fontWeight: 700, color: '#1d4ed8' }}>{t}</span>
            ))}
          </div>
        </div>
      </button>

      {/* Existing consumer */}
      <button type="button" onClick={() => setFlow('existing')} style={{
        display: 'flex', alignItems: 'flex-start', gap: '16px', background: '#fff',
        border: '2px solid #e2e8f0', borderRadius: '14px', padding: '20px', textAlign: 'left',
        cursor: 'pointer', transition: 'all 0.15s', width: '100%',
      }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#16a34a'; e.currentTarget.style.background = '#f0fdf4' }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fff' }}>
        <div style={{ width: 52, height: 52, borderRadius: '12px', background: '#dcfce7', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Search size={26} color="#16a34a" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <span style={{ fontSize: '15px', fontWeight: 800, color: '#0f172a' }}>Already a Consumer</span>
            <ChevronRight size={18} color="#94a3b8" />
          </div>
          <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.5, marginBottom: '10px' }}>
            Already have a water connection? Link your Consumer ID to access online bill payment, complaints, and services.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {['Existing Connection', 'Online Bill Payment', 'Self-Service Portal'].map((t) => (
              <span key={t} style={{ background: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '999px', padding: '2px 10px', fontSize: '11px', fontWeight: 700, color: '#15803d' }}>{t}</span>
            ))}
          </div>
        </div>
      </button>

      <p style={{ textAlign: 'center', fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ fontWeight: 700, color: '#003893', textDecoration: 'none' }}>Sign In</Link>
      </p>
    </div>
  )


  // ── NEW CONSUMER (3 steps) ────────────────────────────────────────────────
  const NewConsumerForm = () => {
    const steps = ['Personal Info', 'Connection Details', 'Create Account']
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BackBtn onClick={() => { setFlow('choose'); setStep(1) }} />
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>New Consumer Registration</h1>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Apply for a new water connection</p>
          </div>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {steps.map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <StepDot n={i + 1} active={step === i + 1} done={step > i + 1} />
                <span style={{ fontSize: '9px', fontWeight: 700, textAlign: 'center', maxWidth: '60px', lineHeight: 1.2, color: step === i + 1 ? '#003893' : step > i + 1 ? '#16a34a' : '#94a3b8' }}>{s}</span>
              </div>
              {i < steps.length - 1 && (
                <div style={{ flex: 1, height: '2px', margin: '0 4px', marginBottom: '16px', background: step > i + 1 ? '#4ade80' : '#e2e8f0', transition: 'background 0.3s' }} />
              )}
            </div>
          ))}
        </div>

        <ErrorBox />

        {/* Step 1 */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '10px', padding: '12px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <FileText size={14} color="#2563eb" style={{ flexShrink: 0, marginTop: '1px' }} />
              <span style={{ fontSize: '12px', color: '#1d4ed8' }}>Please provide your personal details as per your citizenship document.</span>
            </div>
            <div>
              <Label>Full Name (as per citizenship) *</Label>
              <div style={{ position: 'relative' }}>
                <User size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="Ram Bahadur Thapa" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <Label>Phone Number *</Label>
                <div style={{ position: 'relative' }}>
                  <Phone size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                  <input style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
              </div>
              <div>
                <Label>Ward Number *</Label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                  <select style={{ ...inp, background: '#fff', appearance: 'none' }} onFocus={inpFocus} onBlur={inpBlur} value={ward} onChange={(e) => setWard(e.target.value)} required>
                    <option value="">Select Ward</option>
                    {[1,2,3,4,5].map((w) => <option key={w} value={w}>Ward {w}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div>
              <Label>Full Address *</Label>
              <div style={{ position: 'relative' }}>
                <MapPin size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '12px' }} />
                <textarea style={{ ...inp, paddingTop: '10px', resize: 'none' }} rows={2} onFocus={inpFocus} onBlur={inpBlur} placeholder="Tole, Municipality, District" value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>
            </div>
            <PrimaryBtn onClick={() => { if (name && phone && ward && address) { setValidErr(''); setStep(2) } else setValidErr('Please fill all required fields') }}>
              Continue <ArrowRight size={15} />
            </PrimaryBtn>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '10px', padding: '12px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <Droplets size={14} color="#16a34a" style={{ flexShrink: 0, marginTop: '1px' }} />
              <span style={{ fontSize: '12px', color: '#15803d' }}>Provide details about the water connection you are applying for.</span>
            </div>
            <div>
              <Label>Connection Type *</Label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {[
                  { value: 'residential',   label: '🏠 Residential',   desc: 'For homes & apartments' },
                  { value: 'commercial',    label: '🏢 Commercial',    desc: 'For shops & businesses' },
                  { value: 'industrial',    label: '🏭 Industrial',    desc: 'For factories & industries' },
                  { value: 'institutional', label: '🏫 Institutional', desc: 'For schools, hospitals' },
                ].map((t) => (
                  <button key={t.value} type="button" onClick={() => setConnType(t.value)} style={{
                    borderRadius: '10px', padding: '12px', textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s',
                    border: connType === t.value ? '2px solid #003893' : '2px solid #e2e8f0',
                    background: connType === t.value ? '#eff6ff' : '#fff',
                  }}>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#0f172a' }}>{t.label}</div>
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Property / House Number</Label>
              <input style={{ ...inp, paddingLeft: '14px' }} onFocus={inpFocus} onBlur={inpBlur} placeholder="e.g. 123/A" />
            </div>
            <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: '10px', padding: '12px' }}>
              <p style={{ fontSize: '12px', fontWeight: 700, color: '#92400e', marginBottom: '8px' }}>📋 Required Documents</p>
              {['Citizenship certificate copy', 'Land ownership / rental agreement', 'Recent passport-size photo'].map((d) => (
                <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#92400e', marginBottom: '4px' }}>
                  <CheckCircle size={12} color="#d97706" /> {d}
                </div>
              ))}
              <p style={{ fontSize: '10px', color: '#b45309', marginTop: '6px' }}>* Bring originals to the office for verification.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <BackBtn onClick={() => setStep(1)} label="← Step 1" />
              <PrimaryBtn onClick={() => { setValidErr(''); setStep(3) }}>
                Continue <ArrowRight size={15} />
              </PrimaryBtn>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <form onSubmit={handleNewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: '#faf5ff', border: '1.5px solid #e9d5ff', borderRadius: '10px', padding: '12px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <Shield size={14} color="#7c3aed" style={{ flexShrink: 0, marginTop: '1px' }} />
              <span style={{ fontSize: '12px', color: '#6d28d9' }}>Create your online account to access bill payment, complaints, and services.</span>
            </div>
            <div>
              <Label>Email Address *</Label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="email" style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>
            <div>
              <Label>Password *</Label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type={showPw ? 'text' : 'password'} style={{ ...inp, paddingRight: '42px' }} onFocus={inpFocus} onBlur={inpBlur} placeholder="Min. 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                {[1,2,3,4].map((i) => <div key={i} style={{ flex: 1, height: '3px', borderRadius: '2px', background: i <= pwStr ? pwColors[pwStr] : '#e2e8f0', transition: 'background 0.2s' }} />)}
              </div>
              {pwLen > 0 && <p style={{ fontSize: '11px', fontWeight: 600, color: pwColors[pwStr], marginTop: '3px' }}>{pwLabels[pwStr]}</p>}
            </div>
            <div>
              <Label>Confirm Password *</Label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type={showCf ? 'text' : 'password'} style={{ ...inp, paddingRight: '42px', borderColor: confirm && confirm !== password ? '#fca5a5' : '#cbd5e1' }} onFocus={inpFocus} onBlur={inpBlur} placeholder="Re-enter password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
                <button type="button" onClick={() => setShowCf(!showCf)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                  {showCf ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {confirm && confirm !== password && <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '3px' }}>Passwords do not match</p>}
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <input id="terms" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ width: '16px', height: '16px', marginTop: '1px', cursor: 'pointer', flexShrink: 0 }} />
              <label htmlFor="terms" style={{ fontSize: '12px', color: '#475569', lineHeight: 1.5, cursor: 'pointer' }}>
                I agree to the{' '}
                <a href="#" style={{ fontWeight: 700, color: '#003893', textDecoration: 'none' }}>Terms & Conditions</a>
                {' '}and{' '}
                <a href="#" style={{ fontWeight: 700, color: '#003893', textDecoration: 'none' }}>Privacy Policy</a>
                {' '}of the Water User Committee.
              </label>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <BackBtn onClick={() => setStep(2)} label="← Step 2" />
              <PrimaryBtn type="submit" loading={loading}>
                Submit Application <ArrowRight size={15} />
              </PrimaryBtn>
            </div>
          </form>
        )}
      </div>
    )
  }


  // ── EXISTING CONSUMER ─────────────────────────────────────────────────────
  const ExistingConsumerForm = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <BackBtn onClick={() => setFlow('choose')} />
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginBottom: '2px' }}>Link Existing Connection</h1>
          <p style={{ fontSize: '12px', color: '#64748b' }}>Register your Consumer ID for online access</p>
        </div>
      </div>

      <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '12px', padding: '14px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ width: 38, height: 38, borderRadius: '10px', background: '#dcfce7', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Search size={18} color="#16a34a" />
        </div>
        <div>
          <p style={{ fontSize: '12px', fontWeight: 700, color: '#14532d', marginBottom: '4px' }}>Already have a water connection?</p>
          <p style={{ fontSize: '12px', color: '#15803d', lineHeight: 1.5 }}>Enter your Consumer ID (found on your water bill) and Meter Number to link your existing connection to an online account.</p>
        </div>
      </div>

      <ErrorBox />

      <form onSubmit={handleExistingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <Label>Consumer ID *</Label>
          <div style={{ position: 'relative' }}>
            <FileText size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
            <input style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="e.g. CON-00001" value={consumerId} onChange={(e) => setConsumerId(e.target.value)} required />
          </div>
          <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '3px' }}>Found on the top of your water bill</p>
        </div>

        <div>
          <Label>Meter Number *</Label>
          <div style={{ position: 'relative' }}>
            <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
            <input style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="e.g. MT-001234" value={meterNo} onChange={(e) => setMeterNo(e.target.value)} required />
          </div>
          <p style={{ fontSize: '10px', color: '#94a3b8', marginTop: '3px' }}>Found on your physical water meter</p>
        </div>

        <div style={{ background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '10px', padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: 44, height: 44, borderRadius: '10px', background: '#dbeafe', border: '1px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <FileText size={20} color="#2563eb" />
          </div>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, color: '#374151' }}>Where to find your Consumer ID?</p>
            <p style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>It's printed at the top of your monthly water bill, starting with "CON-"</p>
          </div>
        </div>

        <div style={{ borderTop: '1.5px solid #e2e8f0', paddingTop: '14px' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#374151', marginBottom: '12px' }}>Create Your Online Account</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <Label>Email Address *</Label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="email" style={inp} onFocus={inpFocus} onBlur={inpBlur} placeholder="you@example.com" value={exEmail} onChange={(e) => setExEmail(e.target.value)} required />
              </div>
            </div>
            <div>
              <Label>Password *</Label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type={showExPw ? 'text' : 'password'} style={{ ...inp, paddingRight: '42px' }} onFocus={inpFocus} onBlur={inpBlur} placeholder="Min. 8 characters" value={exPw} onChange={(e) => setExPw(e.target.value)} required />
                <button type="button" onClick={() => setShowExPw(!showExPw)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: 0 }}>
                  {showExPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <Label>Confirm Password *</Label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#94a3b8" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="password" style={{ ...inp, borderColor: exCf && exCf !== exPw ? '#fca5a5' : '#cbd5e1' }} onFocus={inpFocus} onBlur={inpBlur} placeholder="Re-enter password" value={exCf} onChange={(e) => setExCf(e.target.value)} required />
              </div>
              {exCf && exCf !== exPw && <p style={{ fontSize: '11px', color: '#ef4444', marginTop: '3px' }}>Passwords do not match</p>}
            </div>
          </div>
        </div>

        <PrimaryBtn type="submit" loading={loading} color="#16a34a">
          Link My Connection <ArrowRight size={15} />
        </PrimaryBtn>
      </form>
    </div>
  )

  // ── MAIN RENDER ───────────────────────────────────────────────────────────
  return (
    <div style={page}>
      {/* Gov top bar */}
      <div style={topbar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <NepalFlag />
          <span style={{ fontWeight: 600 }}>Government of Nepal</span>
          <span style={{ color: '#93c5fd', margin: '0 4px' }}>|</span>
          <span style={{ color: '#bfdbfe' }}>Smart Water Management System</span>
        </div>
        <a href="tel:014567890" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#93c5fd', textDecoration: 'none' }}>
          <Phone size={12} /> 01-4567890
        </a>
      </div>

      {/* Scrollable body */}
      <div style={scroll}>
        <div style={center}>
          <div style={card}>

            {/* Left panel */}
            <div style={leftPanel}>
              <img src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80"
                alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.15 }} />
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
                  <h2 style={{ fontSize: '26px', fontWeight: 800, lineHeight: 1.2, marginBottom: '10px', color: '#fff' }}>Consumer<br />Registration Portal</h2>
                  <p style={{ fontSize: '13px', color: '#bfdbfe', lineHeight: 1.6 }}>Register to access online water bill payment, complaint submission, application tracking, and more.</p>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { icon: Receipt,       text: 'Pay bills via eSewa, Khalti' },
                    { icon: AlertTriangle, text: 'Submit & track complaints' },
                    { icon: Search,        text: 'Check application status' },
                    { icon: FileText,      text: 'Download receipts & documents' },
                    { icon: Droplets,      text: 'View water supply schedule' },
                  ].map((f) => (
                    <li key={f.text} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#dbeafe' }}>
                      <div style={{ width: 28, height: 28, borderRadius: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <f.icon size={13} color="#93c5fd" />
                      </div>
                      {f.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div style={{ position: 'relative', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px', padding: '16px', marginTop: '24px' }}>
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#93c5fd', marginBottom: '4px' }}>Need help?</p>
                <p style={{ fontSize: '14px', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={14} /> 01-4567890
                </p>
                <p style={{ fontSize: '10px', color: '#93c5fd', marginTop: '2px' }}>Office hours: Sun–Fri, 10 AM – 5 PM</p>
              </div>
            </div>

            {/* Right panel */}
            <div style={rightPanel}>
              {flow === 'choose'   && <ChooseFlow />}
              {flow === 'new'      && <NewConsumerForm />}
              {flow === 'existing' && <ExistingConsumerForm />}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '24px', fontSize: '11px', color: '#94a3b8' }}>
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

      <div style={footer}>© 2025 Smart Water Management System (SWMS) · Government of Nepal · All Rights Reserved</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
