import type { IconName } from '@/components/atoms/Icon'

export type EmptyStateProps = {
  icon: IconName
  title: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  /** 1 when this is the whole page. */
  level?: 1 | 3
}
