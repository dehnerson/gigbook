import { Link } from '@tanstack/react-router'
import type { LinkOptions } from '@tanstack/react-router'
import { cn } from 'cn'
import type * as React from 'react'

export function CollectionCard({
  leading,
  trailing,
  title,
  children,
  footer,
  actions,
  linkOptions,
}: {
  leading?: React.ReactNode
  trailing?: React.ReactNode
  title: React.ReactNode
  children?: React.ReactNode
  footer?: React.ReactNode
  actions?: React.ReactNode
  linkOptions: LinkOptions
}) {
  return (
    <li className="group relative flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/15">
      <div className="flex min-w-0 items-start gap-3">
        {leading ? <div className="shrink-0">{leading}</div> : null}
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <Link
              {...linkOptions}
              className="block min-w-0 truncate text-lg font-semibold outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
            >
              {title}
            </Link>
            {trailing ? (
              <div className="relative z-10 shrink-0">{trailing}</div>
            ) : null}
          </div>
          {children ? (
            <div className="text-sm text-muted-foreground">{children}</div>
          ) : null}
        </div>
      </div>
      {footer || actions ? (
        <div className="flex items-end gap-3">
          {footer ? <div className="min-w-0 flex-1">{footer}</div> : null}
          {actions ? (
            <div className={cn('relative z-10 shrink-0', !footer && 'ml-auto')}>
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}
