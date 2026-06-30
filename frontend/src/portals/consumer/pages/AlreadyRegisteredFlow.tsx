import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Search,
  User, CheckCircle, Info, MapPin, FileText, AlertCircle, Droplets, Loader2,
} from 'lucide-react'
import { useT } from '@/i18n'
import { searchConsumers } from '@/modules/consumers/services/consumerService'
import type { Consumer } from '@/types'

// ─── Color tokens ───────────────────────────────────────────
const BLUE   = '#2563EB'
const GREEN  = '#16A34A'
const GRAY   = '#6B7280'
const BORDER = '#E5E7EB'
const BG     = '#F8FAFC'

// ─── Shared micro-components ────────────────────────────────
function TopBar({ title }: { title: string }) {
  const navigate = useNavigate()
  return (
    <div style={{
      width: '100%',
      height: 56,
      background: BLUE,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      flexShrink: 0,
    }}>
      {/* Left: back + title */}
      <button
        onClick={() => navigate('/consumer/register')}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'none', border: 'none', color: '#fff',
          fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
        }}
      >
        <ArrowLeft size={16} />
        {title}
      </button>

      {/* Right: SWMS brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* divider */}
        <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.25)' }} />
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: 'rgba(255,255,255,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Droplets size={18} color="#fff" />
        </div>
        <div>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{t('appName')}</p>
          <p style={{ margin: 0, fontSize: 10, color: 'rgba(255,255,255,0.7)', lineHeight: 1.3 }}>{t('waterManagementSystem')}</p>
        </div>
      </div>
    </div>
  )
}

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const t = useT() as any;
  const steps = [
    t('findConnection'),
    t('verifyDetails'),
    t('completeRegistration'),
  ]
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px 24px', gap: 0, flexShrink: 0,
    }}>
      {steps.map((label, i) => {
        const n = i + 1
        const done = n < step
        const active = n === step
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
            {/* circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: done ? GREEN : active ? BLUE : '#E5E7EB',
                color: done || active ? '#fff' : GRAY,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
              }}>
                {done ? <CheckCircle size={16} /> : n}
              </div>
              <span style={{
                fontSize: 11.5, fontWeight: active ? 700 : 500,
                color: active ? BLUE : done ? GREEN : GRAY,
                whiteSpace: 'nowrap',
              }}>{label}</span>
            </div>
            {/* connector */}
            {i < steps.length - 1 && (
              <div style={{ width: 80, height: 2, background: n < step ? GREEN : '#E5E7EB', margin: '0 0 18px' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 12, fontWeight: 700, color: GRAY, margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{children}</p>
}
function Value({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13.5, color: '#111827', margin: 0, fontWeight: 500 }}>{children}</p>
}

// ─── STEP 1 — Find Connection ─────────────────────────────────
function Step1FindConnection({ onNext }: { onNext: (consumer: Consumer) => void }) {
  const t = useT() as any;
  const timerRef = useRef<ReturnType<typeof setTimeout>>()
  const [searchBy, setSearchBy] = useState<'id' | 'mobile' | 'meter'>('id')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Consumer[]>([])
  const [selected, setSelected] = useState<Consumer | null>(null)
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) return
    setSearching(true)
    setSearched(true)
    setSelected(null)
    try {
      const data = await searchConsumers(query.trim())
      setResults(data)
    } catch {
      setResults([])
    } finally {
      setSearching(false)
    }
  }

  const handleSelect = (c: Consumer) => {
    setSelected(c)
    setResults([])
  }

  const placeholder = searchBy === 'id' ? t('enterConsumerId') : searchBy === 'mobile' ? t('enterPhoneNumber') : t('enterMeterNumber')

  return (
    <div style={{ flex: 1, display: 'flex', gap: 24, padding: '0 24px 24px', overflow: 'auto' }}>
      {/* Left: search panel */}
      <div style={{
        flex: 1, background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`,
        padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', maxWidth: 460, alignSelf: 'flex-start',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Search size={18} color={BLUE} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>{t('findExistingConnection')}</h2>
        </div>
        <p style={{ fontSize: 13, color: GRAY, margin: '0 0 20px' }}>{t('searchExistingConnectionSub')}</p>

        <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('searchBy')}</p>

        {/* Radio group */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {([
            { val: 'id',     label: t('consumerId') },
            { val: 'mobile', label: t('phoneNumber') },
            { val: 'meter',  label: t('meterNo') },
          ] as const).map(({ val, label }) => (
            <label key={val} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, color: '#374151' }}>
              <input
                type="radio"
                name="searchBy"
                checked={searchBy === val}
                onChange={() => { setSearchBy(val); setSelected(null); setSearched(false); setQuery(''); setResults([]) }}
                style={{ accentColor: BLUE, width: 15, height: 15 }}
              />
              {label}
            </label>
          ))}
        </div>

        {/* Input */}
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelected(null); setSearched(false); setResults([]) }}
            placeholder={placeholder}
            style={{
              width: '100%', height: 44, border: `1px solid ${BORDER}`, borderRadius: 8,
              padding: '0 44px 0 12px', fontSize: 13.5, color: '#111827',
              background: '#fff', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            style={{
              position: 'absolute', right: 0, top: 0, height: '100%',
              width: 44, background: 'none', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: GRAY,
            }}
          >
            <Search size={16} />
          </button>
        </div>

        <button
          onClick={handleSearch}
          disabled={searching}
          style={{
            width: '100%', height: 44, background: BLUE, color: '#fff', border: 'none',
            borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: searching ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />} {searching ? t('searching') : t('search')}
        </button>

        {/* Dropdown results */}
        {results.length > 0 && (
          <div style={{ marginTop: 10, border: `1px solid ${BORDER}`, borderRadius: 8, overflow: 'hidden' }}>
            {results.map((c) => (
              <button
                key={c.id}
                onClick={() => handleSelect(c)}
                style={{
                  width: '100%', padding: '10px 12px', border: 'none', borderBottom: `1px solid ${BORDER}`,
                  background: '#fff', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit', fontSize: 13,
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}
              >
                <span style={{ fontWeight: 600, color: '#111827' }}>{c.name}</span>
                <span style={{ fontSize: 11.5, color: GRAY }}>{c.consumer_code} — {c.phone || ''}</span>
              </button>
            ))}
          </div>
        )}

        {searching && (
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: GRAY }}>
            <Loader2 size={14} className="animate-spin" /> {t('searching')}
          </div>
        )}

        {searched && !searching && results.length === 0 && (
          <div style={{ marginTop: 14, padding: '10px 12px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, fontSize: 13, color: '#B91C1C', display: 'flex', gap: 8 }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            {t('noConnectionFound')}
          </div>
        )}
      </div>

      {/* Right: connection details */}
      {selected && (
        <div style={{
          flex: 1, background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`,
          padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', alignSelf: 'flex-start',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>{t('connectionDetails')}</h2>
            <span style={{ background: '#F0FDF4', color: GREEN, border: `1px solid #BBF7D0`, borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
              {t('connectionFoundBadge')}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 24px' }}>
            {[
              [t('consumerName'), selected.name],
              [t('consumerId'), selected.consumer_code],
              [t('phoneNumber'), selected.phone ?? '—'],
              [t('address'), selected.address ?? '—'],
              [t('meterNo'), (selected.meters?.[0]?.meter_number) ?? '—'],
              [t('connectionType'), selected.connection_type],
              [t('connectionDate'), selected.connection_date ?? '—'],
            ].map(([l, v]) => (
              <div key={l}>
                <Label>{l}</Label>
                <Value>{v}</Value>
              </div>
            ))}
          </div>

          <div style={{
            marginTop: 20, padding: '10px 14px',
            background: '#EFF6FF', border: `1px solid #BFDBFE`, borderRadius: 8,
            display: 'flex', gap: 8, alignItems: 'flex-start',
          }}>
            <Info size={15} color={BLUE} style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12.5, color: '#1D4ED8', margin: 0, lineHeight: 1.5 }}>
              {t('verifyDetailsPrompt')}
            </p>
          </div>

          <button
            onClick={() => onNext(selected)}
            style={{
              marginTop: 20, width: '100%', height: 46, background: BLUE, color: '#fff',
              border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {t('continueRegistration')} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

// ─── STEP 2 — Verify & Details ────────────────────────────────
function Step2VerifyDetails({ consumer, onNext, onBack }: { consumer: Consumer; onNext: () => void; onBack: () => void }) {
  const t = useT() as any;
  const [personal, setPersonal] = useState({
    consumerName: consumer.name,
    fatherName: '',
    mobile: consumer.phone ?? '',
    email: '',
  })
  const [address, setAddress] = useState({
    province: consumer.province ?? '',
    district: consumer.district ?? '',
    municipality: consumer.municipality ?? '',
    ward: consumer.ward_number ?? '',
    street: consumer.address ?? '',
  })
  const [citizenshipFile, setCitizenshipFile] = useState('')
  const [ownershipFile, setOwnershipFile]   = useState('')

  const inp: React.CSSProperties = {
    width: '100%', height: 36, border: `1px solid ${BORDER}`, borderRadius: 6,
    padding: '0 10px', fontSize: 13, background: '#fff', outline: 'none', fontFamily: 'inherit',
  }
  const lbl: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 3 }
  const required = <span style={{ color: '#EF4444' }}> *</span>

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: '0 24px 24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 16, alignItems: 'start' }}>

        {/* Personal Information */}
        <div style={{ background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`, padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={14} color={BLUE} />
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('personalInfo')}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([
              [t('consumerName'), 'consumerName'],
              [t('fatherName'), 'fatherName'],
              [t('phoneNumber'), 'mobile'],
              [t('emailAddress'), 'email'],
            ] as const).map(([label, key]) => (
              <div key={key}>
                <label style={lbl}>{label}{required}</label>
                <input style={inp} value={personal[key]} onChange={(e) => setPersonal({ ...personal, [key]: e.target.value })} />
              </div>
            ))}
          </div>
        </div>

        {/* Address Information */}
        <div style={{ background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`, padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={14} color={BLUE} />
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('addressInfo')}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([
              [t('province'), 'province', ['Bagmati Province', 'Koshi Province', 'Madhesh Province']],
              [t('district'), 'district', ['Kathmandu', 'Lalitpur', 'Bhaktapur']],
              [t('municipality'), 'municipality', ['Kathmandu Metropolitan City', 'Lalitpur Metropolitan City']],
              [t('wardNo'), 'ward', ['Ward 1','Ward 2','Ward 3','Ward 4','Ward 5','Ward 6','Ward 7','Ward 8','Ward 9','Ward 10','Ward 11','Ward 12','Ward 13','Ward 14','Ward 15','Ward 16','Ward 17','Ward 18','Ward 19','Ward 20']],
            ] as const).map(([label, key, opts]) => (
              <div key={key}>
                <label style={lbl}>{label}{required}</label>
                <select style={{ ...inp, height: 36 }} value={address[key as keyof typeof address]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })}>
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label style={lbl}>{t('streetAddress')}{required}</label>
              <input style={inp} value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
            </div>
          </div>
        </div>

        {/* Documents */}
        <div style={{ background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`, padding: '18px 20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileText size={14} color={BLUE} />
            </div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('documents')}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: t('citizenshipCopy'), file: citizenshipFile, setter: setCitizenshipFile },
              { label: t('houseOwnershipProof'), file: ownershipFile, setter: setOwnershipFile },
            ].map(({ label, file, setter }) => (
              <div key={label}>
                <label style={lbl}>{label}{required}</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <label style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '6px 12px', background: '#F9FAFB', border: `1px solid ${BORDER}`,
                    borderRadius: 6, fontSize: 12.5, fontWeight: 600, color: '#374151', cursor: 'pointer', flexShrink: 0,
                  }}>
                    <input type="file" style={{ display: 'none' }} onChange={(e) => { if (e.target.files?.[0]) setter(e.target.files[0].name) }} />
                    {t('chooseFile')}
                  </label>
                  <span style={{ fontSize: 12, color: GRAY, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file}</span>
                  <CheckCircle size={14} color={GREEN} style={{ flexShrink: 0 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div style={{ background: '#FFFBEB', borderRadius: 12, border: '1px solid #FDE68A', padding: '18px 16px', minWidth: 180 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#92400E', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Info size={14} /> {t('tips')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              t('tipVerifyDetails'),
              t('tipUpdateInfo'),
              t('tipRequiredFields')
            ].map((tip) => (
              <div key={tip} style={{ display: 'flex', gap: 6, fontSize: 12, color: '#78350F', lineHeight: 1.4 }}>
                <MapPin size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                {tip}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
        <button onClick={onBack} style={{ height: 40, padding: '0 20px', border: `1px solid ${BORDER}`, borderRadius: 8, background: '#fff', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', color: '#374151' }}>
          {t('cancel')}
        </button>
        <button onClick={onBack} style={{ height: 40, padding: '0 20px', border: `1px solid ${BLUE}`, borderRadius: 8, background: '#fff', color: BLUE, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          {t('updateInfo')}
        </button>
        <button onClick={onNext} style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: BLUE, color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          {t('submitRegistration')}
        </button>
      </div>
    </div>
  )
}

// ─── STEP 3 — Complete Registration ───────────────────────────
function Step3Complete() {
  const t = useT() as any;
  const navigate = useNavigate()
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#fff', borderRadius: 16, border: `1px solid ${BORDER}`, padding: '48px 40px', textAlign: 'center', maxWidth: 440, boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <CheckCircle size={36} color={GREEN} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>{t('registrationCompleteTitle')}</h2>
        <p style={{ fontSize: 14, color: GRAY, margin: '0 0 28px', lineHeight: 1.6 }}>
          {t('registrationCompleteDesc')}
        </p>
        <button
          onClick={() => navigate('/consumer/login')}
          style={{ width: '100%', height: 46, background: BLUE, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
        >
          {t('goToLogin')}
        </button>
      </div>
    </div>
  )
}

// ─── MAIN ────────────────────────────────────────────────────
export default function AlreadyRegisteredFlow() {
  const t = useT() as any;
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [consumer, setConsumer] = useState<Consumer | null>(null)

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      background: BG, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      overflow: 'hidden',
    }}>
      <TopBar title={t('alreadyRegistered')} />
      <Stepper step={step} />
      {step === 1 && <Step1FindConnection onNext={(c) => { setConsumer(c); setStep(2) }} />}
      {step === 2 && consumer && <Step2VerifyDetails consumer={consumer} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
      {step === 3 && <Step3Complete />}
    </div>
  )
}
