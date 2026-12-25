import { logoPaths } from '@/utils/logoPaths'
import type { LogoProps } from './Logo.Types'

export default function Logo({ withName = false, compact = false }: LogoProps) {
  return (
    <span className="inline-flex items-center gap-element">
      <svg
        className="size-9 shrink-0"
        viewBox="0 0 64 64"
        {...(withName ? { 'aria-hidden': true } : { role: 'img', 'aria-label': 'Nioface' })}
      >
        <path className="fill-brand" d={logoPaths.ticket} />
        <path className="stroke-on-brand" d={logoPaths.letter} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={logoPaths.stubLean}>
          <path className="fill-gold" d={logoPaths.stub} />
          <path className="stroke-on-gold" d={logoPaths.stem} strokeWidth="7" strokeLinecap="round" />
        </g>
      </svg>
      {withName && <span className={`font-heading text-2xl font-extrabold text-text ${compact ? 'max-sm:sr-only' : ''}`}>Nioface</span>}
    </span>
  )
}
