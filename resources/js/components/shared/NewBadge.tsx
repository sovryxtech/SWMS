import { useState } from 'react'

const MS_7_DAYS = 7 * 24 * 60 * 60 * 1000

export function NewBadge({ date }: { date?: string | null }) {
  const [now] = useState(() => Date.now())
  if (!date) return null
  if (now - new Date(date).getTime() > MS_7_DAYS) return null
  return (
    <span className="ml-1.5 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-700 ring-1 ring-emerald-200/50">
      New
    </span>
  )
}
