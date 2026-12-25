import Avatar from '@/components/atoms/Avatar'
import type { StoryAvatarProps } from './StoryAvatar.Types'

export default function StoryAvatar({ name, avatarUrl, seen = false, label, caption = name, onOpen }: StoryAvatarProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label ?? `${name}'s story${seen ? ', seen' : ''}`}
      className="flex w-20 shrink-0 cursor-pointer flex-col items-center gap-tight"
    >
      <span className={`flex rounded-full border-2 p-tight ${seen ? 'border-muted' : 'border-primary'}`}>
        <Avatar name={name} src={avatarUrl} size={56} />
      </span>
      <span className="w-full truncate text-xs text-text">{caption}</span>
    </button>
  )
}
