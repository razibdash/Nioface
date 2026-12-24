import type { FormFieldProps } from '@/components/molecules/FormField'

export type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'trailing'> & {
  showLabel: string
  hideLabel: string
}
