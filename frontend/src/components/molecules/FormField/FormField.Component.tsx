import { useId } from 'react'
import Input from '@/components/atoms/Input'
import Label from '@/components/atoms/Label'
import Text from '@/components/atoms/Text'
import type { FormFieldProps } from './FormField.Types'

export default function FormField({ label, error, ...props }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex flex-col gap-tight">
      <Label htmlFor={id}>{label}</Label>
      <div
        className={`rounded-lg border bg-surface px-card py-element focus-within:ring-2 focus-within:ring-primary ${error ? 'border-danger' : 'border-muted'}`}
      >
        <Input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      {error && (
        <div id={errorId}>
          <Text tone="danger" size="sm">
            {error}
          </Text>
        </div>
      )}
    </div>
  )
}
