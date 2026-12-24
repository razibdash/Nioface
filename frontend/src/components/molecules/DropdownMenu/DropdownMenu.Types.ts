export type DropdownMenuProps = {
  label: string
  items: { label: string; onSelect: () => void; danger?: boolean }[]
}
