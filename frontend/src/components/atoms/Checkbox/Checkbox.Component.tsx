import type { CheckboxProps } from './Checkbox.Types'

export default function Checkbox(props: CheckboxProps) {
  return <input {...props} type="checkbox" className="size-4 cursor-pointer accent-primary" />
}
