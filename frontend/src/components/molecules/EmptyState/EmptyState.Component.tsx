import Button from '@/components/atoms/Button'
import Heading from '@/components/atoms/Heading'
import Icon from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import type { EmptyStateProps } from './EmptyState.Types'

export default function EmptyState({ icon, title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-element p-section text-center">
      <span className="text-text-muted">
        <Icon name={icon} />
      </span>
      <Heading level={3}>{title}</Heading>
      {description && <Text tone="muted">{description}</Text>}
      {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
    </div>
  )
}
