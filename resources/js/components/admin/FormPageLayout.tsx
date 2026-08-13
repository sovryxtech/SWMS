import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

const maxWidthClass = {
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  full: 'max-w-full',
} as const

interface FormPageLayoutProps {
  title: string
  description: string
  backTo: string
  children: ReactNode
  maxWidth?: keyof typeof maxWidthClass
  success?: { show: boolean; message: string; tone?: 'emerald' | 'rose' | 'blue' }
  error?: string | null
}

const successTone = {
  emerald: {
    border: 'border-emerald-100',
    icon: 'text-emerald-600',
    text: 'text-emerald-800',
  },
  rose: {
    border: 'border-rose-100',
    icon: 'text-rose-600',
    text: 'text-rose-800',
  },
  blue: {
    border: 'border-blue-100',
    icon: 'text-blue-600',
    text: 'text-blue-800',
  },
}

export function FormPageLayout({
  title,
  description,
  backTo,
  children,
  maxWidth = '5xl',
  success,
  error,
}: FormPageLayoutProps) {
  const navigate = useNavigate()
  const t = useT()
  const tone = successTone[success?.tone ?? 'emerald']

  return (
    <div className="-mx-5 -mt-5 md:-mx-6 md:-mt-6 lg:-mx-7 lg:-mt-7 min-h-full bg-slate-50 pb-6">
      <header className="bg-white border-b border-slate-200 px-5 py-3.5 md:px-6 flex items-center gap-3.5 shadow-sm">
        <button
          type="button"
          onClick={() => navigate(backTo)}
          className="w-9 h-9 shrink-0 rounded-lg border border-slate-200 bg-white flex items-center justify-center cursor-pointer hover:bg-slate-50 transition duration-150"
          aria-label={t('goBack')}
        >
          <ChevronLeft size={18} className="text-slate-600" />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">{title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        </div>
      </header>

      <div className={cn('mx-auto px-5 md:px-6 pt-5', maxWidthClass[maxWidth])}>
        {error && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </div>
        )}
        {children}
      </div>

      {success?.show && (
        <div
          className={cn(
            'fixed bottom-5 right-5 z-50 bg-white rounded-xl px-4 py-3 shadow-lg flex items-center gap-2.5',
            tone.border,
            'border',
          )}
        >
          <CheckCircle2 size={20} className={tone.icon} />
          <p className={cn('text-sm font-semibold', tone.text)}>{success.message}</p>
        </div>
      )}
    </div>
  )
}

interface FormSectionProps {
  eyebrow: string
  title: string
  accent?: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet'
  children: ReactNode
  className?: string
}

const accentColor = {
  blue: 'text-blue-600',
  emerald: 'text-emerald-600',
  amber: 'text-amber-600',
  rose: 'text-rose-600',
  violet: 'text-violet-600',
}

export function FormSection({ eyebrow, title, accent = 'blue', children, className }: FormSectionProps) {
  return (
    <section className={cn('bg-white rounded-2xl border border-slate-200 shadow-sm p-5', className)}>
      <div className="mb-4">
        <p className={cn('text-[11px] font-bold uppercase tracking-widest', accentColor[accent])}>{eyebrow}</p>
        <h2 className="text-base font-bold text-slate-900 mt-1.5">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-between gap-3 mt-5 flex-wrap">{children}</div>
}
