import { useId } from 'react'
import Input from '@/components/atoms/Input'
import Label from '@/components/atoms/Label'
import Text from '@/components/atoms/Text'
import type { FormFieldProps } from './FormField.Types'

export default function FormField({ label, error, hint, trailing, ...props }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col gap-tight">
      <Label htmlFor={id}>{label}</Label>
      <div
        className={`flex min-h-12 items-center gap-element rounded-lg border bg-surface px-card py-element focus-within:ring-2 focus-within:ring-primary ${error ? 'border-danger' : 'border-muted'}`}
      >
        <Input
          {...props}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
        />
        {trailing}
      </div>
      {hint && (
        <div id={hintId}>
          <Text tone="muted" size="sm">
            {hint}
          </Text>
        </div>
      )}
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
