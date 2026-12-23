import Avatar from '@/components/atoms/Avatar'
import Accordion from '@/components/molecules/Accordion'
import { mockUsers } from '@/mocks/users'

export default function FeedPage() {
  return mockUsers.map((user) => (
    <Accordion key={user.id} title={user.name}>
      <Avatar name={user.name} src={user.avatarUrl} />
    </Accordion>
  ))
}
