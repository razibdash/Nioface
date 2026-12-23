import type { InputProps } from './Input.Types'

export default function Input(props: InputProps) {
  return (
    <input
      {...props}
      className="w-full min-w-0 bg-transparent text-text outline-none placeholder:text-text-muted"
    />
  )
}
