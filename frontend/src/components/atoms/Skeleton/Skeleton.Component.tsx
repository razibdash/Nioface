import type { SkeletonProps } from './Skeleton.Types'

/** Grey placeholder shown while content loads. */
export default function Skeleton({ width = '100%', height = 16, circle = false }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-testid="skeleton"
      className={`motion-safe:animate-pulse bg-muted ${circle ? 'rounded-full' : 'rounded-lg'}`}
      style={{ width, height }}
    />
  )
}
