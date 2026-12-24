import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Heading from '@/components/atoms/Heading'
import Image from '@/components/atoms/Image'
import Text from '@/components/atoms/Text'
import type { ProfileSidebarProps } from './ProfileSidebar.Types'

/** Intro, photo and friend previews beside the posts. */
export default function ProfileSidebar({ user, friends, photos, ...handlers }: ProfileSidebarProps) {
  return (
    <>
      <Card>
        <Heading>Intro</Heading>
        <div className="text-center">
          <Text>{user.bio ?? 'No bio yet.'}</Text>
        </div>
        {user.location && <Text tone="muted">Lives in {user.location}</Text>}
      </Card>

      {photos.length > 0 && (
        <Card>
          <div className="flex items-center justify-between">
            <Heading>Photos</Heading>
            <Button variant="ghost" size="sm" onClick={handlers.onSeePhotos}>
              See all photos
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-tight">
            {photos.slice(0, 9).map((photo) => (
              <Image key={photo.id} src={photo.url} alt={photo.alt} />
            ))}
          </div>
        </Card>
      )}

      {friends.length > 0 && (
        <Card>
          <div className="flex items-center justify-between">
            <Heading>Friends</Heading>
            <Button variant="ghost" size="sm" onClick={handlers.onSeeFriends}>
              See all friends
            </Button>
          </div>
          <ul className="grid grid-cols-3 gap-element">
            {friends.slice(0, 9).map((friend) => (
              <li key={friend.id}>
                <Link to={`/users/${friend.id}`} className="flex flex-col items-center gap-tight rounded-lg p-tight hover:bg-muted">
                  <Avatar name={friend.name} src={friend.avatarUrl} size={72} />
                  <span className="w-full truncate text-center text-xs font-medium text-text">{friend.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
