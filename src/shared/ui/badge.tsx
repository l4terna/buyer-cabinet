import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'accent' | 'pending' | 'solid'

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-subtle text-ink-secondary border border-line',
  accent: 'bg-accent-soft text-accent border border-accent-border',
  pending: 'bg-pending-bg text-pending-ink border border-pending-border',
  solid: 'bg-cta text-cta-ink border border-transparent',
}

type BadgeProps = {
  tone?: BadgeTone
  dot?: boolean
  children: ReactNode
  className?: string
}

export function Badge({ tone = 'neutral', dot = false, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current opacity-85"
        />
      )}
      {children}
    </span>
  )
}
