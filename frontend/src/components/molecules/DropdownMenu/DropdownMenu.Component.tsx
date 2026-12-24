import { useState, type FocusEvent, type KeyboardEvent } from 'react'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import type { DropdownMenuProps } from './DropdownMenu.Types'

export default function DropdownMenu({ label, items }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') setOpen(false)
  }

  return (
    <div className="relative w-fit" onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <IconButton
        label={label}
        aria-expanded={open}
        onClick={(event) => {
          // Safari does not focus clicked buttons, so blur would never fire.
          event.currentTarget.focus()
          setOpen(!open)
        }}
      >
        <Icon name="more" />
      </IconButton>
      {open && (
        <ul className="absolute right-0 z-20 min-w-40 rounded-lg border border-muted bg-surface p-tight shadow-lg">
          {items.map((item) => (
            <li key={item.label}>
              <button
                type="button"
                className={`w-full cursor-pointer rounded-md px-card py-element text-left hover:bg-muted ${item.danger ? 'text-danger' : 'text-text'}`}
                onClick={() => {
                  setOpen(false)
                  item.onSelect()
                }}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
