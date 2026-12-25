import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import TimeAgo from '@/components/atoms/TimeAgo'
import VerifiedMark from '@/components/atoms/VerifiedMark'
import type { PostHeaderProps } from './PostHeader.Types'

export default function PostHeader({ name, avatarUrl, verified, date, trailing, language, href, dateHref }: PostHeaderProps) {
  return (
    <div className="flex items-center gap-element">
      <Avatar name={name} src={avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-tight font-medium text-text">
          {href ? (
            <Link to={href} className="truncate hover:underline">
              {name}
            </Link>
          ) : (
            <span className="truncate">{name}</span>
          )}
          {verified && <VerifiedMark />}
        </p>
        {dateHref ? (
          <Link to={dateHref} className="block w-fit hover:underline">
            <TimeAgo date={date} language={language} />
          </Link>
        ) : (
          <TimeAgo date={date} language={language} />
        )}
      </div>
      {trailing}
    </div>
  )
}
