export type ImageProps = {
  src: string
  alt: string
  /** Width divided by height, such as 1 or 16 / 9. Reserves space before loading. */
  ratio?: number
  /** Set for the main image visible as soon as the page opens. */
  priority?: boolean
}
