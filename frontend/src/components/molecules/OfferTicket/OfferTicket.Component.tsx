import type { OfferTicketProps } from './OfferTicket.Types'

/** An offer drawn as a coupon: what it is above the tear line, what you can do below. */
export default function OfferTicket({ title, detail, note, paused = false, stub }: OfferTicketProps) {
  return (
    <article
      className={`flex flex-col rounded-xl border-2 border-dashed border-stub-line ${paused ? 'bg-muted' : 'bg-stub'}`}
    >
      <div className="flex flex-col gap-tight p-card">
        <h3 className="font-heading text-xl font-bold">{title}</h3>
        {detail && <p>{detail}</p>}
        <p className="text-sm text-text-muted">{note}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-element border-t-2 border-dashed border-stub-line p-card">
        {stub}
      </div>
    </article>
  )
}
