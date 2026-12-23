import type { AccordionProps } from './Accordion.Types'

export default function Accordion({ title, children }: AccordionProps) {
  return (
    <details className="rounded-xl border border-muted bg-surface">
      <summary className="cursor-pointer p-card">{title}</summary>
      <div className="px-card pb-card">{children}</div>
    </details>
  )
}
