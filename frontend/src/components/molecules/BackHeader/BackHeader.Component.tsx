import { Link } from 'react-router'
import Icon from '@/components/atoms/Icon'
import type { BackHeaderProps } from './BackHeader.Types'

export default function BackHeader({ to, title, backLabel, level = 1 }: BackHeaderProps) {
  const Title = `h${level}` as const

  return (
    <header className="flex items-center gap-element">
      <Link to={to} aria-label={backLabel} title={backLabel} className="flex rounded-full p-element hover:bg-muted">
        <Icon name="back" />
      </Link>
      <Title className="text-xl font-bold">{title}</Title>
    </header>
  )
}
