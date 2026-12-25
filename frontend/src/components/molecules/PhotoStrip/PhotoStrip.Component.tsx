import Icon from '@/components/atoms/Icon'
import type { PhotoStripProps } from './PhotoStrip.Types'

/** One photo across the full width, or several in two columns. */
export default function PhotoStrip({ photos, label, removeLabel, onRemove }: PhotoStripProps) {
  return (
    <ul className={`grid gap-element ${photos.length > 1 ? 'grid-cols-2' : ''}`}>
      {photos.map((photo, index) => (
        <li key={`${index}-${photo.slice(-24)}`} className="relative">
          <img
            src={photo}
            alt={label(index + 1)}
            loading="lazy"
            decoding="async"
            className={`w-full rounded-lg object-cover ${photos.length > 1 ? 'aspect-square' : 'max-h-96'}`}
          />
          {onRemove && removeLabel && (
            <button
              type="button"
              aria-label={removeLabel(index + 1)}
              onClick={() => onRemove(index)}
              className="absolute top-0 right-0 m-element cursor-pointer rounded-full bg-surface p-tight text-text"
            >
              <Icon name="close" />
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
