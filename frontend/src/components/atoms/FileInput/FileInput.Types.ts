export type FileInputProps = {
  label: string
  accept?: string
  multiple?: boolean
  onSelect: (files: File[]) => void
}
