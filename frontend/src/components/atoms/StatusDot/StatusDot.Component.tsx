import type { StatusDotProps } from './StatusDot.Types'

export default function StatusDot({ online }: StatusDotProps) {
  return (
    <span
      role="img"
      aria-label={online ? 'Online' : 'Offline'}
      className={`inline-block size-3 shrink-0 rounded-full ${online ? 'bg-success' : 'bg-text-muted'}`}
    />
  )
}
