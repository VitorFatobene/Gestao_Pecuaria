import { type LucideIcon } from 'lucide-react'
import { type ReactNode } from 'react'

type DetailsSectionProps = {
  title: string
  icon: LucideIcon
  tone: 'blue' | 'violet' | 'amber' | 'green' | 'cyan'
  children: ReactNode
  badge?: ReactNode
  className?: string
}

export function DetailsSection({ title, icon: Icon, tone, children, badge, className = '' }: DetailsSectionProps) {
  return (
    <section className={`details-section details-tone-${tone} ${className}`} aria-label={title}>
      <header className="details-section-header">
        <span className="details-section-icon"><Icon size={21} aria-hidden="true" /></span>
        <h3>{title}</h3>
        {badge != null && <span className="details-section-badge">{badge}</span>}
      </header>
      <div className="details-section-body">{children}</div>
    </section>
  )
}
