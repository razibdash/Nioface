export type ChoiceGroupProps<Value extends string> = {
  legend: string
  value: Value
  options: { value: Value; label: string }[]
  onChange: (value: Value) => void
}
