import Icon from '@/components/atoms/Icon'
import type { BadgeTileProps } from './BadgeTile.Types'

export default function BadgeTile({ name, note, earned }: BadgeTileProps) {
  return (
    <li
      className={`flex min-w-0 flex-col items-center gap-tight rounded-lg p-element text-center ${
        earned ? 'border border-stub-line bg-stub' : 'border border-dashed border-muted text-text-muted'
      }`}
    >
      <Icon name="award" />
      <strong className="text-sm">{name}</strong>
      <span className="text-xs">{note}</span>
    </li>
  )
}
