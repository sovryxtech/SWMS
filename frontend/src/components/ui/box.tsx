import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'react'

export function Box({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('card', className)} {...props}>
      {children}
    </div>
  )
}
