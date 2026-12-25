import Icon from '@/components/atoms/Icon'
import TimeAgo from '@/components/atoms/TimeAgo'
import type { CoinEntryRowProps } from './CoinEntryRow.Types'

export default function CoinEntryRow({ icon, title, date, language, day, amount, spent = false }: CoinEntryRowProps) {
  return (
    <li className="flex items-center gap-element border-b border-muted py-element last:border-b-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-text-muted">
        <Icon name={icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{title}</span>
        {day ? <span className="text-xs text-text-muted">{day}</span> : <TimeAgo date={date} language={language} />}
      </span>
      <strong className={`shrink-0 font-heading text-lg ${spent ? 'text-text-muted' : 'text-success'}`}>{amount}</strong>
    </li>
  )
}
