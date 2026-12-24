import Card from '@/components/atoms/Card'
import Heading from '@/components/atoms/Heading'
import Text from '@/components/atoms/Text'
import type { ProfileAboutProps } from './ProfileAbout.Types'

const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function ProfileAbout({ user }: ProfileAboutProps) {
  return (
    <Card>
      <Heading>About</Heading>
      <Text>{user.bio ?? 'No bio yet.'}</Text>
      {user.location && <Text tone="muted">Lives in {user.location}</Text>}
      {user.joinedAt && <Text tone="muted">Joined {month.format(new Date(user.joinedAt))}</Text>}
    </Card>
  )
}
