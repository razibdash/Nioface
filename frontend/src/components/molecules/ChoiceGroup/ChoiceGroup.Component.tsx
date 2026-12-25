import { useId } from 'react'
import Radio from '@/components/atoms/Radio'
import type { ChoiceGroupProps } from './ChoiceGroup.Types'

/** One answer out of a few, as tiles: stacked on phones, side by side on wider screens. */
export default function ChoiceGroup<Value extends string>({ legend, value, options, onChange }: ChoiceGroupProps<Value>) {
  const name = useId()

  return (
    <fieldset className="flex flex-col gap-element">
      <legend className="mb-element font-medium">{legend}</legend>
      <div className="flex flex-col gap-element sm:flex-row">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-12 grow cursor-pointer items-center gap-element rounded-lg border border-muted px-card py-element has-checked:border-primary has-checked:bg-muted"
          >
            <Radio name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
