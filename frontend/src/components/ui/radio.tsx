import { cn } from '@/lib/utils'
import type { InputHTMLAttributes } from 'react'

interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Radio({ className, label, id, ...props }: RadioProps) {
  return (
    <label className={cn('flex items-center gap-2', className)} htmlFor={id}>
      <input id={id} type="radio" className="form-checkbox" {...props} />
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </label>
  )
}
