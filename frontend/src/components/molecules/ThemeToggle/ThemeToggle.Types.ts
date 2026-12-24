import type { Theme } from '@/types/theme'

export type ThemeToggleProps = {
  label?: string
  theme: Theme
  onToggle: () => void
}
