import type { IconName } from '@/components/atoms/Icon'

export type FileInputProps = {
  label: string
  /** Shows this instead of the label, which is still read out. */
  icon?: IconName
  accept?: string
  multiple?: boolean
  onSelect: (files: File[]) => void
}
