import { cn } from '@/lib/utils'
import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ className, label, error, id, ...props }: InputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {label && (
        <label htmlFor={id} className="filter-label">{label}</label>
      )}
      <input
        id={id}
        className={cn('form-input', className)}
        style={error ? { borderColor: '#e02424' } : undefined}
        {...props}
      />
      {error && <p style={{ fontSize: '11px', color: '#e02424' }}>{error}</p>}
    </div>
  )
}
