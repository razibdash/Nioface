import Count from '@/components/atoms/Count'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import type { PostActionsProps } from './PostActions.Types'

const english = { like: 'Like', comment: 'Comment', share: 'Share', save: 'Save' }

export default function PostActions(props: PostActionsProps) {
  const { labels = english, language } = props

  return (
    <div className="flex items-center gap-card">
      <span className="flex items-center gap-tight">
        <IconButton label={labels.like} aria-pressed={props.liked} onClick={props.onLike}>
          <Icon name="heart" />
        </IconButton>
        <Count value={props.likes} language={language} />
      </span>
      <span className="flex items-center gap-tight">
        <IconButton label={labels.comment} onClick={props.onComment}>
          <Icon name="comment" />
        </IconButton>
        <Count value={props.comments} language={language} />
      </span>
      {props.onShare && (
        <span className="flex items-center gap-tight">
          <IconButton label={labels.share} onClick={props.onShare}>
            <Icon name="share" />
          </IconButton>
          {props.shares !== undefined && <Count value={props.shares} language={language} />}
        </span>
      )}
      {props.onSave && (
        <span className="ml-auto">
          <IconButton label={labels.save} aria-pressed={props.saved} onClick={props.onSave}>
            <Icon name="bookmark" />
          </IconButton>
        </span>
      )}
    </div>
  )
}
