import type { IconName } from '@/components/atoms/Icon'

export type EmptyStateProps = {
  icon: IconName
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}
