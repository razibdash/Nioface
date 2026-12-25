import type { ReviewCardProps } from './ReviewCard.Types'

/** One thing waiting for a decision. */
export default function ReviewCard({ title, tag, lines, actions }: ReviewCardProps) {
  return (
    <article className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
      <div className="flex items-start justify-between gap-element">
        <h3 className="min-w-0 font-bold wrap-break-word">{title}</h3>
        {tag && <span className="shrink-0 rounded-full bg-muted px-element py-tight text-sm font-medium">{tag}</span>}
      </div>
      {lines.map((line, index) => (
        <p key={index} className={index ? 'text-sm text-text-muted' : 'wrap-break-word'}>
          {line}
        </p>
      ))}
      <div className="flex flex-wrap gap-element">{actions}</div>
    </article>
  )
}
