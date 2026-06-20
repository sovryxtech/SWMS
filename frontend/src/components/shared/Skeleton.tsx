/**
 * Skeleton loading primitives.
 *
 * Usage guide:
 *   <Skeleton />              — single line/block
 *   <SkeletonText lines={3} /> — paragraph-style lines
 *   <SkeletonStatCard />       — stat card placeholder
 *   <SkeletonTableRows rows={6} cols={7} /> — table body rows
 *   <SkeletonChart />          — chart area placeholder
 */

import { cn } from '@/lib/utils'

// ── Base pulse block ──────────────────────────────────────────────────────────

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-slate-200', className)}
      aria-hidden="true"
    />
  )
}

// ── Text lines ────────────────────────────────────────────────────────────────

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn('h-3', i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full')}
        />
      ))}
    </div>
  )
}

// ── Stat card skeleton ────────────────────────────────────────────────────────

export function SkeletonStatCard({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-100 bg-white p-4 shadow-sm',
        className,
      )}
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-3 w-14" />
        </div>
        <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
      </div>
    </div>
  )
}

// ── Table rows skeleton ───────────────────────────────────────────────────────

export function SkeletonTableRows({
  rows = 5,
  cols = 5,
  className,
}: {
  rows?: number
  cols?: number
  className?: string
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className={cn('border-b border-slate-100', className)} aria-hidden="true">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className="px-4 py-3.5">
              <Skeleton className={cn('h-3.5', c === 0 ? 'w-20' : c === cols - 1 ? 'w-16' : 'w-full max-w-[120px]')} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

// ── Chart skeleton ────────────────────────────────────────────────────────────

export function SkeletonChart({ height = 260, className }: { height?: number; className?: string }) {
  return (
    <div
      className={cn('w-full animate-pulse overflow-hidden rounded-lg', className)}
      style={{ height }}
      aria-hidden="true"
    >
      {/* Y-axis stubs */}
      <div className="flex h-full gap-2 px-2 pb-6 pt-2">
        <div className="flex w-8 flex-col justify-between py-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-2.5 w-full rounded bg-slate-200" />
          ))}
        </div>
        {/* Bar stubs */}
        <div className="flex flex-1 items-end gap-1.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-slate-200"
              style={{ height: `${30 + ((i * 17 + 40) % 60)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Donut / pie skeleton ──────────────────────────────────────────────────────

export function SkeletonDonut({ size = 140, className }: { size?: number; className?: string }) {
  return (
    <div
      className={cn('animate-pulse', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <div
        className="rounded-full bg-slate-200"
        style={{ width: size, height: size, boxShadow: `inset 0 0 0 ${size * 0.22}px white` }}
      />
    </div>
  )
}

// ── Generic card skeleton ─────────────────────────────────────────────────────

export function SkeletonCard({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div
      className={cn('rounded-2xl border border-slate-100 bg-white p-5 shadow-sm', className)}
      aria-hidden="true"
    >
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-7 w-20 rounded-lg" />
      </div>
      <SkeletonText lines={rows} />
    </div>
  )
}
