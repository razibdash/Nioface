import { useTranslation } from 'react-i18next'
import LanguageToggle from '@/components/molecules/LanguageToggle'
import ThemeToggle from '@/components/molecules/ThemeToggle'
import { useTheme } from '@/hooks/useTheme'

/** The language and light or dark buttons, the same on every screen. */
export default function PreferenceToggles() {
  const { theme, toggleTheme } = useTheme()
  const { t, i18n } = useTranslation()
  const language = i18n.language === 'en' ? 'en' : 'bn'

  return (
    <>
      <LanguageToggle language={language} onToggle={() => i18n.changeLanguage(language === 'bn' ? 'en' : 'bn')} />
      <ThemeToggle theme={theme} onToggle={toggleTheme} label={t(theme === 'dark' ? 'theme.toLight' : 'theme.toDark')} />
    </>
  )
}
