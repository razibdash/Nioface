import type { ReactNode } from 'react'
import type { InputProps } from '@/components/atoms/Input'

export type FormFieldProps = Omit<InputProps, 'id'> & {
  label: string
  error?: string
  hint?: string
  /** A control inside the box, such as a show-password button. */
  trailing?: ReactNode
}
