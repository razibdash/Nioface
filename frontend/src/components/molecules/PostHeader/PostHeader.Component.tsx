import Avatar from '@/components/atoms/Avatar'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import TimeAgo from '@/components/atoms/TimeAgo'
import VerifiedMark from '@/components/atoms/VerifiedMark'
import type { PostHeaderProps } from './PostHeader.Types'

export default function PostHeader({ name, avatarUrl, verified, date, onMore, moreLabel = 'Post options', language }: PostHeaderProps) {
  return (
    <div className="flex items-center gap-element">
      <Avatar name={name} src={avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-tight font-medium text-text">
          <span className="truncate">{name}</span>
          {verified && <VerifiedMark />}
        </p>
        <TimeAgo date={date} language={language} />
      </div>
      <IconButton label={moreLabel} onClick={onMore}>
        <Icon name="more" />
      </IconButton>
    </div>
  )
}
