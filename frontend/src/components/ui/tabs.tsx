import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface TabItem {
  key: string
  label: string
  content: ReactNode
}

interface TabsProps {
  items: TabItem[]
  activeKey: string
  onChange: (key: string) => void
  className?: string
}

export function Tabs({ items, activeKey, onChange, className }: TabsProps) {
  const activeItem = items.find((item) => item.key === activeKey) ?? items[0]

  return (
    <div className={cn('space-y-4', className)}>
      <div className="tab-bar">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={cn('tab-btn', item.key === activeKey && 'active')}
            onClick={() => onChange(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div>{activeItem.content}</div>
    </div>
  )
}
