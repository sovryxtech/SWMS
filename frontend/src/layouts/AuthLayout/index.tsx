import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { useT, type TranslationKeys } from '@/i18n'
import { getPublicPortalBundle, defaultPortalBundle } from '@/services/portalManagement'
import type { PortalBundle } from '@/services/portalManagement'
import swmsLogoIcon from '@/assets/swms-logo-icon.png'
import { LanguageToggle } from '@/components/shared/LanguageToggle'

const SERVICE_NAME_KEY: Record<string, TranslationKeys> = {
  'Bill Inquiry': 'billInquiry',
  'Online Payment': 'onlinePayment',
  'Complaint Registration': 'complaintRegistration',
  'Track Complaint': 'trackComplaint',
  'Downloads': 'downloads',
  'Water Schedule': 'waterSchedule',
};

const HERO_TITLE_KEY: Record<string, TranslationKeys> = {
  'Smart Water Management System (SWMS)': 'appFullNameWithAbbr',
};

const HERO_DESC_KEY: Record<string, TranslationKeys> = {
  'Integrated digital platform for water supply management, billing, meter reading, revenue collection, and consumer services.': 'appDescription',
};

function formatStat(value: number): string {
  if (value >= 1_000_000) return `Rs. ${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(0).replace(/\.0$/, '')}+`
  return String(value)
}

export function AuthLayout() {
  const t = useT()
  const [bundle, setBundle] = useState<PortalBundle | null>(null)

  useEffect(() => {
    getPublicPortalBundle().then(setBundle)
  }, [])

  const h = bundle?.homepage ?? defaultPortalBundle.homepage
  const s = bundle?.stats ?? defaultPortalBundle.stats
  const features = (bundle?.quick_services ?? defaultPortalBundle.quick_services).map((qs) => qs.service_name as string)
  const statsData = [
    { value: formatStat(Number(s.total_consumers ?? 0)), label: t('consumers') },
    { value: formatStat(Number(s.active_connections ?? 0)), label: t('connections') },
    { value: `${s.online_payments_pct ?? 0}%`, label: t('onlinePayments') },
    { value: `${s.complaints_resolved_pct ?? 0}%`, label: t('resolved') },
  ]

  return (
    <div className="flex flex-col md:flex-row w-screen min-h-screen md:h-screen overflow-auto md:overflow-hidden font-sans">
      {/* ════════════════════════════════
          LEFT PANEL  60%  (hidden on mobile)
      ════════════════════════════════ */}
      <aside className="hidden md:flex relative w-full md:w-[60%] min-h-[300px] md:min-h-screen flex-col overflow-hidden flex-shrink-0">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=1200&q=80&fit=crop"
            alt="Water facility"
            className="w-full h-full object-cover"
            style={{ objectPosition: 'center 40%' }}
            onError={(e) => {
              const el = e.currentTarget as HTMLImageElement
              el.src = 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80&fit=crop'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[rgba(15,23,42,0.88)] via-[rgba(30,58,138,0.75)] to-[rgba(37,99,235,0.55)]" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-center px-8 lg:px-14 xl:px-16 py-12 text-white">
          <h1 className="text-[28px] lg:text-[34px] xl:text-[38px] font-extrabold leading-tight tracking-tight mb-1.5">
            {(() => { const v = String(h.hero_title ?? ''); const k = HERO_TITLE_KEY[v]; return k ? t(k) : v })()}
          </h1>
          <p className="text-[15px] lg:text-[16px] xl:text-[18px] text-white/70 font-medium mb-8">
            {(() => { const v = String(h.hero_description ?? ''); const k = HERO_DESC_KEY[v]; return k ? t(k) : v })()}
          </p>

          <div className="flex flex-col gap-2.5 mb-10">
            {features.map((f) => (
              <div key={f} className="flex items-center gap-3">
                <CheckCircle size={20} className="lg:w-[22px] lg:h-[22px]" color="#10B981" strokeWidth={2.5} />
                <span className="text-[15px] lg:text-[17px] text-white/90 font-medium">{f in SERVICE_NAME_KEY ? t(SERVICE_NAME_KEY[f]) : f}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-3 lg:gap-3.5 max-w-[600px]">
            {statsData.map((s) => (
              <div key={s.label} className="bg-white/10 backdrop-blur rounded-xl lg:rounded-[14px] px-3 py-3.5 lg:p-4 text-center border border-white/15">
                <div className="text-[20px] lg:text-[24px] font-extrabold leading-tight">{s.value}</div>
                <div className="text-[11px] lg:text-[13px] text-white/70 mt-0.5 lg:mt-[3px]">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ════════════════════════════════
          RIGHT PANEL  40%  (full width on mobile)
      ════════════════════════════════ */}
      <main className="flex-1 w-full md:w-auto min-h-screen md:h-screen flex flex-col items-center justify-center bg-[#F0F4F8] overflow-auto relative px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="absolute top-4 right-4 z-50">
          <LanguageToggle />
        </div>

        {/* Mobile header - only visible on small screens */}
        <div className="md:hidden w-full flex items-center justify-center gap-2.5 pt-6 pb-2">
          <img src={swmsLogoIcon} alt="SWMS" className="h-8 w-auto object-contain" />
          <span className="text-sm font-bold text-[#2563EB]">{t('municipality')}</span>
        </div>

        <div className="flex-1 flex items-center justify-center w-full max-w-[95vw] sm:max-w-[520px] py-4 px-0">
          <Outlet />
        </div>

        <div className="pb-4 md:pb-4 text-center text-[11px] text-[#94A3B8]">
          <p className="m-0">{t('copyrightText')}</p>
        </div>
      </main>
    </div>
  )
}
