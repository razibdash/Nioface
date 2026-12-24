import type { User } from '@/types/user'

export type ProfileSidebarProps = {
  user: User
  friends: User[]
  photos: { id: string; url: string; alt: string }[]
  onSeePhotos: () => void
  onSeeFriends: () => void
}
