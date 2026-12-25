import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import type { PersonRowProps } from './PersonRow.Types'

export default function PersonRow({ name, href, note, actionLabel, following, onToggle }: PersonRowProps) {
  return (
    <li className="flex items-center gap-element py-tight">
      <Avatar name={name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <Link to={href} className="truncate text-sm leading-6 font-bold hover:underline">
          {name}
        </Link>
        <span className="truncate text-xs text-text-muted">{note}</span>
      </span>
      <Button size="sm" variant={following ? 'ghost' : 'action'} aria-pressed={following} onClick={onToggle}>
        {actionLabel}
      </Button>
    </li>
  )
}
