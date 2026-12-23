import type { AvatarProps } from './Avatar.Types'

export default function Avatar({ name, src, size = 40, priority = false }: AvatarProps) {
  const dimensions = { width: size, height: size }
  const className = 'inline-flex items-center justify-center rounded-full bg-muted object-cover font-semibold'

  if (src) {
    return (
      <img
        className={className}
        src={src}
        alt={name}
        width={size}
        height={size}
        style={dimensions}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    )
  }

  return (
    <span className={className} role="img" aria-label={name} style={dimensions}>
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
