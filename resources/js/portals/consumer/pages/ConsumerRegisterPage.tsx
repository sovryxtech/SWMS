import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Users, UserPlus } from 'lucide-react'
import { useT } from '@/i18n'

export default function ConsumerRegisterPage() {
  const t = useT() as any;
  const navigate = useNavigate()

  const alreadyFeatures = [
    t('searchByConsumerIdFeature'),
    t('searchByMobileFeature'),
    t('searchByMeterFeature'),
    t('viewExistingDetails'),
  ]
  const newFeatures = [
    t('newConnectionRegistration'),
    t('fillPersonalAddress'),
    t('uploadDocuments'),
    t('submitApplication'),
  ]

  return (
    <div className="w-full max-w-[520px]">

      <div className="px-5 sm:px-10 pt-8 sm:pt-10 pb-7 sm:pb-9" style={{
        background: '#FFFFFF',
        borderRadius: 16,
        border: '1px solid #E5E7EB',
        boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 32 }}>
          {/* Icon circle */}
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: '#EFF6FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}>
            <UserPlus size={36} color="#2563EB" strokeWidth={1.8} />
          </div>
          <h1 style={{
            fontSize: 24,
            fontWeight: 800,
            color: '#111827',
            margin: 0,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            textAlign: 'center',
          }}>
            {t('chooseRegistrationType')}
          </h1>
          <p style={{ fontSize: 14, color: '#9CA3AF', margin: '8px 0 0', textAlign: 'center' }}>
            {t('selectHowToContinue')}
          </p>
        </div>

        {/* ── Two option cards ── */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-4">

          {/* Already Registered */}
          <div style={{
            flex: 1,
            border: '1.5px solid #BFDBFE',
            borderRadius: 12,
            padding: '24px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            background: '#FFFFFF',
            minWidth: 0,
          }}>
            {/* icon */}
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#EFF6FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <Users size={30} color="#2563EB" strokeWidth={1.7} />
            </div>

            <h2 style={{
              fontSize: 16,
              fontWeight: 700,
              color: '#2563EB',
              textAlign: 'center',
              margin: '0 0 8px',
            }}>
              {t('alreadyRegistered')}
            </h2>
            <p style={{
              fontSize: 12.5,
              color: '#6B7280',
              textAlign: 'center',
              margin: '0 0 16px',
              lineHeight: 1.5,
            }}>
              {t('alreadyRegisteredDesc')}
            </p>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {alreadyFeatures.map((f) => (
                <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12.5, color: '#374151', lineHeight: 1.4 }}>
                  <CheckCircle2 size={14} color="#2563EB" style={{ flexShrink: 0, marginTop: 1 }} />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => navigate('/consumer/register/already')}
              style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                width: '100%',
                height: 46,
                borderRadius: 8,
                border: 'none',
                background: '#2563EB',
                color: '#FFFFFF',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#1D4ED8')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#2563EB')}
            >
              {t('continueBtn')} <ArrowRight size={15} />
            </button>
          </div>

          {/* New Consumer */}
          <div style={{
            flex: 1,
            border: '1.5px solid #BBF7D0',
            borderRadius: 12,
            padding: '24px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            background: '#FFFFFF',
            minWidth: 0,
          }}>
            {/* icon */}
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#F0FDF4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}>
              <UserPlus size={30} color="#16A34A" strokeWidth={1.7} />
            </div>

            <h2 style={{
              fontSize: 16,
              fontWeight: 700,
              color: '#16A34A',
              textAlign: 'center',
              margin: '0 0 8px',
            }}>
              {t('newConsumerTitle')}
            </h2>
            <p style={{
              fontSize: 12.5,
              color: '#6B7280',
              textAlign: 'center',
              margin: '0 0 16px',
              lineHeight: 1.5,
            }}>
              {t('newConsumerDesc')}
            </p>

            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 18px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {newFeatures.map((f) => (
                <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 12.5, color: '#374151', lineHeight: 1.4 }}>
                  <CheckCircle2 size={14} color="#16A34A" style={{ flexShrink: 0, marginTop: 1 }} />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => navigate('/consumer/register/form')}
              style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                width: '100%',
                height: 46,
                borderRadius: 8,
                border: 'none',
                background: '#16A34A',
                color: '#FFFFFF',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#15803D')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#16A34A')}
            >
              {t('registerNewBtn')} <ArrowRight size={15} />
            </button>
          </div>

        </div>
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign: 'center', marginTop: 20, lineHeight: 1.8 }}>
        <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>
          © 2026 Sovryxtech Company. All rights reserved.
        </p>
        <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0, display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <a href="#" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 500 }}>{t('privacyPolicy') || 'Privacy Policy'}</a>
          <span>|</span>
          <a href="#" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 500 }}>{t('termsOfUse')}</a>
          <span>|</span>
          <a href="#" style={{ color: '#2563EB', textDecoration: 'none', fontWeight: 500 }}>{t('contactUs')}</a>
        </p>
      </div>
    </div>
  )
}
