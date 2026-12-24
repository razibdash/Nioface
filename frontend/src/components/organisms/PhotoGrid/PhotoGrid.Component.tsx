import Image from '@/components/atoms/Image'
import EmptyState from '@/components/molecules/EmptyState'
import type { PhotoGridProps } from './PhotoGrid.Types'

export default function PhotoGrid({ photos }: PhotoGridProps) {
  if (photos.length === 0) {
    return <EmptyState icon="image" title="No photos yet" />
  }

  return (
    <ul className="grid grid-cols-3 gap-element">
      {photos.map((photo) => (
        <li key={photo.id}>
          <Image src={photo.url} alt={photo.alt} />
        </li>
      ))}
    </ul>
  )
}
