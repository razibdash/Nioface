import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import bn from './locales/bn'
import en from './locales/en'

export type Language = 'bn' | 'en'

// index.html reads the same key before the app loads.
const STORAGE_KEY = 'language'

function remember(language: string) {
  document.documentElement.lang = language
}

i18n.use(initReactI18next).init({
  resources: { bn: { translation: bn }, en: { translation: en } },
  lng: localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'bn',
  fallbackLng: 'bn',
  interpolation: { escapeValue: false }, // React escapes text already.
  initAsync: false,
})

remember(i18n.language)
i18n.on('languageChanged', (language) => {
  localStorage.setItem(STORAGE_KEY, language)
  remember(language)
})

export default i18n
