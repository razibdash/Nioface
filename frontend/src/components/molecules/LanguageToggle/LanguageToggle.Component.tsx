import type { LanguageToggleProps } from './LanguageToggle.Types'

export default function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  // The button is named in the language it switches to, so its readers understand it.
  const label = language === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="min-w-12 cursor-pointer rounded-full bg-muted p-element text-sm font-semibold text-text hover:text-primary"
    >
      {language === 'bn' ? 'EN' : 'বাং'}
    </button>
  )
}
