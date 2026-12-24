import type { SelectProps } from './Select.Types'

export default function Select({ options, ...props }: SelectProps) {
  return (
    <select
      {...props}
      className="cursor-pointer rounded-lg bg-muted px-card py-element text-text outline-none focus:ring-2 focus:ring-primary"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
