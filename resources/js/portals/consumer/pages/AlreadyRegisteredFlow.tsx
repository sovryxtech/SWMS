import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Search,
  Info, AlertCircle, Droplets, Loader2,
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
  const t = useT() as any;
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

function Label({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 12, fontWeight: 700, color: GRAY, margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{children}</p>
}
function Value({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 13.5, color: '#111827', margin: 0, fontWeight: 500 }}>{children}</p>
}

// ─── STEP 1 — Find Connection ─────────────────────────────────
function Step1FindConnection() {
  const t = useT() as any;
  const navigate = useNavigate()
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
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
            onClick={() => navigate(`/forgot-password?email=${encodeURIComponent(selected.email ?? '')}`)}
            style={{
              marginTop: 20, width: '100%', height: 46, background: BLUE, color: '#fff',
              border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {t('forgotPassword')} <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

// ─── MAIN ────────────────────────────────────────────────────
export default function AlreadyRegisteredFlow() {
  const t = useT() as any;

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column',
      background: BG, fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      overflow: 'hidden',
    }}>
      <TopBar title={t('alreadyRegistered')} />
      <Step1FindConnection />
    </div>
  )
}
