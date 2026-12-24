import Count from '@/components/atoms/Count'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import type { PostActionsProps } from './PostActions.Types'

export default function PostActions(props: PostActionsProps) {
  return (
    <div className="flex items-center gap-card">
      <span className="flex items-center gap-tight">
        <IconButton label="Like" aria-pressed={props.liked} onClick={props.onLike}>
          <Icon name="heart" />
        </IconButton>
        <Count value={props.likes} />
      </span>
      <span className="flex items-center gap-tight">
        <IconButton label="Comment" onClick={props.onComment}>
          <Icon name="comment" />
        </IconButton>
        <Count value={props.comments} />
      </span>
      <span className="flex items-center gap-tight">
        <IconButton label="Share" onClick={props.onShare}>
          <Icon name="share" />
        </IconButton>
        <Count value={props.shares} />
      </span>
      <span className="ml-auto">
        <IconButton label="Save" aria-pressed={props.saved} onClick={props.onSave}>
          <Icon name="bookmark" />
        </IconButton>
      </span>
    </div>
  )
}
