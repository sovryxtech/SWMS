import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  subtitle?: string
  breadcrumb?: string
  actions?: ReactNode
  action?: ReactNode
  className?: string
}

export function PageHeader({ title, description, subtitle, breadcrumb, actions, action }: PageHeaderProps) {
  const desc = subtitle ?? description
  const actionSlot = action ?? actions
  return (
    <div className="page-header">
      <div>
        {breadcrumb && (
          <p style={{ fontSize: '11px', color: '#9ca3af', marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {breadcrumb.split('/').map((part, i, arr) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {i > 0 && <span style={{ color: '#d1d5db' }}>/</span>}
                <span style={i === arr.length - 1 ? { color: '#1a56db', fontWeight: 600 } : { color: '#6b7280' }}>
                  {part.trim()}
                </span>
              </span>
            ))}
          </p>
        )}
        <h1 style={{ fontSize: '18px', fontWeight: 700, color: '#111827' }}>{title}</h1>
        {desc && (
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>{desc}</p>
        )}
      </div>
      {actionSlot && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>{actionSlot}</div>
      )}
    </div>
  )
}
