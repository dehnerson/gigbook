import { createLink } from '@tanstack/react-router'
import { cn } from 'cn'
import { ChevronRightIcon } from 'lucide-react'
import * as React from 'react'
import { Button, ButtonLink } from '@/components/ui/button'

const CrumbAnchor = React.forwardRef<
  HTMLAnchorElement,
  React.AnchorHTMLAttributes<HTMLAnchorElement>
>(({ className, ...props }, ref) => (
  <a
    ref={ref}
    className={cn(
      'truncate text-muted-foreground transition-colors hover:text-foreground',
      className,
    )}
    {...props}
  />
))

export const Crumb = createLink(CrumbAnchor)

export function Breadcrumbs({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const crumbs = React.Children.toArray(children)
  if (crumbs.length === 0) return null
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        'flex min-w-0 items-center gap-1 text-sm *:min-w-0',
        className,
      )}
    >
      {crumbs.map((crumb, index) => (
        <React.Fragment key={index}>
          {index > 0 ? (
            <ChevronRightIcon className="size-3.5 shrink-0 text-muted-foreground/60" />
          ) : null}
          {crumb}
        </React.Fragment>
      ))}
    </nav>
  )
}

export function HeaderActions({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 max-w-full flex-wrap items-center gap-2',
        className,
      )}
    >
      {children}
    </div>
  )
}

type HeaderSize = 'lg' | 'icon-lg'

const headerGrow =
  'sm:h-11 sm:gap-2 sm:rounded-xl sm:px-5 sm:text-base sm:has-data-[icon=inline-end]:pr-4 sm:has-data-[icon=inline-start]:pl-4'
const headerIconGrow = 'sm:size-11 sm:rounded-xl'

export function HeaderButton({
  size = 'lg',
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'size'> & { size?: HeaderSize }) {
  return (
    <Button
      size={size === 'icon-lg' ? 'icon' : 'default'}
      className={cn(size === 'lg' ? headerGrow : headerIconGrow, className)}
      {...props}
    />
  )
}

function HeaderButtonLinkImpl({
  size,
  className,
  ...props
}: React.ComponentProps<typeof ButtonLink>) {
  const headerSize = size ?? 'lg'
  return (
    <ButtonLink
      {...props}
      size={
        headerSize === 'icon-lg'
          ? 'icon'
          : headerSize === 'lg'
            ? 'default'
            : headerSize
      }
      className={cn(
        headerSize === 'lg' && headerGrow,
        headerSize === 'icon-lg' && headerIconGrow,
        className,
      )}
    />
  )
}

export const HeaderButtonLink = HeaderButtonLinkImpl as typeof ButtonLink

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
  className,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  breadcrumbs?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <header
      className={cn('mb-6 min-w-0 space-y-2 sm:mb-8 sm:space-y-3', className)}
    >
      <Breadcrumbs>{breadcrumbs}</Breadcrumbs>
      <div className="flex min-w-0 flex-wrap justify-between gap-4 items-center">
        <div className="min-w-0">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">
              {title}
            </h1>
            {subtitle ? (
              <div className="text-base text-muted-foreground">{subtitle}</div>
            ) : null}
          </div>
        </div>
        {actions ? <HeaderActions>{actions}</HeaderActions> : null}
      </div>
    </header>
  )
}

export function SectionTitle({
  children,
  action,
  className,
}: {
  children: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn('mb-3 flex items-center justify-between gap-3', className)}
    >
      <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
        {children}
      </h2>
      {action}
    </div>
  )
}
