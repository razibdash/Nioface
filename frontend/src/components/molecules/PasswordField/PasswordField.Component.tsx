import { useState } from 'react'
import FormField from '@/components/molecules/FormField'
import type { PasswordFieldProps } from './PasswordField.Types'

export default function PasswordField({ showLabel, hideLabel, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
          className="shrink-0 cursor-pointer text-sm leading-6 font-bold text-primary"
        >
          {visible ? hideLabel : showLabel}
        </button>
      }
    />
  )
}
