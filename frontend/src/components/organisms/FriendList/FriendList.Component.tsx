import { Link } from 'react-router'
import Card from '@/components/atoms/Card'
import EmptyState from '@/components/molecules/EmptyState'
import UserChip from '@/components/molecules/UserChip'
import type { FriendListProps } from './FriendList.Types'

export default function FriendList({ friends }: FriendListProps) {
  if (friends.length === 0) {
    return <EmptyState icon="friends" title="No friends yet" />
  }

  return (
    <Card>
      <ul className="grid gap-element sm:grid-cols-2">
        {friends.map((friend) => (
          <li key={friend.id}>
            <Link to={`/users/${friend.id}`} className="block rounded-lg p-element hover:bg-muted">
              <UserChip name={friend.name} avatarUrl={friend.avatarUrl} verified={friend.verified} subtitle={friend.location} />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
