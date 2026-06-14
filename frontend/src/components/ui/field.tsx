import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface FormFieldProps {
  label?: string
  htmlFor?: string
  error?: string
  help?: string
  className?: string
  children?: ReactNode
}

export function FormField({
  label,
  htmlFor,
  error,
  help,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <label htmlFor={htmlFor} className="filter-label">
          {label}
        </label>
      )}
      {children}
      {help && <p className="text-sm text-slate-500">{help}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
