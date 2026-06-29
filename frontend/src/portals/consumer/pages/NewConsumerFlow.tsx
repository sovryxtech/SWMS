import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, CheckCircle, Droplets,
  User, MapPin, Home, Upload, ClipboardList, Edit2,
  Lock, Eye, EyeOff,
} from 'lucide-react'
import { useT } from '@/i18n'

// ─── Tokens ──────────────────────────────────────────────────
const BLUE   = '#2563EB'
const GREEN  = '#16A34A'
const GRAY   = '#6B7280'
const BORDER = '#E5E7EB'
const BG     = '#F8FAFC'

function TopBar({ title }: { title: string }) {
  const navigate = useNavigate()
  return (
    <div style={{
      width: '100%', height: 56, background: BLUE, flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContainer: 'space-between', padding: '0 24px',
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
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

function Stepper({ current }: { current: number }) {
  const t = useT() as any;
  const STEPS = [
    { label: t('personalDetails') || 'Personal Details',  icon: User },
    { label: t('addressDetails') || 'Address Details',   icon: MapPin },
    { label: t('propertyInfo') || 'Property Information', icon: Home },
    { label: t('uploadDocuments') || 'Upload Documents',  icon: Upload },
    { label: t('reviewSubmit') || 'Review & Submit',   icon: ClipboardList },
  ]

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '18px 24px 14px', gap: 0, flexShrink: 0,
      background: '#fff', borderBottom: `1px solid ${BORDER}`,
    }}>
      {STEPS.map((s, i) => {
        const done   = i < current
        const active = i === current
        return (
          <div key={s.label} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: done ? GREEN : active ? BLUE : '#E5E7EB',
                color: done || active ? '#fff' : GRAY,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
              }}>
                {done ? <CheckCircle size={15} /> : i + 1}
              </div>
              <span style={{
                fontSize: 11, fontWeight: active ? 700 : 500, whiteSpace: 'nowrap',
                color: active ? BLUE : done ? GREEN : GRAY,
              }}>{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ width: 60, height: 2, background: i < current ? GREEN : '#E5E7EB', margin: '0 0 18px', flexShrink: 0 }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function NavButtons({ step, total, onBack, onNext, nextLabel }: {
  step: number; total: number; onBack: () => void; onNext: () => void; nextLabel?: string
}) {
  const t = useT() as any;
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
      {step > 0 ? (
        <button onClick={onBack} style={{ height: 40, padding: '0 20px', border: `1px solid ${BORDER}`, borderRadius: 8, background: '#fff', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', color: '#374151', display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={14} /> {t('previous') || 'Previous'}
        </button>
      ) : <div />}
      <button onClick={onNext} style={{ height: 40, padding: '0 20px', border: 'none', borderRadius: 8, background: GREEN, color: '#fff', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
        {nextLabel ?? (t('next') || 'Next')} {step < total - 1 && <ArrowRight size={14} />}
      </button>
    </div>
  )
}

// ─── Field helpers ────────────────────────────────────────────
const lbl: React.CSSProperties = { fontSize: 12.5, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }
const req = <span style={{ color: '#EF4444' }}> *</span>
const inp: React.CSSProperties = {
  width: '100%', height: 38, border: `1px solid ${BORDER}`, borderRadius: 6,
  padding: '0 10px', fontSize: 13.5, background: '#fff', outline: 'none',
  fontFamily: 'inherit', color: '#111827', boxSizing: 'border-box',
}
const sel: React.CSSProperties = { ...inp, height: 38, cursor: 'pointer' }

function CardWrap({ children, title, icon: Icon, color = BLUE }: { children: React.ReactNode; title: string; icon: typeof User; color?: string }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, border: `1px solid ${BORDER}`, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color={color} />
        </div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{title}</h3>
      </div>
      {children}
    </div>
  )
}

// STEP 0 — Personal Details
function StepPersonal({ data, onChange }: { data: Record<string, string>; onChange: (k: string, v: string) => void }) {
  const t = useT() as any;
  const [showPw,  setShowPw]  = useState(false)
  const [showPw2, setShowPw2] = useState(false)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <CardWrap title={t('personalDetails') || "Personal Details"} icon={User} color={BLUE}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
          {([
            ['fullName',        t('fullName') || 'Full Name'],
            ['fatherName',      t('fatherName') || "Father's Name"],
            ['grandfatherName', t('grandfatherName') || "Grandfather's Name"],
            ['dob',             t('dob') || 'Date of Birth', 'date'],
            ['gender',          t('gender') || 'Gender', 'select', [t('male') || 'Male', t('female') || 'Female', t('other') || 'Other']],
            ['mobile',          t('phoneNumber') || 'Mobile Number', 'tel'],
            ['email',           t('emailAddress') || 'Email Address', 'email'],
            ['citizenship',     t('citizenshipNumber') || 'Citizenship Number'],
          ] as const).map(([key, label, type, opts]) => (
            <div key={key}>
              <label style={lbl}>{label}{req}</label>
              {type === 'select' ? (
                <select style={sel} value={data[key] || ''} onChange={(e) => onChange(key, e.target.value)}>
                  <option value="">{t('selectGender') || 'Select Gender'}</option>
                  {(opts as readonly string[]).map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  type={type === 'date' ? 'date' : type === 'tel' ? 'tel' : type === 'email' ? 'email' : 'text'}
                  style={inp}
                  value={data[key] || ''}
                  onChange={(e) => onChange(key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      </CardWrap>

      <CardWrap title={t('accountInformation') || "Account Information"} icon={Lock} color="#7C3AED">
        <p style={{ fontSize: 12.5, color: GRAY, margin: '0 0 14px', lineHeight: 1.5 }}>
          {t('credentialsLoginPrompt') || 'These credentials will be used to log in to the consumer portal.'}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={lbl}>{t('usernameEmail') || 'Username (Email)'}{req}</label>
            <input
              type="email"
              style={inp}
              placeholder="your@email.com"
              value={data.email || ''}
              onChange={(e) => onChange('email', e.target.value)}
            />
            <span style={{ fontSize: 11, color: GRAY, marginTop: 3, display: 'block' }}>
              {t('derivedEmailUsername') || 'Same as email above — used to sign in'}
            </span>
          </div>

          <div>
            <label style={lbl}>{t('password') || 'Password'}{req}</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                style={{ ...inp, paddingRight: 36 }}
                placeholder={t('passwordMinLengthHint') || "Min. 8 characters"}
                value={data.password || ''}
                onChange={(e) => onChange('password', e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: GRAY, display: 'flex', padding: 0 }}
              >
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div>
            <label style={lbl}>{t('confirmPasswordLabel') || 'Confirm Password'}{req}</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw2 ? 'text' : 'password'}
                style={{
                  ...inp,
                  paddingRight: 36,
                  borderColor: data.confirmPassword && data.password !== data.confirmPassword ? '#EF4444' : BORDER,
                }}
                placeholder={t('reEnterPasswordPlaceholder') || "Re-enter password"}
                value={data.confirmPassword || ''}
                onChange={(e) => onChange('confirmPassword', e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPw2(!showPw2)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: GRAY, display: 'flex', padding: 0 }}
              >
                {showPw2 ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {data.confirmPassword && data.password !== data.confirmPassword && (
              <span style={{ fontSize: 11, color: '#EF4444', marginTop: 3, display: 'block' }}>{t('passwordsDoNotMatch') || 'Passwords do not match'}</span>
            )}
          </div>
        </div>
      </CardWrap>
    </div>
  )
}

// STEP 1 — Address Details
function StepAddress({ data, onChange }: { data: Record<string, string>; onChange: (k: string, v: string) => void }) {
  const t = useT() as any;
  return (
    <CardWrap title={t('addressDetails') || "Address Details"} icon={MapPin} color={GREEN}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
        {([
          ['province',     t('province') || 'Province',     'select', [t('selectProvince') || 'Select Province', 'Koshi Province', 'Madhesh Province', 'Bagmati Province', 'Gandaki Province', 'Lumbini Province', 'Karnali Province', 'Sudurpashchim Province']],
          ['district',     t('district') || 'District',     'select', [t('selectDistrict') || 'Select District', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Nuwakot', 'Chitwan']],
          ['municipality', t('municipality') || 'Municipality', 'select', [t('selectMunicipality') || 'Select Municipality', 'Kathmandu Metropolitan City', 'Lalitpur Metropolitan City', 'Pokhara Metropolitan City']],
          ['ward',         t('wardNo') || 'Ward No.',     'select', Array.from({ length: 32 }, (_, i) => i === 0 ? (t('selectWard') || 'Select Ward') : `Ward ${i}`)],
          ['street',       t('streetAddress') || 'Street Address'],
        ] as const).map(([key, label, type, opts]) => (
          <div key={key} style={key === 'street' ? { gridColumn: '1 / -1' } : {}}>
            <label style={lbl}>{label}{req}</label>
            {type === 'select' ? (
              <select style={sel} value={data[key] || ''} onChange={(e) => onChange(key, e.target.value)}>
                {(opts as readonly string[]).map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input style={inp} value={data[key] || ''} onChange={(e) => onChange(key, e.target.value)} />
            )}
          </div>
        ))}
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#374151', marginTop: 14, cursor: 'pointer' }}>
        <input type="checkbox" style={{ accentColor: GREEN, width: 15, height: 15 }} />
        {t('sameAsPermanentAddress') || 'Same as Permanent Address'}
      </label>
    </CardWrap>
  )
}

// STEP 2 — Property Information
function StepProperty({ data, onChange }: { data: Record<string, string>; onChange: (k: string, v: string) => void }) {
  const t = useT() as any;
  return (
    <CardWrap title={t('propertyInfo') || "Property Information"} icon={Home} color="#F59E0B">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={lbl}>{t('propertyType') || 'Property Type'}{req}</label>
          <div style={{ display: 'flex', gap: 20 }}>
            {[t('residential') || 'Residential', t('commercial') || 'Commercial', t('industrial') || 'Industrial'].map((tVal) => (
              <label key={tVal} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13.5, color: '#374151', cursor: 'pointer' }}>
                <input type="radio" name="propertyType" checked={data.propertyType === tVal} onChange={() => onChange('propertyType', tVal)} style={{ accentColor: BLUE, width: 15, height: 15 }} />
                {tVal}
              </label>
            ))}
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
          <div>
            <label style={lbl}>{t('houseNumber') || 'House Number'}{req}</label>
            <input style={inp} value={data.houseNumber || ''} onChange={(e) => onChange('houseNumber', e.target.value)} />
          </div>
          <div>
            <label style={lbl}>{t('landArea') || 'Land Area (in Aana/Sq ft)'}{req}</label>
            <input style={inp} value={data.landArea || ''} onChange={(e) => onChange('landArea', e.target.value)} />
          </div>
          <div>
            <label style={lbl}>{t('noOfFloors') || 'Number of Floors'}{req}</label>
            <select style={sel} value={data.floors || ''} onChange={(e) => onChange('floors', e.target.value)}>
              {[t('selectFloors') || 'Select Floors', '1', '2', '3', '4', '5', '5+'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>{t('expectedUsage') || 'Expected Water Usage'}{req}</label>
            <select style={sel} value={data.usage || ''} onChange={(e) => onChange('usage', e.target.value)}>
              {[t('selectUsage') || 'Select Usage', t('usageLow') || 'Low (< 10 units)', t('usageMedium') || 'Medium (10–20 units)', t('usageHigh') || 'High (> 20 units)'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
      </div>
    </CardWrap>
  )
}

// STEP 3 — Upload Documents
function FileField({ label, fileKey, files, setFile }: { label: string; fileKey: string; files: Record<string, File | null>; setFile: (k: string, f: File | null) => void }) {
  const t = useT() as any;
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContainer: 'space-between', gap: 12 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', flexShrink: 0 }}>{label}{req}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        <button
          type="button"
          onClick={() => ref.current?.click()}
          style={{ height: 34, padding: '0 12px', border: `1px solid ${BORDER}`, borderRadius: 6, background: '#F9FAFB', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', color: '#374151' }}
        >
          {t('chooseFile') || 'Choose File'}
        </button>
        <input ref={ref} type="file" style={{ display: 'none' }} onChange={(e) => setFile(fileKey, e.target.files?.[0] ?? null)} />
        <span style={{ fontSize: 12, color: GRAY }}>
          {files[fileKey] ? files[fileKey]!.name : (t('noFileChosen') || 'No file chosen')}
        </span>
      </div>
    </div>
  )
}

function StepDocuments({ files, setFile }: { files: Record<string, File | null>; setFile: (k: string, f: File | null) => void }) {
  const t = useT() as any;
  return (
    <CardWrap title={t('uploadDocuments') || "Upload Documents"} icon={Upload} color={GREEN}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[
          [t('citizenshipCopy') || 'Citizenship Copy *',           'citizenship'],
          [t('houseOwnershipCertificate') || 'House Ownership Certificate *', 'ownership'],
          [t('passportPhoto') || 'Passport Size Photo *',         'photo'],
          [t('landTaxReceipt') || 'Land Tax Receipt *',            'taxReceipt'],
        ].map(([label, key]) => (
          <FileField key={key} label={label} fileKey={key} files={files} setFile={setFile} />
        ))}
      </div>
    </CardWrap>
  )
}

// STEP 4 — Review & Submit
function StepReview({ personal, address, property, onEdit, onSubmit }: {
  personal: Record<string, string>
  address: Record<string, string>
  property: Record<string, string>
  onEdit: (step: number) => void
  onSubmit: () => void
}) {
  const t = useT() as any;
  const [confirmed, setConfirmed] = useState(false)

  const section = (title: string, step: number, rows: [string, string][]) => (
    <div style={{ background: '#F9FAFB', borderRadius: 8, border: `1px solid ${BORDER}`, padding: '14px 16px' }}>
      <div style={{ display: 'flex', justifyContainer: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>{title}</p>
        <button onClick={() => onEdit(step)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: BLUE, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 600, marginLeft: 'auto' }}>
          <Edit2 size={12} /> {t('edit') || 'Edit'}
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px' }}>
        {rows.map(([l, v]) => v ? (
          <div key={l}>
            <span style={{ fontSize: 11, color: GRAY, display: 'block' }}>{l}</span>
            <span style={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>{v}</span>
          </div>
        ) : null)}
      </div>
    </div>
  )

  return (
    <CardWrap title={t('reviewSubmit') || "Review & Submit"} icon={ClipboardList} color={GREEN}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {section(t('personalDetails') || 'Personal Details', 0, [
          [t('fullName') || 'Full Name', personal.fullName],
          [t('fatherName') || "Father's Name", personal.fatherName],
          [t('phoneNumber') || 'Mobile', personal.mobile],
          [t('emailAddress') || 'Email', personal.email],
          [t('dob') || 'Date of Birth', personal.dob],
          [t('gender') || 'Gender', personal.gender],
        ])}
        {section(t('addressDetails') || 'Address Details', 1, [
          [t('province') || 'Province', address.province],
          [t('district') || 'District', address.district],
          [t('municipality') || 'Municipality', address.municipality],
          [t('ward') || 'Ward', address.ward],
          [t('streetAddress') || 'Street', address.street],
        ])}
        {section(t('propertyInfo') || 'Property Details', 2, [
          [t('propertyType') || 'Type', property.propertyType],
          [t('houseNumber') || 'House Number', property.houseNumber],
          [t('landArea') || 'Land Area', property.landArea],
          [t('noOfFloors') || 'Floors', property.floors],
          [t('expectedUsage') || 'Water Usage', property.usage],
        ])}
        <div style={{ background: '#F9FAFB', borderRadius: 8, border: `1px solid ${BORDER}`, padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContainer: 'space-between', alignItems: 'center', marginBottom: 4 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>{t('uploadedDocuments') || 'Uploaded Documents'}</p>
            <button onClick={() => onEdit(3)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: BLUE, display: 'flex', alignItems: 'center', gap: 4, fontSize: 12.5, fontWeight: 600, marginLeft: 'auto' }}>
              <Edit2 size={12} /> {t('edit') || 'Edit'}
            </button>
          </div>
          <p style={{ fontSize: 12, color: GRAY, margin: 0 }}>{t('docTypesSummary') || 'Citizenship, Ownership Certificate, Photo, Tax Receipt'}</p>
        </div>

        <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', marginTop: 4 }}>
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            style={{ accentColor: GREEN, width: 15, height: 15, marginTop: 2, flexShrink: 0 }}
          />
          <span style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>
            {t('confirmInfoCorrect') || 'I confirm that all information provided is correct to the best of my knowledge.'}
          </span>
        </label>

        <button
          onClick={() => { if (confirmed) onSubmit() }}
          disabled={!confirmed}
          style={{
            height: 46, width: '100%', background: confirmed ? GREEN : '#D1D5DB',
            color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
            cursor: confirmed ? 'pointer' : 'not-allowed', fontFamily: 'inherit',
          }}
        >
          {t('submitApplication') || 'Submit Application'}
        </button>
      </div>
    </CardWrap>
  )
}

// Success Step
function StepSuccess() {
  const t = useT() as any;
  const navigate = useNavigate()
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContainer: 'center', padding: 24 }}>
      <div style={{ background: '#fff', borderRadius: 16, border: `1px solid ${BORDER}`, padding: '48px 40px', textAlign: 'center', maxWidth: 440, boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContainer: 'center', margin: '0 auto 20px' }}>
          <CheckCircle size={36} color={GREEN} />
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: '0 0 10px' }}>{t('applicationSubmitted') || 'Application Submitted!'}</h2>
        <p style={{ fontSize: 14, color: GRAY, margin: '0 0 28px', lineHeight: 1.6 }}>
          {t('applicationSubmittedDesc') || 'Your new consumer registration application has been submitted. You will receive a confirmation once reviewed.'}
        </p>
        <button
          onClick={() => navigate('/consumer/login')}
          style={{ width: '100%', height: 46, background: GREEN, color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}
        >
          {t('goToLogin') || 'Go to Login'}
        </button>
      </div>
    </div>
  )
}

export default function NewConsumerFlow() {
  const t = useT() as any;
  const [step, setStep] = useState(0)
  const [personal, setPersonal] = useState<Record<string, string>>({})
  const [address,  setAddress]  = useState<Record<string, string>>({})
  const [property, setProperty] = useState<Record<string, string>>({ propertyType: 'Residential' })
  const [files,    setFiles]    = useState<Record<string, File | null>>({})
  const [done,     setDone]     = useState(false)

  const setFile = (k: string, f: File | null) => setFiles((prev) => ({ ...prev, [k]: f }))

  const upd = (setter: React.Dispatch<React.SetStateAction<Record<string, string>>>) =>
    (k: string, v: string) => setter((prev) => ({ ...prev, [k]: v }))

  if (done) return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', background: BG, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif" }}>
      <TopBar title={t('newConsumerTitle') || "New Consumer Registration"} />
      <Stepper current={4} />
      <StepSuccess />
    </div>
  )

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      background: BG, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif", overflow: 'hidden',
    }}>
      <TopBar title={t('newConsumerTitle') || "New Consumer Registration"} />
      <Stepper current={step} />

      <div style={{ flex: 1, overflow: 'auto', padding: '20px 24px' }}>
        {step === 0 && <StepPersonal data={personal} onChange={upd(setPersonal)} />}
        {step === 1 && <StepAddress  data={address}  onChange={upd(setAddress)} />}
        {step === 2 && <StepProperty data={property} onChange={upd(setProperty)} />}
        {step === 3 && <StepDocuments files={files} setFile={setFile} />}
        {step === 4 && (
          <StepReview
            personal={personal}
            address={address}
            property={property}
            onEdit={(s) => setStep(s)}
            onSubmit={() => setDone(true)}
          />
        )}

        {step < 4 && (
          <NavButtons
            step={step}
            total={5}
            onBack={() => setStep((s) => Math.max(0, s - 1))}
            onNext={() => setStep((s) => Math.min(4, s + 1))}
          />
        )}
      </div>
    </div>
  )
}
