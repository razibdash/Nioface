import type { ChipProps } from './Chip.Types'

/** Selectable pill for filters such as search tabs and hashtags. */
export default function Chip({ selected = false, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="cursor-pointer rounded-full bg-muted px-card py-tight text-sm font-medium text-text aria-pressed:bg-primary aria-pressed:text-on-primary"
    >
      {children}
    </button>
  )
}
