import Switch from '@/components/atoms/Switch'
import type { SettingRowProps } from './SettingRow.Types'

/** One on or off choice: what it is on the left, the switch on the right. */
export default function SettingRow({ label, hint, checked, onChange }: SettingRowProps) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-card">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{label}</span>
        {hint && <span className="text-sm text-text-muted">{hint}</span>}
      </div>
      <Switch label={label} checked={checked} onChange={onChange} />
    </div>
  )
}
