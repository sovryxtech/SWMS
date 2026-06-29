import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Search,
  User, CheckCircle, Info, MapPin, FileText, AlertCircle, Droplets,
} from 'lucide-react'
import { useT } from '@/i18n'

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
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: '#fff', lineHeight: 1 }}>SWMS</p>
          <p style={{ margin: 0, fontSize: 10, color: 'rgba(255,255,255,0.7)', lineHeight: 1.3 }}>Water Management System</p>
        </div>
      </div>
    </div>
  )
}

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const t = useT() as any;
  const steps = [
    t('findConnectionStep') || 'Find Connection',
    t('verifyDetailsStep') || 'Verify & Details',
    t('completeRegistrationStep') || 'Complete Registration'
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
function Step1FindConnection({ onNext }: { onNext: () => void }) {
  const t = useT() as any;
  const [searchBy, setSearchBy] = useState<'id' | 'mobile' | 'meter'>('id')
  const [query, setQuery] = useState('')
  const [found, setFound] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = () => {
    setSearched(true)
    setFound(query.trim().length > 0)
  }

  const FOUND_CONSUMER = {
    name: 'John Doe',
    consumerId: 'CON-2026-001',
    mobile: '98XXXXXXXX',
    address: 'Kathmandu, Nepal',
    meterNumber: 'MTR-000123',
    connectionType: 'Domestic',
    connectionDate: '15 Jan 2023',
  }

  return (
    <div style={{ flex: 1, display: 'flex', gap: 24, padding: '0 24px 24px', overflow: 'auto' }}>
      {/* Left: search panel */}
      <div style={{
        flex: 1, background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`,
        padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', maxWidth: 460, alignSelf: 'flex-start',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Search size={18} color={BLUE} />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>{t('findExistingConnection') || 'Find Existing Connection'}</h2>
        </div>
        <p style={{ fontSize: 13, color: GRAY, margin: '0 0 20px' }}>{t('searchExistingConnectionSub') || 'Search your existing water connection'}</p>

        <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('searchBy') || 'Search By'}</p>

        {/* Radio group */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {([
            { val: 'id',     label: t('consumerId') || 'Consumer ID' },
            { val: 'mobile', label: t('phoneNumber') || 'Mobile Number' },
            { val: 'meter',  label: t('meterNo') || 'Meter Number' },
          ] as const).map(({ val, label }) => (
            <label key={val} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, color: '#374151' }}>
              <input
                type="radio"
                name="searchBy"
                checked={searchBy === val}
                onChange={() => { setSearchBy(val); setFound(false); setSearched(false); setQuery('') }}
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
            onChange={(e) => { setQuery(e.target.value); setFound(false); setSearched(false) }}
            placeholder={searchBy === 'id' ? (t('enterConsumerId') || 'Enter Consumer ID') : searchBy === 'mobile' ? (t('enterPhoneNumber') || 'Enter Mobile Number') : (t('enterMeterNumber') || 'Enter Meter Number')}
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
          style={{
            width: '100%', height: 44, background: BLUE, color: '#fff', border: 'none',
            borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}
        >
          <Search size={16} /> {t('search') || 'Search'}
        </button>

        {searched && !found && (
          <div style={{ marginTop: 14, padding: '10px 12px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, fontSize: 13, color: '#B91C1C', display: 'flex', gap: 8 }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            {t('noConnectionFound') || 'No connection found. Please check your details.'}
          </div>
        )}
      </div>

      {/* Right: connection details */}
      {found && (
        <div style={{
          flex: 1, background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`,
          padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', alignSelf: 'flex-start',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: '#111827', margin: 0 }}>{t('connectionDetails') || 'Connection Details'}</h2>
            <span style={{ background: '#F0FDF4', color: GREEN, border: `1px solid #BBF7D0`, borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
              {t('connectionFoundBadge') || 'Connection Found'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 24px' }}>
            {[
              [t('consumerName') || 'Consumer Name',    FOUND_CONSUMER.name],
              [t('consumerId') || 'Consumer ID',      FOUND_CONSUMER.consumerId],
              [t('phoneNumber') || 'Mobile Number',    FOUND_CONSUMER.mobile],
              [t('address') || 'Address',          FOUND_CONSUMER.address],
              [t('meterNo') || 'Meter Number',     FOUND_CONSUMER.meterNumber],
              [t('connectionType') || 'Connection Type',  FOUND_CONSUMER.connectionType],
              [t('connectionDate') || 'Connection Date',  FOUND_CONSUMER.connectionDate],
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
              {t('verifyDetailsPrompt') || 'Please verify the details and click continue to proceed with registration.'}
            </p>
          </div>

          <button
            onClick={onNext}
            style={{
              marginTop: 20, width: '100%', height: 46, background: BLUE, color: '#fff',
              border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {t('continueRegistration') || 'Continue Registration'} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

// ─── STEP 2 — Verify & Details ────────────────────────────────
function Step2VerifyDetails({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const t = useT() as any;
  const [personal, setPersonal] = useState({
    consumerName: 'John Doe',
    fatherName: 'Robert Doe',
    mobile: '98XXXXXXXX',
    email: 'john.doe@email.com',
  })
  const [address, setAddress] = useState({
    province: 'Bagmati Province',
    district: 'Kathmandu',
    municipality: 'Kathmandu Metropolitan City',
    ward: 'Ward 16',
    street: 'New Baneshwor, Kathmandu',
  })
  const [citizenshipFile, setCitizenshipFile] = useState('citizenship.pdf')
  const [ownershipFile, setOwnershipFile]   = useState('ownership.pdf')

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
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('personalInfo') || 'Personal Information'}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([
              [t('consumerName') || 'Consumer Name', 'consumerName'],
              [t('fatherName') || "Father's Name", 'fatherName'],
              [t('phoneNumber') || 'Mobile Number', 'mobile'],
              [t('emailAddress') || 'Email Address', 'email'],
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
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('addressInfo') || 'Address Information'}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {([
              [t('province') || 'Province', 'province', ['Bagmati Province', 'Koshi Province', 'Madhesh Province']],
              [t('district') || 'District', 'district', ['Kathmandu', 'Lalitpur', 'Bhaktapur']],
              [t('municipality') || 'Municipality', 'municipality', ['Kathmandu Metropolitan City', 'Lalitpur Metropolitan City']],
              [t('wardNo') || 'Ward No.', 'ward', ['Ward 1','Ward 2','Ward 3','Ward 4','Ward 5','Ward 6','Ward 7','Ward 8','Ward 9','Ward 10','Ward 11','Ward 12','Ward 13','Ward 14','Ward 15','Ward 16','Ward 17','Ward 18','Ward 19','Ward 20']],
            ] as const).map(([label, key, opts]) => (
              <div key={key}>
                <label style={lbl}>{label}{required}</label>
                <select style={{ ...inp, height: 36 }} value={address[key as keyof typeof address]} onChange={(e) => setAddress({ ...address, [key]: e.target.value })}>
                  {opts.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label style={lbl}>{t('streetAddress') || 'Street Address'}{required}</label>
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
            <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{t('documents') || 'Documents'}</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[
              { label: t('citizenshipCopy') || 'Citizenship Copy', file: citizenshipFile, setter: setCitizenshipFile },
              { label: t('houseOwnershipProof') || 'House Ownership Proof', file: ownershipFile, setter: setOwnershipFile },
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
                    {t('chooseFile') || 'Choose File'}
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
            <Info size={14} /> {t('tips') || 'Tips'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              t('tipVerifyDetails') || 'Please verify your details.',
              t('tipUpdateInfo') || 'You can update information if needed.',
              t('tipRequiredFields') || 'All fields marked with * are required.'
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
          {t('cancel') || 'Cancel'}
        </button>
        <button onClick={onBack} style={{ height: 40, padding: '0 20px', border: `1px solid ${BLUE}`, borderRadius: 8, background: '#fff', color: BLUE, fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
          {t('updateInfo') || 'Update Information'}
        </button>
        <button onClick={onNext} style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: BLUE, color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          {t('submitRegistration') || 'Submit Registration'}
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
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>{t('registrationCompleteTitle') || 'Registration Complete!'}</h2>
        <p style={{ fontSize: 14, color: GRAY, margin: '0 0 28px', lineHeight: 1.6 }}>
          {t('registrationCompleteDesc') || 'Your registration has been submitted successfully. You will be notified once it is processed.'}
        </p>
        <button
          onClick={() => navigate('/consumer/login')}
          style={{ width: '100%', height: 46, background: BLUE, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
        >
          {t('goToLogin') || 'Go to Login'}
        </button>
      </div>
    </div>
  )
}

// ─── MAIN ────────────────────────────────────────────────────
export default function AlreadyRegisteredFlow() {
  const t = useT() as any;
  const [step, setStep] = useState<1 | 2 | 3>(1)

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      background: BG, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      overflow: 'hidden',
    }}>
      <TopBar title={t('alreadyRegisteredTitle') || "Already Registered Consumer"} />
      <Stepper step={step} />
      {step === 1 && <Step1FindConnection onNext={() => setStep(2)} />}
      {step === 2 && <Step2VerifyDetails onNext={() => setStep(3)} onBack={() => setStep(1)} />}
      {step === 3 && <Step3Complete />}
    </div>
  )
}
