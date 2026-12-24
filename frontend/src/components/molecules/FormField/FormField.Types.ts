import type { InputProps } from '@/components/atoms/Input'

export type FormFieldProps = Omit<InputProps, 'id'> & {
  label: string
  error?: string
}
