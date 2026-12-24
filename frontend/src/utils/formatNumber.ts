/** Writes a number with the digits of the chosen language. */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en', options).format(value)
}

/** Short counts as social apps write them: 1K, 1.5K, 1M. The letters stay K and M in Bangla too. */
export function formatCount(value: number, language: string): string {
  const short = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
  if (language !== 'bn') return short
  return short.replace(/\d/g, (digit) => formatNumber(Number(digit), language))
}
