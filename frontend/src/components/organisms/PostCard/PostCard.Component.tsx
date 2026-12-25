import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import Text from '@/components/atoms/Text'
import CommentItem from '@/components/molecules/CommentItem'
import DropdownMenu from '@/components/molecules/DropdownMenu'
import MessageInput from '@/components/molecules/MessageInput'
import PhotoStrip from '@/components/molecules/PhotoStrip'
import PostActions from '@/components/molecules/PostActions'
import PostHeader from '@/components/molecules/PostHeader'
import { formatNumber } from '@/utils/formatNumber'
import type { PostCardProps } from './PostCard.Types'

export default function PostCard(props: PostCardProps) {
  const { post, comments = [], startOpen = false, onDelete, onReport } = props
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(startOpen)
  const language = i18n.language

  function toggleComments() {
    setOpen(!open)
    props.onCommentsToggle?.(!open)
  }

  const menu = [
    ...(onDelete ? [{ label: t('post.delete'), onSelect: onDelete, danger: true }] : []),
    ...(onReport ? [{ label: t('report.action'), onSelect: onReport }] : []),
  ]

  return (
    <article>
      <Card>
        <PostHeader
          name={post.author.name}
          href={props.authorHref}
          dateHref={props.postHref}
          verified={post.author.verified}
          date={post.createdAt}
          trailing={menu.length > 0 && <DropdownMenu label={t('post.options')} items={menu} />}
          language={language}
        />
        {props.meta && <p className="text-sm text-text-muted">{props.meta}</p>}
        <div className="break-words whitespace-pre-wrap">
          <Text>{post.text}</Text>
        </div>
        {props.photos && props.photos.length > 0 && (
          <PhotoStrip
            photos={props.photos}
            label={(place) => t('post.photoBy', { name: post.author.name, place: formatNumber(place, language) })}
          />
        )}
        <PostActions
          liked={post.liked}
          likes={post.likes}
          comments={post.comments}
          saved={props.saved}
          onLike={props.onLike}
          onComment={toggleComments}
          onShare={props.onShare}
          onSave={props.onSave}
          labels={{ like: t('post.like'), comment: t('post.comment'), share: t('post.share'), save: t('post.save') }}
          language={language}
        />
        {open && (
          <div className="flex flex-col gap-element border-t border-muted pt-element">
            {comments.map((comment) => (
              <CommentItem key={comment.id} name={comment.name} text={comment.text} date={comment.createdAt} language={language} />
            ))}
            <MessageInput placeholder={t('post.writeComment')} sendLabel={t('post.send')} onSend={props.onAddComment} />
          </div>
        )}
        {props.footer}
      </Card>
    </article>
  )
}
