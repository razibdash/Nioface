import { describe, expect, it } from 'vitest'
import i18n from '.'

describe('i18n', () => {
  it('starts in Bangla, then remembers the choice and tells the page', async () => {
    expect(i18n.language).toBe('bn')

    await i18n.changeLanguage('en')

    expect(localStorage.getItem('language')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })
})
