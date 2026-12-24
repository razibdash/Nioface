import Avatar from '@/components/atoms/Avatar'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import TimeAgo from '@/components/atoms/TimeAgo'
import type { CommentItemProps } from './CommentItem.Types'

export default function CommentItem({ name, avatarUrl, text, date, onReply, language }: CommentItemProps) {
  return (
    <div className="flex items-start gap-element">
      <Avatar name={name} src={avatarUrl} size={32} />
      <div className="min-w-0">
        <div className="rounded-xl bg-muted px-card py-element">
          <p className="text-sm font-medium text-text">{name}</p>
          <Text size="sm">{text}</Text>
        </div>
        <div className="flex items-center gap-element">
          <TimeAgo date={date} language={language} />
          {onReply && (
            <Button variant="ghost" size="sm" onClick={onReply}>
              Reply
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
