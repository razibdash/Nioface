import Avatar from '@/components/atoms/Avatar'
import type { PodiumProps } from './Podium.Types'

// Second stands on the left and third on the right, while screen readers still hear first first.
const spots = ['order-2 h-28', 'order-1 h-20', 'order-3 h-16']

export default function Podium({ places }: PodiumProps) {
  return (
    <ol className="flex items-end gap-element">
      {places.slice(0, 3).map((place, i) => (
        <li key={place.rank} className={`flex h-auto min-w-0 flex-1 flex-col items-center gap-element ${spots[i].split(' ')[0]}`}>
          <Avatar name={place.name} size={56} />
          <strong className="text-center text-sm">{place.name}</strong>
          <span className={`flex w-full flex-col items-center justify-center rounded-t-xl bg-pass text-on-pass ${spots[i].split(' ')[1]}`}>
            <strong className="font-heading text-2xl">{place.rank}</strong>
            <span className="text-sm">{place.score}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
