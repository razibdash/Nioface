import Chip from '@/components/atoms/Chip'
import type { FilterTabsProps } from './FilterTabs.Types'

/** Tabs such as All / People / Posts on search and profile pages. */
export default function FilterTabs({ label, options, value, onChange }: FilterTabsProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-element">
      {options.map((option) => (
        <Chip key={option.value} selected={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </Chip>
      ))}
    </div>
  )
}
