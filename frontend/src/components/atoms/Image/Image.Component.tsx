import type { ImageProps } from './Image.Types'

export default function Image({ src, alt, ratio = 1, priority = false }: ImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className="w-full rounded-lg bg-muted object-cover"
      style={{ aspectRatio: ratio }}
    />
  )
}
