import type { VideoProps } from './Video.Types'

export default function Video({ src, label, poster }: VideoProps) {
  return (
    <video
      src={src}
      poster={poster}
      aria-label={label}
      controls
      playsInline
      // Downloads only the length and size until the user presses play.
      preload="metadata"
      className="w-full rounded-lg bg-muted"
    />
  )
}
