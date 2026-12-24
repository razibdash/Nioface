import Avatar from '@/components/atoms/Avatar'
import StatusDot from '@/components/atoms/StatusDot'
import VerifiedMark from '@/components/atoms/VerifiedMark'
import type { UserChipProps } from './UserChip.Types'

/** A person in friend lists, search results and chat lists. */
export default function UserChip({ name, avatarUrl, subtitle, verified, online }: UserChipProps) {
  return (
    <div className="flex min-w-0 items-center gap-element">
      <Avatar name={name} src={avatarUrl} />
      <div className="min-w-0">
        <p className="flex items-center gap-tight font-medium text-text">
          <span className="truncate">{name}</span>
          {verified && <VerifiedMark />}
          {online !== undefined && <StatusDot online={online} />}
        </p>
        {subtitle && <p className="truncate text-sm text-text-muted">{subtitle}</p>}
      </div>
    </div>
  )
}
