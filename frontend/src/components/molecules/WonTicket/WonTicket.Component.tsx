import type { WonTicketProps } from './WonTicket.Types'

export default function WonTicket({ title, detail }: WonTicketProps) {
  return (
    <div className="flex flex-col rounded-xl border-2 border-dashed border-stub-line bg-stub px-card py-element">
      <strong>{title}</strong>
      <span className="text-sm">{detail}</span>
    </div>
  )
}
