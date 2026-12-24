import type { LabelProps } from './Label.Types'

export default function Label(props: LabelProps) {
  return <label {...props} className="text-sm font-medium text-text" />
}
