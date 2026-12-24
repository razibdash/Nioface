import { logoPaths } from '@/utils/logoPaths'
import type { PageLoaderProps } from './PageLoader.Types'

/** The logo, with its stub tearing off and joining again. */
export default function PageLoader({ label }: PageLoaderProps) {
  return (
    // Centred on the screen, with clicks passing through to the menu underneath.
    // Fades in late, so a page that arrives at once shows no flash of loader.
    <div role="status" className="pointer-events-none fixed inset-0 flex animate-appear flex-col items-center justify-center gap-card">
      <svg className="size-16 overflow-visible" viewBox="0 0 64 64" aria-hidden="true">
        <path className="fill-brand" d={logoPaths.ticket} />
        <path className="stroke-on-brand" d={logoPaths.letter} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <g className="origin-bottom-left [transform-box:fill-box] motion-safe:animate-tear">
          <path className="fill-gold" d={logoPaths.stub} />
          <path className="stroke-on-gold" d={logoPaths.stem} strokeWidth="7" strokeLinecap="round" />
        </g>
      </svg>
      <span className="text-sm text-text-muted">{label}</span>
    </div>
  )
}
