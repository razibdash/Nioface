import type { FormEvent } from 'react'
import Icon from '@/components/atoms/Icon'
import Input from '@/components/atoms/Input'
import type { SearchBarProps } from './SearchBar.Types'

export default function SearchBar({ onSearch, placeholder = 'Search Nioface', value, onChange, autoFocus }: SearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('query')
    onSearch?.(String(query).trim())
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex items-center gap-element rounded-full bg-muted px-card py-element focus-within:ring-2 focus-within:ring-primary"
    >
      <Icon name="search" />
      <Input
        type="search"
        name="query"
        maxLength={80}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={onChange && ((event) => onChange(event.target.value))}
      />
    </form>
  )
}
