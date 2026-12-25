import Avatar from '@/components/atoms/Avatar'
import Icon from '@/components/atoms/Icon'
import type { StandingRowProps } from './StandingRow.Types'

export default function StandingRow({ rank, name, detail, likes, likesLabel, mine = false }: StandingRowProps) {
  return (
    <li
      aria-current={mine || undefined}
      className={`flex items-center gap-element rounded-xl p-element ${
        mine ? 'border-2 border-dashed border-stub-line bg-stub' : 'border border-muted bg-surface'
      }`}
    >
      <strong className="w-8 text-center font-heading text-xl">{rank}</strong>
      <Avatar name={name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="truncate">{name}</strong>
        {detail && <span className="truncate text-sm text-text-muted">{detail}</span>}
      </span>
      <span className="flex items-center gap-tight text-sm text-text-muted" title={likesLabel}>
        <Icon name="heart" />
        <span className="sr-only">{likesLabel}: </span>
        {likes}
      </span>
    </li>
  )
}
