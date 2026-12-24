import type { TabBarProps } from './TabBar.Types'

/** Underlined page sections, such as the tabs under a profile header. */
export default function TabBar({ label, options, value, onChange }: TabBarProps) {
  return (
    <nav aria-label={label} className="flex overflow-x-auto">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="shrink-0 cursor-pointer border-b-4 border-transparent px-element py-card sm:px-card font-semibold text-text-muted hover:bg-muted aria-pressed:border-primary aria-pressed:text-primary"
        >
          {option.label}
        </button>
      ))}
    </nav>
  )
}
