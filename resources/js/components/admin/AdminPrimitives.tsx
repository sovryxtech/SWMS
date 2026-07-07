import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { ChevronLeft, ChevronRight, Eye, Pencil, RefreshCw, Search, SlidersHorizontal, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

type Tone = 'blue' | 'emerald' | 'amber' | 'rose' | 'violet' | 'cyan' | 'slate'

const toneClasses: Record<Tone, string> = {
  blue: 'bg-blue-50 text-blue-600 ring-blue-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  cyan: 'bg-cyan-50 text-cyan-600 ring-cyan-100',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
}

interface SectionHeaderProps {
  title: string
  description?: string
  actions?: ReactNode
}

export function SectionHeader({ title, description, actions }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

interface MetricCardProps {
  label: string
  value: string | number
  helper?: ReactNode
  icon: LucideIcon
  tone?: Tone
}

export function MetricCard({ label, value, helper, icon: Icon, tone = 'blue' }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 truncate text-xl font-bold text-slate-900">{value}</p>
          {helper && <div className="mt-1.5 text-xs text-slate-500">{helper}</div>}
        </div>
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1', toneClasses[tone])}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  )
}

interface PanelProps {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  footer?: ReactNode
  className?: string
}

export function Panel({ title, description, actions, children, footer, className }: PanelProps) {
  const hasHeader = title || description || actions

  return (
    <section className={cn('overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm', className)}>
      {hasHeader && (
        <div className="flex flex-col gap-2.5 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {title && <h3 className="text-sm font-semibold text-slate-900">{title}</h3>}
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
      {footer && <div className="border-t border-slate-100 bg-white px-4 py-2.5">{footer}</div>}
    </section>
  )
}

export function Toolbar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2.5 border-b border-slate-100 bg-slate-50/80 px-4 py-3 lg:flex-row lg:items-center', className)}>
      {children}
    </div>
  )
}

// ── FilterPanel ───────────────────────────────────────────────────────────────
// Two-row filter layout: full-width search on top, labeled dropdowns + action
// buttons on the bottom row. Matches the design seen on the Payments page.

interface FilterPanelProps {
  /** Full-width search input value */
  searchValue: string
  /** Called on every keystroke in the search input */
  onSearchChange: (value: string) => void
  /** Placeholder text for the search input */
  searchPlaceholder?: string
  /** Called when the Search button is clicked (or Enter is pressed) */
  onSearch?: () => void
  /** Called when the Reset button is clicked */
  onReset?: () => void
  /** Labeled dropdowns and any extra controls rendered between the dropdowns and the action buttons */
  filters?: ReactNode
  /** Extra action buttons added after Search/Reset (e.g. Export, Advanced Filter) */
  extraActions?: ReactNode
  /** Title shown in the panel header with a search icon */
  title?: string
  className?: string
}

export function FilterPanel({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  onSearch,
  onReset,
  filters,
  extraActions,
  title,
  className,
}: FilterPanelProps) {
  const t = useT()
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white shadow-sm', className)}>
      {/* Panel header */}
      <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3">
        <Search className="h-4 w-4 text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-800">{title ?? t('search')}</h3>
      </div>

      {/* Filter body */}
      <div className="space-y-3 px-5 pb-4 pt-4">
        {/* Row 1 – search input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch?.()}
            placeholder={searchPlaceholder ?? t('searchPlaceholder')}
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-700 outline-none placeholder:text-slate-400 transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Row 2 – dropdowns + action buttons */}
        <div className="flex flex-wrap items-end gap-3">
          {filters}

          <div className="ml-auto flex items-center gap-2">
            {onSearch && (
              <button
                type="button"
                onClick={onSearch}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Search className="h-3.5 w-3.5" /> {t('search')}
              </button>
            )}
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" /> {t('reset')}
              </button>
            )}
            {extraActions}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── FilterPanelSelect ─────────────────────────────────────────────────────────
// A labeled dropdown intended to be used inside FilterPanel's `filters` prop.

interface FilterPanelSelectOption {
  value: string
  label: string
}

interface FilterPanelSelectProps {
  label: string
  value: string
  options: (string | FilterPanelSelectOption)[]
  onChange: (value: string) => void
  className?: string
}

export function FilterPanelSelect({ label, value, options, onChange, className }: FilterPanelSelectProps) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
      >
        {options.map((o) => {
          const optVal = typeof o === 'string' ? o : o.value
          const optLabel = typeof o === 'string' ? o : o.label
          return (
            <option key={optVal} value={optVal}>
              {optLabel}
            </option>
          )
        })}
      </select>
    </div>
  )
}

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  className?: string
}

export function SearchBox({ value, onChange, placeholder, className }: SearchBoxProps) {
  return (
    <div className={cn('relative min-w-[220px] flex-1', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
        type="search"
      />
    </div>
  )
}

interface FilterSelectProps {
  label?: string
  value: string
  options: string[]
  onChange: (value: string) => void
  className?: string
}

export function FilterSelect({ label, value, options, onChange, className }: FilterSelectProps) {
  return (
    <label className={cn('min-w-[160px]', className)}>
      {label && <span className="mb-1 block text-[11px] font-semibold text-slate-500">{label}</span>}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

interface SegmentedTabsProps<T extends string> {
  items: { value: T; label: string; icon?: LucideIcon }[]
  value: T
  onChange: (value: T) => void
}

export function SegmentedTabs<T extends string>({ items, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
      {items.map((item) => {
        const Icon = item.icon
        const active = item.value === value

        return (
          <button
            key={item.value}
            type="button"
            onClick={() => onChange(item.value)}
            className={cn(
              'inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-semibold transition',
              active ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50',
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

export function IconButton({
  label,
  children,
  className,
  onClick,
}: {
  label: string
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn('inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600', className)}
    >
      {children}
    </button>
  )
}

interface RowActionsProps {
  label?: string
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
}

export function RowActions({ onView, onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="flex items-center gap-1.5">
      {onView && (
        <button type="button" onClick={onView}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100">
          <Eye className="h-3.5 w-3.5" /> View
        </button>
      )}
      {onEdit && (
        <button type="button" onClick={onEdit}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-100">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
      )}
      {onDelete && (
        <button type="button" onClick={onDelete}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100">
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      )}
    </div>
  )
}

interface TableFooterProps {
  from: number
  to: number
  total: number
  page?: number
  pages?: number
  onPageChange?: (page: number) => void
}

export function TableFooter({ from, to, total = 0, page = 1, pages = 1, onPageChange }: TableFooterProps) {
  const visiblePages = (() => {
    if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1)
    const start = Math.max(1, Math.min(page - 2, pages - 4))
    const end = Math.min(pages, start + 4)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  })()

  return (
    <div className="flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <span>
        Showing {from} to {to} of {total.toLocaleString()} entries
      </span>
      {pages > 1 && onPageChange && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {visiblePages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={cn(
                'h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition',
                p === page ? 'bg-blue-600 text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              )}
            >
              {p}
            </button>
          ))}
          {pages > 5 && page < pages - 2 && (
            <>
              <span className="px-1 text-slate-400">...</span>
              <button type="button" onClick={() => onPageChange(pages)} className="h-8 min-w-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                {pages}
              </button>
            </>
          )}
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => onPageChange(page + 1)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
