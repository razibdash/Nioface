import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import type { PersonCardProps } from './PersonCard.Types'

export default function PersonCard(props: PersonCardProps) {
  return (
    <li className="flex min-w-0 flex-col items-center gap-element rounded-xl border border-muted bg-surface p-card text-center">
      <Avatar name={props.name} size={72} />
      <strong className="max-w-full truncate">{props.name}</strong>
      {/* Two lines are kept even for a short bio, so buttons line up across the row. */}
      <p className="line-clamp-2 min-h-10 text-sm">{props.bio}</p>
      <span className="max-w-full truncate text-xs text-text-muted">{props.note}</span>
      <div className="mt-auto flex w-full flex-col gap-element">
        <Button size="sm" fullWidth variant={props.following ? 'ghost' : 'action'} aria-pressed={props.following} onClick={props.onToggle}>
          {props.followLabel}
        </Button>
        <Link to={props.href} className="rounded-lg border border-muted px-element py-tight text-sm font-medium hover:bg-muted">
          {props.viewLabel}
        </Link>
      </div>
    </li>
  )
}
