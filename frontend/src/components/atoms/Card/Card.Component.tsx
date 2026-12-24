import type { CardProps } from './Card.Types'

export default function Card({ children }: CardProps) {
  return (
    <div className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
      {children}
    </div>
  )
}
