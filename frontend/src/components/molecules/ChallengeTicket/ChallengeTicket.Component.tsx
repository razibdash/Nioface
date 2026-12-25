import { Link } from 'react-router'
import type { ChallengeTicketProps } from './ChallengeTicket.Types'

const notch = 'absolute right-24 size-4 translate-x-1/2 rounded-full bg-background'

export default function ChallengeTicket({ href, sponsor, title, lines, stub, kept = false, current = false }: ChallengeTicketProps) {
  return (
    <Link
      to={href}
      aria-current={current ? 'page' : undefined}
      className={`relative flex rounded-xl aria-[current=page]:ring-3 aria-[current=page]:ring-primary ${
        kept ? 'border-2 border-dashed border-stub-line bg-stub' : 'bg-ticket text-on-ticket'
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-tight p-card">
        <span className="text-sm">{sponsor}</span>
        <strong className="font-heading text-xl">{title}</strong>
        {lines.map((line) => (
          <span key={line} className="text-sm">
            {line}
          </span>
        ))}
      </span>
      <span
        className={`flex w-24 shrink-0 items-center justify-center border-l-2 border-dashed p-element text-center font-bold ${
          kept ? 'border-stub-line' : 'border-on-ticket'
        }`}
      >
        {kept ? stub : <span className="rounded-full bg-on-ticket px-element py-element text-sm text-ticket">{stub}</span>}
      </span>
      {!kept && (
        <>
          <span aria-hidden="true" className={`${notch} -top-2`} />
          <span aria-hidden="true" className={`${notch} -bottom-2`} />
        </>
      )}
    </Link>
  )
}
