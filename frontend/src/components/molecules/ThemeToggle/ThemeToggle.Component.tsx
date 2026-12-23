import Icon from '@/components/atoms/Icon'
import type { ThemeToggleProps } from './ThemeToggle.Types'

export default function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="cursor-pointer rounded-full bg-muted p-element text-text hover:text-primary"
    >
      <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
    </button>
  )
}
