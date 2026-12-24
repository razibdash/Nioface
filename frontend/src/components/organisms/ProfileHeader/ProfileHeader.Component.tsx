import Avatar from '@/components/atoms/Avatar'
import Count from '@/components/atoms/Count'
import Heading from '@/components/atoms/Heading'
import VerifiedMark from '@/components/atoms/VerifiedMark'
import type { ProfileHeaderProps } from './ProfileHeader.Types'

export default function ProfileHeader({ user, friends, actions, tabs }: ProfileHeaderProps) {
  return (
    <header className="overflow-hidden rounded-xl border border-muted bg-surface">
      {user.coverUrl ? (
        <img src={user.coverUrl} alt="" fetchPriority="high" className="h-44 w-full object-cover md:h-80" />
      ) : (
        <div className="h-44 bg-muted md:h-80" />
      )}

      <div className="flex flex-col items-center gap-element px-card pb-card md:flex-row md:items-end md:gap-card md:px-section">
        {/* The short box lets the avatar reach up over the cover. */}
        <div className="relative flex h-20 items-end md:h-28">
          <span className="flex rounded-full border-4 border-surface bg-surface">
            <Avatar name={user.name} src={user.avatarUrl} size={152} priority />
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-tight md:items-start">
          <div className="flex items-center gap-tight">
            <Heading level={1}>{user.name}</Heading>
            {user.verified && <VerifiedMark />}
          </div>
          <p className="text-sm font-medium text-text-muted">
            <Count value={friends.length} /> {friends.length === 1 ? 'friend' : 'friends'}
          </p>
          <div className="flex -space-x-element" aria-hidden="true">
            {friends.slice(0, 6).map((friend) => (
              <span key={friend.id} className="flex rounded-full border-2 border-surface">
                <Avatar name={friend.name} src={friend.avatarUrl} size={32} />
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-element">{actions}</div>
      </div>

      {tabs && <div className="border-t border-muted px-card">{tabs}</div>}
    </header>
  )
}
