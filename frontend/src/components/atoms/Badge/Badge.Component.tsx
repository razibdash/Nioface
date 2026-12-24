import type { BadgeProps } from './Badge.Types'

/** Unread count for chat and notifications. Shows nothing at zero. */
export default function Badge({ count, max = 99 }: BadgeProps) {
  if (count <= 0) return null

  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-like px-tight text-xs font-bold text-surface">
      {count > max ? `${max}+` : count}
    </span>
  )
}
