export type SearchBarProps = {
  placeholder?: string
  onSearch?: (query: string) => void
  /** Give with `onChange` to control what is typed. */
  value?: string
  onChange?: (value: string) => void
  autoFocus?: boolean
}
