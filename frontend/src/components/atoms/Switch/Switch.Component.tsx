import type { SwitchProps } from './Switch.Types'

export default function Switch({ label, checked, onChange, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group relative h-6 w-11 shrink-0 cursor-pointer rounded-full bg-text-muted aria-checked:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-surface transition-transform group-aria-checked:translate-x-5" />
    </button>
  )
}
